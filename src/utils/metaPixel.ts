import {
  hasMarketingConsent,
  type StorageLike,
} from './cookieConsent';

export const META_PIXEL_ID = '1654272899833970';
export const META_PIXEL_SCRIPT_SRC =
  'https://connect.facebook.net/en_US/fbevents.js';

export type FbqFunction = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  push?: (...args: unknown[]) => void;
  loaded?: boolean;
  version?: string;
};

export interface MetaPixelWindow {
  fbq?: FbqFunction;
  _fbq?: FbqFunction;
  location?: { pathname: string; search: string };
}

export interface MetaPixelDocument {
  createElement: (tag: string) => HTMLScriptElement;
  getElementsByTagName: (tag: string) => ArrayLike<Element> & {
    [index: number]: Element | undefined;
  };
  querySelector?: (selector: string) => Element | null;
  head?: { appendChild: (node: Node) => Node } | null;
}

export interface MetaPixelRuntime {
  win?: MetaPixelWindow;
  doc?: MetaPixelDocument;
  storage?: StorageLike | null;
}

export interface MetaLeadPayload {
  inquiryId: string;
  serviceName?: string;
  source?: string;
}

export interface MetaContactPayload {
  href: string;
}

let pixelInitialized = false;
let marketingConsentActive = false;
let consentRevoked = false;
let lastTrackedPageUrl: string | null = null;
const dispatchedLeadIds = new Set<string>();

function resolveWindow(runtime?: MetaPixelRuntime): MetaPixelWindow | undefined {
  if (runtime && 'win' in runtime) {
    return runtime.win;
  }
  return typeof window !== 'undefined'
    ? (window as unknown as MetaPixelWindow)
    : undefined;
}

function resolveDocument(
  runtime?: MetaPixelRuntime
): MetaPixelDocument | undefined {
  if (runtime && 'doc' in runtime) {
    return runtime.doc;
  }
  return typeof document !== 'undefined'
    ? (document as unknown as MetaPixelDocument)
    : undefined;
}

function getCurrentPageUrl(win?: MetaPixelWindow): string {
  if (!win?.location) {
    return '/';
  }
  const pathname = win.location.pathname || '/';
  const search = win.location.search || '';
  return `${pathname}${search}`;
}

export function normalizeTrackedUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return '/';
  }
  const [rawPath, rawSearch] = trimmed.split('?');
  let normalizedPath = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  if (normalizedPath.length > 1 && !normalizedPath.endsWith('/')) {
    normalizedPath = `${normalizedPath}/`;
  }
  return rawSearch ? `${normalizedPath}?${rawSearch}` : normalizedPath;
}

export function resetMetaPixelStateForTests(): void {
  pixelInitialized = false;
  marketingConsentActive = false;
  consentRevoked = false;
  lastTrackedPageUrl = null;
  dispatchedLeadIds.clear();
}

export function isMetaPixelInitialized(): boolean {
  return pixelInitialized;
}

export function isMetaMarketingActive(runtime?: MetaPixelRuntime): boolean {
  const storedAllowed =
    runtime && 'storage' in runtime
      ? hasMarketingConsent(runtime.storage)
      : hasMarketingConsent();
  return marketingConsentActive && storedAllowed;
}

function bootstrapMetaPixelScript(
  win: MetaPixelWindow,
  doc: MetaPixelDocument
): FbqFunction {
  if (!win.fbq) {
    const fbq: FbqFunction = function (...args: unknown[]) {
      if (fbq.callMethod) {
        fbq.callMethod.apply(fbq, args);
      } else {
        fbq.queue?.push(args);
      }
    };
    if (!win._fbq) {
      win._fbq = fbq;
    }
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    win.fbq = fbq;
  }

  const existingScript =
    typeof doc.querySelector === 'function'
      ? doc.querySelector(`script[src="${META_PIXEL_SCRIPT_SRC}"]`)
      : null;

  if (!existingScript) {
    const scriptEl = doc.createElement('script');
    scriptEl.async = true;
    scriptEl.src = META_PIXEL_SCRIPT_SRC;
    const firstScript = doc.getElementsByTagName('script')[0];
    if (firstScript && firstScript.parentNode) {
      firstScript.parentNode.insertBefore(scriptEl, firstScript);
    } else if (doc.head) {
      doc.head.appendChild(scriptEl);
    }
  }

  return win.fbq;
}

