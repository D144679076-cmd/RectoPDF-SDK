import type { RenderResult } from '@pdf-core/sdk/wasm';
import { getWasm } from './_wasm';
import { PdfRenderError, wrapWasmError } from './errors';
import type { PdfDocument } from './document';

export interface RenderOptions {
  scale?: number;
  pageIndex?: number;
}

export interface PageImageData {
  imageData: ImageData;
  widthPx: number;
  heightPx: number;
}

export class PdfRenderer {
  /** Render a page to an `ImageData` ready for `ctx.putImageData()`. */
  static renderPage(doc: PdfDocument, pageIndex = 0, scale = 1.0): PageImageData {
    const { WasmRenderer } = getWasm();
    let result: RenderResult | null = null;
    try {
      result = WasmRenderer.render_page(doc.raw, pageIndex, scale);
      const { width, height } = result;
      const rgba = result.rgba_bytes();
      const imageData = new ImageData(new Uint8ClampedArray(rgba), width, height);
      return { imageData, widthPx: width, heightPx: height };
    } catch (e) {
      return wrapWasmError(e, PdfRenderError);
    } finally {
      result?.free();
    }
  }

  /**
   * Render a page to an `HTMLCanvasElement`, handling device pixel ratio automatically.
   * Returns the CSS pixel dimensions.
   */
  static renderToCanvas(
    canvas: HTMLCanvasElement,
    doc: PdfDocument,
    pageIndex = 0,
    cssScale = 1.0,
  ): { cssWidth: number; cssHeight: number } {
    const dpr = window.devicePixelRatio || 1;
    const { imageData, widthPx, heightPx } = PdfRenderer.renderPage(doc, pageIndex, cssScale * dpr);
    const cssWidth = widthPx / dpr;
    const cssHeight = heightPx / dpr;
    canvas.width = widthPx;
    canvas.height = heightPx;
    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;
    const ctx = canvas.getContext('2d')!;
    ctx.putImageData(imageData, 0, 0);
    return { cssWidth, cssHeight };
  }
}
