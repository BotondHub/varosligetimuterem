export const PHONE_CONVERSION_SEND_TO = 'AW-954747343/Gn2sCLOijMUdEM-ToccD';
export const PHONE_CONVERSION_VALUE = 1.0;
export const PHONE_CONVERSION_CURRENCY = 'HUF';
export const PHONE_CONVERSION_FALLBACK_TIMEOUT_MS = 500;
export const PHONE_CONVERSION_DEDUPE_WINDOW_MS = 600;

export interface PhoneConversionWindow {
  gtag_report_conversion?: (url?: string) => boolean | void;
  gtag?: (
    command: 'event',
    action: 'conversion',
    params: {
      send_to: string;
      value: number;
      currency: string;
      event_callback: () => void;
    }
  ) => void;
  location: { href: string } | Location;
  setTimeout: typeof globalThis.setTimeout;
  clearTimeout: typeof globalThis.clearTimeout;
}

export interface ClickTargetLike {
  closest?: (selector: string) => AnchorLike | null;
  parentElement?: ClickTargetLike | null;
}

export interface AnchorLike {
  getAttribute: (name: string) => string | null;
}

export interface ClickEventLike {
  target: EventTarget | ClickTargetLike | null;
  defaultPrevented?: boolean;
  button?: number;
  metaKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  preventDefault: () => void;
}

export interface PhoneConversionOptions {
  win?: PhoneConversionWindow;
  now?: () => number;
  dedupeWindowMs?: number;
  fallbackTimeoutMs?: number;
  navigate?: (url: string) => void;
}

interface TrackerState {
  processedEvents: WeakSet<object>;
  lastHref: string | null;
  lastTimestamp: number;
}

const installedDocuments = new WeakSet<Document>();

export function extractTelHrefFromTarget(
  target: EventTarget | ClickTargetLike | null
): string | null {
  if (!target || typeof target !== 'object') {
    return null;
  }

  let element: ClickTargetLike | null = target as ClickTargetLike;
  if (typeof element.closest !== 'function') {
    element = element.parentElement ?? null;
  }
  if (!element || typeof element.closest !== 'function') {
    return null;
  }

  const anchor = element.closest('a[href]');
  if (!anchor || typeof anchor.getAttribute !== 'function') {
    return null;
  }

  const rawHref = anchor.getAttribute('href');
  if (!rawHref) {
    return null;
  }

  const trimmed = rawHref.trim();
  if (!/^tel:/i.test(trimmed)) {
    return null;
  }

  const numberPart = trimmed.slice(4).trim();
  if (!numberPart) {
    return null;
  }

  return trimmed;
}

export function reportPhoneConversion(
  url: string,
  options: PhoneConversionOptions = {}
): boolean {
  const win =
    options.win ??
    (typeof window !== 'undefined'
      ? (window as unknown as PhoneConversionWindow)
      : undefined);

  const navigate =
    options.navigate ??
    ((targetUrl: string) => {
      if (win && win.location) {
        win.location.href = targetUrl;
      }
    });

  if (win && typeof win.gtag_report_conversion === 'function') {
    try {
      win.gtag_report_conversion(url);
      return true;
    } catch {
      navigate(url);
      return false;
    }
  }

  let navigated = false;
  let fallbackTimer: ReturnType<typeof globalThis.setTimeout> | null = null;
  const setTimer = win?.setTimeout ?? globalThis.setTimeout;
  const clearTimer = win?.clearTimeout ?? globalThis.clearTimeout;
  const fallbackTimeoutMs =
    options.fallbackTimeoutMs ?? PHONE_CONVERSION_FALLBACK_TIMEOUT_MS;

  const callback = () => {
    if (navigated) return;
    navigated = true;
    if (fallbackTimer !== null) {
      clearTimer(fallbackTimer);
      fallbackTimer = null;
    }
    navigate(url);
  };

  if (win && typeof win.gtag === 'function') {
    fallbackTimer = setTimer(callback, fallbackTimeoutMs);
    try {
      win.gtag('event', 'conversion', {
        send_to: PHONE_CONVERSION_SEND_TO,
        value: PHONE_CONVERSION_VALUE,
        currency: PHONE_CONVERSION_CURRENCY,
        event_callback: callback,
      });
      return true;
    } catch {
      callback();
      return false;
    }
  }

  callback();
  return false;
}

export function createDelegatedPhoneClickHandler(
  options: PhoneConversionOptions = {}
): (event: ClickEventLike) => boolean {
  const state: TrackerState = {
    processedEvents: new WeakSet<object>(),
    lastHref: null,
    lastTimestamp: -Infinity,
  };

  const now = options.now ?? (() => Date.now());
  const dedupeWindowMs =
    options.dedupeWindowMs ?? PHONE_CONVERSION_DEDUPE_WINDOW_MS;

  return (event: ClickEventLike): boolean => {
    if (!event || event.defaultPrevented) {
      return false;
    }

    if (
      (typeof event.button === 'number' && event.button !== 0) ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return false;
    }

    const href = extractTelHrefFromTarget(event.target);
    if (!href) {
      return false;
    }

    if (state.processedEvents.has(event)) {
      return false;
    }
    state.processedEvents.add(event);

    const timestamp = now();
    const normalizedHref = href.toLowerCase();
    if (
      state.lastHref === normalizedHref &&
      timestamp - state.lastTimestamp < dedupeWindowMs
    ) {
      event.preventDefault();
      return false;
    }

    state.lastHref = normalizedHref;
    state.lastTimestamp = timestamp;

    event.preventDefault();
    reportPhoneConversion(href, options);
    return true;
  };
}

export function installGlobalPhoneConversionTracking(
  doc: Document | undefined = typeof document !== 'undefined'
    ? document
    : undefined,
  options: PhoneConversionOptions = {}
): () => void {
  if (!doc || installedDocuments.has(doc)) {
    return () => {};
  }

  installedDocuments.add(doc);
  const handler = createDelegatedPhoneClickHandler(options);
  const listener = (event: MouseEvent) => {
    handler(event);
  };

  doc.addEventListener('click', listener);

  return () => {
    doc.removeEventListener('click', listener);
    installedDocuments.delete(doc);
  };
}
