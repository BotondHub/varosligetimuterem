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

  // Serve bundled media under /wp-content/uploads locally and auto-heal
  // if a workspace snapshot ever drops files beyond its file-count cap.
  const publicUploadsRoot = path.resolve(__dirname, 'public', 'wp-content', 'uploads');
  const distUploadsRoot = path.resolve(__dirname, 'dist', 'wp-content', 'uploads');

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

    if (fs.existsSync(publicTarget)) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.sendFile(publicTarget);
      return;
    }
    if (
      distTarget.startsWith(distUploadsRoot + path.sep) &&
      fs.existsSync(distTarget)
    ) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.sendFile(distTarget);
      return;
    }

    try {
      const upstreamUrl = `https://varosligetimuterem.hu/wp-content/uploads/${cleanRel}`;
      const upstream = await fetch(upstreamUrl);
      if (!upstream.ok) {
        next();
        return;
      }
      const buf = Buffer.from(await upstream.arrayBuffer());
      fs.mkdirSync(path.dirname(publicTarget), { recursive: true });
      fs.writeFileSync(publicTarget, buf);
      res.setHeader('Content-Type', mime);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(buf);
    } catch {
      next();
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
