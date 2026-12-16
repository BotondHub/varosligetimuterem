import React, { useMemo } from 'react';
import type { GalleryImage } from '../types/site';
import { MasonryGallery } from './MasonryGallery';
import { normalizePath } from '../utils/siteRouter';
import { resolveHtmlMediaUrls, resolveMediaUrl } from '../utils/mediaResolver';

interface GenericContentPageProps {
  contentHtml: string;
  gallery: GalleryImage[];
  galleryVariant?: 'masonry' | 'grid5' | 'grid2' | 'pinterest';
  featuredImage?: string;
  title?: string;
  lang?: 'hu' | 'en';
  onNavigate: (path: string) => void;
}

function stripWpBlockGalleries(html: string): string {
  let out = html;
  const startRegex = /<figure\b[^>]*class="[^"]*\bwp-block-gallery\b[^"]*"[^>]*>/i;
  while (true) {
    const match = startRegex.exec(out);
    if (!match) break;
    const startIdx = match.index;
    let depth = 1;
    const cursor = startIdx + match[0].length;
    const tagRe = /<\/?figure\b[^>]*>/gi;
    tagRe.lastIndex = cursor;
    let endIdx = out.length;
    let t: RegExpExecArray | null;
    while ((t = tagRe.exec(out))) {
      if (t[0].startsWith('</')) {
        depth--;
        if (depth === 0) {
          endIdx = t.index + t[0].length;
          break;
        }
      } else {
        depth++;
      }
    }
    out = out.slice(0, startIdx) + out.slice(endIdx);
  }
  return out;
}

const KB_GALLERY_REGEX = /<div class="kb-gallery-wrap-id-[\s\S]*?<\/ul><\/div>/i;
const GALLERY_SLOT_MARKER = '<!--__MASONRY_GALLERY_SLOT__-->';

function hasVisibleHtmlContent(html: string): boolean {
  const textOnly = html
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, '')
    .trim();
  const hasIframeOrImg = /<(iframe|img)/i.test(html);
  return textOnly.length > 0 || hasIframeOrImg;
}

export const GenericContentPage: React.FC<GenericContentPageProps> = ({
  contentHtml,
  gallery,
  galleryVariant = 'masonry',
  featuredImage,
  title,
  lang = 'hu',
  onNavigate,
}) => {
  // Strip legacy WordPress gallery HTML wrappers, preserving the exact inline
  // gallery position (e.g. on Hogyan kezdünk? between the drapery intro and Sanyi's photos).
  const { beforeHtml, afterHtml } = useMemo(() => {
    const eagerHtml = contentHtml.replace(/\s+loading="lazy"/gi, '');
    const withSlot = eagerHtml.replace(KB_GALLERY_REGEX, GALLERY_SLOT_MARKER);
    const cleaned = stripWpBlockGalleries(
      withSlot.replace(/<div class="kb-gallery-wrap-id-[\s\S]*?<\/ul><\/div>/gi, '')
    );
    const slotIdx = cleaned.indexOf(GALLERY_SLOT_MARKER);
    if (slotIdx === -1) {
      return { beforeHtml: resolveHtmlMediaUrls(cleaned), afterHtml: '' };
    }
    // Also clean out any empty wrapping row around the slot marker so there are no extra vertical gaps
    const rawBefore = cleaned.slice(0, slotIdx);
    const rawAfter = cleaned.slice(slotIdx + GALLERY_SLOT_MARKER.length);
    const before = rawBefore.replace(
      /<div class="kb-row-layout-wrap[^>]*>\s*<div class="kt-row-column-wrap[^>]*>\s*<div class="wp-block-kadence-column[^>]*>\s*<div class="kt-inside-inner-col">\s*$/i,
      ''
    );
    const after = rawAfter.replace(
      /^\s*<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/i,
      ''
    );
    return {
      beforeHtml: resolveHtmlMediaUrls(before),
      afterHtml: resolveHtmlMediaUrls(after),
    };
  }, [contentHtml]);

  const hasBeforeProse = useMemo(() => hasVisibleHtmlContent(beforeHtml), [beforeHtml]);
  const hasAfterProse = useMemo(() => hasVisibleHtmlContent(afterHtml), [afterHtml]);
  const hasVisibleProse = hasBeforeProse || hasAfterProse;

  const handleContentClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = (e.target as HTMLElement).closest('a');
    if (!target) return;
    const href = target.getAttribute('href');
    if (!href) return;
    if (
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:')
    ) {
      return;
    }
    e.preventDefault();
    onNavigate(normalizePath(href));
  };

  return (
    <main id="main" className="w-full max-w-[1290px] mx-auto px-6 py-10 md:py-14">
      <article className="bg-white p-6 md:p-10 shadow-[0_15px_15px_-10px_rgba(0,0,0,0.05)] space-y-8">
        {hasBeforeProse && (
          <div
            className="wp-rendered-content"
            onClick={handleContentClick}
            dangerouslySetInnerHTML={{ __html: beforeHtml }}
          />
        )}
        {gallery.length > 0 ? (
          <MasonryGallery images={gallery} variant={galleryVariant} />
        ) : !hasVisibleProse && featuredImage ? (
          <div className="max-w-md mx-auto">
            <img
              src={resolveMediaUrl(featuredImage)}
              alt={title || ''}
              className="w-full h-auto block shadow-sm"
            />
          </div>
        ) : !hasVisibleProse ? (
          <p className="font-serif-body text-[19px] text-[#4a5568] text-center py-6">
            {lang === 'en'
              ? 'Gallery photos for this artist are currently being updated.'
              : 'Az alkotó galériájának képei hamarosan frissülnek.'}
          </p>
        ) : null}
        {hasAfterProse && (
          <div
            className="wp-rendered-content"
            onClick={handleContentClick}
            dangerouslySetInnerHTML={{ __html: afterHtml }}
          />
        )}
      </article>
    </main>
  );
};
