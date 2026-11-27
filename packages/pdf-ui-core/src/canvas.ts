import type { PageLayout } from './types.js';
import { getDpr } from './dpi.js';

export interface WasmDocLike {
  page_size(pageIndex: number): Float64Array;
}

export interface WasmRendererLike {
  render_page(doc: WasmDocLike, pageIndex: number, scale: number): {
    width: number;
    height: number;
    rgba_bytes(): Uint8Array;
    free(): void;
  };
}

/**
 * Render a PDF page onto a canvas using the WASM renderer.
 * Returns the logical CSS dimensions of the rendered page.
 */
export async function renderToCanvas(
  canvas: HTMLCanvasElement,
  doc: WasmDocLike,
  pageIndex: number,
  scale: number,
  renderer: WasmRendererLike,
): Promise<PageLayout> {
  const dpr = getDpr();
  const result = renderer.render_page(doc, pageIndex, scale * dpr);

  canvas.width = result.width;
  canvas.height = result.height;

  const cssWidth = result.width / dpr;
  const cssHeight = result.height / dpr;
  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;

  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.putImageData(
      new ImageData(new Uint8ClampedArray(result.rgba_bytes()), result.width, result.height),
      0,
      0,
    );
  }
  result.free();

  return { cssWidth, cssHeight };
}
