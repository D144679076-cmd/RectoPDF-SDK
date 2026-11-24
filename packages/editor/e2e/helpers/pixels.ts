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
