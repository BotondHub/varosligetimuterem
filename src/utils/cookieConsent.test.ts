import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COOKIE_CONSENT_STORAGE_KEY,
  COOKIE_CONSENT_VERSION,
  clearCookieConsentForTests,
  hasMarketingConsent,
  hasStatisticsConsent,
  readCookieConsent,
  saveCookieConsent,
  subscribeCookieConsent,
  type CookieConsentRecord,
  type StorageLike,
} from './cookieConsent.ts';

function createMemoryStorage(): StorageLike & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
}

test('new visitor starts with null consent and default-deny for optional categories', () => {
  const storage = createMemoryStorage();
  clearCookieConsentForTests(storage);

  assert.equal(readCookieConsent(storage), null);
  assert.equal(hasStatisticsConsent(storage), false);
  assert.equal(hasMarketingConsent(storage), false);
});

test('saveCookieConsent persists versioned timestamped consent record and notifies subscribers', () => {
  const storage = createMemoryStorage();
  clearCookieConsentForTests(storage);

  const notifications: Array<CookieConsentRecord | null> = [];
  const unsubscribe = subscribeCookieConsent((rec) => notifications.push(rec));

  const fixedDate = new Date('2026-12-09T10:30:00.000Z');
  const saved = saveCookieConsent(
    { statistics: true, marketing: true },
    { storage, now: () => fixedDate }
  );

  assert.equal(saved.version, COOKIE_CONSENT_VERSION);
  assert.equal(saved.updatedAt, '2026-12-09T10:30:00.000Z');
  assert.deepEqual(saved.categories, {
    necessary: true,
    statistics: true,
    marketing: true,
  });

  const reloaded = readCookieConsent(storage);
  assert.deepEqual(reloaded, saved);
  assert.equal(hasStatisticsConsent(storage), true);
  assert.equal(hasMarketingConsent(storage), true);
  assert.equal(notifications.length, 1);

  // Revoke optional categories ("Csak szükséges sütik")
  const revoked = saveCookieConsent(
    { statistics: false, marketing: false },
    { storage, now: () => new Date('2026-12-09T10:35:00.000Z') }
  );
  assert.deepEqual(revoked.categories, {
    necessary: true,
    statistics: false,
    marketing: false,
  });
  assert.equal(hasStatisticsConsent(storage), false);
  assert.equal(hasMarketingConsent(storage), false);
  assert.equal(notifications.length, 2);

  unsubscribe();
});

test('outdated consent version or malformed JSON is rejected safely as null', () => {
  const storage = createMemoryStorage();
  clearCookieConsentForTests(storage);

  storage.setItem(
    COOKIE_CONSENT_STORAGE_KEY,
    JSON.stringify({
      version: '0.9.0',
      updatedAt: '2025-01-01T00:00:00.000Z',
      categories: { necessary: true, statistics: true, marketing: true },
    })
  );
  assert.equal(readCookieConsent(storage), null);
  assert.equal(hasMarketingConsent(storage), false);

  storage.setItem(COOKIE_CONSENT_STORAGE_KEY, '{broken-json');
  assert.equal(readCookieConsent(storage), null);
});
