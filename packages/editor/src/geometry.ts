import { computeScale, makeViewport, pageCssSize, pdfRectToCss } from '@pdf-core/pdf-ui-core';
import type { CssRect } from '@pdf-core/pdf-ui-core';

/** Page size in PDF points. */
export interface PageDims {
  widthPt: number;
  heightPt: number;
}

/** Vertical layout constants (CSS px), mirrored by styles.css. */
export const PAD_TOP = 32;
export const PAD_BOTTOM = 48;
export const PAD_X = 24;
export const PAGE_GAP = 16;

export const ZOOM_STEPS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4] as const;
export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 6;

/** Clamp a scale into the supported range. */
export function clampZoom(z: number): number {
  if (!Number.isFinite(z)) return 1;
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));
}

/** Next preset zoom above (`dir = 1`) or below (`dir = -1`) the current scale. */
export function stepZoom(z: number, dir: 1 | -1): number {
  const eps = 1e-3;
  if (dir === 1) {
    const next = ZOOM_STEPS.find((s) => s > z + eps);
    return next ?? ZOOM_STEPS[ZOOM_STEPS.length - 1]!;
  }
  for (let i = ZOOM_STEPS.length - 1; i >= 0; i--) {
    const s = ZOOM_STEPS[i]!;
    if (s < z - eps) return s;
  }
  return ZOOM_STEPS[0]!;
}

/** Scale that makes the widest page fill the container width (minus side padding). */
export function fitWidthScale(maxPageWidthPt: number, containerWidthPx: number): number {
  if (maxPageWidthPt <= 0 || containerWidthPx <= 0) return 1;
  const available = Math.max(1, containerWidthPx - PAD_X * 2);
  return clampZoom(computeScale(maxPageWidthPt, 1, available, available, 'fill'));
}

/** Zoom as a rounded percentage label (`1.25` → `125%`). */
export function percentLabel(scale: number): string {
  return `${Math.round(scale * 100)}%`;
}

/** Computed vertical layout of all pages at one scale. */
export interface PageLayout {
  tops: number[];
  heights: number[];
  widths: number[];
  total: number;
}

/** Stack pages vertically with the editor's padding and gap. */
export function layoutPages(sizes: readonly PageDims[], scale: number): PageLayout {
  const tops: number[] = [];
  const heights: number[] = [];
  const widths: number[] = [];
  let y = PAD_TOP;
  for (const s of sizes) {
    const { cssWidth, cssHeight } = pageCssSize(s.widthPt, s.heightPt, scale);
    tops.push(y);
    heights.push(cssHeight);
    widths.push(cssWidth);
    y += cssHeight + PAGE_GAP;
  }
  const total = sizes.length ? y - PAGE_GAP + PAD_BOTTOM : PAD_TOP + PAD_BOTTOM;
  return { tops, heights, widths, total };
}

/** First and last page (inclusive) whose box intersects `[scrollTop, scrollTop + viewH]`. */
export function visibleRange(layout: PageLayout, scrollTop: number, viewH: number): [number, number] {
  const n = layout.tops.length;
  if (n === 0) return [0, -1];
  const bottom = scrollTop + viewH;
  let first = -1;
  let last = -1;
  for (let i = 0; i < n; i++) {
    const top = layout.tops[i]!;
    const end = top + layout.heights[i]!;
    if (end > scrollTop && top < bottom) {
      if (first < 0) first = i;
      last = i;
    } else if (top >= bottom) break;
  }
  if (first < 0) {
    // Scrolled into padding: snap to the nearest page.
    const nearest = scrollTop <= layout.tops[0]! ? 0 : n - 1;
    return [nearest, nearest];
  }
  return [first, last];
}

/**
 * The page the indicator should show: the page covering the upper third of
 * the viewport, or the last page when scrolled to the very bottom.
 */
export function currentPageFor(layout: PageLayout, scrollTop: number, viewH: number): number {
  const n = layout.tops.length;
  if (n === 0) return 0;
  if (scrollTop + viewH >= layout.total - 2 && scrollTop > 0) return n - 1;
  const probe = scrollTop + viewH / 3;
  for (let i = 0; i < n; i++) {
    if (probe < layout.tops[i]! + layout.heights[i]! + PAGE_GAP / 2) return i;
  }
  return n - 1;
}

/** Scroll offset that puts page `index` at the top of the viewport (with a small margin). */
export function scrollTopForPage(layout: PageLayout, index: number): number {
  const top = layout.tops[Math.max(0, Math.min(index, layout.tops.length - 1))] ?? 0;
  return Math.max(0, top - PAD_TOP / 2);
}

/** Position of a PDF-space rect (`[x1, y1, x2, y2]`, origin bottom-left) in page CSS pixels. */
export function pdfRectToPageCss(
  bounds: [number, number, number, number],
  page: PageDims,
  scale: number,
  dpr = 1,
): CssRect {
  const vp = makeViewport(page.widthPt, page.heightPt, scale, dpr);
  const r = pdfRectToCss(bounds, vp);
  return {
    left: Math.min(r.left, r.left + r.width),
    top: Math.min(r.top, r.top + r.height),
    width: Math.abs(r.width),
    height: Math.abs(r.height),
  };
}
