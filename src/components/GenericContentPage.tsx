import React, { useMemo } from 'react';
import type { GalleryImage } from '../types/site';
import { MasonryGallery } from './MasonryGallery';
import { normalizePath } from '../utils/siteRouter';

interface GenericContentPageProps {
  contentHtml: string;
  gallery: GalleryImage[];
  galleryVariant?: 'masonry' | 'grid5';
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

export const GenericContentPage: React.FC<GenericContentPageProps> = ({
  contentHtml,
  gallery,
  galleryVariant = 'masonry',
  featuredImage,
  title,
  lang = 'hu',
  onNavigate,
}) => {
  // Always strip legacy WordPress gallery HTML wrappers so empty shells never appear
  // and active gallery images render through MasonryGallery + LightboxModal
  const proseHtml = useMemo(() => {
    const eagerHtml = contentHtml.replace(/\s+loading="lazy"/gi, '');
    return stripWpBlockGalleries(
      eagerHtml.replace(/<div class="kb-gallery-wrap-id-[\s\S]*?<\/ul><\/div>/gi, '')
    );
  }, [contentHtml]);

  const hasVisibleProse = useMemo(() => {
    const textOnly = proseHtml
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, '')
      .trim();
    const hasIframeOrImg = /<(iframe|img)/i.test(proseHtml);
    return textOnly.length > 0 || hasIframeOrImg;
  }, [proseHtml]);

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
        {hasVisibleProse && (
          <div
            className="wp-rendered-content"
            onClick={handleContentClick}
            dangerouslySetInnerHTML={{ __html: proseHtml }}
          />
        )}
        {gallery.length > 0 ? (
          <MasonryGallery images={gallery} variant={galleryVariant} />
        ) : !hasVisibleProse && featuredImage ? (
          <div className="max-w-md mx-auto">
            <img
              src={featuredImage}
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
      </article>
    </main>
  );
};
