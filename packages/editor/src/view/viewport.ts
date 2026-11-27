import { h } from '../dom';
import {
  currentPageFor,
  layoutPages,
  pdfRectToPageCss,
  scrollTopForPage,
  visibleRange,
} from '../geometry';
import type { PageDims, PageLayout } from '../geometry';
import type { Pixels, RenderQueue } from './render-queue';

/** A search hit to highlight. */
export interface Hit {
  pageIndex: number;
  bounds: [number, number, number, number];
}

interface PageSlot {
  el: HTMLDivElement;
  canvas: HTMLCanvasElement;
  overlay: HTMLDivElement;
  paintedKey: string | null;
  requestedKey: string | null;
}

export interface ViewportCallbacks {
  onPageChange(page: number): void;
  onError?(err: unknown): void;
  pageLabel(n: number): string;
  /** A page canvas was (re)painted. */
  onPaint?(page: number): void;
  /** The scale changed. */
  onScale?(): void;
}

/** Pages kept painted around the visible window; farther canvases are released. */
const KEEP_RADIUS = 4;

/**
 * Vertical page stack with lazy rendering. Page boxes always exist (sized from
 * the document), canvases are painted only for pages near the viewport.
 */
export class Viewport {
  private slots: PageSlot[] = [];
  private sizes: PageDims[] = [];
  private _layout: PageLayout = layoutPages([], 1);
  private _scale = 1;
  private raf = 0;
  private gen = 0;
  private lastPage = -1;
  private hits: Hit[] = [];
  private hitIndex = -1;
  private queue: RenderQueue | null = null;
  private ro: ResizeObserver | null = null;
  private onScroll = (): void => this.schedule();