/**
 * Synchronizes Meta Pixel lifecycle with the visitor's current marketing consent.
 * - When granted: dynamically loads & initializes Pixel 1654272899833970 once
 *   and sends a single PageView for the current page URL.
 * - When denied or revoked: never loads the script, immediately revokes Meta
 *   consent if already loaded, and blocks all subsequent Pixel events.
 */
export function syncMetaPixelWithConsent(
  marketingGranted: boolean,
  pageUrl?: string,
  runtime?: MetaPixelRuntime
): boolean {
  const win = resolveWindow(runtime);
  const doc = resolveDocument(runtime);

  if (!marketingGranted) {
    marketingConsentActive = false;
    lastTrackedPageUrl = null;
    if (pixelInitialized && !consentRevoked && win && typeof win.fbq === 'function') {
      consentRevoked = true;
      try {
        win.fbq('consent', 'revoke');
      } catch {
        // Never disrupt site operation on consent revocation
      }
    }
    return false;
  }

  marketingConsentActive = true;

  if (!win || !doc) {
    return false;
  }

  const fbq = bootstrapMetaPixelScript(win, doc);

  if (!pixelInitialized) {
    pixelInitialized = true;
    consentRevoked = false;
    fbq('init', META_PIXEL_ID);
  } else if (consentRevoked) {
    consentRevoked = false;
    fbq('consent', 'grant');
  }

  const targetUrl = normalizeTrackedUrl(pageUrl ?? getCurrentPageUrl(win));
  if (lastTrackedPageUrl !== targetUrl) {
    lastTrackedPageUrl = targetUrl;
    fbq('track', 'PageView');
    return true;
  }

  return false;
}

/**
 * Tracks a single SPA PageView only when marketing consent is active and the
 * normalized URL actually changed from the last tracked PageView.
 */
export function trackMetaPageView(
  pageUrl: string,
  runtime?: MetaPixelRuntime
): boolean {
  if (!isMetaMarketingActive(runtime)) {
    return false;
  }

  const win = resolveWindow(runtime);
  const doc = resolveDocument(runtime);
  if (!win || !doc) {
    return false;
  }

  if (!pixelInitialized) {
    return syncMetaPixelWithConsent(true, pageUrl, runtime);
  }

  const normalizedUrl = normalizeTrackedUrl(pageUrl);
  if (lastTrackedPageUrl === normalizedUrl) {
    return false;
  }

  if (typeof win.fbq !== 'function') {
    return false;
  }

  lastTrackedPageUrl = normalizedUrl;
  win.fbq('track', 'PageView');
  return true;
}

/**
 * Tracks a Meta Lead event strictly after verified server-side inquiry success.
 * Deduplicated per inquiryId so one submission never triggers duplicate Leads.
 */
export function trackMetaLead(
  payload: MetaLeadPayload,
  runtime?: MetaPixelRuntime
): boolean {
  if (!isMetaMarketingActive(runtime)) {
    return false;
  }

  const inquiryId = payload.inquiryId.trim();
  if (!inquiryId || dispatchedLeadIds.has(inquiryId)) {
    return false;
  }

  const win = resolveWindow(runtime);
  const doc = resolveDocument(runtime);
  if (!win || !doc) {
    return false;
  }

  if (!pixelInitialized) {
    syncMetaPixelWithConsent(true, getCurrentPageUrl(win), runtime);
  }

  if (typeof win.fbq !== 'function') {
    return false;
  }

  dispatchedLeadIds.add(inquiryId);
  const params: Record<string, string> = {};
  if (payload.serviceName) {
    params.content_name = payload.serviceName;
  } else if (payload.source) {
    params.content_name = payload.source;
  }
  if (payload.source) {
    params.content_category = payload.source;
  }

  win.fbq('track', 'Lead', params);
  return true;
}

/**
 * Tracks a Meta Contact event when a visitor clicks a tel: phone link,
 * strictly if marketing consent has been granted.
 * Measures the phone link click (not confirmed call completion).
 */
