/** A pointer position on a page, in page CSS pixels (origin top-left of the page box). */
export interface DragPoint {
  page: number;
  el: HTMLElement;
  x0: number;
  y0: number;
  x: number;
  y: number;
  /** The pointer moved further than the click tolerance. */
  moved: boolean;
}

export interface DragHandlers {
  /** Return `false` to ignore this press. */
  start?(p: DragPoint, e: PointerEvent): boolean | void;
  move?(p: DragPoint): void;
  end?(p: DragPoint): void;
  cancel?(): void;
}

const CLICK_TOLERANCE = 4;

/**
 * Pointer drag on the page stack (mouse, pen, touch). Page elements are found through `data-page`.
 * Presses on an element marked `data-pdfe-nodraw` (or inside one) are ignored. Escape cancels.
 */
export class PageDrag {
  enabled = false;
  private drag: DragPoint | null = null;

  constructor(
    private readonly scroller: HTMLElement,
    private readonly handlers: DragHandlers,
  ) {
    scroller.addEventListener('pointerdown', this.down);
  }

  get dragging(): boolean {
    return this.drag !== null;
  }

  /** Stop any drag in progress (calls `cancel`). */
  abort(): void {
    if (!this.drag) return;
    this.stop();
    this.handlers.cancel?.();
  }

  destroy(): void {
    this.stop();
    this.scroller.removeEventListener('pointerdown', this.down);
  }

  private local(e: PointerEvent, el: HTMLElement): [number, number] {
    const b = el.getBoundingClientRect();
    return [Math.max(0, Math.min(e.clientX - b.left, b.width)), Math.max(0, Math.min(e.clientY - b.top, b.height))];
  }

  private stop(): void {
    this.drag = null;
    if (typeof window === 'undefined') return;
    window.removeEventListener('pointermove', this.move);
    window.removeEventListener('pointerup', this.up);
    window.removeEventListener('keydown', this.key, true);
  }

  private down = (e: PointerEvent): void => {
    if (!this.enabled || e.button !== 0 || this.drag) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest?.('[data-pdfe-nodraw]')) return;
    const el = target?.closest?.('[data-page]') as HTMLElement | null;
    if (!el) return;
    const [x, y] = this.local(e, el);
    const p: DragPoint = { page: Number(el.getAttribute('data-page')), el, x0: x, y0: y, x, y, moved: false };
    if (this.handlers.start?.(p, e) === false) return;
    e.preventDefault();
    this.drag = p;
    window.addEventListener('pointermove', this.move);
    window.addEventListener('pointerup', this.up);
    window.addEventListener('keydown', this.key, true);
  };

  private move = (e: PointerEvent): void => {
    const d = this.drag;
    if (!d) return;
    [d.x, d.y] = this.local(e, d.el);
    d.moved = d.moved || Math.hypot(d.x - d.x0, d.y - d.y0) > CLICK_TOLERANCE;
    this.handlers.move?.(d);
  };

  private up = (e: PointerEvent): void => {
    const d = this.drag;
    if (!d) return;
    [d.x, d.y] = this.local(e, d.el);
    d.moved = d.moved || Math.hypot(d.x - d.x0, d.y - d.y0) > CLICK_TOLERANCE;
    this.stop();
    this.handlers.end?.(d);
  };

  private key = (e: KeyboardEvent): void => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    this.abort();
  };
}
