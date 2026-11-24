import { useRef, useEffect, useCallback } from 'react';
import { getDpr } from '@pdf-core/pdf-ui-core';

export interface RenderState {
  cssWidth: number;
  cssHeight: number;
}

/**
 * Renders a single PDF page onto a canvas ref whenever doc/pageIndex/scale change.
 * Returns a render callback and the latest CSS dimensions.
 */
export function usePdfRenderer(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  doc: import('@pdf-core/sdk/wasm').WasmDocument | null,
  pageIndex: number,
  scale: number,
  onRendered?: (width: number, height: number) => void,
) {
  const onRenderedRef = useRef(onRendered);
  onRenderedRef.current = onRendered;

  const render = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas || !doc) return;

    const { WasmRenderer } = await import('@pdf-core/sdk/wasm');
    const dpr = getDpr();
    const result = WasmRenderer.render_page(doc, pageIndex, scale * dpr);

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
    onRenderedRef.current?.(cssWidth, cssHeight);
  }, [canvasRef, doc, pageIndex, scale]);

  useEffect(() => { void render(); }, [render]);

  return { render };
}
