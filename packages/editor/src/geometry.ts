import { computeScale, pageCssSize } from '@pdf-core/pdf-ui-core';

/** CSS-pixel rectangle relative to the page's top-left corner. */
export interface CssRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Page size in PDF points as DISPLAYED (already swapped for /Rotate 90/270).
 * `box` (user-space MediaBox) and `rotate` (degrees clockwise) are needed to map
 * user-space coordinates (search bounds, text-edit blocks) onto the render; when
 * absent the page is an unrotated box with its origin at (0, 0).
 */
export interface PageDims {
  widthPt: number;
  heightPt: number;
  box?: [number, number, number, number];
  rotate?: 0 | 90 | 180 | 270;
}

/** Build display dims from a user-space MediaBox and rotation. */
export function dimsFromGeometry(box: [number, number, number, number], rotate: 0 | 90 | 180 | 270): PageDims {
  const w = Math.abs(box[2] - box[0]);
  const h = Math.abs(box[3] - box[1]);
  const swap = rotate === 90 || rotate === 270;
  return { widthPt: swap ? h : w, heightPt: swap ? w : h, box, rotate };
}

function geom(page: PageDims): { box: [number, number, number, number]; rotate: number } {
  return { box: page.box ?? [0, 0, page.widthPt, page.heightPt], rotate: page.rotate ?? 0 };
}

/** User-space point to display points (origin top-left of the rendered page, y down). */
export function userToDisplay(page: PageDims, x: number, y: number): [number, number] {
  const { box, rotate } = geom(page);
  const [x1, y1, x2, y2] = box;
  switch (rotate) {
    case 90: return [y - y1, x - x1];
    case 180: return [x2 - x, y - y1];
    case 270: return [y2 - y, x2 - x];
    default: return [x - x1, y2 - y];
  }
}

/** Inverse of {@link userToDisplay}. */
export function displayToUser(page: PageDims, dx: number, dy: number): [number, number] {
  const { box, rotate } = geom(page);
  const [x1, y1, x2, y2] = box;
  switch (rotate) {
    case 90: return [dy + x1, dx + y1];
    case 180: return [x2 - dx, dy + y1];
    case 270: return [x2 - dy, y2 - dx];
    default: return [dx + x1, y2 - dy];
  }
}

/** Display-space CSS pixel point (relative to the page box) to user-space point. */
export function cssToUser(page: PageDims, cssX: number, cssY: number, scale: number): [number, number] {
  return displayToUser(page, cssX / scale, cssY / scale);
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

/**
 * Position of a user-space rect (`[x1, y1, x2, y2]`, origin bottom-left) in page CSS
 * pixels, honouring MediaBox origin and page rotation.
 */
export function pdfRectToPageCss(
  bounds: [number, number, number, number],
  page: PageDims,
  scale: number,
): CssRect {
  const [ax, ay] = userToDisplay(page, bounds[0], bounds[1]);
  const [bx, by] = userToDisplay(page, bounds[2], bounds[3]);
  return {
    left: Math.min(ax, bx) * scale,
    top: Math.min(ay, by) * scale,
    width: Math.abs(bx - ax) * scale,
    height: Math.abs(by - ay) * scale,
  };
}

/** Parse the `zoom` attribute: `fit-width`/`fit` or a scale (`1` = 100%). */
export function parseZoomAttr(attr: string | null): { fit: boolean; zoom: number } {
  const v = (attr ?? '1').trim().toLowerCase();
  if (v === 'fit-width' || v === 'fit') return { fit: true, zoom: 1 };
  const n = Number.parseFloat(v);
  return { fit: false, zoom: clampZoom(Number.isFinite(n) ? n : 1) };
}
