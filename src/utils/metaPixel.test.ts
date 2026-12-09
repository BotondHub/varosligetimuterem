import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  clearCookieConsentForTests,
  saveCookieConsent,
  type StorageLike,
} from './cookieConsent.ts';
import {
  META_PIXEL_ID,
  META_PIXEL_SCRIPT_SRC,
  createDelegatedMetaContactHandler,
  isMetaPixelInitialized,
  resetMetaPixelStateForTests,
  syncMetaPixelWithConsent,
  trackMetaContact,
  trackMetaLead,
  trackMetaPageView,
  type MetaPixelDocument,
  type MetaPixelWindow,
} from './metaPixel.ts';
import {
  createDelegatedPhoneClickHandler,
  type ClickEventLike,
  type ClickTargetLike,
  type PhoneConversionWindow,
} from './phoneConversion.ts';

function createMockEnv() {
  const store = new Map<string, string>();
  const storage: StorageLike = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };

  const insertedScripts: Array<{ async?: boolean; src?: string }> = [];
  const win: MetaPixelWindow = {
    location: { pathname: '/', search: '' },
  };

  const doc: MetaPixelDocument = {
    createElement: () => ({ async: false, src: '' }) as unknown as HTMLScriptElement,
    getElementsByTagName: () =>
      [
        {
          parentNode: {
            insertBefore: (node: unknown) => {
              insertedScripts.push(node as { async?: boolean; src?: string });
              return node;
            },
          },
        },
      ] as unknown as ArrayLike<Element> & { [index: number]: Element | undefined },
    querySelector: (selector: string) => {
      if (selector.includes(META_PIXEL_SCRIPT_SRC)) {
        return (insertedScripts.find((s) => s.src === META_PIXEL_SCRIPT_SRC) ??
          null) as unknown as Element | null;
      }
      return null;
    },
    head: {
      appendChild: (node: Node) => {
        insertedScripts.push(node as unknown as { async?: boolean; src?: string });
        return node;
      },
    },
  };

  return { storage, win, doc, insertedScripts };
}

test('Scenario 1: new visitor without consent never loads Meta Pixel or sends events', () => {
  const { storage, win, doc, insertedScripts } = createMockEnv();
  resetMetaPixelStateForTests();
  clearCookieConsentForTests(storage);

  const synced = syncMetaPixelWithConsent(false, '/', { win, doc, storage });
  assert.equal(synced, false);
  assert.equal(isMetaPixelInitialized(), false);
  assert.equal(insertedScripts.length, 0);
  assert.equal(win.fbq, undefined);

  assert.equal(trackMetaPageView('/foglalkozasok/', { win, doc, storage }), false);
  assert.equal(
    trackMetaLead({ inquiryId: 'inq-1', source: 'contact' }, { win, doc, storage }),
    false
  );
  assert.equal(
    trackMetaContact({ href: 'tel:+36209461581' }, { win, doc, storage }),
    false
  );
  assert.equal(insertedScripts.length, 0);
});

test('Scenario 2: accepting all cookies loads Pixel 1654272899833970 once and tracks single PageView', () => {
  const { storage, win, doc, insertedScripts } = createMockEnv();
  resetMetaPixelStateForTests();
  clearCookieConsentForTests(storage);

  saveCookieConsent({ statistics: true, marketing: true }, { storage });
  const firstTrack = syncMetaPixelWithConsent(true, '/', { win, doc, storage });

  assert.equal(firstTrack, true);
  assert.equal(isMetaPixelInitialized(), true);
  assert.equal(insertedScripts.length, 1);
  assert.equal(insertedScripts[0].src, META_PIXEL_SCRIPT_SRC);
  assert.equal(insertedScripts[0].async, true);

  assert.ok(win.fbq?.queue);
  assert.deepEqual(win.fbq.queue, [
    ['init', META_PIXEL_ID],
    ['track', 'PageView'],
  ]);

  // Repeated sync or React re-render on same URL must NOT duplicate init or PageView
  assert.equal(syncMetaPixelWithConsent(true, '/', { win, doc, storage }), false);
  assert.equal(trackMetaPageView('/', { win, doc, storage }), false);
  assert.equal(insertedScripts.length, 1);
  assert.equal(win.fbq.queue.length, 2);
});

test('Scenario 3: selecting only necessary cookies never loads Meta Pixel', () => {
  const { storage, win, doc, insertedScripts } = createMockEnv();
  resetMetaPixelStateForTests();
  clearCookieConsentForTests(storage);

  saveCookieConsent({ statistics: false, marketing: false }, { storage });
  syncMetaPixelWithConsent(false, '/', { win, doc, storage });

  assert.equal(isMetaPixelInitialized(), false);
  assert.equal(insertedScripts.length, 0);
  assert.equal(win.fbq, undefined);
});

