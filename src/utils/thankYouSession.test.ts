import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  THANK_YOU_COOKIE_NAME,
  ThankYouSessionStore,
  extractThankYouTokenFromRequest,
  formatThankYouSetCookie,
  parseCookieValue,
} from './thankYouSession';

test('ThankYouSessionStore creates unique tokens, verifies valid sessions, and expires old ones', () => {
  const store = new ThankYouSessionStore(1000);
  const now = 10_000;

  const sessionA = store.createSession(
    { inquiryId: 'inq_1', serviceName: 'Rajztanfolyam', lang: 'hu' },
    now
  );
  const sessionB = store.createSession(
    { inquiryId: 'inq_2', lang: 'en' },
    now
  );

  assert.notEqual(sessionA.token, sessionB.token);
  assert.ok(sessionA.token.length >= 32);

  const verifiedA = store.verifyToken(sessionA.token, now + 500);
  assert.ok(verifiedA);
  assert.equal(verifiedA.inquiryId, 'inq_1');
  assert.equal(verifiedA.serviceName, 'Rajztanfolyam');
  assert.equal(verifiedA.lang, 'hu');

  assert.equal(store.verifyToken('', now + 500), null);
  assert.equal(store.verifyToken('invalid_token', now + 500), null);
  assert.equal(store.verifyToken(null, now + 500), null);

  // Expired at now + 1000
  assert.equal(store.verifyToken(sessionA.token, now + 1000), null);
  // Session B pruned when creating a new session after TTL
  store.createSession({ inquiryId: 'inq_3', lang: 'hu' }, now + 1500);
  assert.equal(store.verifyToken(sessionB.token, now + 1500), null);
});

test('parseCookieValue extracts URL-decoded cookie values safely', () => {
  const header = `foo=bar; ${THANK_YOU_COOKIE_NAME}=abc%20123; theme=light`;
  assert.equal(parseCookieValue(header, THANK_YOU_COOKIE_NAME), 'abc 123');
  assert.equal(parseCookieValue(header, 'missing'), undefined);
  assert.equal(parseCookieValue(undefined, THANK_YOU_COOKIE_NAME), undefined);
});

test('extractThankYouTokenFromRequest prioritizes Bearer header over cookie fallback', () => {
  assert.equal(
    extractThankYouTokenFromRequest({
      authorization: 'Bearer token_from_header',
      cookie: `${THANK_YOU_COOKIE_NAME}=token_from_cookie`,
    }),
    'token_from_header'
  );

  assert.equal(
    extractThankYouTokenFromRequest({
      cookie: `other=1; ${THANK_YOU_COOKIE_NAME}=token_from_cookie`,
    }),
    'token_from_cookie'
  );

  assert.equal(extractThankYouTokenFromRequest({}), undefined);
});

test('formatThankYouSetCookie includes iframe-compatible HttpOnly security attributes', () => {
  const header = formatThankYouSetCookie('tok_xyz', 900_000);
  assert.ok(header.includes(`${THANK_YOU_COOKIE_NAME}=tok_xyz`));
  assert.ok(header.includes('HttpOnly'));
  assert.ok(header.includes('Secure'));
  assert.ok(header.includes('SameSite=None'));
  assert.ok(header.includes('Partitioned'));
  assert.ok(header.includes('Max-Age=900'));
});

test('ThankYouPage includes exact required Hungarian copy and home CTA', () => {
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
});