export function trackMetaContact(
  payload: MetaContactPayload,
  runtime?: MetaPixelRuntime
): boolean {
  if (!isMetaMarketingActive(runtime)) {
    return false;
  }

  const trimmedHref = payload.href.trim();
  if (!/^tel:/i.test(trimmedHref)) {
    return false;
  }

  const win = resolveWindow(runtime);
  const doc = resolveDocument(runtime);
  if (!win || !doc) {
    return false;
  }

  if (!pixelInitialized) {
    syncMetaPixelWithConsent(true, getCurrentPageUrl(win), runtime);
  }

  if (typeof win.fbq !== 'function') {
    return false;
  }

  win.fbq('track', 'Contact', {
    content_name: 'phone_click',
    content_category: 'tel',
  });
  return true;
}

const META_CONTACT_DEDUPE_WINDOW_MS = 600;
const installedMetaContactDocs = new WeakSet<Document>();

interface MetaClickTargetLike {
  closest?: (selector: string) => { getAttribute: (name: string) => string | null } | null;
  parentElement?: MetaClickTargetLike | null;
}

interface MetaClickEventLike {
  target: EventTarget | MetaClickTargetLike | null;
  button?: number;
  metaKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
}

function extractTelHrefForMeta(
  target: EventTarget | MetaClickTargetLike | null
): string | null {
  if (!target || typeof target !== 'object') {
    return null;
  }
  let el: MetaClickTargetLike | null = target as MetaClickTargetLike;
  if (typeof el.closest !== 'function') {
    el = el.parentElement ?? null;
  }
  if (!el || typeof el.closest !== 'function') {
    return null;
  }
  const anchor = el.closest('a[href]');
  const rawHref = anchor?.getAttribute('href')?.trim();
  if (!rawHref || !/^tel:/i.test(rawHref) || !rawHref.slice(4).trim()) {
    return null;
  }
  return rawHref;
}

/**
 * Isolated delegated click handler strictly for Meta Pixel Contact events.
 * Runs passively (never calls preventDefault or alters navigation) so it cannot
 * interfere with Google Ads phone conversion or the native dialer.
 */
export function createDelegatedMetaContactHandler(
  options: {
    runtime?: MetaPixelRuntime;
    now?: () => number;
    dedupeWindowMs?: number;
  } = {}
): (event: MetaClickEventLike) => boolean {
  const processedEvents = new WeakSet<object>();
  let lastHref: string | null = null;
  let lastTimestamp = -Infinity;

  const now = options.now ?? (() => Date.now());
  const dedupeWindowMs =
    options.dedupeWindowMs ?? META_CONTACT_DEDUPE_WINDOW_MS;

  return (event: MetaClickEventLike): boolean => {
    if (!event) return false;
    if (
      (typeof event.button === 'number' && event.button !== 0) ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return false;
    }

    const href = extractTelHrefForMeta(event.target);
    if (!href) {
      return false;
    }

    if (processedEvents.has(event)) {
      return false;
    }
    processedEvents.add(event);

    const timestamp = now();
    const normalizedHref = href.toLowerCase();
    if (lastHref === normalizedHref && timestamp - lastTimestamp < dedupeWindowMs) {
      return false;
    }
    lastHref = normalizedHref;
    lastTimestamp = timestamp;

    try {
      return trackMetaContact({ href }, options.runtime);
    } catch {
      return false;
    }
  };
}

export function installGlobalMetaContactTracking(
  doc: Document | undefined = typeof document !== 'undefined'
    ? document
    : undefined,
  runtime?: MetaPixelRuntime
): () => void {
  if (!doc || installedMetaContactDocs.has(doc)) {
    return () => {};
  }

  installedMetaContactDocs.add(doc);
  const handler = createDelegatedMetaContactHandler({ runtime });
  const listener = (event: MouseEvent) => {
    handler(event);
  };

  doc.addEventListener('click', listener, { capture: true });

  return () => {
    doc.removeEventListener('click', listener, { capture: true });
    installedMetaContactDocs.delete(doc);
  };
}

