export interface PendingThankYouInquiry {
  inquiryId: string;
  serviceName?: string;
}

const PENDING_THANK_YOU_KEY = 'vnm_pending_thank_you_inquiry';
const dispatchedConversionKeys = new Set<string>();

export function resetConversionTrackingStateForTests(): void {
  dispatchedConversionKeys.clear();
}

export function trackConversionEvent(
  eventName: string,
  params: Record<string, string> = {}
): boolean {
  if (typeof window === 'undefined') return false;

  const inquiryId = params.inquiry_id?.trim();
  if (inquiryId) {
    const dedupeKey = `${eventName}:${inquiryId}`;
    if (dispatchedConversionKeys.has(dedupeKey)) {
      return false;
    }
    dispatchedConversionKeys.add(dedupeKey);
  }

  const win = window as unknown as {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  };

  if (typeof win.gtag === 'function') {
    const gtagParams =
      eventName === 'generate_lead'
        ? { ...params, transport_type: 'beacon' }
        : params;
    win.gtag('event', eventName, gtagParams);
    return true;
  }

  if (Array.isArray(win.dataLayer)) {
    win.dataLayer.push({ event: eventName, ...params });
    return true;
  }

  return false;
}

export function savePendingThankYouInquiry(
  payload: PendingThankYouInquiry
): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      PENDING_THANK_YOU_KEY,
      JSON.stringify({
        inquiryId: payload.inquiryId,
        ...(payload.serviceName ? { serviceName: payload.serviceName } : {}),
      })
    );
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
}

export function consumePendingThankYouInquiry(): PendingThankYouInquiry | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_THANK_YOU_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(PENDING_THANK_YOU_KEY);
    const parsed = JSON.parse(raw) as Partial<PendingThankYouInquiry>;
    if (typeof parsed?.inquiryId === 'string' && parsed.inquiryId.trim()) {
      return {
        inquiryId: parsed.inquiryId,
        ...(typeof parsed.serviceName === 'string' && parsed.serviceName
          ? { serviceName: parsed.serviceName }
          : {}),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function redirectToThankYouPage(
  payload: PendingThankYouInquiry,
  options: {
    delayMs?: number;
    assign?: (url: string) => void;
    schedule?: (fn: () => void, ms: number) => void;
  } = {}
): void {
  savePendingThankYouInquiry(payload);

  const assign =
    options.assign ??
    ((url: string) => {
      if (typeof window !== 'undefined') {
        window.location.assign(url);
      }
    });
  const delayMs = options.delayMs ?? 150;
  const schedule =
    options.schedule ??
    ((fn: () => void, ms: number) => {
      if (typeof window !== 'undefined') {
        window.setTimeout(fn, ms);
      } else {
        fn();
      }
    });

  if (delayMs <= 0) {
    assign('/koszonom/');
    return;
  }
  schedule(() => assign('/koszonom/'), delayMs);
}

export function updateDocumentSeo(
  title: string,
  description: string,
  canonicalUrl?: string
): void {
  if (typeof document === 'undefined') return;
  document.title = title;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector<HTMLMetaElement>(selector);
    if (el) {
      el.setAttribute('content', content);
    }
  };

  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', title);
  setMeta('meta[property="og:description"]', description);

  if (canonicalUrl) {
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', canonicalUrl);

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.setAttribute('content', canonicalUrl);
  }
}

export function setRobotsNoIndex(enabled: boolean): void {
  if (typeof document === 'undefined') return;
  const existing = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (enabled) {
    if (existing) {
      existing.setAttribute('content', 'noindex, nofollow');
    } else {
      const meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      meta.setAttribute('content', 'noindex, nofollow');
      document.head.appendChild(meta);
    }
  } else if (existing) {
    existing.remove();
  }
}
