import type { FitMode, PageLayout } from './types.js';

/**
 * Compute scale factor to fit or fill a container.
 * - 'actual': scale = 1 (72 DPI)
 * - 'fit': largest scale where page fits inside container in both dimensions
 * - 'fill': scale that fills container width
 */
export function computeScale(
  pageWidthPt: number,
  pageHeightPt: number,
  containerWidth: number,
  containerHeight: number,
  mode: FitMode,
): number {
  if (mode === 'actual') return 1;
  const scaleX = containerWidth / pageWidthPt;
  if (mode === 'fill') return scaleX;
  const scaleY = containerHeight / pageHeightPt;
  return Math.min(scaleX, scaleY);
}

/** CSS dimensions of a page at the given scale. */
export function pageCssSize(pageWidthPt: number, pageHeightPt: number, scale: number): PageLayout {
  return {
    cssWidth: pageWidthPt * scale,
    cssHeight: pageHeightPt * scale,
  };
}
