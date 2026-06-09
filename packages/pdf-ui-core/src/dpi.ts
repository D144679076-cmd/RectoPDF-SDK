/** Current device pixel ratio (≥1). */
export function getDpr(): number {
  return typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1;
}

/** Scale a logical CSS size to physical device pixels. */
export function logicalToPhysical(cssPixels: number, dpr?: number): number {
  return cssPixels * (dpr ?? getDpr());
}

/** Scale physical device pixels back to logical CSS pixels. */
export function physicalToLogical(devicePixels: number, dpr?: number): number {
  return devicePixels / (dpr ?? getDpr());
}
