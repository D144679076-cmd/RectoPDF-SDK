import type { PdfViewport, CssPoint, CssRect } from './types.js';

/** PDF user-space point → CSS pixel. PDF origin is bottom-left; CSS is top-left. */
export function ptToCss(ptX: number, ptY: number, vp: PdfViewport): CssPoint {
  return {
    x: ptX * vp.scale,
    y: (vp.pageHeightPt - ptY) * vp.scale,
  };
}

/** PDF rect [x1,y1,x2,y2] in pts → CSS rect (top-left origin). */
export function pdfRectToCss(rect: [number, number, number, number], vp: PdfViewport): CssRect {
  const topLeft = ptToCss(rect[0], rect[3], vp);
  const bottomRight = ptToCss(rect[2], rect[1], vp);
  return {
    left: topLeft.x,
    top: topLeft.y,
    width: bottomRight.x - topLeft.x,
    height: bottomRight.y - topLeft.y,
  };
}

/** CSS pixel → PDF user-space point. */
export function cssToPt(cssX: number, cssY: number, vp: PdfViewport): CssPoint {
  return {
    x: cssX / vp.scale,
    y: vp.pageHeightPt - cssY / vp.scale,
  };
}

/** Build a PdfViewport from page dimensions and scale. */
export function makeViewport(widthPt: number, heightPt: number, scale: number, dpr: number): PdfViewport {
  return { pageWidthPt: widthPt, pageHeightPt: heightPt, scale, dpr };
}
