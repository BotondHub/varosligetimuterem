import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import {
  resolveEdgeSmtpConfig,
  sendEdgeSmtpEmail,
  verifyEdgeSmtp,
  type EdgeSocketConnector,
} from '../../worker/smtpClient';
import { handleWorkerRequest } from '../../worker/handler';
import type { WorkerEnv } from '../../worker/types';

function createNodeTcpConnector(): EdgeSocketConnector {
  return ({ hostname, port }) => {
    const sock = net.createConnection({ host: hostname, port });
    const opened = new Promise<void>((resolve, reject) => {
      sock.once('connect', () => resolve());
      sock.once('error', reject);
    });
    const readable = new ReadableStream<Uint8Array>({
      start(controller) {
        sock.on('data', (chunk: Buffer) => controller.enqueue(new Uint8Array(chunk)));
        sock.on('end', () => {
          try {
            controller.close();
          } catch {
            // already closed
          }
        });
        sock.on('error', (err) => {
          try {
            controller.error(err);
          } catch {
            // already closed
          }
        });
      },
      cancel() {
        sock.destroy();
      },
    });
    const writable = new WritableStream<Uint8Array>({
      write(chunk) {
        return new Promise<void>((resolve, reject) => {
          sock.write(Buffer.from(chunk), (err) => (err ? reject(err) : resolve()));
        });
      },
      close() {
        sock.end();
      },
    });
    return {
      readable,
      writable,
      opened,
      close: async () => {
        sock.destroy();
      },
    };
  };
}

function startEdgeTestSmtpServer(options?: { rejectAuth?: boolean }): Promise<{
  port: number;
  received: Array<{ mailFrom: string; rcptTo: string[]; rawData: string; authLine: string }>;
  close: () => Promise<void>;
}> {
  return new Promise((resolve, reject) => {
    const received: Array<{ mailFrom: string; rcptTo: string[]; rawData: string; authLine: string }> = [];
    const server = net.createServer((socket) => {
      let inData = false;
      let buf = '';
      let mailFrom = '';
      let rcptTo: string[] = [];
      let rawData = '';
      let authLine = '';

      socket.write('220 smtp.test.local ESMTP Ready\r\n');
      socket.on('data', (chunk) => {
        buf += chunk.toString('utf8');
        while (true) {
          const idx = buf.indexOf('\r\n');
          if (idx === -1) break;
          const line = buf.slice(0, idx);
          buf = buf.slice(idx + 2);
          if (inData) {
            if (line === '.') {
              inData = false;
              received.push({ mailFrom, rcptTo: [...rcptTo], rawData, authLine });
              mailFrom = '';
              rcptTo = [];
              rawData = '';
              socket.write('250 2.0.0 OK queued\r\n');
            } else {
              rawData += line + '\r\n';
            }
            continue;
          }
          const upper = line.toUpperCase();
          if (upper.startsWith('EHLO')) {
            socket.write('250-smtp.test.local at your service\r\n250 AUTH PLAIN LOGIN\r\n');
          } else if (upper.startsWith('AUTH PLAIN')) {
            authLine = line;
            if (options?.rejectAuth) {
              socket.write('535-5.7.8 Username and Password not accepted.\r\n535 5.7.8 https://support.google.com/mail/?p=BadCredentials\r\n');
            } else {
              socket.write('235 2.7.0 Accepted\r\n');
            }
          } else if (upper.startsWith('MAIL FROM:')) {
            mailFrom = line.slice(10).trim();
            socket.write('250 2.1.0 OK\r\n');
          } else if (upper.startsWith('RCPT TO:')) {
            rcptTo.push(line.slice(8).trim());
            socket.write('250 2.1.5 OK\r\n');
          } else if (upper === 'DATA') {
            inData = true;
            socket.write('354 Go ahead\r\n');
          } else if (upper === 'QUIT') {
            socket.write('221 2.0.0 Bye\r\n');
            socket.end();
          } else {
            socket.write('250 OK\r\n');
          }
        }
      });
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (!addr || typeof addr === 'string') {
        reject(new Error('Failed to bind test SMTP server'));
        return;
      }
      resolve({
        port: addr.port,
        received,
        close: () => new Promise((r) => server.close(() => r())),
      });
    });
  });
}

