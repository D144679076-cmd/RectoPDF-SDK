import { h } from '../dom';
import type { PageDims } from '../geometry';
import type { RenderQueue } from './render-queue';
import { clickSelect, dropTarget, slotAt } from '../pages/selection';
import type { SelectionState } from '../pages/selection';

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
      /** The page selection changed (user click or `setSelection`). */
      onSelect?(selected: number[]): void;
      /** A thumbnail was dragged (or Alt+Arrow'd) so the page at `from` should end up at `to`. */
      onMove?(from: number, to: number): void;
    },
  ) {}

  private sel: SelectionState = { selected: new Set([0]), anchor: 0 };
  private drag: { from: number; startY: number; active: boolean; slot: number } | null = null;
  private indicator: HTMLElement | null = null;
  private suppressClick = false;

  /** Selected page indices, ascending. */
  get selection(): number[] {
    return [...this.sel.selected].filter((i) => i < this.thumbs.length).sort((a, b) => a - b);
  }

  /** Replace the selection (does not notify). */
  setSelection(indices: readonly number[]): void {
    const selected = new Set(indices.filter((i) => i >= 0 && i < this.thumbs.length));
    this.sel = { selected, anchor: indices[0] ?? 0 };
    this.paintSelection();
  }

  private paintSelection(): void {
    this.thumbs.forEach((t, i) => {
      const on = this.sel.selected.has(i);
      t.button.classList.toggle('is-selected', on);
      t.button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  private onThumbClick(i: number, e: MouseEvent): void {
    if (this.suppressClick) {
      this.suppressClick = false;
      return;
    }
    const toggle = e.ctrlKey || e.metaKey;
    this.sel = clickSelect(this.sel, i, toggle, e.shiftKey);
    this.paintSelection();
    this.cb.onSelect?.(this.selection);
    if (!toggle && !e.shiftKey) this.cb.onPick(i);
  }

  private onThumbKey(i: number, e: KeyboardEvent): void {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const to = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (to >= 0 && to < this.thumbs.length) this.cb.onMove?.(i, to);
  }

  private onThumbDown(i: number, e: PointerEvent): void {
    if (e.button !== 0 || e.pointerType === 'touch' || !this.cb.onMove) return;
    this.drag = { from: i, startY: e.clientY, active: false, slot: i };
    const btn = this.thumbs[i]!.button;
    const move = (ev: PointerEvent): void => this.onDragMove(ev);
    const up = (ev: PointerEvent): void => {
      btn.removeEventListener('pointermove', move);
      btn.removeEventListener('pointerup', up);
      btn.removeEventListener('pointercancel', up);
      this.onDragEnd(ev.type === 'pointerup');
    };
    btn.addEventListener('pointermove', move);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
  }

  private onDragMove(e: PointerEvent): void {
    const d = this.drag;
    if (!d) return;
    if (!d.active) {
      if (Math.abs(e.clientY - d.startY) < 6) return;
      d.active = true;
      this.thumbs[d.from]!.button.setPointerCapture?.(e.pointerId);
      this.thumbs[d.from]!.button.classList.add('is-dragging');
      this.list.classList.add('is-reordering');
    }
    const mids = this.thumbs.map((t) => {
      const r = t.button.getBoundingClientRect();
      return r.top + r.height / 2;
    });
    d.slot = slotAt(mids, e.clientY);
    this.showIndicator(d.slot);
  }

  private showIndicator(slot: number): void {
    if (!this.indicator) {
      this.indicator = h('div', { class: 'pdfe-drop', attrs: { 'aria-hidden': 'true', 'data-testid': 'drop-indicator' } });
      this.list.append(this.indicator);
    }
    const ref = this.thumbs[slot]?.button;
    const last = this.thumbs[this.thumbs.length - 1]?.button;
    const top = ref ? ref.offsetTop - 4 : last ? last.offsetTop + last.offsetHeight + 2 : 0;
    this.indicator.style.top = `${top}px`;
  }

  private onDragEnd(commit: boolean): void {
    const d = this.drag;
    this.drag = null;
    this.indicator?.remove();
    this.indicator = null;
    this.list.classList.remove('is-reordering');
    if (!d) return;
    this.thumbs[d.from]?.button.classList.remove('is-dragging');
    if (!d.active) return;
    this.suppressClick = true;
    setTimeout(() => (this.suppressClick = false), 0);
    const to = commit ? dropTarget(d.from, d.slot) : null;
    if (to !== null) this.cb.onMove?.(d.from, to);
  }

  get count(): number {
    return this.thumbs.length;
  }

  setDocument(sizes: PageDims[] | null, queue: RenderQueue | null, selection: readonly number[] = [0]): void {
    this.gen++;
    this.io?.disconnect();
    this.io = null;
    this.queue = queue;
    this.sizes = sizes ?? [];
    this.active = -1;
    this.drag = null;
    this.indicator = null;
    this.list.replaceChildren();
    this.thumbs = this.sizes.map((dims, i) => {
      const canvas = h('canvas', { attrs: { 'aria-hidden': 'true' } });
      canvas.style.aspectRatio = `${dims.widthPt} / ${dims.heightPt}`;
      const button = h(
        'button',
        {
          class: 'pdfe-thumb',
          attrs: { type: 'button', 'aria-label': this.cb.label(i + 1), 'aria-pressed': 'false', 'data-thumb': i, 'data-rotate': dims.rotate ?? 0 },
          on: {
            click: (e) => this.onThumbClick(i, e as MouseEvent),
            pointerdown: (e) => this.onThumbDown(i, e as PointerEvent),
            keydown: (e) => this.onThumbKey(i, e as KeyboardEvent),
          },
        },
        h('span', { class: 'pdfe-thumb-img' }, canvas),
        h('span', { class: 'pdfe-thumb-num', text: String(i + 1) }),
      );
      this.list.append(button);
      return { button, canvas, painted: false };
    });
    this.setSelection(selection);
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
