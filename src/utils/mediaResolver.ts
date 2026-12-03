// Vite bundles every original studio image in src/media/ into content-hashed
// /assets/<name>-<hash>.<ext> files during production builds so preview and
// published deployments serve the exact same files without stale CDN cache hits.
const bundledMediaModules = import.meta.glob('../media/*', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const BUNDLED_MEDIA_BY_NAME = new Map<string, string>();
const BUNDLED_MEDIA_BY_LOWER = new Map<string, string>();

for (const [modulePath, assetUrl] of Object.entries(bundledMediaModules)) {
  const filename = modulePath.split('/').pop();
  if (!filename || typeof assetUrl !== 'string') continue;
  BUNDLED_MEDIA_BY_NAME.set(filename, assetUrl);
  BUNDLED_MEDIA_BY_LOWER.set(filename.toLowerCase(), assetUrl);
}

const WP_UPLOADS_PREFIX_RE =
  /^(?:https?:\/\/(?:www\.)?varosligetimuterem\.hu)?\/wp-content\/uploads\/2024\/01\/([^?#]+)(?:[?#].*)?$/i;

const WP_UPLOADS_INLINE_RE =
  /(?:https?:\/\/(?:www\.)?varosligetimuterem\.hu)?\/wp-content\/uploads\/2024\/01\/([^\s"'<>()\\,]+)/gi;

export function lookupBundledMediaByFilename(filename: string): string | undefined {
  const exact = BUNDLED_MEDIA_BY_NAME.get(filename);
  if (exact) return exact;
  try {
    const decoded = decodeURIComponent(filename);
    const exactDecoded = BUNDLED_MEDIA_BY_NAME.get(decoded);
    if (exactDecoded) return exactDecoded;
    return BUNDLED_MEDIA_BY_LOWER.get(decoded.toLowerCase());
  } catch {
    return BUNDLED_MEDIA_BY_LOWER.get(filename.toLowerCase());
  }
}

export function resolveMediaUrl(url: string | undefined | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  const match = WP_UPLOADS_PREFIX_RE.exec(trimmed);
  if (!match) return trimmed;
  const resolved = lookupBundledMediaByFilename(match[1]);
  return resolved || trimmed;
}

export function resolveHtmlMediaUrls(html: string): string {
  if (!html || !html.includes('/wp-content/uploads/2024/01/')) {
    return html;
  }
  return html.replace(WP_UPLOADS_INLINE_RE, (fullMatch, filename: string) => {
    const resolved = lookupBundledMediaByFilename(filename);
    return resolved || fullMatch;
  });
}

export function getBundledMediaCount(): number {
  return BUNDLED_MEDIA_BY_NAME.size;
}