function makeMockAssetsEnv(overrides: Partial<WorkerEnv> = {}): {
  env: WorkerEnv;
  assetRequests: string[];
} {
  const assetRequests: string[] = [];
  const env: WorkerEnv = {
    ASSETS: {
      fetch: async (input) => {
        const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
        assetRequests.push(urlStr);
        return new Response('<!doctype html><html><body>SPA</body></html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      },
    },
    ...overrides,
  };
  return { env, assetRequests };
}

test('Cloudflare Worker SMTP resolves plain SMTP_FROM display name and Gmail App Password spaces', () => {
  const cfg = resolveEdgeSmtpConfig({
    SMTP_HOST: 'smtp.gmail.com',
    SMTP_PORT: '465',
    SMTP_SECURE: 'true',
    SMTP_USER: 'varosligetimuterem@gmail.com',
    SMTP_PASS: 'abcd efgh ijkl mnop',
    SMTP_FROM: 'Városligeti Nyitott Műterem',
    MAIL_FROM: 'Városligeti Nyitott Műterem',
    INQUIRY_TO_EMAIL: 'varosligetimuterem@gmail.com',
  });
  assert.equal(cfg.configured, true);
  assert.equal(cfg.fromName, 'Városligeti Nyitott Műterem');
  assert.equal(cfg.fromAddress, 'varosligetimuterem@gmail.com');
  assert.equal(cfg.recipient, 'varosligetimuterem@gmail.com');
  assert.equal(cfg.smtp?.port, 465);
  assert.equal(cfg.smtp?.secure, true);
  assert.equal(cfg.smtp?.pass, 'abcdefghijklmnop');
});

test('Cloudflare Worker handles /api/health, POST /api/inquiry, unknown /api/*, /koszonom noindex, and env.ASSETS fallback', async () => {
  const smtpOk = await startEdgeTestSmtpServer();
  const smtpBad = await startEdgeTestSmtpServer({ rejectAuth: true });
  const connector = createNodeTcpConnector();

  try {
    const { env, assetRequests } = makeMockAssetsEnv({
      SMTP_HOST: '127.0.0.1',
      SMTP_PORT: String(smtpOk.port),
      SMTP_SECURE: 'false',
      SMTP_USER: 'varosligetimuterem@gmail.com',
      SMTP_PASS: 'test-worker-secret-pass',
      SMTP_FROM: 'Városligeti Nyitott Műterem',
      INQUIRY_TO_EMAIL: 'varosligetimuterem@gmail.com',
    });

    // 1. GET /api/health returns real JSON and never falls back to index.html
    const healthRes = await handleWorkerRequest(
      new Request('https://varosligetimuterem.hu/api/health?verify=1'),
      env,
      { connector }
    );
    assert.equal(healthRes.status, 200);
    assert.ok((healthRes.headers.get('content-type') || '').includes('application/json'));
    const healthJson = (await healthRes.json()) as Record<string, unknown>;
    assert.equal(healthJson.ok, true);
    assert.equal(healthJson.service, 'varosligeti-inquiry-worker');
    assert.equal(healthJson.runtime, 'cloudflare-workers');
    assert.equal(healthJson.mailConfigured, true);
    assert.equal(healthJson.smtpVerified, true);
    assert.equal(JSON.stringify(healthJson).includes('test-worker-secret-pass'), false);

    // 2. POST /api/inquiry delivers email via SMTP and returns 200 JSON (no cookie/token gate)
    const inquiryRes = await handleWorkerRequest(
      new Request('https://varosligetimuterem.hu/api/inquiry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'fetch',
        },
        body: JSON.stringify({
          name: 'Szabó Éva',
          email: 'eva.szabo@example.com',
          message: 'Érdeklődöm a felnőtt rajztanfolyamról.',
          lang: 'hu',
          source: 'service-landing',
          serviceName: 'Rajztanfolyam felnőtteknek',
          pagePath: '/rajztanfolyam-felnotteknek/',
          formLoadedAt: Date.now() - 5000,
        }),
      }),
      env,
      { connector }
    );
    assert.equal(inquiryRes.status, 200);
    assert.equal(inquiryRes.headers.get('set-cookie'), null);
    const inquiryJson = (await inquiryRes.json()) as Record<string, unknown>;
    assert.equal(inquiryJson.ok, true);
    assert.equal(inquiryJson.emailDelivered, true);
    assert.equal(typeof inquiryJson.inquiryId, 'string');
    assert.equal(smtpOk.received.length, 1);
    assert.equal(smtpOk.received[0].mailFrom, '<varosligetimuterem@gmail.com>');
    assert.deepEqual(smtpOk.received[0].rcptTo, ['<varosligetimuterem@gmail.com>']);
    assert.ok(smtpOk.received[0].rawData.includes('eva.szabo@example.com'));

    // 3. Failed SMTP auth returns 502 with emailDelivered: false and scrubs secret
    const { env: badEnv } = makeMockAssetsEnv({
      SMTP_HOST: '127.0.0.1',
      SMTP_PORT: String(smtpBad.port),
      SMTP_SECURE: 'false',
      SMTP_USER: 'varosligetimuterem@gmail.com',
      SMTP_PASS: 'super-secret-bad-pass',
      SMTP_FROM: 'Városligeti Nyitott Műterem',
      INQUIRY_TO_EMAIL: 'varosligetimuterem@gmail.com',
    });
    const verifyBad = await verifyEdgeSmtp(badEnv, { connector });
    assert.equal(verifyBad.ok, false);
    assert.equal(verifyBad.code, 'EAUTH');
    assert.equal(verifyBad.responseCode, 535);
    assert.equal(verifyBad.diagnostic.includes('super-secret-bad-pass'), false);

    const failPost = await handleWorkerRequest(
      new Request('https://varosligetimuterem.hu/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'fetch' },
        body: JSON.stringify({
          name: 'Teszt',
          email: 'teszt@example.com',
          message: 'Próba üzenet',
          lang: 'hu',
          source: 'erdeklodes',
          formLoadedAt: Date.now() - 5000,
        }),
      }),
      badEnv,
      { connector }
    );
    assert.equal(failPost.status, 502);
    const failJson = (await failPost.json()) as Record<string, unknown>;
    assert.equal(failJson.ok, false);
    assert.equal(failJson.emailDelivered, false);

    // 4. Unknown /api/* returns JSON 404 and GET /api/inquiry returns JSON 405 (never HTML)
    const unknownApi = await handleWorkerRequest(
      new Request('https://varosligetimuterem.hu/api/does-not-exist'),
      env,
      { connector }
    );
    assert.equal(unknownApi.status, 404);
    assert.ok((unknownApi.headers.get('content-type') || '').includes('application/json'));

    const getInquiry = await handleWorkerRequest(
      new Request('https://varosligetimuterem.hu/api/inquiry'),
      env,
      { connector }
    );
    assert.equal(getInquiry.status, 405);
    assert.ok((getInquiry.headers.get('content-type') || '').includes('application/json'));

    // 5. /koszonom and /koszonom/ are normally accessible (200) via ASSETS with X-Robots-Tag: noindex, nofollow
    const koszonomRes = await handleWorkerRequest(
      new Request('https://varosligetimuterem.hu/koszonom/'),
      env,
      { connector }
    );
    assert.equal(koszonomRes.status, 200);
    assert.equal(koszonomRes.headers.get('x-robots-tag'), 'noindex, nofollow');

    // 6. Regular site pages pass through to env.ASSETS.fetch(request)
    const homeRes = await handleWorkerRequest(
      new Request('https://varosligetimuterem.hu/varga-zsofia-2/'),
      env,
      { connector }
    );
    assert.equal(homeRes.status, 200);
    assert.ok(assetRequests.includes('https://varosligetimuterem.hu/varga-zsofia-2/'));

    // Direct sendEdgeSmtpEmail check with dot-stuffed line
    const directSend = await sendEdgeSmtpEmail(
      {
        id: 'inq_dot_1',
        name: 'Teszt Elek',
        email: 'elek@example.com',
        message: 'Első sor\n.Ponttal kezdődő sor',
        lang: 'hu',
        source: 'erdeklodes',
        createdAt: '2026-12-03T12:00:00.000Z',
      },
      env,
      { connector }
    );
    assert.equal(directSend.ok, true);
  } finally {
    await smtpOk.close();
    await smtpBad.close();
  }
});

