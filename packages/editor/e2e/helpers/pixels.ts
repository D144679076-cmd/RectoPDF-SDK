import { PNG } from 'pngjs';

/** Number of clearly non-white pixels in a PNG screenshot. */
export function inkPixels(png: Buffer): number {
  const img = PNG.sync.read(png);
  let n = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    if (img.data[i]! < 200 || img.data[i + 1]! < 200 || img.data[i + 2]! < 200) n++;
  }
  return n;
}

/** Number of near-black pixels (solid strokes only: ignores anti-aliasing fuzz, so bold vs regular is robust). */
export function strongInkPixels(png: Buffer): number {
  const img = PNG.sync.read(png);
  let n = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    if (img.data[i]! < 100 && img.data[i + 1]! < 100 && img.data[i + 2]! < 100) n++;
  }
  return n;
}

/** Number of clearly red pixels (colour change check). */
export function redPixels(png: Buffer): number {
  const img = PNG.sync.read(png);
  let n = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    if (img.data[i]! > 150 && img.data[i + 1]! < 110 && img.data[i + 2]! < 110) n++;
  }
  return n;
}

/** Number of pixels close to `rgb` (each channel within `tol`). */
export function colourPixels(png: Buffer, rgb: [number, number, number], tol = 40): number {
  const img = PNG.sync.read(png);
  let n = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    if (Math.abs(img.data[i]! - rgb[0]) <= tol && Math.abs(img.data[i + 1]! - rgb[1]) <= tol && Math.abs(img.data[i + 2]! - rgb[2]) <= tol) n++;
  }
  return n;
}

/** Number of yellowish pixels (high red and green, low blue): a highlight over white paper. */
export function yellowPixels(png: Buffer): number {
  const img = PNG.sync.read(png);
  let n = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    if (img.data[i]! > 200 && img.data[i + 1]! > 200 && img.data[i + 2]! < 170) n++;
  }
  return n;
}
