import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  COOKIE_CONSENT_STORAGE_KEY,
  COOKIE_CONSENT_VERSION,
} from './cookieConsent.ts';
import {
  DEFAULT_GOOGLE_CONSENT_STATE,
  mapCookieCategoriesToGoogleConsent,
  updateGoogleConsentMode,
  type GoogleConsentState,
  type GoogleConsentWindow,
} from './googleConsent.ts';

function executeIndexHeadScripts(storedConsentRaw: string | null) {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');

  // Verify single Google tag script and single dataLayer/gtag definition
  assert.equal(
    (html.match(/https:\/\/www\.googletagmanager\.com\/gtm\.js\?id=AW-954747343/g) ?? []).length,
    1
  );
  assert.equal((html.match(/window\.dataLayer\s*=/g) ?? []).length, 1);
  assert.equal((html.match(/function\s+gtag\s*\(/g) ?? []).length, 1);
  assert.equal((html.match(/gtag\('config',\s*'AW-954747343'\)/g) ?? []).length, 1);

  // Verify consent default script appears strictly BEFORE gtm.js and gtag('config')
  const consentDefaultIdx = html.indexOf("gtag('consent', 'default'");
  const gtmScriptIdx = html.indexOf('https://www.googletagmanager.com/gtm.js?id=AW-954747343');
  const gtagConfigIdx = html.indexOf("gtag('config', 'AW-954747343')");
  assert.ok(consentDefaultIdx > 0, 'Expected gtag consent default in index.html');
  assert.ok(consentDefaultIdx < gtmScriptIdx, 'Consent default must precede gtm.js');
  assert.ok(gtmScriptIdx < gtagConfigIdx, 'gtm.js must precede gtag config');

  // Extract inline scripts inside <head> (excluding external async src scripts)
  const headMatch = html.match(/<head>([\s\S]*?)<\/head>/);
  assert.ok(headMatch);
  const inlineScripts: string[] = [];
  const scriptRegex = /<script>([\s\S]*?)<\/script>/g;
  let match: RegExpExecArray | null;
  while ((match = scriptRegex.exec(headMatch[1])) !== null) {
    inlineScripts.push(match[1]);
  }
  assert.equal(inlineScripts.length, 3, 'Expected consent bootstrap, config, and gtag_report_conversion scripts');

  const dataLayer: unknown[] = [];
  const sandboxWindow: Record<string, unknown> = {
    dataLayer,
    localStorage: {
      getItem: (key: string) => (key === COOKIE_CONSENT_STORAGE_KEY ? storedConsentRaw : null),
    },
  };
  const context = vm.createContext({
    window: sandboxWindow,
    dataLayer,
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  });

  for (const scriptCode of inlineScripts) {
    vm.runInContext(scriptCode, context);
  }

  return dataLayer.map((entry) =>
    Array.from(entry as ArrayLike<unknown>).map((arg) =>
      arg && typeof arg === 'object' && !(arg instanceof Date)
        ? JSON.parse(JSON.stringify(arg))
        : arg
    )
  );
}

test('Google Consent Mode v2 category mapping matches all 4 combinations exactly', () => {
  assert.deepEqual(
    mapCookieCategoriesToGoogleConsent({ statistics: false, marketing: false }),
    DEFAULT_GOOGLE_CONSENT_STATE
  );

  assert.deepEqual(
    mapCookieCategoriesToGoogleConsent({ statistics: true, marketing: false }),
    {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'granted',
    }
  );

  assert.deepEqual(
    mapCookieCategoriesToGoogleConsent({ statistics: false, marketing: true }),
    {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      analytics_storage: 'denied',
    }
  );

  assert.deepEqual(
    mapCookieCategoriesToGoogleConsent({ statistics: true, marketing: true }),
    {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      analytics_storage: 'granted',
    }
  );
});

test('Scenario 12.6.1 & 12.6.2: new visitor and necessary-only keep all 4 defaults denied before config', () => {
  const freshEntries = executeIndexHeadScripts(null);
  assert.equal(freshEntries[0][0], 'consent');
  assert.equal(freshEntries[0][1], 'default');
  assert.deepEqual(freshEntries[0][2], DEFAULT_GOOGLE_CONSENT_STATE);
  assert.equal(freshEntries[1][0], 'js');
  assert.deepEqual(freshEntries[2], ['config', 'AW-954747343']);

  const necessaryOnlyRaw = JSON.stringify({
    version: COOKIE_CONSENT_VERSION,
    updatedAt: '2026-12-09T10:00:00.000Z',
    categories: { necessary: true, statistics: false, marketing: false },
  });
  const necessaryEntries = executeIndexHeadScripts(necessaryOnlyRaw);
  assert.equal(necessaryEntries[0][0], 'consent');
  assert.equal(necessaryEntries[0][1], 'default');
  assert.deepEqual(necessaryEntries[0][2], DEFAULT_GOOGLE_CONSENT_STATE);
  assert.equal(necessaryEntries[1][0], 'js');
  assert.deepEqual(necessaryEntries[2], ['config', 'AW-954747343']);
});

test('Scenario 12.6.3, 12.6.4, 12.6.5: returning visitor restores saved consent BEFORE gtag config AW-954747343', () => {
  // Statistics only
  const statsOnlyEntries = executeIndexHeadScripts(
    JSON.stringify({
      version: COOKIE_CONSENT_VERSION,
      updatedAt: '2026-12-09T10:00:00.000Z',
      categories: { necessary: true, statistics: true, marketing: false },
    })
  );
  assert.equal(statsOnlyEntries[0][1], 'default');
  assert.equal(statsOnlyEntries[1][0], 'consent');
  assert.equal(statsOnlyEntries[1][1], 'update');
  assert.deepEqual(statsOnlyEntries[1][2], {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'granted',
  });
  assert.deepEqual(statsOnlyEntries[3], ['config', 'AW-954747343']);

  // Marketing only
  const marketingOnlyEntries = executeIndexHeadScripts(
    JSON.stringify({
      version: COOKIE_CONSENT_VERSION,
      updatedAt: '2026-12-09T10:00:00.000Z',
      categories: { necessary: true, statistics: false, marketing: true },
    })
  );
  assert.equal(marketingOnlyEntries[1][1], 'update');
  assert.deepEqual(marketingOnlyEntries[1][2], {
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted',
    analytics_storage: 'denied',
  });
  assert.deepEqual(marketingOnlyEntries[3], ['config', 'AW-954747343']);

  // All accepted
  const allAcceptedEntries = executeIndexHeadScripts(
    JSON.stringify({
      version: COOKIE_CONSENT_VERSION,
      updatedAt: '2026-12-09T10:00:00.000Z',
      categories: { necessary: true, statistics: true, marketing: true },
    })
  );
  assert.equal(allAcceptedEntries[1][1], 'update');
  assert.deepEqual(allAcceptedEntries[1][2], {
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted',
    analytics_storage: 'granted',
  });
  assert.deepEqual(allAcceptedEntries[3], ['config', 'AW-954747343']);
});

test('Scenario 12.6.6: updateGoogleConsentMode immediately dispatches partial and full revocations', () => {
  const calls: Array<{ command: string; action: string; params: Partial<GoogleConsentState> }> = [];
  const win: GoogleConsentWindow = {
    gtag: (command, action, params) => {
      calls.push({ command, action, params });
    },
  };

  // Accept all
  updateGoogleConsentMode({ statistics: true, marketing: true }, { win });
  // Revoke marketing only (keep statistics)
  updateGoogleConsentMode({ statistics: true, marketing: false }, { win });
  // Revoke statistics too (all denied)
  updateGoogleConsentMode({ statistics: false, marketing: false }, { win });

  assert.deepEqual(calls, [
    {
      command: 'consent',
      action: 'update',
      params: {
        ad_storage: 'granted',
        ad_user_data: 'granted',
        ad_personalization: 'granted',
        analytics_storage: 'granted',
      },
    },
    {
      command: 'consent',
      action: 'update',
      params: {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'granted',
      },
    },
    {
      command: 'consent',
      action: 'update',
      params: {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied',
      },
    },
  ]);
});

test('Section 12.5 & 12.7: Google Ads and Meta Pixel modules are strictly decoupled and form conversion stays URL-based', () => {
  const phoneCode = fs.readFileSync(
    path.resolve(process.cwd(), 'src/utils/phoneConversion.ts'),
    'utf8'
  );
  const metaCode = fs.readFileSync(
    path.resolve(process.cwd(), 'src/utils/metaPixel.ts'),
    'utf8'
  );
  const googleConsentCode = fs.readFileSync(
    path.resolve(process.cwd(), 'src/utils/googleConsent.ts'),
    'utf8'
  );
  const inquiryFormCode = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/InquiryForm.tsx'),
    'utf8'
  );
  const landingCode = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/ServiceLandingPage.tsx'),
    'utf8'
  );
  const thankYouCode = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/ThankYouPage.tsx'),
    'utf8'
  );

  // Strict module isolation
  assert.equal(/metaPixel|fbq/i.test(phoneCode), false);
  assert.equal(/gtag|AW-954747343|googleConsent/i.test(metaCode), false);
  assert.equal(/metaPixel|fbq/i.test(googleConsentCode), false);

  // No parallel gtag('event', 'conversion') added to forms or thank-you page
  assert.equal(/gtag\s*\(\s*['"]event['"]\s*,\s*['"]conversion['"]/.test(inquiryFormCode), false);
  assert.equal(/gtag\s*\(\s*['"]event['"]\s*,\s*['"]conversion['"]/.test(landingCode), false);
  assert.equal(/gtag\s*\(\s*['"]event['"]\s*,\s*['"]conversion['"]/.test(thankYouCode), false);
});
