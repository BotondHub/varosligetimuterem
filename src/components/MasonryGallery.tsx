import React, { useEffect, useMemo, useState } from 'react';
import type { GalleryImage } from '../types/site';
import { LightboxModal } from './LightboxModal';
import { resolveMediaUrl } from '../utils/mediaResolver';
import { distributeMasonryColumns } from '../utils/masonryLayout';

interface MasonryGalleryProps {
  images: GalleryImage[];
  variant?: 'masonry' | 'grid5' | 'grid2' | 'pinterest';
}

function getResponsiveColumnCount(): number {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 4;
  }
  if (window.matchMedia('(min-width: 1024px)').matches) return 4;
  if (window.matchMedia('(min-width: 640px)').matches) return 3;
  return 2;
}

export const MasonryGallery: React.FC<MasonryGalleryProps> = ({
  images,
  variant = 'masonry',
}) => {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [columnCount, setColumnCount] = useState<number>(getResponsiveColumnCount);
  const [measuredRatios, setMeasuredRatios] = useState<Record<number, number>>({});

  const isPinterest = variant === 'pinterest';
  const isGrid5 = variant === 'grid5';
  const isGrid2 = variant === 'grid2';

  useEffect(() => {
    if (!isPinterest || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mqDesktop = window.matchMedia('(min-width: 1024px)');
    const mqTablet = window.matchMedia('(min-width: 640px)');
    const updateColumns = () => setColumnCount(getResponsiveColumnCount());
    updateColumns();
    mqDesktop.addEventListener('change', updateColumns);
    mqTablet.addEventListener('change', updateColumns);
    return () => {
      mqDesktop.removeEventListener('change', updateColumns);
      mqTablet.removeEventListener('change', updateColumns);
    };
  }, [isPinterest]);

  const pinterestColumns = useMemo(
    () =>
      isPinterest
        ? distributeMasonryColumns(images, columnCount, measuredRatios)
        : [],
    [isPinterest, images, columnCount, measuredRatios]
  );

  if (!images.length) return null;

  return (
    <>
      {isPinterest ? (
        <div className="flex items-start gap-3 w-full max-w-full">
          {pinterestColumns.map((colItems, colIdx) => (
            <div key={colIdx} className="flex-1 min-w-0 flex flex-col gap-3">
              {colItems.map(({ img, index }) => (
                <figure key={`${img.full}-${index}`} className="m-0">
                  <button
                    type="button"
                    onClick={() => setActiveIdx(index)}
                    aria-label={img.alt || `Kép megnyitása (${index + 1})`}
                    className="group block w-full p-0 bg-transparent border-0 overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1283c0]"
                  >
                    <img
                      src={resolveMediaUrl(img.thumb)}
                      alt={img.alt || ''}
                      width={img.width}
                      height={img.height}
                      loading={index < 12 ? 'eager' : 'lazy'}
                      decoding="async"
                      onLoad={
                        img.width && img.height
                          ? undefined
                          : (e) => {
                              const { naturalWidth, naturalHeight } =
                                e.currentTarget;
                              if (naturalWidth > 0 && naturalHeight > 0) {
                                setMeasuredRatios((prev) =>
                                  prev[index]
                                    ? prev
                                    : {
                                        ...prev,
                                        [index]: naturalHeight / naturalWidth,
                                      }
                                );
                              }
                            }
                      }
                      className="gallery-exif-img w-full h-auto block transition-transform duration-200 group-hover:scale-[1.02]"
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
          ))}
        </div>
      ) : (
        <div
          className={
            isGrid5
              ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 items-start'
              : isGrid2
                ? 'grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-start w-full max-w-full'
                : 'columns-2 sm:columns-3 lg:columns-4 gap-3 space-y-3'
          }
        >
          {images.map((img, i) => (
            <figure
              key={`${img.full}-${i}`}
              className={isGrid5 || isGrid2 ? 'm-0' : 'm-0 break-inside-avoid'}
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
                  className={`${
                    isGrid2 ? 'gallery-exif-img ' : ''
                  }w-full h-auto block transition-transform duration-200 group-hover:scale-[1.02]`}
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
      )}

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
