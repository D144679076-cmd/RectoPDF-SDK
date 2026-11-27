import { beforeEach, describe, expect, it, vi } from 'vitest';

const wasm = vi.hoisted(() => ({ default: vi.fn(async () => undefined) }));
vi.mock('@rectopdf/sdk/wasm', () => wasm);

import { renderToCanvas } from '../canvas';

describe('renderToCanvas', () => {
  const doc = { page_size: () => new Float64Array([600, 800]) };
  const bitmap = () => ({
    width: 200,
    height: 100,
    rgba_bytes: vi.fn(() => new Uint8Array(200 * 100 * 4)),
    free: vi.fn(),
  });

  beforeEach(() => {
    (globalThis as { ImageData?: unknown }).ImageData = class {
      constructor(public data: Uint8ClampedArray, public width: number, public height: number) {}
    };
  });

  it('renders at scale x dpr, sizes the canvas in CSS pixels, paints and frees', async () => {
    Object.defineProperty(window, 'devicePixelRatio', { value: 2, configurable: true });
    const put = vi.fn();
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getContext').mockReturnValue({ putImageData: put } as never);
    const b = bitmap();
    const renderer = { render_page: vi.fn(() => b) };
    const layout = await renderToCanvas(canvas, doc, 0, 1.5, renderer);
    expect(renderer.render_page).toHaveBeenCalledWith(doc, 0, 3);
    expect(canvas.width).toBe(200);
    expect(canvas.height).toBe(100);
    expect(canvas.style.width).toBe('100px');
    expect(canvas.style.height).toBe('50px');
    expect(layout).toEqual({ cssWidth: 100, cssHeight: 50 });
    expect(put).toHaveBeenCalledTimes(1);
    expect(b.free).toHaveBeenCalled();
    Object.defineProperty(window, 'devicePixelRatio', { value: 1, configurable: true });
  });

  it('still frees the bitmap when there is no 2D context', async () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getContext').mockReturnValue(null);
    const b = bitmap();
    await renderToCanvas(canvas, doc, 0, 1, { render_page: () => b });
    expect(b.free).toHaveBeenCalled();
  });
});

describe('initWasm', () => {
  beforeEach(() => {
    vi.resetModules();
    wasm.default.mockClear();
  });

  it('loads the module once, forwards the URL and shares the in-flight promise', async () => {
    const { initWasm } = await import('../init');
    await Promise.all([initWasm('/x.wasm'), initWasm('/ignored.wasm')]);
    await initWasm();
    expect(wasm.default).toHaveBeenCalledTimes(1);
    expect(wasm.default).toHaveBeenCalledWith('/x.wasm');
  });
});
