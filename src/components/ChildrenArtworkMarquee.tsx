import React from 'react';
import { resolveMediaUrl } from '../utils/mediaResolver';

interface ChildrenArtworkMarqueeProps {
  images: readonly string[];
  serviceName: string;
  galleryLabel?: string;
  itemAltPrefix?: string;
  compact?: boolean;
}

export const ChildrenArtworkMarquee: React.FC<ChildrenArtworkMarqueeProps> =
  React.memo(({ images, serviceName, galleryLabel, itemAltPrefix, compact }) => {
    if (!images.length) return null;

    const resolvedAltPrefix = itemAltPrefix ?? 'gyermekalkotás a műteremben';
    const resolvedGalleryLabel =
      galleryLabel ?? `${serviceName} – gyermekalkotások galériája`;

    const renderGroup = (isDuplicate: boolean) => (
      <div
        className={`children-marquee-group flex shrink-0 items-center gap-4 pr-4 md:gap-5 md:pr-5${
          isDuplicate ? ' children-marquee-duplicate' : ''
        }`}
        aria-hidden={isDuplicate || undefined}
      >
        {images.map((src, idx) => (
          <figure
            key={`${isDuplicate ? 'dup' : 'orig'}-${src}-${idx}`}
            className="m-0 shrink-0 w-[210px] sm:w-[240px] md:w-[270px] aspect-square overflow-hidden rounded-lg bg-[#f7fafc] border border-[#1283c0]/15 shadow-sm transition-shadow duration-300 hover:shadow-md"
          >
            <img
              src={resolveMediaUrl(src)}
              alt={
                isDuplicate
                  ? ''
                  : `${serviceName} – ${resolvedAltPrefix} (${idx + 1})`
              }
              loading={!isDuplicate && idx < 4 ? 'eager' : 'lazy'}
              decoding="async"
              draggable={false}
              className="children-marquee-img w-full h-full object-cover object-center block select-none"
            />
          </figure>
        ))}
      </div>
    );

    return (
      <div
        role="region"
        aria-label={resolvedGalleryLabel}
        className="w-full max-w-full overflow-hidden"
      >
        <div className="children-marquee-viewport relative w-full max-w-full overflow-hidden py-1">
          <div
            className="children-marquee-fade pointer-events-none absolute inset-y-0 left-0 w-6 md:w-12 bg-gradient-to-r from-white to-transparent z-10"
            aria-hidden="true"
          />
          <div
            className="children-marquee-fade pointer-events-none absolute inset-y-0 right-0 w-6 md:w-12 bg-gradient-to-l from-white to-transparent z-10"
            aria-hidden="true"
          />
          <div
            className={`children-marquee-track${
              compact ? ' children-marquee-track--compact' : ''
            }`}
          >
            {renderGroup(false)}
            {renderGroup(true)}
          </div>
        </div>
      </div>
    );
  });

ChildrenArtworkMarquee.displayName = 'ChildrenArtworkMarquee';
