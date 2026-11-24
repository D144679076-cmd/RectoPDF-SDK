import { vi } from 'vitest';

// jsdom has no canvas implementation.
HTMLCanvasElement.prototype.getContext = vi.fn(() => ({ putImageData: vi.fn(), drawImage: vi.fn() })) as never;

// jsdom has no ImageData either.
if (typeof ImageData === 'undefined') {
  (globalThis as { ImageData?: unknown }).ImageData = class {
    constructor(
      public data: Uint8ClampedArray,
      public width: number,
      public height: number,
    ) {}
  };
}
