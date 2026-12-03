import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryImage } from '../types/site';
import { resolveMediaUrl } from '../utils/mediaResolver';

interface LightboxModalProps {
  images: GalleryImage[];
  activeIndex: number;
  onClose: () => void;
  onChangeIndex: (next: number) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  images,
  activeIndex,
  onClose,
  onChangeIndex,
}) => {
  const total = images.length;
  const current = images[activeIndex];

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft')
        onChangeIndex((activeIndex - 1 + total) % total);
      if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % total);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, total, onClose, onChangeIndex]);

  if (!current) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Image lightbox"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label="Close lightbox"
        className="fixed top-4 right-4 z-50 w-11 h-11 flex items-center justify-center bg-black/60 hover:bg-black/80 text-white transition-colors"
      >
        <X className="w-6 h-6" />
      </button>

      {total > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onChangeIndex((activeIndex - 1 + total) % total);
          }}
          aria-label="Previous image"
          className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 z-50 w-11 h-11 flex items-center justify-center bg-black/50 hover:bg-black/80 text-white transition-colors"
        >
          <ChevronLeft className="w-7 h-7" />
        </button>
      )}

      <div
        className="relative max-w-[92vw] max-h-[88vh] flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={resolveMediaUrl(current.full || current.thumb)}
          alt={current.alt || ''}
          className="max-w-full max-h-[82vh] object-contain shadow-2xl"
        />
        <div className="mt-2.5 flex items-center gap-4 text-sm text-white/85 font-heading">
          {current.caption && <span>{current.caption}</span>}
          <span className="tabular-nums">
            {activeIndex + 1} / {total}
          </span>
        </div>
      </div>

      {total > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onChangeIndex((activeIndex + 1) % total);
          }}
          aria-label="Next image"
          className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-50 w-11 h-11 flex items-center justify-center bg-black/50 hover:bg-black/80 text-white transition-colors"
        >
          <ChevronRight className="w-7 h-7" />
        </button>
      )}
    </div>
  );
};
