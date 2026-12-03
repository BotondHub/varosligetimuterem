import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { LANDING_PAGES } from '../data/landingPages';
import {
  INQUIRY_RECIPIENT_EMAIL,
  SlidingWindowRateLimiter,
  buildInquiryEmailContent,
  resolveMailTransportConfig,
  sendInquiryEmail,
  validateAndNormalizeInquiryPayload,
  verifySmtpTransport,
  type NormalizedInquiry,
} from './inquiryMailer';

function startMockSmtpServer(): Promise<{
  port: number;
  received: Array<{ rcptTo: string[]; mailFrom: string; rawData: string }>;
  close: () => Promise<void>;
}> {
  return new Promise((resolve, reject) => {
    const received: Array<{ rcptTo: string[]; mailFrom: string; rawData: string }> = [];
    const server = net.createServer((socket) => {
      let inData = false;
      let buffer = '';
      let currentMailFrom = '';
      let currentRcptTo: string[] = [];
      let rawData = '';

      socket.write('220 localhost ESMTP TestServer\r\n');

      socket.on('data', (chunk) => {
        buffer += chunk.toString('utf8');
        while (true) {
          const idx = buffer.indexOf('\r\n');
          if (idx === -1) break;
          const line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 2);

          if (inData) {
            if (line === '.') {
              inData = false;
              received.push({
                mailFrom: currentMailFrom,
                rcptTo: [...currentRcptTo],
                rawData,
              });
              currentMailFrom = '';
              currentRcptTo = [];
              rawData = '';
              socket.write('250 2.0.0 OK queued\r\n');
            } else {
              rawData += line + '\r\n';
            }
            continue;
          }

          const upper = line.toUpperCase();
          if (upper.startsWith('EHLO') || upper.startsWith('HELO')) {
            socket.write('250-localhost\r\n250 AUTH PLAIN LOGIN\r\n');
          } else if (upper.startsWith('AUTH PLAIN')) {
            socket.write('235 2.7.0 Authentication successful\r\n');
          } else if (upper.startsWith('AUTH LOGIN')) {
            socket.write('334 VXNlcm5hbWU6\r\n');
          } else if (upper.startsWith('MAIL FROM:')) {
            currentMailFrom = line.slice(10).trim();
            socket.write('250 2.1.0 OK\r\n');
          } else if (upper.startsWith('RCPT TO:')) {
            currentRcptTo.push(line.slice(8).trim());
            socket.write('250 2.1.5 OK\r\n');
          } else if (upper === 'DATA') {
            inData = true;
            socket.write('354 End data with <CR><LF>.<CR><LF>\r\n');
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
        close: () => new Promise((res) => server.close(() => res())),
      });
    });
  });
}

test('validateAndNormalizeInquiryPayload rejects invalid email, empty message, honeypot spam, and robotic fast submits', () => {
  const missingEmail = validateAndNormalizeInquiryPayload({
    name: 'Teszt Anna',
    email: 'invalid-email',
    message: 'Érdeklődöm',
  });
  assert.equal(missingEmail.ok, false);
  if (!missingEmail.ok) {
    assert.equal(missingEmail.code, 'VALIDATION_ERROR');
    assert.ok(missingEmail.fieldErrors?.email);
  }

  const emptyMessage = validateAndNormalizeInquiryPayload({
    name: 'Teszt Anna',
    email: 'anna@example.com',
    message: '   ',
  });
  assert.equal(emptyMessage.ok, false);
  if (!emptyMessage.ok) {
    assert.equal(emptyMessage.code, 'VALIDATION_ERROR');
    assert.ok(emptyMessage.fieldErrors?.message);
  }

  const honeypotHit = validateAndNormalizeInquiryPayload({
    name: 'Bot',
    email: 'bot@example.com',
    message: 'Buy links',
    website: 'https://spam.example',
  });
  assert.equal(honeypotHit.ok, false);
  if (!honeypotHit.ok) {
    assert.equal(honeypotHit.code, 'SPAM_DETECTED');
  }

  const tooFast = validateAndNormalizeInquiryPayload(
    {
      name: 'Fast Bot',
      email: 'bot@example.com',
      message: 'Hello',
      formLoadedAt: 100_000,
    },
    { nowMs: 100_400, minFormDwellMs: 1200 }
  );
  assert.equal(tooFast.ok, false);
  if (!tooFast.ok) {
    assert.equal(tooFast.code, 'SPAM_DETECTED');
  }
});

test('buildInquiryEmailContent strips CRLF header injection, escapes HTML, sets Reply-To, and targets varosligetimuterem@gmail.com', () => {
  const inquiry: NormalizedInquiry = {
    id: 'inq_test_1',
    name: 'Kovács <script>alert(1)</script> Béla',
    email: 'bela@example.com',
    phone: '+36 30 123 4567',
    message: 'Szia!\nSzeretnék jönni csütörtökön <b>rajzolni</b>.',
    lang: 'hu',
    source: 'service-landing',
    serviceName: 'Művészetterápia Budapest',
    pagePath: '/muveszetterapia-budapest/',
    pageUrl: 'https://varosligetimuterem.hu/muveszetterapia-budapest/',
    extraFields: { Alkalom: 'Csütörtök délután' },
    createdAt: '2026-12-03T10:30:00.000Z',
  };

  const mail = buildInquiryEmailContent(inquiry);
  assert.equal(mail.to, INQUIRY_RECIPIENT_EMAIL);
  assert.equal(mail.to, 'varosligetimuterem@gmail.com');
  assert.ok(mail.replyTo.includes('bela@example.com'));
  assert.equal(/[\r\n]/.test(mail.subject), false);
  assert.equal(/[\r\n]/.test(mail.replyTo), false);
  assert.ok(mail.html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.equal(mail.html.includes('<script>'), false);
  assert.ok(mail.html.includes('+36 30 123 4567'));
  assert.ok(mail.html.includes('Művészetterápia Budapest'));
  assert.ok(mail.html.includes('Csütörtök délután'));
  assert.ok(mail.text.includes('Művészetterápia Budapest'));
  assert.ok(mail.text.includes('Europe/Budapest'));
});

test('resolveMailTransportConfig uses exclusively the 8 SMTP variables and reports exact missing SMTP fields', async () => {
  const emptyConfig = resolveMailTransportConfig({});
  assert.equal(emptyConfig.configured, false);
  assert.equal(emptyConfig.provider, 'none');
  assert.deepEqual(emptyConfig.missingFields, ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS']);
  assert.equal(emptyConfig.recipient, 'varosligetimuterem@gmail.com');

  const partialConfig = resolveMailTransportConfig({
    SMTP_HOST: 'smtp.gmail.com',
    SMTP_USER: 'varosligetimuterem@gmail.com',
  });
  assert.equal(partialConfig.configured, false);
  assert.deepEqual(partialConfig.missingFields, ['SMTP_PASS']);

  const mailResult = await sendInquiryEmail(
    {
      id: 'inq_unconf',
      name: 'Anna',
      email: 'anna@example.com',
      message: 'Teszt üzenet',
      lang: 'hu',
      source: 'erdeklodes',
      createdAt: new Date().toISOString(),
    },
    { env: { SMTP_HOST: 'smtp.gmail.com', SMTP_USER: 'varosligetimuterem@gmail.com' } }
  );
  assert.equal(mailResult.ok, false);
  if (!mailResult.ok) {
    assert.equal(mailResult.code, 'MAIL_NOT_CONFIGURED');
    assert.deepEqual(mailResult.missingFields, ['SMTP_PASS']);
    assert.ok(mailResult.diagnostic.includes('SMTP_PASS'));
  }

  // Full Gmail SMTP configuration works with zero other providers/keys
  const fullConfig = resolveMailTransportConfig({
    SMTP_HOST: 'smtp.gmail.com',
    SMTP_PORT: '465',
    SMTP_SECURE: 'true',
    SMTP_USER: 'varosligetimuterem@gmail.com',
    SMTP_PASS: 'app-password-value',
    SMTP_FROM: '"Városligeti Nyitott Műterem" <varosligetimuterem@gmail.com>',
    MAIL_FROM: 'fallback@example.com',
    INQUIRY_TO_EMAIL: 'varosligetimuterem@gmail.com',
  });
  assert.equal(fullConfig.configured, true);
  assert.equal(fullConfig.provider, 'smtp');
  assert.equal(fullConfig.recipient, 'varosligetimuterem@gmail.com');
  assert.equal(fullConfig.from, '"Városligeti Nyitott Műterem" <varosligetimuterem@gmail.com>');
  assert.equal(fullConfig.smtp?.host, 'smtp.gmail.com');
  assert.equal(fullConfig.smtp?.port, 465);
  assert.equal(fullConfig.smtp?.secure, true);

  // MAIL_FROM fallback when SMTP_FROM is empty
  const mailFromFallback = resolveMailTransportConfig({
    SMTP_HOST: 'smtp.gmail.com',
    SMTP_USER: 'varosligetimuterem@gmail.com',
    SMTP_PASS: 'app-password-value',
    MAIL_FROM: 'Városligeti Nyitott Műterem <varosligetimuterem@gmail.com>',
  });
  assert.equal(mailFromFallback.configured, true);
  assert.equal(mailFromFallback.from, 'Városligeti Nyitott Műterem <varosligetimuterem@gmail.com>');

  // Default Gmail sender when both SMTP_FROM and MAIL_FROM are empty
  const defaultFrom = resolveMailTransportConfig({
    SMTP_HOST: 'smtp.gmail.com',
    SMTP_USER: 'varosligetimuterem@gmail.com',
    SMTP_PASS: 'app-password-value',
  });
  assert.equal(defaultFrom.configured, true);
  assert.equal(defaultFrom.from, '"Városligeti Nyitott Műterem" <varosligetimuterem@gmail.com>');
});

test('.env.example and mailer code contain zero Resend references', () => {
  const envExample = fs.readFileSync(path.join(process.cwd(), '.env.example'), 'utf8');
  const mailerCode = fs.readFileSync(path.join(process.cwd(), 'src/server/inquiryMailer.ts'), 'utf8');
  assert.equal(/resend/i.test(envExample), false);
  assert.equal(/resend/i.test(mailerCode), false);
  for (const key of [
    'SMTP_HOST',
    'SMTP_PORT',
    'SMTP_SECURE',
    'SMTP_USER',
    'SMTP_PASS',
    'SMTP_FROM',
    'MAIL_FROM',
    'INQUIRY_TO_EMAIL',
  ]) {
    assert.ok(envExample.includes(`${key}=`), `Missing ${key} in .env.example`);
  }
});

test('all 32 website forms deliver real SMTP emails to varosligetimuterem@gmail.com over TCP SMTP', async () => {
  const smtp = await startMockSmtpServer();
  try {
    const smtpEnv: NodeJS.ProcessEnv = {
      SMTP_HOST: '127.0.0.1',
      SMTP_PORT: String(smtp.port),
      SMTP_SECURE: 'false',
      SMTP_USER: 'varosligetimuterem@gmail.com',
      SMTP_PASS: 'test-app-password',
      INQUIRY_TO_EMAIL: 'varosligetimuterem@gmail.com',
    };

    const all32Forms: Array<{
      source: string;
      lang: 'hu' | 'en';
      serviceName?: string;
      pagePath: string;
    }> = [
      { source: 'erdeklodes', lang: 'hu', pagePath: '/erdeklodes/' },
      { source: 'interested-en', lang: 'en', pagePath: '/en/interested/' },
      { source: 'arak-elerhetosegek', lang: 'hu', pagePath: '/arak-elerhetosegek/' },
      { source: 'prices-contact-en', lang: 'en', pagePath: '/en/prices-contact/' },
      ...LANDING_PAGES.map((lp) => ({
        source: 'service-landing',
        lang: 'hu' as const,
        serviceName: lp.serviceName,
        pagePath: lp.path,
      })),
    ];

    assert.equal(all32Forms.length, 32);

    for (let i = 0; i < all32Forms.length; i++) {
      const f = all32Forms[i];
      const validation = validateAndNormalizeInquiryPayload(
        {
          name: `Teszt Érdeklődő ${i + 1}`,
          email: `teszt${i + 1}@example.com`,
          message: `Teszt érdeklődés a(z) ${f.serviceName || f.source} űrlapról.`,
          lang: f.lang,
          source: f.source,
          serviceName: f.serviceName,
          pagePath: f.pagePath,
          website: '',
          formLoadedAt: Date.now() - 5000,
        },
        { nowMs: Date.now() }
      );
      assert.equal(validation.ok, true, `Validation failed for ${f.pagePath}`);
      if (!validation.ok) continue;

      const sendRes = await sendInquiryEmail(
        {
          id: `inq_all32_${i + 1}`,
          ...validation.data,
          createdAt: new Date().toISOString(),
        },
        { env: smtpEnv }
      );
      assert.equal(sendRes.ok, true, `SMTP send failed for ${f.pagePath}`);
    }

    assert.equal(smtp.received.length, 32);
    for (let i = 0; i < 32; i++) {
      const msg = smtp.received[i];
      assert.ok(
        msg.rcptTo.some((r) => r.includes('varosligetimuterem@gmail.com')),
        `Missing varosligetimuterem@gmail.com recipient on form #${i + 1}`
      );
      assert.ok(
        msg.rawData.includes(`teszt${i + 1}@example.com`),
        `Missing Reply-To / sender email on form #${i + 1}`
      );
    }
  } finally {
    await smtp.close();
  }
});

test('SlidingWindowRateLimiter enforces per-IP threshold and resets after window', () => {
  const limiter = new SlidingWindowRateLimiter(3, 60_000);
  assert.equal(limiter.check('1.2.3.4', 1000).allowed, true);
  assert.equal(limiter.check('1.2.3.4', 2000).allowed, true);
  assert.equal(limiter.check('1.2.3.4', 3000).allowed, true);
  const blocked = limiter.check('1.2.3.4', 4000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 57);
  assert.equal(limiter.check('5.6.7.8', 4000).allowed, true);
  assert.equal(limiter.check('1.2.3.4', 62_000).allowed, true);
});

test('resolveMailTransportConfig normalizes outer quotes and 16-char Gmail App Password spaces', () => {
  const cfg = resolveMailTransportConfig({
    SMTP_HOST: '"smtp.gmail.com"',
    SMTP_PORT: '"465"',
    SMTP_SECURE: '"true"',
    SMTP_USER: '"varosligetimuterem@gmail.com"',
    SMTP_PASS: '"abcd efgh ijkl mnop"',
    SMTP_FROM: '"Városligeti Nyitott Műterem <varosligetimuterem@gmail.com>"',
    INQUIRY_TO_EMAIL: '"varosligetimuterem@gmail.com"',
  });
  assert.equal(cfg.configured, true);
  assert.equal(cfg.smtp?.host, 'smtp.gmail.com');
  assert.equal(cfg.smtp?.port, 465);
  assert.equal(cfg.smtp?.secure, true);
  assert.equal(cfg.smtp?.pass, 'abcdefghijklmnop');
  assert.equal(cfg.from, 'Városligeti Nyitott Műterem <varosligetimuterem@gmail.com>');
});

test('verifySmtpTransport validates live TCP SMTP handshake and redacts secrets on errors', async () => {
  const unconfigured = await verifySmtpTransport({ env: {} });
  assert.equal(unconfigured.ok, false);
  assert.equal(unconfigured.code, 'MAIL_NOT_CONFIGURED');

  const smtp = await startMockSmtpServer();
  try {
    const okRes = await verifySmtpTransport({
      env: {
        SMTP_HOST: '127.0.0.1',
        SMTP_PORT: String(smtp.port),
        SMTP_SECURE: 'false',
        SMTP_USER: 'varosligetimuterem@gmail.com',
        SMTP_PASS: 'test-secret-token',
      },
    });
    assert.equal(okRes.ok, true);
    assert.equal(okRes.configured, true);
    assert.equal(okRes.host, '127.0.0.1');
  } finally {
    await smtp.close();
  }

  const fakeSecret = 'supersecretapppass';
  const authErrRes = await verifySmtpTransport({
    env: {
      SMTP_HOST: 'smtp.gmail.com',
      SMTP_PORT: '465',
      SMTP_SECURE: 'true',
      SMTP_USER: 'varosligetimuterem@gmail.com',
      SMTP_PASS: fakeSecret,
    },
    createSmtpTransport: (() => ({
      verify: async () => {
        const err = new Error(`Invalid credentials for ${fakeSecret}`) as Error & {
          code?: string;
          responseCode?: number;
          command?: string;
        };
        err.code = 'EAUTH';
        err.responseCode = 535;
        err.command = 'AUTH PLAIN';
        throw err;
      },
    })) as unknown as typeof import('nodemailer').createTransport,
  });
  assert.equal(authErrRes.ok, false);
  assert.equal(authErrRes.code, 'EAUTH');
  assert.equal(authErrRes.responseCode, 535);
  assert.equal(authErrRes.command, 'AUTH PLAIN');
  assert.equal(authErrRes.diagnostic.includes(fakeSecret), false);
  assert.ok(authErrRes.diagnostic.includes('[REDACTED]'));
});
