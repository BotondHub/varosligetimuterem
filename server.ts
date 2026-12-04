import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'node:crypto';
import {
  SlidingWindowRateLimiter,
  resolveMailTransportConfig,
  sendInquiryEmail,
  validateAndNormalizeInquiryPayload,
  verifySmtpTransport,
  type NormalizedInquiry,
  type SmtpVerifyResult,
} from './src/server/inquiryMailer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

const inquiryRateLimiter = new SlidingWindowRateLimiter(5, 15 * 60 * 1000);

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function isAllowedSameOriginPost(req: express.Request): boolean {
  const xrw = req.headers['x-requested-with'];
  if (typeof xrw === 'string' && xrw.toLowerCase() === 'fetch') {
    return true;
  }
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().split(',')[0].trim();
  if (typeof origin === 'string' && origin && host) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  return !origin;
}

function isProductionRuntime(): boolean {
  if (process.env.NODE_ENV === 'development' || process.env.DISABLE_HMR === 'true') {
    return false;
  }
  if (process.env.NODE_ENV === 'production') return true;
  if (process.env.K_SERVICE) return true;
  return fs.existsSync(path.resolve(__dirname, 'dist', 'index.html'));
}

function resolvePort(isProd: boolean): number {
  const portEqArg = process.argv.find((arg) => arg.startsWith('--port='));
  if (portEqArg) {
    const parsed = Number(portEqArg.slice('--port='.length));
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const portFlagIdx = process.argv.indexOf('--port');
  if (portFlagIdx !== -1 && process.argv[portFlagIdx + 1]) {
    const parsed = Number(process.argv[portFlagIdx + 1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  if (isProd) {
    const envPort = Number(process.env.PORT || 3000);
    return Number.isFinite(envPort) && envPort > 0 ? envPort : 3000;
  }
  return 3000;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  const httpServer = http.createServer(app);
  const isProd = isProductionRuntime();
  const port = resolvePort(isProd);
  let lastSmtpVerify: SmtpVerifyResult | null = null;

  app.use(express.json({ limit: '16kb' }));

  app.post('/api/inquiry', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');

    if (!isAllowedSameOriginPost(req)) {
      res.status(403).json({
        ok: false,
        code: 'FORBIDDEN_ORIGIN',
        error: 'A kérés forrása nem engedélyezett.',
      });
      return;
    }

    const clientIp = getClientIp(req);
    const rateCheck = inquiryRateLimiter.check(clientIp);
    if (!rateCheck.allowed) {
      res.setHeader('Retry-After', String(rateCheck.retryAfterSec));
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        error:
          'Túl sok beküldés történt rövid idő alatt. Kérjük, várj néhány percet, majd próbáld újra.',
      });
      return;
    }

    const validation = validateAndNormalizeInquiryPayload(req.body);
    if (!validation.ok) {
      res.status(validation.status).json({
        ok: false,
        code: validation.code,
        error: validation.error,
        ...(validation.fieldErrors ? { fieldErrors: validation.fieldErrors } : {}),
      });
      return;
    }

    const record: NormalizedInquiry = {
      id: `inq_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      ...validation.data,
      createdAt: new Date().toISOString(),
    };

    const mailResult = await sendInquiryEmail(record);
    if (!mailResult.ok) {
      // Log strictly non-PII, non-secret technical diagnostics for server operators
      console.error('[inquiry-mail-error]', {
        inquiryId: record.id,
        source: record.source,
        provider: mailResult.provider,
        code: mailResult.code,
        ...(mailResult.smtpCode ? { smtpCode: mailResult.smtpCode } : {}),
        ...(mailResult.smtpResponseCode
          ? { smtpResponseCode: mailResult.smtpResponseCode }
          : {}),
        ...(mailResult.smtpCommand ? { smtpCommand: mailResult.smtpCommand } : {}),
        diagnostic: mailResult.diagnostic,
        ...(mailResult.missingFields?.length
          ? { missingFields: mailResult.missingFields }
          : {}),
      });

      const status = mailResult.code === 'MAIL_NOT_CONFIGURED' ? 503 : 502;
      const userError =
        record.lang === 'en'
          ? 'Our email delivery service is temporarily unavailable, so your message was not sent. Please try again shortly or email varosligetimuterem@gmail.com directly.'
          : 'Az üzenet elküldése technikai hiba miatt nem sikerült, a levél nem ment el. Kérjük, próbáld újra később, vagy írj közvetlenül a varosligetimuterem@gmail.com címre.';

      res.status(status).json({
        ok: false,
        emailDelivered: false,
        code: mailResult.code,
        error: userError,
      });
      return;
    }

    res.status(200).json({
      ok: true,
      emailDelivered: true,
      inquiryId: record.id,
    });
  });

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const mailConfig = resolveMailTransportConfig();
    res.json({
      ok: true,
      mode: isProd ? 'production' : 'development',
      mailConfigured: mailConfig.configured,
      smtpVerified: lastSmtpVerify ? lastSmtpVerify.ok : null,
      smtpHost: mailConfig.smtp?.host ?? null,
      smtpPort: mailConfig.smtp?.port ?? null,
      smtpSecure: mailConfig.smtp?.secure ?? null,
      ...(mailConfig.missingFields.length > 0
        ? { missingFields: mailConfig.missingFields }
        : {}),
      ...(lastSmtpVerify && !lastSmtpVerify.ok && lastSmtpVerify.code
        ? {
            smtpErrorCode: lastSmtpVerify.code,
            ...(lastSmtpVerify.responseCode
              ? { smtpResponseCode: lastSmtpVerify.responseCode }
              : {}),
            ...(lastSmtpVerify.command ? { smtpCommand: lastSmtpVerify.command } : {}),
          }
        : {}),
    });
  });

  // Serve bundled media under /wp-content/uploads locally with image magic-byte validation
  // and stem fallback (.jpg / .webp / -scaled / -WxH).
  const publicUploadsRoot = path.resolve(__dirname, 'public', 'wp-content', 'uploads');
  const distUploadsRoot = path.resolve(__dirname, 'dist', 'wp-content', 'uploads');

  function isValidImageBuffer(buf: Buffer, ext: string): boolean {
    if (!buf || buf.length < 32) return false;
    const head = buf.slice(0, 64).toString('utf8').trim().toLowerCase();
    if (head.startsWith('<!doctype') || head.startsWith('<html') || head.startsWith('{')) {
      return false;
    }
    if (ext === '.svg') {
      return head.includes('<svg') || head.includes('<?xml');
    }
    // JPEG / PNG / GIF / WEBP magic bytes
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return true;
    if (buf.slice(0, 3).toString('ascii') === 'GIF') return true;
    if (buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP') return true;
    return false;
  }

  function sendValidatedImageFile(res: express.Response, filePath: string): boolean {
    try {
      if (!fs.existsSync(filePath)) return false;
      const stat = fs.statSync(filePath);
      if (!stat.isFile()) return false;
      const ext = path.extname(filePath).toLowerCase();
      const mime = MIME_TYPES[ext];
      if (!mime) return false;
      const buf = fs.readFileSync(filePath);
      if (!isValidImageBuffer(buf, ext)) return false;
      res.setHeader('Content-Type', mime);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(buf);
      return true;
    } catch {
      return false;
    }
  }

  function findStemMatchInDir(dir: string, stem: string): string | null {
    try {
      if (!fs.existsSync(dir)) return null;
      const candidates = [
        `${stem}.jpg`,
        `${stem}.jpeg`,
        `${stem}.webp`,
        `${stem}.png`,
        `${stem}-scaled.jpg`,
        `${stem}-scaled.webp`,
      ];
      for (const name of candidates) {
        const full = path.join(dir, name);
        if (fs.existsSync(full) && fs.statSync(full).isFile()) {
          return full;
        }
      }
      const entries = fs.readdirSync(dir);
      const prefix = `${stem}-`;
      for (const entry of entries) {
        const lower = entry.toLowerCase();
        const entryExt = path.extname(lower);
        if (!MIME_TYPES[entryExt]) continue;
        const entryStem = path.basename(lower, entryExt).replace(/-scaled$/, '').replace(/-\d+x\d+$/, '');
        if (entryStem === stem || lower.startsWith(prefix)) {
          if (entryStem === stem) {
            return path.join(dir, entry);
          }
        }
      }
      return null;
    } catch {
      return null;
    }
  }

  app.use('/wp-content/uploads', async (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }
    const cleanRel = req.path.replace(/^\/+/, '');
    if (!cleanRel || cleanRel.includes('..')) {
      res.status(400).end();
      return;
    }
    const ext = path.extname(cleanRel).toLowerCase();
    const mime = MIME_TYPES[ext];
    if (!mime) {
      next();
      return;
    }

    const publicTarget = path.resolve(publicUploadsRoot, cleanRel);
    const distTarget = path.resolve(distUploadsRoot, cleanRel);
    if (!publicTarget.startsWith(publicUploadsRoot + path.sep)) {
      res.status(403).end();
      return;
    }

    if (sendValidatedImageFile(res, publicTarget)) return;
    if (distTarget.startsWith(distUploadsRoot + path.sep) && sendValidatedImageFile(res, distTarget)) return;

    // Fallback by canonical filename stem across .jpg/.webp/-scaled/-WxH
    const stem = path.basename(cleanRel, ext).toLowerCase().replace(/-scaled$/, '').replace(/-\d+x\d+$/, '');
    const stemDirs = [
      path.dirname(publicTarget),
      path.join(publicUploadsRoot, '2024', '01'),
      path.dirname(distTarget),
      path.join(distUploadsRoot, '2024', '01'),
    ];
    for (const dir of stemDirs) {
      const match = findStemMatchInDir(dir, stem);
      if (match && sendValidatedImageFile(res, match)) return;
    }

    try {
      const upstreamUrl = `https://varosligetimuterem.hu/wp-content/uploads/${cleanRel}`;
      const upstream = await fetch(upstreamUrl);
      const upstreamCt = (upstream.headers.get('content-type') || '').toLowerCase();
      if (!upstream.ok || !upstreamCt.startsWith('image/')) {
        res.status(404).end();
        return;
      }
      const buf = Buffer.from(await upstream.arrayBuffer());
      if (!isValidImageBuffer(buf, ext)) {
        res.status(404).end();
        return;
      }
      fs.mkdirSync(path.dirname(publicTarget), { recursive: true });
      fs.writeFileSync(publicTarget, buf);
      res.setHeader('Content-Type', mime);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(buf);
    } catch {
      res.status(404).end();
    }
  });

  // Permanent 301 redirect from legacy Szolgáltatások URLs to /foglalkozasok/
  app.use(
    [
      '/szolgaltatasok',
      '/szolgaltatasok/',
      '/bemutatkozas/szolgaltatasok',
      '/bemutatkozas/szolgaltatasok/',
    ],
    (req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      const queryIndex = req.originalUrl.indexOf('?');
      const querySuffix = queryIndex !== -1 ? req.originalUrl.slice(queryIndex) : '';
      res.redirect(301, `/foglalkozasok/${querySuffix}`);
    }
  );

  // Keep /koszonom normally accessible while marking it noindex
  app.use(['/koszonom', '/koszonom/'], (req, res, next) => {
    if (req.method === 'GET' || req.method === 'HEAD') {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    next();
  });

  let viteMiddlewares: ((req: express.Request, res: express.Response, next: express.NextFunction) => void) | null = null;
  let viteInitPromise: Promise<void> | null = null;

  if (isProd) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    viteInitPromise = (async () => {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: {
          middlewareMode: true,
          hmr: !disableHmr,
          ws: disableHmr ? false : { server: httpServer },
          watch: disableHmr ? null : {},
        },
        appType: 'spa',
      });
      viteMiddlewares = vite.middlewares;
    })();

    app.use(async (req, res, next) => {
      try {
        if (!viteMiddlewares && viteInitPromise) {
          await viteInitPromise;
        }
        if (viteMiddlewares) {
          viteMiddlewares(req, res, next);
        } else {
          next();
        }
      } catch (err) {
        next(err);
      }
    });
  }

  httpServer.on('error', (err) => {
    console.error('Server error:', err);
    process.exit(1);
  });

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port} (${isProd ? 'production' : 'development'})`);
    verifySmtpTransport()
      .then((result) => {
        lastSmtpVerify = result;
        if (result.ok) {
          console.log('[smtp-startup-verify]', {
            ok: true,
            host: result.host,
            port: result.port,
            secure: result.secure,
            recipient: result.recipient,
          });
        } else {
          console.error('[smtp-startup-verify]', {
            ok: false,
            configured: result.configured,
            host: result.host,
            port: result.port,
            secure: result.secure,
            code: result.code,
            responseCode: result.responseCode,
            command: result.command,
            missingFields: result.missingFields,
            diagnostic: result.diagnostic,
          });
        }
      })
      .catch((err) => {
        console.error('[smtp-startup-verify]', {
          ok: false,
          code: 'VERIFY_UNEXPECTED_ERROR',
          diagnostic: err instanceof Error ? err.message : 'Unexpected SMTP verify error',
        });
      });
  });

  if (viteInitPromise) {
    await viteInitPromise;
  }
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
