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
