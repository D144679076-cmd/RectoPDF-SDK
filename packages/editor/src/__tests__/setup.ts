import { vi } from 'vitest';

// jsdom has no canvas: provide a recording 2D context.
export const putImageData = vi.fn();
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({ putImageData })) as never;
}

if (!('createObjectURL' in URL)) {
  Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:fake'), revokeObjectURL: vi.fn() });
}
