import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  PHONE_CONVERSION_CURRENCY,
  PHONE_CONVERSION_SEND_TO,
  PHONE_CONVERSION_VALUE,
  createDelegatedPhoneClickHandler,
  extractTelHrefFromTarget,
  installGlobalPhoneConversionTracking,
  reportPhoneConversion,
  type ClickEventLike,
  type ClickTargetLike,
  type PhoneConversionWindow,
} from './phoneConversion.ts';

function makeTelTarget(href: string | null, nestedTextNode = false): ClickTargetLike {
  const anchor = {
    getAttribute: (name: string) => (name === 'href' ? href : null),
  };
  const element: ClickTargetLike = {
    closest: (selector: string) => (selector === 'a[href]' && href !== null ? anchor : null),
  };
  if (nestedTextNode) {
    return { parentElement: element };
  }
  return element;
}

function makeClickEvent(
  target: ClickTargetLike | null,
  overrides: Partial<ClickEventLike> = {}
): ClickEventLike & { prevented: boolean } {
  const evt = {
    target,
    button: 0,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    defaultPrevented: false,
    prevented: false,
    preventDefault() {
      this.prevented = true;
      this.defaultPrevented = true;
    },
    ...overrides,
  };
  return evt;
}

test('extractTelHrefFromTarget detects tel: links from anchors and nested elements', () => {
  assert.equal(
    extractTelHrefFromTarget(makeTelTarget('tel:+36209461581')),
    'tel:+36209461581'
  );
  assert.equal(
    extractTelHrefFromTarget(makeTelTarget('  TEL:+36209461581  ', true)),
    'TEL:+36209461581'
  );
  assert.equal(extractTelHrefFromTarget(makeTelTarget('mailto:test@example.com')), null);
  assert.equal(extractTelHrefFromTarget(makeTelTarget('/kapcsolat/')), null);
  assert.equal(extractTelHrefFromTarget(makeTelTarget('tel:   ')), null);
  assert.equal(extractTelHrefFromTarget(null), null);
});

test('delegated click handler invokes global gtag_report_conversion with original tel href', () => {
  const reportedUrls: Array<string | undefined> = [];
  const win: PhoneConversionWindow = {
    gtag_report_conversion: (url?: string) => {
      reportedUrls.push(url);
      return false;
    },
    location: { href: 'https://varosligetimuterem.hu/' },
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  };

  const handler = createDelegatedPhoneClickHandler({ win, now: () => 1000 });
  const event = makeClickEvent(makeTelTarget('tel:+36209461581'));

  const handled = handler(event);
  assert.equal(handled, true);
  assert.equal(event.prevented, true);
  assert.deepEqual(reportedUrls, ['tel:+36209461581']);
});

test('delegated click handler deduplicates rapid double clicks on the same tel link', () => {
  const reportedUrls: Array<string | undefined> = [];
  let currentTime = 5000;
  const win: PhoneConversionWindow = {
    gtag_report_conversion: (url?: string) => {
      reportedUrls.push(url);
      return false;
    },
    location: { href: 'https://varosligetimuterem.hu/' },
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  };

  const handler = createDelegatedPhoneClickHandler({
    win,
    now: () => currentTime,
    dedupeWindowMs: 600,
  });

  const first = makeClickEvent(makeTelTarget('tel:+36209461581'));
  const duplicateSameEvent = first;
  const rapidSecond = makeClickEvent(makeTelTarget('tel:+36209461581'));

  assert.equal(handler(first), true);
  assert.equal(handler(duplicateSameEvent), false);

  currentTime += 200;
  assert.equal(handler(rapidSecond), false);
  assert.equal(rapidSecond.prevented, true);
  assert.equal(reportedUrls.length, 1);

  // After dedupe window expires, a fresh user retry fires normally
  currentTime += 700;
  const retryEvent = makeClickEvent(makeTelTarget('tel:+36209461581'));
  assert.equal(handler(retryEvent), true);
  assert.equal(reportedUrls.length, 2);
});

test('delegated click handler ignores non-tel links and modified clicks', () => {
  let called = 0;
  const win: PhoneConversionWindow = {
    gtag_report_conversion: () => {
      called += 1;
      return false;
    },
    location: { href: 'https://varosligetimuterem.hu/' },
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  };

  const handler = createDelegatedPhoneClickHandler({ win });

  const nonTel = makeClickEvent(makeTelTarget('/arak-kapcsolat/'));
  assert.equal(handler(nonTel), false);
  assert.equal(nonTel.prevented, false);

  const ctrlClick = makeClickEvent(makeTelTarget('tel:+36209461581'), { ctrlKey: true });
  assert.equal(handler(ctrlClick), false);
  assert.equal(ctrlClick.prevented, false);

  const rightClick = makeClickEvent(makeTelTarget('tel:+36209461581'), { button: 2 });
  assert.equal(handler(rightClick), false);
  assert.equal(rightClick.prevented, false);

  assert.equal(called, 0);
});

