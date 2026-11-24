import { watchEffect, type Ref } from 'vue';
import { getDpr } from '@pdf-core/pdf-ui-core';

export interface RenderResult {
  cssWidth: number;
  cssHeight: number;
}

/**
 * Watches doc/pageIndex/scale and re-renders onto canvasRef whenever they change.
 * Mirrors the pattern used in the existing web-editor useLazyRender composable.
 */
export function usePdfRenderer(
  canvasRef: Ref<HTMLCanvasElement | null>,
  doc: Ref<import('@pdf-core/sdk/wasm').WasmDocument | null>,
  pageIndex: Ref<number>,
  scale: Ref<number>,
  onRendered?: (width: number, height: number) => void,
) {
  watchEffect(async () => {
    // Read all reactive state synchronously before the first await.
    const canvas = canvasRef.value;
    const d = doc.value;
    const pi = pageIndex.value;
    const s = scale.value;

    if (!canvas || !d) return;

    const { WasmRenderer } = await import('@pdf-core/sdk/wasm');
    const dpr = getDpr();
    const result = WasmRenderer.render_page(d, pi, s * dpr);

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
    onRendered?.(cssWidth, cssHeight);
  });
}
