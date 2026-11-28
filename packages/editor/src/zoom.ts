import { clampZoom, fitWidthScale, parseZoomAttr, stepZoom } from './geometry';
import type { DocSession } from './session';
import type { Store } from './state';
import type { Viewport } from './view/viewport';

export interface ZoomHost {
  store: Store;
  viewport(): Viewport;
  session(): DocSession | null;
  /** Value of the `zoom` attribute. */
  attr(): string | null;
}

/** Zoom and fit-width behaviour of the editor. */
export class ZoomController {
  constructor(private readonly host: ZoomHost) {}

  fitScale(): number {
    const maxW = Math.max(...(this.host.session()?.sizes.map((s) => s.widthPt) ?? [0]));
    return fitWidthScale(maxW, this.host.viewport().scroller.clientWidth);
  }

  /** Apply the `zoom` attribute to a newly opened document (`apply`: also scroll/resize the view). */
  applyInitial(apply = true): void {
    const z = parseZoomAttr(this.host.attr());
    if (z.fit) {
      this.host.store.set({ fitWidth: true });
      if (apply) this.refit();
    } else {
      this.host.store.set({ fitWidth: false, zoom: z.zoom });
      if (apply) this.host.viewport().setScale(z.zoom);
    }
  }

  refit(): void {
    const scale = this.fitScale();
    const { store } = this.host;
    if (Math.abs(scale - store.state.zoom) < 0.005 && this.host.viewport().scale === store.state.zoom) return;
    store.set({ zoom: scale, fitWidth: true });
    this.host.viewport().setScale(scale);
  }

  set(scale: number, fit = false): void {
    if (!this.host.session()) return;
    this.host.store.set({ zoom: scale, fitWidth: fit });
    this.host.viewport().setScale(scale);
  }

  setClamped(scale: number): void {
    this.set(clampZoom(scale));
  }

  step(dir: 1 | -1): void {
    this.set(stepZoom(this.host.store.state.zoom, dir));
  }

  fitWidth(): void {
    if (this.host.session()) this.set(this.fitScale(), true);
  }
}