test('reportPhoneConversion fallback sends exact conversion params and navigates once even if callback hangs', async () => {
  const gtagCalls: Array<{
    command: string;
    action: string;
    params: {
      send_to: string;
      value: number;
      currency: string;
      event_callback: () => void;
    };
  }> = [];
  const navigatedUrls: string[] = [];

  const win: PhoneConversionWindow = {
    gtag: (command, action, params) => {
      gtagCalls.push({ command, action, params });
      // Intentionally do NOT invoke event_callback to simulate blocked Google tag script
    },
    location: { href: 'https://varosligetimuterem.hu/' },
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  };

  reportPhoneConversion('tel:+36209461581', {
    win,
    fallbackTimeoutMs: 25,
    navigate: (url) => navigatedUrls.push(url),
  });

  assert.equal(gtagCalls.length, 1);
  assert.equal(gtagCalls[0].command, 'event');
  assert.equal(gtagCalls[0].action, 'conversion');
  assert.equal(gtagCalls[0].params.send_to, PHONE_CONVERSION_SEND_TO);
  assert.equal(gtagCalls[0].params.value, PHONE_CONVERSION_VALUE);
  assert.equal(gtagCalls[0].params.currency, PHONE_CONVERSION_CURRENCY);

  await new Promise((resolve) => setTimeout(resolve, 60));
  assert.deepEqual(navigatedUrls, ['tel:+36209461581']);

  // Late callback must NOT trigger a second navigation
  gtagCalls[0].params.event_callback();
  assert.deepEqual(navigatedUrls, ['tel:+36209461581']);
});

test('reportPhoneConversion launches dialer immediately when gtag is unavailable', () => {
  const navigatedUrls: string[] = [];
  const win: PhoneConversionWindow = {
    location: { href: 'https://varosligetimuterem.hu/' },
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  };

  reportPhoneConversion('tel:+36209461581', {
    win,
    navigate: (url) => navigatedUrls.push(url),
  });

  assert.deepEqual(navigatedUrls, ['tel:+36209461581']);
});

test('installGlobalPhoneConversionTracking registers at most one listener per document', () => {
  const listeners: Array<(e: MouseEvent) => void> = [];
  const fakeDoc = {
    addEventListener: (type: string, fn: (e: MouseEvent) => void) => {
      if (type === 'click') listeners.push(fn);
    },
    removeEventListener: (type: string, fn: (e: MouseEvent) => void) => {
      if (type === 'click') {
        const idx = listeners.indexOf(fn);
        if (idx >= 0) listeners.splice(idx, 1);
      }
    },
  } as unknown as Document;

  const cleanup1 = installGlobalPhoneConversionTracking(fakeDoc);
  const cleanup2 = installGlobalPhoneConversionTracking(fakeDoc);
  assert.equal(listeners.length, 1);

  cleanup2();
  assert.equal(listeners.length, 1);

  cleanup1();
  assert.equal(listeners.length, 0);
});

test('index.html defines Google Ads base tag and gtag_report_conversion exactly once and fallback works', async () => {
  const indexHtmlPath = path.resolve(process.cwd(), 'index.html');
  const html = fs.readFileSync(indexHtmlPath, 'utf8');

  const baseTagScriptMatches = html.match(
    /https:\/\/www\.googletagmanager\.com\/gtm\.js\?id=AW-954747343/g
  );
  assert.equal(baseTagScriptMatches?.length, 1);

  const configMatches = html.match(/gtag\('config',\s*'AW-954747343'\)/g);
  assert.equal(configMatches?.length, 1);

  const fnMatches = html.match(/function\s+gtag_report_conversion\s*\(\s*url\s*\)/g);
  assert.equal(fnMatches?.length, 1);

  const sendToMatches = html.match(/AW-954747343\/Gn2sCLOijMUdEM-ToccD/g);
  assert.equal(sendToMatches?.length, 1);

  // Extract and execute the inline gtag_report_conversion script block in a sandbox
  const scriptMatch = html.match(
    /<script>\s*(function gtag_report_conversion\(url\)[\s\S]*?)<\/script>/
  );
  assert.ok(scriptMatch, 'Expected inline gtag_report_conversion script in index.html');

  const sentEvents: Array<{ args: unknown[] }> = [];
  const locationHistory: string[] = [];
  const sandboxWindow: Record<string, unknown> = {};
  Object.defineProperty(sandboxWindow, 'location', {
    get: () => locationHistory[locationHistory.length - 1] ?? 'https://varosligetimuterem.hu/',
    set: (val: string) => {
      locationHistory.push(val);
    },
  });

  const context = vm.createContext({
    window: sandboxWindow,
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    gtag: (...args: unknown[]) => {
      sentEvents.push({ args });
      const params = args[2] as { event_callback?: () => void } | undefined;
      if (params?.event_callback) {
        params.event_callback();
      }
    },
  });

  vm.runInContext(scriptMatch[1], context);
  const ret = vm.runInContext("gtag_report_conversion('tel:+36209461581')", context);

  assert.equal(ret, false);
  assert.equal(sentEvents.length, 1);
  assert.equal(sentEvents[0].args[0], 'event');
  assert.equal(sentEvents[0].args[1], 'conversion');
  const params = sentEvents[0].args[2] as Record<string, unknown>;
  assert.equal(params.send_to, 'AW-954747343/Gn2sCLOijMUdEM-ToccD');
  assert.equal(params.value, 1.0);
  assert.equal(params.currency, 'HUF');
  assert.deepEqual(locationHistory, ['tel:+36209461581']);
});
