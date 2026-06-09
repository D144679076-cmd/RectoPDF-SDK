/**
 * Convert canvas pixel coordinates (top-left origin) to PDF point
 * coordinates (bottom-left origin, 1pt = 1/72 inch).
 */
export function screenToPdf(
  sx: number,
  sy: number,
  canvasHeightPx: number,
  scale: number,
): { x: number; y: number } {
  return {
    x: sx / scale,
    y: (canvasHeightPx - sy) / scale,
  }
}

/**
 * Build the 8-value quad-points array required by highlight/strikeout
 * annotations (PDF spec order: UL, UR, LL, LR — in PDF space with
 * bottom-left origin).
 *
 * Parameters are in PDF point space, with y1 < y2 (y1 = bottom edge).
 */
export function rectToQuadPoints(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): Float64Array {
  // PDF quad order: upper-left, upper-right, lower-left, lower-right
  return new Float64Array([x1, y2, x2, y2, x1, y1, x2, y1])
}

/** Normalise a mouse-drag rectangle so x1 ≤ x2 and y1 ≤ y2. */
export function normaliseRect(
  ax: number,
  ay: number,
  bx: number,
  by: number,
): { x1: number; y1: number; x2: number; y2: number } {
  return {
    x1: Math.min(ax, bx),
    y1: Math.min(ay, by),
    x2: Math.max(ax, bx),
    y2: Math.max(ay, by),
  }
}
