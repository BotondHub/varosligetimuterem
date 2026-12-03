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
} from '../../functions/_lib/smtpClient';
import { onRequestGet as healthGet } from '../../functions/api/health';
import { onRequest as koszonomMiddleware } from '../../functions/_middleware';
import type { CloudflarePagesEnv, PagesEventContext } from '../../functions/cloudflare';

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

function makePagesContext(
  request: Request,
  env: CloudflarePagesEnv,
  nextResponse?: Response
): PagesEventContext<CloudflarePagesEnv> {
  return {
    request,
    env,
    params: {},
    waitUntil: () => undefined,
    passThroughOnException: () => undefined,
    next: async () => nextResponse ?? new Response('<html>Thank you SPA</html>', { status: 200, headers: { 'Content-Type': 'text/html' } }),
  };
}

test('Cloudflare edge SMTP resolves plain SMTP_FROM display name and Gmail App Password spaces', () => {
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

test('Cloudflare edge SMTP client verifies, sends full UTF-8 MIME email with Reply-To, and redacts secrets on 535', async () => {
  const smtpOk = await startEdgeTestSmtpServer();
  const smtpBad = await startEdgeTestSmtpServer({ rejectAuth: true });
  const connector = createNodeTcpConnector();

  try {
    const envOk: CloudflarePagesEnv = {
      SMTP_HOST: '127.0.0.1',
      SMTP_PORT: String(smtpOk.port),
      SMTP_SECURE: 'false',
      SMTP_USER: 'varosligetimuterem@gmail.com',
      SMTP_PASS: 'test-cf-secret-pass',
      SMTP_FROM: 'Városligeti Nyitott Műterem',
      INQUIRY_TO_EMAIL: 'varosligetimuterem@gmail.com',
    };

    const verifyOk = await verifyEdgeSmtp(envOk, { connector });
    assert.equal(verifyOk.ok, true);
    assert.equal(verifyOk.configured, true);

    const sendOk = await sendEdgeSmtpEmail(
      {
        id: 'inq_cf_1',
        name: 'Szabó Éva',
        email: 'eva.szabo@example.com',
        phone: '+36 30 555 1234',
        message: 'Üdvözlöm!\n.Egy ponttal kezdődő sor is biztonságos!\nÉrdeklődöm a felnőtt rajztanfolyamról.',
        lang: 'hu',
        source: 'service-landing',
        serviceName: 'Rajztanfolyam felnőtteknek',
        pagePath: '/rajztanfolyam-felnotteknek/',
        pageUrl: 'https://varosligetimuterem.hu/rajztanfolyam-felnotteknek/',
        createdAt: '2026-12-03T12:00:00.000Z',
      },
      envOk,
      { connector }
    );
    assert.equal(sendOk.ok, true);
    assert.equal(smtpOk.received.length, 1);
    const msg = smtpOk.received[0];
    assert.equal(msg.mailFrom, '<varosligetimuterem@gmail.com>');
    assert.deepEqual(msg.rcptTo, ['<varosligetimuterem@gmail.com>']);
    assert.ok(msg.rawData.includes('To: varosligetimuterem@gmail.com'));
    assert.ok(msg.rawData.includes('Reply-To:'));
    assert.ok(msg.rawData.includes('eva.szabo@example.com'));
    assert.ok(msg.rawData.includes('From: =?UTF-8?B?'));
    assert.ok(msg.rawData.includes('<varosligetimuterem@gmail.com>'));

    const envBad: CloudflarePagesEnv = {
      ...envOk,
      SMTP_PORT: String(smtpBad.port),
      SMTP_PASS: 'super-secret-bad-pass',
    };
    const verifyBad = await verifyEdgeSmtp(envBad, { connector });
    assert.equal(verifyBad.ok, false);
    assert.equal(verifyBad.code, 'EAUTH');
    assert.equal(verifyBad.responseCode, 535);
    assert.equal(verifyBad.diagnostic.includes('super-secret-bad-pass'), false);
  } finally {
    await smtpOk.close();
    await smtpBad.close();
  }
});

test('Cloudflare /koszonom middleware allows direct access with noindex and /api/health requires no THANK_YOU_SECRET', async () => {
  const env: CloudflarePagesEnv = {
    SMTP_HOST: 'smtp.gmail.com',
    SMTP_PORT: '465',
    SMTP_SECURE: 'true',
    SMTP_USER: 'varosligetimuterem@gmail.com',
    SMTP_PASS: 'test-smtp-secret-value',
    SMTP_FROM: 'Városligeti Nyitott Műterem',
  };

  // 1. /api/health returns JSON status without secrets or THANK_YOU_SECRET
  const healthRes = await healthGet(
    makePagesContext(new Request('https://varosligetimuterem.hu/api/health'), env)
  );
  assert.equal(healthRes.status, 200);
  const healthJson = (await healthRes.json()) as Record<string, unknown>;
  assert.equal(healthJson.ok, true);
  assert.equal(healthJson.runtime, 'cloudflare-pages');
  assert.equal(healthJson.mailConfigured, true);
  assert.equal('thankYouSecretConfigured' in healthJson, false);
  assert.equal(JSON.stringify(healthJson).includes('test-smtp-secret-value'), false);

  // 2. Direct /koszonom and /koszonom/ are normally accessible (200) with X-Robots-Tag: noindex, nofollow
  const directSlashRes = await koszonomMiddleware(
    makePagesContext(new Request('https://varosligetimuterem.hu/koszonom/'), env)
  );
  assert.equal(directSlashRes.status, 200);
  assert.equal(directSlashRes.headers.get('x-robots-tag'), 'noindex, nofollow');

  const directNoSlashRes = await koszonomMiddleware(
    makePagesContext(new Request('https://varosligetimuterem.hu/koszonom'), env)
  );
  assert.equal(directNoSlashRes.status, 200);
  assert.equal(directNoSlashRes.headers.get('x-robots-tag'), 'noindex, nofollow');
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

test('Cloudflare functions/ directory uses zero Node-only modules, zero Resend references, and zero THANK_YOU_SECRET references', () => {
  const files = [
    'functions/_middleware.ts',
    'functions/api/inquiry.ts',
    'functions/api/health.ts',
    'functions/_lib/smtpClient.ts',
    'functions/_lib/inquiryValidation.ts',
  ];
  for (const rel of files) {
    const src = fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
    assert.equal(/from\s+['"]node:/.test(src), false, `Found node: import in ${rel}`);
    assert.equal(/from\s+['"]nodemailer['"]/.test(src), false, `Found nodemailer import in ${rel}`);
    assert.equal(/resend/i.test(src), false, `Found Resend reference in ${rel}`);
    assert.equal(/THANK_YOU_SECRET/.test(src), false, `Found THANK_YOU_SECRET in ${rel}`);
  }
});