test('Scenario 4: revoking marketing consent immediately revokes fbq consent and blocks further events', () => {
  const { storage, win, doc } = createMockEnv();
  resetMetaPixelStateForTests();
  clearCookieConsentForTests(storage);

  saveCookieConsent({ statistics: true, marketing: true }, { storage });
  syncMetaPixelWithConsent(true, '/', { win, doc, storage });

  // Visitor withdraws marketing consent via footer Cookie beállítások
  saveCookieConsent({ statistics: true, marketing: false }, { storage });
  syncMetaPixelWithConsent(false, '/', { win, doc, storage });

  assert.deepEqual(win.fbq?.queue, [
    ['init', META_PIXEL_ID],
    ['track', 'PageView'],
    ['consent', 'revoke'],
  ]);

  // Further navigation, form leads, and phone clicks send ZERO Meta events
  assert.equal(trackMetaPageView('/muterem/', { win, doc, storage }), false);
  assert.equal(
    trackMetaLead({ inquiryId: 'inq-revoked', source: 'service-landing' }, { win, doc, storage }),
    false
  );
  assert.equal(
    trackMetaContact({ href: 'tel:+36209461581' }, { win, doc, storage }),
    false
  );
  assert.equal(win.fbq?.queue?.length, 3);
});

test('Scenario 5: verified inquiry submission sends exactly one Lead event per inquiryId when marketing is enabled', () => {
  const { storage, win, doc } = createMockEnv();
  resetMetaPixelStateForTests();
  clearCookieConsentForTests(storage);

  saveCookieConsent({ statistics: false, marketing: true }, { storage });
  syncMetaPixelWithConsent(true, '/muterem/', { win, doc, storage });

  const sentFirst = trackMetaLead(
    { inquiryId: 'inq-100', serviceName: 'Műterem', source: 'service-landing' },
    { win, doc, storage }
  );
  const sentDuplicate = trackMetaLead(
    { inquiryId: 'inq-100', serviceName: 'Műterem', source: 'service-landing' },
    { win, doc, storage }
  );

  assert.equal(sentFirst, true);
  assert.equal(sentDuplicate, false);
  assert.deepEqual(win.fbq?.queue, [
    ['init', META_PIXEL_ID],
    ['track', 'PageView'],
    ['track', 'Lead', { content_name: 'Műterem', content_category: 'service-landing' }],
  ]);
});

test('Scenario 6: clicking tel: link fires Meta Contact independently only when marketing consent is granted', () => {
  const { storage, win, doc } = createMockEnv();
  resetMetaPixelStateForTests();
  clearCookieConsentForTests(storage);

  const googleCalls: Array<string | undefined> = [];
  const phoneWin: PhoneConversionWindow = {
    gtag_report_conversion: (url?: string) => {
      googleCalls.push(url);
      return false;
    },
    location: { href: 'https://varosligetimuterem.hu/' },
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  };

  let clock = 1000;
  const metaHandler = createDelegatedMetaContactHandler({
    runtime: { win, doc, storage },
    now: () => clock,
  });
  const googleHandler = createDelegatedPhoneClickHandler({
    win: phoneWin,
    now: () => clock,
  });

  const makeTelClick = (): ClickEventLike => {
    const anchor = { getAttribute: (n: string) => (n === 'href' ? 'tel:+36209461581' : null) };
    const target: ClickTargetLike = {
      closest: (s: string) => (s === 'a[href]' ? anchor : null),
    };
    return {
      target,
      button: 0,
      preventDefault() {},
    };
  };

  // Without marketing consent: Meta does nothing, Google Ads still runs independently
  const click1 = makeTelClick();
  metaHandler(click1);
  googleHandler(click1);
  assert.equal(win.fbq, undefined);
  assert.equal(googleCalls.length, 1);

  // Grant marketing consent and click after dedupe window
  saveCookieConsent({ statistics: false, marketing: true }, { storage });
  syncMetaPixelWithConsent(true, '/arak-elerhetosegek/', { win, doc, storage });
  clock += 1000;

  const click2 = makeTelClick();
  metaHandler(click2);
  googleHandler(click2);
  const mutatedWin: MetaPixelWindow = win;
  assert.deepEqual(mutatedWin.fbq?.queue, [
    ['init', META_PIXEL_ID],
    ['track', 'PageView'],
    ['track', 'Contact', { content_name: 'phone_click', content_category: 'tel' }],
  ]);
  assert.equal(googleCalls.length, 2);
});

test('Scenario 7: SPA route transitions fire exactly one PageView per real navigation without duplicates', () => {
  const { storage, win, doc } = createMockEnv();
  resetMetaPixelStateForTests();
  clearCookieConsentForTests(storage);

  saveCookieConsent({ statistics: true, marketing: true }, { storage });
  syncMetaPixelWithConsent(true, '/', { win, doc, storage });

  // Same URL re-render -> ignored
  assert.equal(trackMetaPageView('/', { win, doc, storage }), false);

  // Real SPA navigations
  assert.equal(trackMetaPageView('/foglalkozasok/', { win, doc, storage }), true);
  assert.equal(trackMetaPageView('/foglalkozasok', { win, doc, storage }), false); // same normalized path
  assert.equal(trackMetaPageView('/muterem/', { win, doc, storage }), true);
  assert.equal(trackMetaPageView('/', { win, doc, storage }), true); // genuine return to home

  const pageViewEvents = (win.fbq?.queue ?? []).filter(
    (entry) => entry[0] === 'track' && entry[1] === 'PageView'
  );
  assert.equal(pageViewEvents.length, 4);
});

test('index.html contains no hardcoded Meta Pixel script or consent-bypassing noscript tag', () => {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.equal(/fbevents\.js/i.test(html), false);
  assert.equal(/facebook\.com\/tr/i.test(html), false);
  assert.equal(/1654272899833970/.test(html), false);
});
