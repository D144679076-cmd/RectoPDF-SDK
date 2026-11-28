import { h } from '../dom';
import type { PageDims } from '../geometry';
import { HANDLES, boxFromCss, cssBox, resizeCss, typeKey, userDelta } from './model';
import type { Annot, Box, Handle } from './model';
import type { AnnotKey } from './strings';

/** What the layer needs from the editor. */
export interface LayerHost {
  scale(): number;
  pageEl(i: number): HTMLElement | null;
  dims(i: number): PageDims | undefined;
  label(key: AnnotKey, vars?: Record<string, string | number>): string;
}

export interface LayerCallbacks {
  onSelect(id: number): void;
  /** Move by a user-space delta. */
  onMove(a: Annot, dx: number, dy: number): void;
  /** Resize a shape to a new user-space rect. */
  onResize(a: Annot, rect: Box): void;
  onDelete(a: Annot): void;
}

const SELECTABLE = new Set(['Highlight', 'Underline', 'StrikeOut', 'Text', 'Ink', 'Square', 'Circle', 'FreeText', 'Stamp']);

/** Transparent hit boxes over the annotations the engine drew, with selection, move and resize. */
export class AnnotLayer {
  private layers = new Map<number, HTMLElement>();
  /** Boxes accept the pointer (Select sub-tool) or let it through (drawing sub-tools). */
  interactive = false;
  private items: Annot[] = [];
  private selected: number | null = null;

  constructor(
    private readonly host: LayerHost,
    private readonly cb: LayerCallbacks,
  ) {}

  /** Redraw every page layer. */
  paint(items: readonly Annot[], selected: number | null): void {
    this.items = [...items];
    this.selected = selected;
    for (const l of this.layers.values()) l.remove();
    this.layers.clear();
    const scale = this.host.scale();
    for (const a of this.items) {
      const pageEl = this.host.pageEl(a.page);
      const dims = this.host.dims(a.page);
      if (!pageEl || !dims || !SELECTABLE.has(a.subtype)) continue;
      let layer = this.layers.get(a.page);
      if (!layer) {
        layer = h('div', { class: 'pdfe-an-layer', attrs: { 'data-interactive': this.interactive ? 'on' : 'off' } });
        pageEl.append(layer);
        this.layers.set(a.page, layer);
      }
      layer.append(this.box(a, dims, scale));
    }
  }

  /** Switch pointer handling without rebuilding. */
  setInteractive(on: boolean): void {
    this.interactive = on;
    for (const l of this.layers.values()) l.setAttribute('data-interactive', on ? 'on' : 'off');
  }

  clear(): void {
    for (const l of this.layers.values()) l.remove();
    this.layers.clear();
    this.items = [];
  }

  /** Focus the box of annotation `id` (keyboard users come back here after the panel). */
  focus(id: number): void {
    (this.layers.get(this.items.find((a) => a.id === id)?.page ?? -1)?.querySelector(`[data-annot-id="${id}"]`) as HTMLElement | null)?.focus();
  }

  private box(a: Annot, dims: PageDims, scale: number): HTMLElement {
    const [l, t, r, b] = cssBox(dims, scale, a.rect);
    const isShape = a.subtype === 'Square' || a.subtype === 'Circle';
    const sel = a.id === this.selected;
    const el = h('div', {
      class: `pdfe-an${sel ? ' is-selected' : ''}`,
      attrs: {
        role: 'button',
        tabindex: sel || !this.interactive ? 0 : -1,
        'aria-pressed': sel ? 'true' : 'false',
        'aria-label': this.host.label('boxLabel', { type: this.host.label(typeKey(a.subtype)), n: a.page + 1 }),
        'data-annot-id': a.id,
        'data-testid': 'annot-box',
        'data-pdfe-nodraw': '',
      },
    });
    Object.assign(el.style, { left: `${l}px`, top: `${t}px`, width: `${Math.max(r - l, 6)}px`, height: `${Math.max(b - t, 6)}px` });
    el.addEventListener('pointerdown', (e) => this.press(e, a, el, dims, scale, null));
    el.addEventListener('keydown', (e) => this.key(e, a, dims));
    el.addEventListener('click', () => this.cb.onSelect(a.id));
    if (sel && isShape) {
      for (const hd of HANDLES) {
        const g = h('span', { class: `pdfe-an-handle is-${hd}`, attrs: { 'data-handle': hd, 'data-pdfe-nodraw': '', 'aria-hidden': 'true' } });
        g.addEventListener('pointerdown', (e) => this.press(e, a, el, dims, scale, hd));
        el.append(g);
      }
    }
    return el;
  }

  private key(e: KeyboardEvent, a: Annot, dims: PageDims): void {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      this.cb.onDelete(a);
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.cb.onSelect(a.id);
      return;
    }
    const step = e.shiftKey ? 10 : 1;
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const v = d[e.key];
    if (!v) return;
    e.preventDefault();
    e.stopPropagation();
    const [dx, dy] = userDelta(dims, v[0], v[1]);
    this.cb.onMove(a, dx, dy);
  }

  /** Pointer press on a box (move) or on a handle (resize). */
  private press(e: PointerEvent, a: Annot, el: HTMLElement, dims: PageDims, scale: number, handle: Handle | null): void {
    if (!this.interactive || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    this.cb.onSelect(a.id);
    const x0 = e.clientX;
    const y0 = e.clientY;
    const start = cssBox(dims, scale, a.rect);
    let cur: Box = start;
    let moved = false;
    const move = (ev: PointerEvent): void => {
      const dx = ev.clientX - x0;
      const dy = ev.clientY - y0;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      moved = true;
      cur = handle ? resizeCss(start, handle, dx, dy) : [start[0] + dx, start[1] + dy, start[2] + dx, start[3] + dy];
      Object.assign(el.style, { left: `${cur[0]}px`, top: `${cur[1]}px`, width: `${cur[2] - cur[0]}px`, height: `${cur[3] - cur[1]}px` });
    };
    const up = (): void => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (!moved) return;
      if (handle) this.cb.onResize(a, boxFromCss(dims, scale, cur[0], cur[1], cur[2], cur[3]));
      else {
        const [dx, dy] = userDelta(dims, (cur[0] - start[0]) / scale, (cur[1] - start[1]) / scale);
        this.cb.onMove(a, dx, dy);
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }
}