test('wrangler.jsonc and worker/ modules are properly configured with zero hardcoded secrets or Node-only imports', () => {
  const wranglerRaw = fs.readFileSync(path.join(process.cwd(), 'wrangler.jsonc'), 'utf8');
  const cfg = JSON.parse(wranglerRaw) as {
    name: string;
    main: string;
    keep_vars: boolean;
    assets: {
      directory: string;
      binding: string;
      not_found_handling: string;
      run_worker_first: string[];
    };
    vars: Record<string, string>;
  };

  assert.equal(cfg.name, 'varosligetimuterem');
  assert.equal(cfg.main, 'worker/index.ts');
  assert.equal(cfg.keep_vars, true);
  assert.equal(cfg.assets.directory, './dist');
  assert.equal(cfg.assets.binding, 'ASSETS');
  assert.equal(cfg.assets.not_found_handling, 'single-page-application');
  assert.ok(cfg.assets.run_worker_first.includes('/api/*'));
  assert.ok(cfg.assets.run_worker_first.includes('/szolgaltatasok/'));
  assert.ok(cfg.assets.run_worker_first.includes('/bemutatkozas/szolgaltatasok/'));
  assert.equal('SMTP_PASS' in cfg.vars, false, 'SMTP_PASS must never be in wrangler.jsonc');

  const workerFiles = [
    'worker/index.ts',
    'worker/handler.ts',
    'worker/smtpClient.ts',
    'worker/inquiryValidation.ts',
    'worker/types.ts',
  ];
  for (const rel of workerFiles) {
    const src = fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
    assert.equal(/from\s+['"]node:/.test(src), false, `Found node: import in ${rel}`);
    assert.equal(/from\s+['"]nodemailer['"]/.test(src), false, `Found nodemailer import in ${rel}`);
    assert.equal(/resend/i.test(src), false, `Found Resend reference in ${rel}`);
    assert.equal(/THANK_YOU_SECRET/.test(src), false, `Found THANK_YOU_SECRET in ${rel}`);
    assert.equal(/process\.env/.test(src), false, `Found process.env in ${rel}`);
  }
});

test('Cloudflare Worker 301-redirects legacy /szolgaltatasok/ URLs to /foglalkozasok/ and sitemap.xml lists /foglalkozasok/', async () => {
  const { env, assetRequests } = makeMockAssetsEnv();
  const connector = createNodeTcpConnector();

  for (const oldPath of [
    '/szolgaltatasok',
    '/szolgaltatasok/',
    '/bemutatkozas/szolgaltatasok',
    '/bemutatkozas/szolgaltatasok/',
  ]) {
    const res = await handleWorkerRequest(
      new Request(`https://varosligetimuterem.hu${oldPath}?utm_source=test`),
      env,
      { connector }
    );
    assert.equal(res.status, 301, `Expected 301 for ${oldPath}`);
    assert.equal(
      res.headers.get('location'),
      'https://varosligetimuterem.hu/foglalkozasok/?utm_source=test'
    );
  }

  const newRes = await handleWorkerRequest(
    new Request('https://varosligetimuterem.hu/foglalkozasok/'),
    env,
    { connector }
  );
  assert.equal(newRes.status, 200);
  assert.ok(assetRequests.includes('https://varosligetimuterem.hu/foglalkozasok/'));

  const sitemap = fs.readFileSync(path.join(process.cwd(), 'public/sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes('<loc>https://varosligetimuterem.hu/foglalkozasok/</loc>'));
  assert.equal(sitemap.includes('/szolgaltatasok/'), false);
  assert.equal(sitemap.includes('/koszonom/'), false);
  assert.equal(sitemap.includes('/covid/'), false);
});

test('ThankYouPage includes exact Hungarian copy, home CTA, and no token gate', () => {
  const content = fs.readFileSync(
    path.join(process.cwd(), 'src/components/ThankYouPage.tsx'),
    'utf8'
  );
  assert.ok(content.includes('Köszönjük az érdeklődésed!'));
  assert.ok(
    content.includes(
      'Üzeneted sikeresen megérkezett hozzánk. Köszönjük, hogy felvetted velünk'
    )
  );
  assert.ok(content.includes('Vissza a főoldalra'));
  assert.equal(content.includes('/api/thank-you-access'), false);
});
