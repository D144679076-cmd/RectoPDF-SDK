import { vi } from 'vitest';

/** Minimal stand-in for `WasmDocument`; every method is a spy. */
export function makeDoc(over: Record<string, unknown> = {}) {
  return {
    page_count: vi.fn(() => 2),
    page_size: vi.fn(() => new Float64Array([600, 800])),
    search_text: vi.fn(() => '[]'),
    list_annotations: vi.fn(() => '[]'),
    free: vi.fn(),
    ...over,
  };
}

/** Stand-in for a rendered bitmap returned by `WasmRenderer.render_page`. */
export function makeBitmap(width = 100, height = 200) {
  return {
    width,
    height,
    rgba_bytes: vi.fn(() => new Uint8Array(width * height * 4)),
    free: vi.fn(),
  };
}
