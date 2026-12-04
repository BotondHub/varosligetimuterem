export const GOOGLE_ADS_PHONE_SEND_TO = 'AW-954747343/Gn2sCLOijMUdEM-ToccD';

const DEFAULT_DEDUPE_WINDOW_MS = 1000;

interface AnchorLike {
  getAttribute(name: string): string | null;
}

interface ClosestCapableTarget {
  closest?: (selector: string) => AnchorLike | null;
  parentElement?: ClosestCapableTarget | null;
}

export interface ClickEventLike {
  target: unknown;
  defaultPrevented: boolean;
  button?: number;
  metaKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  preventDefault: () => void;
}

export interface TelClickHandlerOptions {
  reportConversion?: (url: string) => unknown;
  navigateFallback?: (url: string) => void;
  now?: () => number;
  dedupeWindowMs?: number;
}

export function extractTelHref(target: unknown): string | null {
  if (!target || typeof target !== 'object') return null;

  let current: ClosestCapableTarget | null = target as ClosestCapableTarget;
  if (typeof current.closest !== 'function') {
    current = current.parentElement ?? null;
  }
  if (!current || typeof current.closest !== 'function') return null;

  const anchor = current.closest('a[href]');
  if (!anchor || typeof anchor.getAttribute !== 'function') return null;

  const rawHref = anchor.getAttribute('href');
  if (!rawHref) return null;

  const trimmed = rawHref.trim();
  if (!trimmed.toLowerCase().startsWith('tel:')) return null;

  return trimmed;
}

export function createTelClickHandler(
  options: TelClickHandlerOptions = {}
): (event: ClickEventLike) => boolean {
  const handledEvents = new WeakSet<object>();
  const lastClickByHref = new Map<string, number>();
  const getNow = options.now ?? (() => Date.now());
  const dedupeWindowMs = options.dedupeWindowMs ?? DEFAULT_DEDUPE_WINDOW_MS;

  return (event: ClickEventLike): boolean => {
    if (!event || typeof event !== 'object') return false;
    if (handledEvents.has(event)) return false;
    if (event.defaultPrevented) return false;
    if (
      (typeof event.button === 'number' && event.button !== 0) ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return false;
    }

    const telHref = extractTelHref(event.target);
    if (!telHref) return false;

    handledEvents.add(event);

    const normalizedKey = telHref.toLowerCase();
    const now = getNow();
    const lastTimestamp = lastClickByHref.get(normalizedKey);
    if (typeof lastTimestamp === 'number' && now - lastTimestamp < dedupeWindowMs) {
      // Suppress duplicate conversion firing on rapid double-taps, while letting the call proceed if needed.
      event.preventDefault();
      return false;
    }
    lastClickByHref.set(normalizedKey, now);

    event.preventDefault();

    const win =
      typeof window !== 'undefined'
        ? (window as unknown as {
            gtag_report_conversion?: (url?: string) => boolean;
          })
        : undefined;

    const reporter = options.reportConversion ?? win?.gtag_report_conversion;
    if (typeof reporter === 'function') {
      reporter(telHref);
      return true;
    }

    const fallback =
      options.navigateFallback ??
      ((url: string) => {
        if (typeof window !== 'undefined') {
          window.location.href = url;
        }
      });
    fallback(telHref);
    return true;
  };
}

let installedCleanup: (() => void) | null = null;

export function installGlobalPhoneConversionTracking(): () => void {
  if (typeof document === 'undefined') {
    return () => {};
  }
  if (installedCleanup) {
    return installedCleanup;
  }

  const handler = createTelClickHandler();
  const listener = (event: MouseEvent) => {
    handler(event);
  };

  document.addEventListener('click', listener, false);

  installedCleanup = () => {
    document.removeEventListener('click', listener, false);
    installedCleanup = null;
  };

  return installedCleanup;
}
