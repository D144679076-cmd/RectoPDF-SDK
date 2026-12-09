import { cssToUser, pdfRectToPageCss, userToDisplay } from '../geometry';
import type { CssRect, PageDims } from '../geometry';

/**
 * Fallback vertical extent of a text line around its baseline, as fractions of the
 * **page-space** font size. The engine reports the real ascent/descent for an open
 * block; these floors (matching `tile_extent_em`) are only used before that state
 * exists, e.g. for the hover outline.
 */
export const ASCENT = 0.85;
export const DESCENT = 0.3;

/** Minimal block shape used for geometry (an SDK `EditBlock` satisfies it). */
export interface BlockBox {
  x: number;
  y: number;
  width: number;
  /** Raw `Tf` operand (text space). Use [`pageFontSize`] for on-page heights. */
  fontSize: number;
  /** On-page font size (`Tf` × vertical scale of `Tm·CTM`). */
  fontSizePage?: number;
}

/** Page-space vertical metrics of a line, in PDF points around the baseline. */
export interface LineMetrics {
  ascent: number;
  descent: number;
}

/** Font size actually used on the page; raw `Tf` when the engine did not report the page size. */
export function pageFontSize(b: BlockBox): number {
  return b.fontSizePage ?? b.fontSize;
}

/** Fallback ascent/descent (page points) when the engine has not reported the block's metrics. */
export function defaultMetrics(b: BlockBox): LineMetrics {
  const fs = pageFontSize(b);
  return { ascent: ASCENT * fs, descent: DESCENT * fs };
}

/** User-space rectangle `[x1, y1, x2, y2]` covering a block's line, optionally with another width and metrics. */
export function blockRect(b: BlockBox, width = b.width, metrics?: LineMetrics): [number, number, number, number] {
  const m = metrics ?? defaultMetrics(b);
  return [b.x, b.y - m.descent, b.x + width, b.y + m.ascent];
}

/** The block under a page-relative CSS point, or `null`. `slop` is extra hit margin in points. */
export function hitBlock<T extends BlockBox>(blocks: readonly T[], dims: PageDims, cssX: number, cssY: number, scale: number, slop = 2): T | null {
  const [ux, uy] = cssToUser(dims, cssX, cssY, scale);
  let best: T | null = null;
  for (const b of blocks) {
    const [x1, y1, x2, y2] = blockRect(b);
    if (ux >= x1 - slop && ux <= x2 + slop && uy >= y1 - slop && uy <= y2 + slop) {
      // Prefer the block whose baseline is nearest the pointer when boxes overlap.
      if (!best || Math.abs(uy - b.y) < Math.abs(uy - best.y)) best = b;
    }
  }
  return best;
}

/** x offset (PDF points) along the block's baseline for a page-relative CSS point; what `textEditClick` expects. */
export function xPtsAt(b: BlockBox, dims: PageDims, cssX: number, cssY: number, scale: number): number {
  return cssToUser(dims, cssX, cssY, scale)[0] - b.x;
}

/** CSS rect of a user-space rect, grown by `pad` CSS px on every side. */
export function paddedCss(rect: [number, number, number, number], dims: PageDims, scale: number, pad = 0): CssRect {
  const r = pdfRectToPageCss(rect, dims, scale);
  return { left: r.left - pad, top: r.top - pad, width: r.width + 2 * pad, height: r.height + 2 * pad };
}

/** Make a zero-thickness rect (a caret) at least `min` CSS px thick in both directions. */
export function thicken(r: CssRect, min = 1.5): CssRect {
  const w = Math.max(r.width, min);
  const hgt = Math.max(r.height, min);
  return { left: r.left - (w - r.width) / 2, top: r.top - (hgt - r.height) / 2, width: w, height: hgt };
}

/** Canvas 2D transform `[a, b, c, d, e, f]` (device px). */
export type Matrix6 = [number, number, number, number, number, number];

/**
 * Transform that draws the engine's block tile (an upright raster of the user-space area
 * left of `block.x - pad`, baseline `descent` above the tile bottom) onto a page canvas,
 * honouring /Rotate and the MediaBox origin. `k` is device px per point (scale x dpr).
 */
export function tileMatrix(b: BlockBox, tileHeightPx: number, dims: PageDims, k: number, descent = defaultMetrics(b).descent): Matrix6 {
  const pad = Math.max(0.15 * pageFontSize(b), 1);
  const left = b.x - pad;
  const top = b.y - descent + tileHeightPx / k;
  const [px, py] = userToDisplay(dims, left, top);
  const [rx, ry] = userToDisplay(dims, left + 1, top);
  const [dx, dy] = userToDisplay(dims, left, top - 1);
  return [rx - px, ry - py, dx - px, dy - py, px * k, py * k];
}

/** User-space rect (`[x1,y1,x2,y2]`) the tile of the given pixel size occupies. */
export function tileRect(b: BlockBox, wPx: number, hPx: number, k: number, descent = defaultMetrics(b).descent): [number, number, number, number] {
  const pad = Math.max(0.15 * pageFontSize(b), 1);
  const bottom = b.y - descent;
  return [b.x - pad, bottom, b.x - pad + wPx / k, bottom + hPx / k];
}
