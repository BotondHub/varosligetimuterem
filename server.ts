import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  ThankYouSessionStore,
  extractThankYouTokenFromRequest,
  formatThankYouSetCookie,
} from './src/utils/thankYouSession';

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

interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  message: string;
  lang: string;
  source?: string;
  serviceName?: string;
  createdAt: string;
}

const inquiries: InquiryRecord[] = [];
const thankYouSessions = new ThankYouSessionStore();

function resolvePort(): number {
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
  if (process.env.NODE_ENV === 'production') {
    const envPort = Number(process.env.PORT || 3000);
    return Number.isFinite(envPort) && envPort > 0 ? envPort : 3000;
  }
  return 3000;
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const port = resolvePort();

  app.use(express.json());

  app.post('/api/inquiry', (req, res) => {
    const { name, email, message, lang, source, serviceName } = req.body ?? {};
    if (
      typeof email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      res.status(400).json({ error: 'Invalid email address.' });
      return;
    }
    if (typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    const normalizedLang = lang === 'en' ? 'en' : 'hu';
    const cleanService =
      typeof serviceName === 'string' && serviceName.trim()
        ? serviceName.trim().slice(0, 120)
        : undefined;
    const cleanSource =
      typeof source === 'string' && source.trim()
        ? source.trim().slice(0, 80)
        : undefined;

    const record: InquiryRecord = {
      id: `inq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: typeof name === 'string' ? name.trim() : '',
      email: email.trim(),
      message: message.trim(),
      lang: normalizedLang,
      source: cleanSource,
      serviceName: cleanService,
      createdAt: new Date().toISOString(),
    };
    inquiries.push(record);

    const session = thankYouSessions.createSession({
      inquiryId: record.id,
      serviceName: cleanService,
      lang: normalizedLang,
    });

    res.setHeader('Set-Cookie', formatThankYouSetCookie(session.token));
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      ok: true,
      inquiryId: record.id,
      accessToken: session.token,
    });
  });

  app.get('/api/thank-you-access', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    const token = extractThankYouTokenFromRequest({
      authorization: typeof req.headers.authorization === 'string' ? req.headers.authorization : undefined,
      cookie: typeof req.headers.cookie === 'string' ? req.headers.cookie : undefined,
    });
    const session = thankYouSessions.verifyToken(token);
    if (!session) {
      res.status(403).json({ authorized: false });
      return;
    }
    res.status(200).json({
      authorized: true,
      inquiryId: session.inquiryId,
      serviceName: session.serviceName ?? null,
      lang: session.lang,
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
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

  // Protect /koszonom against direct unauthenticated HTTP navigation and mark noindex
  app.use(['/koszonom', '/koszonom/'], (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Cache-Control', 'no-store');
    const token = extractThankYouTokenFromRequest({
      authorization: typeof req.headers.authorization === 'string' ? req.headers.authorization : undefined,
      cookie: typeof req.headers.cookie === 'string' ? req.headers.cookie : undefined,
    });
    const session = thankYouSessions.verifyToken(token);
    if (!session) {
      res.redirect(302, '/erdeklodes/');
      return;
    }
    next();
  });

  let viteMiddlewares: ((req: express.Request, res: express.Response, next: express.NextFunction) => void) | null = null;
  let viteInitPromise: Promise<void> | null = null;

  if (process.env.NODE_ENV === 'production') {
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
    console.log(`Server listening on http://localhost:${port}`);
  });

  if (viteInitPromise) {
    await viteInitPromise;
  }
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
