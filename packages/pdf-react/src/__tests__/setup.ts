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

// jsdom has neither IntersectionObserver nor scrollIntoView. Tests can drive the
// observer through `IntersectionObserverStub.instances`.
export class IntersectionObserverStub {
  static instances: IntersectionObserverStub[] = [];
  observed: Element[] = [];
  disconnected = false;
  constructor(
    public callback: (entries: Array<Partial<IntersectionObserverEntry>>) => void,
    public options?: IntersectionObserverInit,
  ) {
    IntersectionObserverStub.instances.push(this);
  }
  observe(el: Element) {
    this.observed.push(el);
  }
  unobserve() {}
  disconnect() {
    this.disconnected = true;
  }
}
(globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = IntersectionObserverStub;
Element.prototype.scrollIntoView = vi.fn();
