import React, { useState } from 'react';
import type { GalleryImage } from '../types/site';
import { LightboxModal } from './LightboxModal';
import { resolveMediaUrl } from '../utils/mediaResolver';

interface MasonryGalleryProps {
  images: GalleryImage[];
  variant?: 'masonry' | 'grid5';
}

export const MasonryGallery: React.FC<MasonryGalleryProps> = ({
  images,
  variant = 'masonry',
}) => {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  if (!images.length) return null;

  const isGrid5 = variant === 'grid5';

  return (
    <>
      <div
        className={
          isGrid5
            ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 items-start'
            : 'columns-2 sm:columns-3 lg:columns-4 gap-3 space-y-3'
        }
      >
        {images.map((img, i) => (
          <figure
            key={`${img.full}-${i}`}
            className={isGrid5 ? 'm-0' : 'm-0 break-inside-avoid'}
          >
            <button
              type="button"
              onClick={() => setActiveIdx(i)}
              aria-label={img.alt || `Kép megnyitása (${i + 1})`}
              className="group block w-full p-0 bg-transparent border-0 overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1283c0]"
            >
              <img
                src={resolveMediaUrl(img.thumb)}
                alt={img.alt || ''}
                decoding="async"
                className="w-full h-auto block transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </button>
            {img.caption && (
              <figcaption className="mt-1.5 text-sm text-[#4a5568] text-center">
                {img.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      {activeIdx !== null && (
        <LightboxModal
          images={images}
          activeIndex={activeIdx}
          onClose={() => setActiveIdx(null)}
          onChangeIndex={setActiveIdx}
        />
      )}
    </>
  );
};