  constructor(
    readonly scroller: HTMLElement,
    readonly pagesEl: HTMLElement,
    private readonly cb: ViewportCallbacks,
    private readonly getDpr: () => number = () => window.devicePixelRatio || 1,
  ) {
    scroller.addEventListener('scroll', this.onScroll, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => this.schedule());
      this.ro.observe(scroller);
    }
  }

  get layout(): PageLayout {
    return this._layout;
  }

  get scale(): number {
    return this._scale;
  }

  get pageCount(): number {
    return this.slots.length;
  }

  /** Number of pages whose canvas currently holds a painted bitmap. */
  get paintedCount(): number {
    return this.slots.filter((s) => s.paintedKey !== null).length;
  }

  /** Attach a document. Pass `null` sizes to clear. */
  setDocument(sizes: PageDims[] | null, queue: RenderQueue | null, scale: number): void {
    this.gen++;
    this.queue = queue;
    this.sizes = sizes ?? [];
    this._scale = scale;
    this.lastPage = -1;
    this.hits = [];
    this.hitIndex = -1;
    this.pagesEl.replaceChildren();
    this.slots = this.sizes.map((_, i) => {
      const canvas = h('canvas', { attrs: { role: 'img', 'aria-label': this.cb.pageLabel(i + 1) } });
      const overlay = h('div', { class: 'pdfe-hl', attrs: { 'aria-hidden': 'true' } });
      const el = h('div', { class: 'pdfe-page', attrs: { 'data-page': i } }, canvas, overlay);
      this.pagesEl.append(el);
      return { el, canvas, overlay, paintedKey: null, requestedKey: null };
    });
    this.applyLayout();
    this.scroller.scrollTop = 0;
    this.update();
  }

  /** Change the scale, keeping the page at the top of the viewport anchored. */
  setScale(scale: number): void {
    if (scale === this._scale) return;
    const view = this.viewHeight();
    const cur = currentPageFor(this._layout, this.scroller.scrollTop, view);
    const frac = this._layout.heights[cur]
      ? (this.scroller.scrollTop - this._layout.tops[cur]!) / this._layout.heights[cur]!
      : 0;
    this._scale = scale;
    this.applyLayout();
    if (this.slots.length) {
      this.scroller.scrollTop = Math.max(0, this._layout.tops[cur]! + frac * this._layout.heights[cur]!);
    }
    this.renderHits();
    this.update();
    this.cb.onScale?.();
  }

  /** The element of page `index` (child overlays may be appended to it). */
  pageEl(index: number): HTMLElement | null {
    return this.slots[index]?.el ?? null;
  }

  /** Scroll so page `index` starts at the top. */
  scrollToPage(index: number): void {
    if (!this.slots.length) return;
    const i = Math.max(0, Math.min(index, this.slots.length - 1));
    this.scroller.scrollTop = scrollTopForPage(this._layout, i);
    this.update();
  }

  /** Scroll so a PDF rect on `pageIndex` sits in the upper third of the viewport. */
  scrollToRect(pageIndex: number, bounds: [number, number, number, number]): void {
    const dims = this.sizes[pageIndex];
    if (!dims) return;
    const r = pdfRectToPageCss(bounds, dims, this._scale);
    const y = this._layout.tops[pageIndex]! + r.top - this.viewHeight() / 3;
    this.scroller.scrollTop = Math.max(0, y);
    this.update();
  }

  /** Replace search highlights. `current` indexes into `hits` (or -1). */
  setHits(hits: Hit[], current: number): void {
    this.hits = hits;
    this.hitIndex = current;
    this.renderHits();
  }

  /** Force every painted page to re-render (content changed). */
  invalidate(): void {
    this.gen++;
    for (const s of this.slots) {
      s.paintedKey = null;
      s.requestedKey = null;
    }
    this.update();
  }

  /** Recompute current page and kick off renders for the visible window. */
  update(): void {
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    if (!this.slots.length) return;
    const top = this.scroller.scrollTop;
    const view = this.viewHeight();
    const [first, last] = visibleRange(this._layout, top, view);
    const cur = currentPageFor(this._layout, top, view);
    if (cur !== this.lastPage) {
      this.lastPage = cur;
      this.cb.onPageChange(cur);
    }
    this.queue?.prune((p) => p >= first - KEEP_RADIUS && p <= last + KEEP_RADIUS);
    for (let i = first; i <= last; i++) this.ensure(i, 'IMMEDIATE');
    for (let i = last + 1; i <= last + 2; i++) this.ensure(i, 'PREFETCH');
    this.ensure(first - 1, 'PREFETCH');
    // Idle-time warm-up of the pages just beyond the prefetch window (lowest priority, cancelled by prune on fast scrolls).
    for (const i of [last + 3, last + 4, first - 2, first - 3]) this.ensure(i, 'BACKGROUND');
    for (let i = 0; i < this.slots.length; i++) {
      if (i < first - KEEP_RADIUS || i > last + KEEP_RADIUS) this.release(i);
    }
  }

  destroy(): void {
    this.scroller.removeEventListener('scroll', this.onScroll);
    this.ro?.disconnect();
    if (this.raf) cancelAnimationFrame(this.raf);
    this.gen++;
  }

  private viewHeight(): number {
    return this.scroller.clientHeight || window.innerHeight || 800;
  }

  private schedule(): void {
    if (this.raf) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      this.update();
    });
  }

  private applyLayout(): void {
    this._layout = layoutPages(this.sizes, this._scale);
    this.slots.forEach((s, i) => {
      s.el.style.width = `${this._layout.widths[i]}px`;
      s.el.style.height = `${this._layout.heights[i]}px`;
    });
  }

  private keyFor(): string {
    return `${this._scale.toFixed(3)}@${this.getDpr()}`;
  }

  private ensure(i: number, priority: 'IMMEDIATE' | 'PREFETCH' | 'BACKGROUND'): void {
    const slot = this.slots[i];
    const queue = this.queue;
    if (!slot || !queue) return;
    const key = this.keyFor();
    if (slot.paintedKey === key) return;
    if (slot.requestedKey === key && priority !== 'IMMEDIATE') return;
    slot.requestedKey = key;
    const gen = this.gen;
    const dpr = this.getDpr();
    let fullPriority = priority;
    if (dpr > 1 && priority === 'IMMEDIATE' && !slot.el.hasAttribute('data-rendered') && !queue.getCached(i, this._scale * dpr)) {
      // Screen resolution first (about dpr^2 cheaper), then upgrade to the device pixel ratio.
      fullPriority = 'PREFETCH';
      queue
        .enqueue(i, this._scale, 'IMMEDIATE')
        .then((px) => {
          if (gen === this.gen && slot.requestedKey === key && slot.paintedKey !== key) this.paintPreview(slot, px);
        })
        .catch(() => undefined);
    }
    queue
      .enqueue(i, this._scale * dpr, fullPriority)
      .then((px) => {
        if (gen !== this.gen || slot.requestedKey !== key) return;
        this.paint(slot, px, key);
        this.cb.onPaint?.(i);
      })
      .catch((e: unknown) => {
        if (gen !== this.gen) return;
        if (slot.requestedKey === key) slot.requestedKey = null;
        if (!(e instanceof Error && e.name === 'StaleRenderError')) this.cb.onError?.(e);
      });
  }

  private paint(slot: PageSlot, px: Pixels, key: string): void {
    const { canvas } = slot;
    canvas.width = px.width;
    canvas.height = px.height;
    const ctx = canvas.getContext('2d');
    ctx?.putImageData(px as unknown as ImageData, 0, 0);
    slot.paintedKey = key;
    slot.el.setAttribute('data-rendered', 'true');
  }

  /** Paint a provisional lower-resolution bitmap (the canvas is CSS-scaled to the page box); no key is recorded. */
  private paintPreview(slot: PageSlot, px: Pixels): void {
    slot.canvas.width = px.width;
    slot.canvas.height = px.height;
    slot.canvas.getContext('2d')?.putImageData(px as unknown as ImageData, 0, 0);
    slot.el.setAttribute('data-rendered', 'true');
  }

  private release(i: number): void {
    const slot = this.slots[i];
    if (!slot || (slot.paintedKey === null && slot.requestedKey === null)) return;
    slot.paintedKey = null;
    slot.requestedKey = null;
    slot.canvas.width = 0;
    slot.canvas.height = 0;
    slot.el.removeAttribute('data-rendered');
  }

  private renderHits(): void {
    for (const s of this.slots) s.overlay.replaceChildren();
    this.hits.forEach((hit, idx) => {
      const slot = this.slots[hit.pageIndex];
      const dims = this.sizes[hit.pageIndex];
      if (!slot || !dims) return;
      const r = pdfRectToPageCss(hit.bounds, dims, this._scale);
      const mark = h('div', { class: idx === this.hitIndex ? 'pdfe-hit is-current' : 'pdfe-hit' });
      mark.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
      slot.overlay.append(mark);
    });
  }
}
