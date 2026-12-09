import { h } from '../dom';
import type { CssRect, PageDims } from '../geometry';
import { blockRect, defaultMetrics, paddedCss, pageFontSize, thicken, tileMatrix, tileRect } from './geo';
import type { BlockBox, LineMetrics } from './geo';

/** What to paint for the block being edited. */
export interface PaintModel {
  dims: PageDims;
  /** CSS px per point. */
  scale: number;
  dpr: number;
  block: BlockBox;
  /** Live edit state (x offsets in points from the block origin). */
  caretX: number;
  width: number;
  selStartX: number | null;
  selEndX: number | null;
  /** Engine line metrics in page points (0 = not reported; fall back to the block's page font size). */
  ascent: number;
  descent: number;
  /** Rendered tile (opaque RGBA) or `null` when none is available. */
  tile: CanvasImageSource | null;
  tileW: number;
  tileH: number;
}

function place(el: HTMLElement, r: CssRect | null): void {
  el.hidden = r === null;
  if (r) el.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
}

/**
 * Per-page overlay for the text tool: hover outline, the live preview canvas (cover +
 * block tile), selection, caret and the edit outline. Pointer-transparent; the tool
 * listens on the page stack.
 */
export class EditLayer {
  readonly el: HTMLElement;
  private hover = h('div', { class: 'pdfe-tl-hover', attrs: { 'aria-hidden': 'true' } });
  private canvas = h('canvas', { class: 'pdfe-tl-canvas', attrs: { 'aria-hidden': 'true' } });
  private box = h('div', { class: 'pdfe-tl-box', attrs: { 'aria-hidden': 'true' } });
  private sel = h('div', { class: 'pdfe-tl-sel', attrs: { 'aria-hidden': 'true' } });
  private caret = h('div', { class: 'pdfe-tl-caret', attrs: { 'aria-hidden': 'true' } });
  private anchor = h('div', { class: 'pdfe-tl-anchor' });

  constructor(readonly pageEl: HTMLElement) {
    this.el = h('div', { class: 'pdfe-tl' }, this.hover, this.canvas, this.sel, this.box, this.caret, this.anchor);
    this.clearEdit();
    place(this.hover, null);
    pageEl.append(this.el);
  }

  /** Element the hidden textarea is placed in (follows the caret). */
  get inputHost(): HTMLElement {
    return this.anchor;
  }

  setHover(rect: CssRect | null): void {
    place(this.hover, rect);
  }

  /** Remove the edit chrome (box, selection, caret) but keep the painted canvas (ghost until repaint). */
  hideChrome(): void {
    place(this.box, null);
    place(this.sel, null);
    place(this.caret, null);
  }

  /** Remove everything shown for an edit, including the preview canvas. */
  clearEdit(): void {
    this.hideChrome();
    const ctx = this.canvas.getContext('2d');
    ctx?.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.canvas.width = 0;
    this.canvas.height = 0;
  }

  destroy(): void {
    this.el.remove();
  }

  /** Paint the cover + tile and position selection, caret and outline. */
  paint(m: PaintModel): void {
    const { dims, scale, dpr, block } = m;
    const k = scale * dpr;
    const fs = pageFontSize(block);
    // The engine measures the open block's real ascent/descent in page points; before
    // it reports them, fall back to the page-space font size (not the raw Tf operand,
    // which differs whenever Tm/CTM scale the text).
    const metrics: LineMetrics = m.ascent > 0 && m.descent > 0 ? { ascent: m.ascent, descent: m.descent } : defaultMetrics(block);
    const cssW = dims.widthPt * scale;
    const cssH = dims.heightPt * scale;
    const w = Math.max(1, Math.round(cssW * dpr));
    const hh = Math.max(1, Math.round(cssH * dpr));
    if (this.canvas.width !== w || this.canvas.height !== hh) {
      this.canvas.width = w;
      this.canvas.height = hh;
    }
    const ctx = this.canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, hh);
      // White cover hides the original glyphs (original box, widened to the live text).
      const cover = paddedCss(blockRect(block, Math.max(block.width, m.width), metrics), dims, scale, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cover.left * dpr, cover.top * dpr, cover.width * dpr, cover.height * dpr);
      if (m.tile && m.tileW > 0) {
        const tr = paddedCss(tileRect(block, m.tileW, m.tileH, k, metrics.descent), dims, scale);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(tr.left * dpr, tr.top * dpr, tr.width * dpr, tr.height * dpr);
        const [a, b, c, d, e, f] = tileMatrix(block, m.tileH, dims, k, metrics.descent);
        ctx.setTransform(a, b, c, d, e, f);
        ctx.drawImage(m.tile, 0, 0);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
    }
    const live = Math.max(m.width, 0);
    place(this.box, paddedCss(blockRect(block, Math.max(block.width, live), metrics), dims, scale, 3));
    if (m.selStartX !== null && m.selEndX !== null && m.selStartX !== m.selEndX) {
      const [lo, hi] = m.selStartX < m.selEndX ? [m.selStartX, m.selEndX] : [m.selEndX, m.selStartX];
      const r = blockRect({ ...block, x: block.x + lo }, hi - lo, metrics);
      place(this.sel, paddedCss(r, dims, scale));
    } else place(this.sel, null);
    const cr = blockRect({ ...block, x: block.x + m.caretX }, 0, metrics);
    const caretCss = thicken(paddedCss([cr[0], cr[1] + 0.05 * fs, cr[2], cr[3] - 0.1 * fs], dims, scale));
    place(this.caret, caretCss);
    place(this.anchor, { left: caretCss.left, top: caretCss.top, width: 1, height: caretCss.height });
    this.anchor.hidden = false;
  }
}
