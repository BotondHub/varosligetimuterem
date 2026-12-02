import React, { useMemo } from 'react';
import type { GalleryImage } from '../types/site';
import { MasonryGallery } from './MasonryGallery';
import { normalizePath } from '../utils/siteRouter';

interface GenericContentPageProps {
  contentHtml: string;
  gallery: GalleryImage[];
  galleryVariant?: 'masonry' | 'grid5';
  onNavigate: (path: string) => void;
}

export const GenericContentPage: React.FC<GenericContentPageProps> = ({
  contentHtml,
  gallery,
  galleryVariant = 'masonry',
  onNavigate,
}) => {
  // Strip Kadence gallery HTML blocks when rendering MasonryGallery directly
  // so every gallery image gets our interactive LightboxModal
  const proseHtml = useMemo(() => {
    const eagerHtml = contentHtml.replace(/\s+loading="lazy"/gi, '');
    if (!gallery.length) return eagerHtml;
    return eagerHtml.replace(
      /<div class="kb-gallery-wrap-id-[\s\S]*?<\/ul><\/div>/gi,
      ''
    );
  }, [contentHtml, gallery.length]);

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
        {gallery.length > 0 && (
          <MasonryGallery images={gallery} variant={galleryVariant} />
        )}
      </article>
    </main>
  );
};
