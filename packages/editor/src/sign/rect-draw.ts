import { h } from '../dom';
import { cssToUser, pdfRectToPageCss } from '../geometry';
import type { PageDims } from '../geometry';

/** A drawn signature rectangle in PDF user space. */
export interface DrawnRect {
  page: number;
  rect: [number, number, number, number];
}

/** Host surface needed to draw on the page view. */
export interface DrawSurface {
  scroller: HTMLElement;
  scale: number;
  pageEl(i: number): HTMLElement | null;
  dims(i: number): PageDims | undefined;
}

const MIN_CSS = 12;

/** Lets the user drag a rectangle on a page (pointer events; works with mouse and pen). */
export class RectDraw {
  private active = false;
  private rect: DrawnRect | null = null;
  private preview: HTMLElement | null = null;
  private drag: { page: number; el: HTMLElement; x0: number; y0: number; box: HTMLElement } | null = null;

  constructor(
    private readonly surface: DrawSurface,
    private readonly onRect: (r: DrawnRect | null) => void,
    private readonly label: (page: number) => string,
  ) {
    surface.scroller.addEventListener('pointerdown', this.down);
  }

  setActive(on: boolean): void {
    this.active = on;
    if (!on) this.cancelDrag();
    this.paint();
  }

  get current(): DrawnRect | null {
    return this.rect;
  }

  /** Forget the rectangle (new document, or after signing). */
  clear(): void {
    this.rect = null;
    this.cancelDrag();
    this.preview = null;
    this.onRect(null);
  }

  /** Re-draw the preview after the view was rebuilt or rescaled. */
  paint(): void {
    this.preview?.remove();
    this.preview = null;
    const r = this.rect;
    if (!r || !this.active) return;
    const el = this.surface.pageEl(r.page);
    const dims = this.surface.dims(r.page);
    if (!el || !dims) return;
    const css = pdfRectToPageCss(r.rect, dims, this.surface.scale);
    this.preview = h('div', { class: 'pdfe-sign-rect', attrs: { 'data-testid': 'sign-rect', role: 'img', 'aria-label': this.label(r.page + 1) } });
    Object.assign(this.preview.style, { left: `${css.left}px`, top: `${css.top}px`, width: `${css.width}px`, height: `${css.height}px` });
    el.append(this.preview);
  }

  private cancelDrag(): void {
    this.drag?.box.remove();
    this.drag = null;
    window.removeEventListener('pointermove', this.move);
    window.removeEventListener('pointerup', this.up);
  }

  private local(e: PointerEvent, el: HTMLElement): [number, number] {
    const b = el.getBoundingClientRect();
    return [Math.max(0, Math.min(e.clientX - b.left, b.width)), Math.max(0, Math.min(e.clientY - b.top, b.height))];
  }

  private down = (e: PointerEvent): void => {
    if (!this.active || e.button !== 0) return;
    const el = (e.target as HTMLElement).closest?.('[data-page]') as HTMLElement | null;
    if (!el) return;
    e.preventDefault();
    const page = Number(el.getAttribute('data-page'));
    const [x0, y0] = this.local(e, el);
    const box = h('div', { class: 'pdfe-sign-rect' });
    el.append(box);
    this.preview?.remove();
    this.preview = null;
    this.drag = { page, el, x0, y0, box };
    window.addEventListener('pointermove', this.move);
    window.addEventListener('pointerup', this.up);
  };

  private move = (e: PointerEvent): void => {
    const d = this.drag;
    if (!d) return;
    const [x, y] = this.local(e, d.el);
    Object.assign(d.box.style, { left: `${Math.min(x, d.x0)}px`, top: `${Math.min(y, d.y0)}px`, width: `${Math.abs(x - d.x0)}px`, height: `${Math.abs(y - d.y0)}px` });
  };

  private up = (e: PointerEvent): void => {
    const d = this.drag;
    if (!d) return;
    const [x, y] = this.local(e, d.el);
    this.cancelDrag();
    const dims = this.surface.dims(d.page);
    if (!dims || Math.abs(x - d.x0) < MIN_CSS || Math.abs(y - d.y0) < MIN_CSS) return this.paint();
    const s = this.surface.scale;
    const [ax, ay] = cssToUser(dims, d.x0, d.y0, s);
    const [bx, by] = cssToUser(dims, x, y, s);
    this.rect = { page: d.page, rect: [Math.min(ax, bx), Math.min(ay, by), Math.max(ax, bx), Math.max(ay, by)] };
    this.paint();
    this.onRect(this.rect);
  };

  destroy(): void {
    this.cancelDrag();
    this.surface.scroller.removeEventListener('pointerdown', this.down);
  }
}
