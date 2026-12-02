export function trackConversionEvent(
  eventName: string,
  params: Record<string, string> = {}
): void {
  if (typeof window === 'undefined') return;
  const win = window as unknown as {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  };
  if (Array.isArray(win.dataLayer)) {
    win.dataLayer.push({ event: eventName, ...params });
  }
  if (typeof win.gtag === 'function') {
    win.gtag('event', eventName, params);
  }
}

export function updateDocumentSeo(title: string, description: string): void {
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
