import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import {
  createTelClickHandler,
  extractTelHref,
  GOOGLE_ADS_PHONE_SEND_TO,
  type ClickEventLike,
} from './phoneConversion';

function readIndexHtml(): string {
  return fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
}

function extractConversionScript(html: string): string {
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  const matching = scripts
    .map((m) => m[1])
    .filter((body) => body.includes('function gtag_report_conversion'));
  assert.equal(
    matching.length,
    1,
    'Expected exactly one gtag_report_conversion script block in index.html'
  );
  return matching[0];
}

test('index.html installs AW-954747343 Google tag and gtag_report_conversion exactly once without duplication', () => {
  const html = readIndexHtml();

  const gtmSrcMatches = html.match(
    /https:\/\/www\.googletagmanager\.com\/gtm\.js\?id=AW-954747343/g
  );
  assert.equal(gtmSrcMatches?.length, 1, 'Expected exactly one gtm.js AW-954747343 script');

  const gtagSrcMatches = html.match(/googletagmanager\.com\/gtag\/js/g);
  assert.equal(gtagSrcMatches, null, 'Expected no duplicate gtag/js script');

  const gtagJsInitMatches = html.match(/gtag\('js',\s*new Date\(\)\)/g);
  assert.equal(gtagJsInitMatches?.length, 1, 'Expected exactly one gtag js init call');

  const configMatches = html.match(/gtag\('config',\s*'AW-954747343'\)/g);
  assert.equal(configMatches?.length, 1, 'Expected exactly one AW-954747343 config call');

  const fnMatches = html.match(/function\s+gtag_report_conversion\s*\(/g);
  assert.equal(fnMatches?.length, 1, 'Expected exactly one gtag_report_conversion definition');

  assert.ok(
    html.includes(`'send_to': '${GOOGLE_ADS_PHONE_SEND_TO}'`),
    'Expected exact Google Ads phone conversion send_to label'
  );
  assert.ok(html.includes("'value': 1.0"), 'Expected conversion value 1.0');
  assert.ok(html.includes("'currency': 'HUF'"), 'Expected conversion currency HUF');
});

test('gtag_report_conversion fires exact Google Ads conversion payload and navigates once on event_callback', () => {
  const html = readIndexHtml();
  const scriptSource = extractConversionScript(html);

  const gtagCalls: unknown[][] = [];
  const locationAssignments: string[] = [];
  const scheduledTimers: Array<() => void> = [];

  const sandboxWindow: Record<string, unknown> = {
    setTimeout(fn: () => void) {
      scheduledTimers.push(fn);
      return scheduledTimers.length;
    },
  };
  Object.defineProperty(sandboxWindow, 'location', {
    get() {
      return locationAssignments[locationAssignments.length - 1] ?? '';
    },
    set(val: string) {
      locationAssignments.push(val);
    },
  });

  const context = vm.createContext({
    window: sandboxWindow,
    gtag(...args: unknown[]) {
      gtagCalls.push(args);
    },
  });

  vm.runInContext(scriptSource, context);

  const ret = vm.runInContext("gtag_report_conversion('tel:+36209461581')", context);
  assert.equal(ret, false);
  assert.equal(gtagCalls.length, 1);

  const [cmd, eventName, params] = gtagCalls[0] as [
    string,
    string,
    {
      send_to: string;
      value: number;
      currency: string;
      event_callback: () => void;
    },
  ];
  assert.equal(cmd, 'event');
  assert.equal(eventName, 'conversion');
  assert.equal(params.send_to, 'AW-954747343/Gn2sCLOijMUdEM-ToccD');
  assert.equal(params.value, 1.0);
  assert.equal(params.currency, 'HUF');
  assert.equal(typeof params.event_callback, 'function');

  // Google invokes event_callback first -> triggers dialer once
  params.event_callback();
  assert.deepEqual(locationAssignments, ['tel:+36209461581']);

  // Fallback timer fires afterwards -> must NOT navigate a second time
  assert.equal(scheduledTimers.length, 1);
  scheduledTimers[0]();
  assert.deepEqual(locationAssignments, ['tel:+36209461581']);
});

test('gtag_report_conversion still launches tel: call via fallback timeout if Google script fails to invoke event_callback', () => {
  const html = readIndexHtml();
  const scriptSource = extractConversionScript(html);

  const locationAssignments: string[] = [];
  const scheduledTimers: Array<() => void> = [];

  const sandboxWindow: Record<string, unknown> = {
    setTimeout(fn: () => void) {
      scheduledTimers.push(fn);
      return scheduledTimers.length;
    },
  };
  Object.defineProperty(sandboxWindow, 'location', {
    get() {
      return locationAssignments[locationAssignments.length - 1] ?? '';
    },
    set(val: string) {
      locationAssignments.push(val);
    },
  });

  // Simulate ad-blocker where gtag is undefined or never calls event_callback
  const context = vm.createContext({
    window: sandboxWindow,
  });

  vm.runInContext(scriptSource, context);
  const ret = vm.runInContext("gtag_report_conversion('tel:+36209461581')", context);
  assert.equal(ret, false);
  assert.equal(locationAssignments.length, 0);
  assert.equal(scheduledTimers.length, 1);

  scheduledTimers[0]();
  assert.deepEqual(locationAssignments, ['tel:+36209461581']);
});

test('delegated tel: click handler tracks any tel: anchor or nested child once, ignores non-tel links, and deduplicates rapid clicks', () => {
  const makeTarget = (href: string | null) => ({
    closest(selector: string) {
      if (selector === 'a[href]' && href !== null) {
        return {
          getAttribute(name: string) {
            return name === 'href' ? href : null;
          },
        };
      }
      return null;
    },
  });

  assert.equal(extractTelHref(makeTarget('tel:+36209461581')), 'tel:+36209461581');
  assert.equal(extractTelHref(makeTarget('  TEL:+36209461581  ')), 'TEL:+36209461581');
  assert.equal(extractTelHref(makeTarget('mailto:varosligetimuterem@gmail.com')), null);
  assert.equal(extractTelHref(makeTarget('https://varosligetimuterem.hu/')), null);
  assert.equal(extractTelHref(makeTarget('/foglalkozasok/')), null);

  let currentNow = 10000;
  const reported: string[] = [];
  const handler = createTelClickHandler({
    reportConversion: (url) => reported.push(url),
    now: () => currentNow,
    dedupeWindowMs: 1000,
  });

  const makeEvent = (href: string | null): ClickEventLike & { prevented: boolean } => {
    const ev = {
      target: makeTarget(href),
      defaultPrevented: false,
      button: 0,
      prevented: false,
      preventDefault() {
        ev.prevented = true;
        ev.defaultPrevented = true;
      },
    };
    return ev;
  };

  // Non-tel link is untouched
  const mailEvent = makeEvent('mailto:varosligetimuterem@gmail.com');
  assert.equal(handler(mailEvent), false);
  assert.equal(mailEvent.prevented, false);
  assert.deepEqual(reported, []);

  // First tel: click triggers conversion once
  const telEvent1 = makeEvent('tel:+36209461581');
  assert.equal(handler(telEvent1), true);
  assert.equal(telEvent1.prevented, true);
  assert.deepEqual(reported, ['tel:+36209461581']);

  // Rapid duplicate click within 1000ms does NOT fire a second conversion
  currentNow += 250;
  const telEvent2 = makeEvent('tel:+36209461581');
  assert.equal(handler(telEvent2), false);
  assert.equal(telEvent2.prevented, true);
  assert.deepEqual(reported, ['tel:+36209461581']);

  // Click after cooldown fires normally again
  currentNow += 1200;
  const telEvent3 = makeEvent('tel:+36209461581');
  assert.equal(handler(telEvent3), true);
  assert.deepEqual(reported, ['tel:+36209461581', 'tel:+36209461581']);
});

test('delegated tel: click handler falls back cleanly to direct dialer navigation if gtag_report_conversion is unavailable', () => {
  const fallbackNavigations: string[] = [];
  const handler = createTelClickHandler({
    navigateFallback: (url) => fallbackNavigations.push(url),
  });

  const ev: ClickEventLike = {
    target: {
      closest: () => ({
        getAttribute: () => 'tel:+36209461581',
      }),
    },
    defaultPrevented: false,
    button: 0,
    preventDefault() {
      ev.defaultPrevented = true;
    },
  };

  assert.equal(handler(ev), true);
  assert.equal(ev.defaultPrevented, true);
  assert.deepEqual(fallbackNavigations, ['tel:+36209461581']);
});
