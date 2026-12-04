import assert from 'node:assert/strict';
import test from 'node:test';
import {
  consumePendingThankYouInquiry,
  redirectToThankYouPage,
  resetConversionTrackingStateForTests,
  trackConversionEvent,
} from './analytics';

function withMockWindow<T>(
  mockWin: Record<string, unknown>,
  fn: () => T
): T {
  const prev = (globalThis as Record<string, unknown>).window;
  (globalThis as Record<string, unknown>).window = mockWin;
  try {
    return fn();
  } finally {
    if (typeof prev === 'undefined') {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      (globalThis as Record<string, unknown>).window = prev;
    }
  }
}

test('trackConversionEvent dispatches via gtag once without duplicating into dataLayer', () => {
  resetConversionTrackingStateForTests();
  const dataLayer: unknown[] = [];
  const gtagCalls: unknown[][] = [];

  withMockWindow(
    {
      dataLayer,
      gtag(...args: unknown[]) {
        gtagCalls.push(args);
        // Simulate real Google Tag behavior where gtag pushes arguments into dataLayer
        dataLayer.push(args);
      },
    },
    () => {
      const first = trackConversionEvent('generate_lead', {
        form_source: 'erdeklodes',
        inquiry_id: 'inq_test_1',
        lang: 'hu',
      });
      assert.equal(first, true);
      assert.equal(gtagCalls.length, 1);
      assert.equal(
        dataLayer.length,
        1,
        'Event must appear exactly once in dataLayer (no extra manual dataLayer.push)'
      );
      assert.deepEqual(gtagCalls[0], [
        'event',
        'generate_lead',
        {
          form_source: 'erdeklodes',
          inquiry_id: 'inq_test_1',
          lang: 'hu',
          transport_type: 'beacon',
        },
      ]);

      // Repeating same event + inquiry_id is deduplicated
      const second = trackConversionEvent('generate_lead', {
        form_source: 'erdeklodes',
        inquiry_id: 'inq_test_1',
        lang: 'hu',
      });
      assert.equal(second, false);
      assert.equal(gtagCalls.length, 1);
      assert.equal(dataLayer.length, 1);

      // thank_you_page_view for the same inquiry_id fires once and deduplicates repeats
      assert.equal(
        trackConversionEvent('thank_you_page_view', {
          inquiry_id: 'inq_test_1',
        }),
        true
      );
      assert.equal(
        trackConversionEvent('thank_you_page_view', {
          inquiry_id: 'inq_test_1',
        }),
        false
      );
      assert.equal(gtagCalls.length, 2);
      assert.equal(dataLayer.length, 2);
    }
  );
});

test('trackConversionEvent falls back to dataLayer.push only when gtag is unavailable', () => {
  resetConversionTrackingStateForTests();
  const dataLayer: Array<Record<string, unknown>> = [];

  withMockWindow({ dataLayer }, () => {
    const ok = trackConversionEvent('thank_you_page_view', {
      inquiry_id: 'inq_fallback_1',
    });
    assert.equal(ok, true);
    assert.deepEqual(dataLayer, [
      { event: 'thank_you_page_view', inquiry_id: 'inq_fallback_1' },
    ]);
  });
});

test('redirectToThankYouPage stores one-time inquiry payload and performs real full-page navigation to /koszonom/', () => {
  const storage = new Map<string, string>();
  const assignedUrls: string[] = [];
  const scheduled: Array<{ fn: () => void; ms: number }> = [];

  withMockWindow(
    {
      sessionStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, val: string) => {
          storage.set(key, val);
        },
        removeItem: (key: string) => {
          storage.delete(key);
        },
      },
    },
    () => {
      redirectToThankYouPage(
        { inquiryId: 'inq_real_nav_1', serviceName: 'Műterem' },
        {
          delayMs: 150,
          assign: (url) => assignedUrls.push(url),
          schedule: (fn, ms) => scheduled.push({ fn, ms }),
        }
      );

      assert.equal(scheduled.length, 1);
      assert.equal(scheduled[0].ms, 150);
      assert.deepEqual(assignedUrls, []);

      scheduled[0].fn();
      assert.deepEqual(assignedUrls, ['/koszonom/']);

      // First consume on /koszonom/ returns the payload
      const consumed = consumePendingThankYouInquiry();
      assert.deepEqual(consumed, {
        inquiryId: 'inq_real_nav_1',
        serviceName: 'Műterem',
      });

      // Subsequent consume (e.g. reload) returns null so thank_you_page_view does not repeat
      assert.equal(consumePendingThankYouInquiry(), null);
    }
  );
});
