import { h } from '../dom';
import type { PageDims } from '../geometry';
import type { RenderQueue } from './render-queue';

interface Thumb {
  button: HTMLButtonElement;
  canvas: HTMLCanvasElement;
  painted: boolean;
}

/** CSS width of a thumbnail image inside the 168px sidebar. */
export const THUMB_CSS_WIDTH = 132;

/** Left sidebar: lazily rendered page thumbnails with an active outline. */
export class Thumbnails {
  private thumbs: Thumb[] = [];
  private io: IntersectionObserver | null = null;
  private queue: RenderQueue | null = null;
  private sizes: PageDims[] = [];
  private active = -1;
  private gen = 0;

  constructor(
    readonly list: HTMLElement,
    private readonly cb: {
      onPick(page: number): void;
      label(n: number): string;
      getDpr?: () => number;
    },
  ) {}

  get count(): number {
    return this.thumbs.length;
  }

  setDocument(sizes: PageDims[] | null, queue: RenderQueue | null): void {
    this.gen++;
    this.io?.disconnect();
    this.io = null;
    this.queue = queue;
    this.sizes = sizes ?? [];
    this.active = -1;
    this.list.replaceChildren();
    this.thumbs = this.sizes.map((dims, i) => {
      const canvas = h('canvas', { attrs: { 'aria-hidden': 'true' } });
      canvas.style.aspectRatio = `${dims.widthPt} / ${dims.heightPt}`;
      const button = h(
        'button',
        {
          class: 'pdfe-thumb',
          attrs: { type: 'button', 'aria-label': this.cb.label(i + 1), 'data-thumb': i },
          on: { click: () => this.cb.onPick(i) },
        },
        h('span', { class: 'pdfe-thumb-img' }, canvas),
        h('span', { class: 'pdfe-thumb-num', text: String(i + 1) }),
      );
      this.list.append(button);
      return { button, canvas, painted: false };
    });
    if (typeof IntersectionObserver !== 'undefined') {
      this.io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            const idx = Number((e.target as HTMLElement).getAttribute('data-thumb'));
            this.paint(idx);
            this.io?.unobserve(e.target);
          }
        },
        { root: this.list.parentElement, rootMargin: '200px 0px' },
      );
      for (const t of this.thumbs) this.io.observe(t.button);
    } else {
      for (let i = 0; i < this.thumbs.length; i++) this.paint(i);
    }
  }

  /** Mark page `index` active and keep it visible inside the sidebar. */
  setActive(index: number): void {
    if (index === this.active) return;
    this.thumbs[this.active]?.button.classList.remove('is-active');
    this.thumbs[this.active]?.button.removeAttribute('aria-current');
    this.active = index;
    const t = this.thumbs[index];
    if (!t) return;
    t.button.classList.add('is-active');
    t.button.setAttribute('aria-current', 'page');
    const box = this.list.parentElement;
    if (box) {
      const top = t.button.offsetTop;
      const bottom = top + t.button.offsetHeight;
      if (top < box.scrollTop) box.scrollTop = top - 8;
      else if (bottom > box.scrollTop + box.clientHeight) box.scrollTop = bottom - box.clientHeight + 8;
    }
  }

  private paint(index: number): void {
    const t = this.thumbs[index];
    const dims = this.sizes[index];
    const queue = this.queue;
    if (!t || !dims || !queue || t.painted) return;
    t.painted = true;
    const dpr = this.cb.getDpr?.() ?? (window.devicePixelRatio || 1);
    const scale = (THUMB_CSS_WIDTH * dpr) / dims.widthPt;
    const gen = this.gen;
    queue
      .enqueue(index, scale, 'BACKGROUND')
      .then((px) => {
        if (gen !== this.gen) return;
        t.canvas.width = px.width;
        t.canvas.height = px.height;
        t.canvas.getContext('2d')?.putImageData(px as unknown as ImageData, 0, 0);
        t.button.setAttribute('data-rendered', 'true');
      })
      .catch(() => {
        t.painted = false;
      });
  }
}
