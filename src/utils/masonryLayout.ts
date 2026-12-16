import type { GalleryImage } from '../types/site';

export interface MasonryPlacedItem {
  img: GalleryImage;
  index: number;
}

const GAP_WEIGHT = 0.04;

/**
 * Distributes gallery images across `columnCount` columns using shortest-column-first
 * (Pinterest-style) masonry packing based on each image's EXIF-corrected aspect ratio.
 *
 * - Preserves left-to-right reading order across the top row and downwards.
 * - Eliminates row-height white gaps between mixed portrait and landscape photos.
 * - Keeps every item's original array index intact for accurate Lightbox navigation.
 */
export function distributeMasonryColumns(
  images: readonly GalleryImage[],
  columnCount: number,
  measuredRatios?: Record<number, number>
): MasonryPlacedItem[][] {
  const cols = Math.max(1, Math.floor(columnCount));
  const columns: MasonryPlacedItem[][] = Array.from({ length: cols }, () => []);
  const heights = new Array<number>(cols).fill(0);

  for (let index = 0; index < images.length; index++) {
    const img = images[index];
    const measured = measuredRatios?.[index];
    const ratio =
      measured && Number.isFinite(measured) && measured > 0
        ? measured
        : img.width && img.height && img.width > 0 && img.height > 0
          ? img.height / img.width
          : 1;

    let shortestCol = 0;
    for (let c = 1; c < cols; c++) {
      if (heights[c] < heights[shortestCol]) {
        shortestCol = c;
      }
    }

    columns[shortestCol].push({ img, index });
    heights[shortestCol] += ratio + GAP_WEIGHT;
  }

  return columns;
}
