import type { EditBlock, EditState, EditStyle } from '@rectopdf/sdk';
import type { Translate } from '../i18n';
import type { PageDims } from '../geometry';
import type { Viewport } from '../view/viewport';
import { hitBlock, blockRect, paddedCss, xPtsAt } from './geo';
import { TextInput } from './input';
import { EditLayer } from './layer';
import { runAction } from './keys';
import { applyFormat } from './format';
import type { FormatCmd } from './format';
import type { TextAction, TextEditApi } from './keys';

/** What the tool needs from the editor element. */
export interface TextHost {
  viewport: Viewport;
  t: Translate;
  /** The SDK editor (null when no document is open). */
  api(): TextEditApi | null;
  dims(page: number): PageDims | undefined;
  /**
   * Called before a block is opened for editing: `true` = go ahead, `false` = refused,
   * promise = host decision pending (the block opens when it resolves `true`).
   */
  canEdit(): boolean | Promise<boolean>;
  /** The engine flushed a committed edit: re-render pages and mark the document dirty. */
  onCommitted(page: number): void;
  /** Editing state / message changed (drives the right panel). */
  onStatus(s: TextStatus): void;
  /** Ctrl/Cmd+Z or Y pressed while a block is open: the host commits the block, then undoes/redoes. */
  onHistory(kind: 'undo' | 'redo'): void;
  onError(e: unknown): void;
}

export interface TextStatus {
  editing: boolean;
  /** Warning shown in the panel (e.g. glyphs missing from the font), or `null`. */
  message: string | null;
  /** Active formatting of the open block (drives the format controls), `null` when idle. */
  style: EditStyle | null;
  /** Human-facing name of the open block's original font (e.g. `Arial`); `''` when idle or unnamed. */
  fontName: string;
}

interface ActiveEdit {
  page: number;
  block: EditBlock;
  state: EditState;
  tile: HTMLCanvasElement | null;
  tileKey: string;
  input: TextInput;
  /** Bumped by every formatting change (a pure format change is still an edit). */
  formatTick: number;
}

/**
 * The `text` tool: hover/open blocks, drive the engine's single edit model, paint the
 * live preview and commit or cancel. One block is edited at a time.
 */
export class TextTool {
  private on = false;
  private entered = -1;
  private blocks = new Map<number, EditBlock[]>();
  private layers = new Map<number, EditLayer>();
  private ghosts = new Set<number>();
  private edit: ActiveEdit | null = null;
  private hoverPage = -1;
  private drag: { page: number } | null = null;
  private gating = false;
  private message: string | null = null;
  /** Code points of IME composition text currently inserted in the engine as a preview. */
  private composeLen = 0;

  constructor(private readonly host: TextHost) {
    const { scroller } = host.viewport;
    scroller.addEventListener('mousedown', this.onDown);
    scroller.addEventListener('mousemove', this.onMove);
    scroller.addEventListener('mouseleave', this.onLeave);
    scroller.addEventListener('dblclick', this.onDbl);
  }

  /** True while a block is open for editing. */
  get editing(): boolean {
    return this.edit !== null;
  }

  /** Switch the tool on or off. Turning it off commits the open block and flushes the engine. */
  setActive(on: boolean): void {
    if (on === this.on) return;
    this.on = on;
    if (!on) {
      this.flush();
      this.clearHover();
    }
  }

  /**
   * Commit the open block (if it changed), flush engine edits to the writer pool and
   * re-render. Must run before saving. Safe to call when idle.
   */
  flush(): void {
    const api = this.host.api();
    if (!api) return;
    if (this.edit && !this.commit()) this.cancel();
    if (this.entered >= 0) {
      this.entered = -1;
      this.blocks.clear();
      api.textEditExit();
    }
  }

  /** Forget everything without touching the engine (document closed/replaced). */
  reset(): void {
    for (const l of this.layers.values()) l.destroy();
    this.layers.clear();
    this.ghosts.clear();
    this.edit = null;
    this.composeLen = 0;
    this.entered = -1;
    this.blocks.clear();
    this.hoverPage = -1;
    this.drag = null;
    this.gating = false;
    this.message = null;
    this.host.onStatus({ editing: false, message: null, style: null, fontName: '' });
  }

  /** Apply the Done button / click-outside: commit, or cancel when nothing changed. */
  done(): void {
    if (this.edit) this.commit();
  }

  /** Esc / Cancel: close the open block without changes. */
  cancel(): void {
    const api = this.host.api();
    if (!this.edit || !api) return;
    api.textEditCancel();
    this.close();
  }

  /** Repaint after a zoom change. */
  relayout(): void {
    this.clearHover();
    if (this.edit) this.repaint(true);
  }

  /** A page was repainted by the viewport: drop the ghost preview left after a commit. */
  pagePainted(page: number): void {
    if (this.ghosts.delete(page) && !(this.edit && this.edit.page === page)) this.layers.get(page)?.clearEdit();
  }

  // ── pointer ────────────────────────────────────────────────────────────

  private pageAt(e: MouseEvent): { page: number; x: number; y: number; el: HTMLElement } | null {
    const el = (e.target as Element | null)?.closest<HTMLElement>('.pdfe-page');
    if (!el) return null;
    const page = Number(el.dataset['page']);
    const r = el.getBoundingClientRect();
    return Number.isFinite(page) ? { page, x: e.clientX - r.left, y: e.clientY - r.top, el } : null;
  }

  private layer(page: number): EditLayer | null {
    let l = this.layers.get(page);
    if (!l) {
      const el = this.host.viewport.pageEl(page);
      if (!el) return null;
      l = new EditLayer(el);
      this.layers.set(page, l);
    }
    return l;
  }

  /** Blocks of a page, entering it in the engine on first use (flushes the previous page first). */
  private blocksOf(page: number): EditBlock[] {
    const api = this.host.api();
    if (!api) return [];
    if (this.entered !== page) {
      if (this.entered >= 0) {
        api.textEditExit();
        this.blocks.clear();
      }
      this.blocks.set(page, api.textEditEnter(page));
      this.entered = page;
    }
    return this.blocks.get(page) ?? [];
  }

  private clearHover(): void {
    if (this.hoverPage >= 0) this.layers.get(this.hoverPage)?.setHover(null);
    this.hoverPage = -1;
  }

  private onMove = (e: MouseEvent): void => {
    if (!this.on || this.drag) return;
    const hit = this.pageAt(e);
    if (!hit || (this.edit && this.edit.page !== hit.page)) return this.clearHover();
    try {
      const dims = this.host.dims(hit.page);
      if (!dims) return;
      const scale = this.host.viewport.scale;
      const b = hitBlock(this.blocksOf(hit.page), dims, hit.x, hit.y, scale);
      if (hit.page !== this.hoverPage) this.clearHover();
      this.hoverPage = hit.page;
      const isOpen = !!b && this.edit?.page === hit.page && this.edit.block.id === b.id;
      this.layer(hit.page)?.setHover(b && !isOpen ? paddedCss(blockRect(b), dims, scale, 2) : null);
      hit.el.style.cursor = b ? 'text' : '';
    } catch (err) {
      this.host.onError(err);
    }
  };

  private onLeave = (): void => this.clearHover();

  private onDown = (e: MouseEvent): void => {
    if (!this.on || e.button !== 0) return;
    const hit = this.pageAt(e);
    const inField = (e.target as Element).closest('.pdfe-tl-input');
    if (inField) return;
    // Keep keyboard focus in the hidden input while editing.
    if (this.edit || this.gating) e.preventDefault();
    if (this.gating) return;
    try {
      const dims = hit ? this.host.dims(hit.page) : undefined;
      const scale = this.host.viewport.scale;
      if (!hit || !dims) {
        if (this.edit) this.done();
        return;
      }
      const cur = this.edit;
      if (cur && cur.page === hit.page) {
        const inside = hitBlock([cur.block], dims, hit.x, hit.y, scale, 4);
        if (inside) {
          this.api()?.textEditClick(xPtsAt(cur.block, dims, hit.x, hit.y, scale), e.shiftKey);
          this.refresh('caret');
          this.drag = { page: hit.page };
          window.addEventListener('mousemove', this.onDrag);
          window.addEventListener('mouseup', this.onUp);
          return;
        }
      }
      if (cur && !this.commit()) return;
      const b = hitBlock(this.blocksOf(hit.page), dims, hit.x, hit.y, scale);
      if (b) {
        this.open(hit.page, b);
        if (this.edit) {
          this.api()?.textEditClick(xPtsAt(b, dims, hit.x, hit.y, scale), false);
          this.refresh('caret');
          e.preventDefault();
        } else if (this.gating) {
          // Host decision pending: keep the browser from moving focus; the block opens (and takes focus) on approval.
          e.preventDefault();
        }
      }
    } catch (err) {
      this.host.onError(err);
    }
  };

  private onDrag = (e: MouseEvent): void => {
    const cur = this.edit;
    if (!this.drag || !cur) return;
    const el = this.host.viewport.pageEl(cur.page);
    const dims = this.host.dims(cur.page);
    if (!el || !dims) return;
    const r = el.getBoundingClientRect();
    this.api()?.textEditClick(xPtsAt(cur.block, dims, e.clientX - r.left, e.clientY - r.top, this.host.viewport.scale), true);
    this.refresh('caret');
  };

  private onUp = (): void => {
    this.drag = null;
    window.removeEventListener('mousemove', this.onDrag);
    window.removeEventListener('mouseup', this.onUp);
  };

  private onDbl = (e: MouseEvent): void => {
    if (!this.on) return;
    const hit = this.pageAt(e);
    const dims = hit ? this.host.dims(hit.page) : undefined;
    const api = this.api();
    if (!hit || !dims || !api) return;
    try {
      let cur = this.edit;
      if (!cur || cur.page !== hit.page) {
        const b = hitBlock(this.blocksOf(hit.page), dims, hit.x, hit.y, this.host.viewport.scale);
        if (b) this.open(hit.page, b);
        cur = this.edit;
      }
      if (!cur || !hitBlock([cur.block], dims, hit.x, hit.y, this.host.viewport.scale, 4)) return;
      api.textEditSelectWord(xPtsAt(cur.block, dims, hit.x, hit.y, this.host.viewport.scale));
      this.refresh('caret');
    } catch (err) {
      this.host.onError(err);
    }
  };

  // ── editing ────────────────────────────────────────────────────────────

  private api(): TextEditApi | null {
    return this.host.api();
  }

  private status(message: string | null): void {
    this.message = message;
    this.publish();
  }

  /** Push editing state, warning and active style to the panel. */
  private publish(): void {
    const cur = this.edit;
    this.host.onStatus({
      editing: cur !== null,
      message: this.message,
      style: cur ? cur.state.style : null,
      fontName: cur ? cur.block.displayFont : '',
    });
  }

  /** Apply a formatting command to the open block's selection (or typing style) and repaint. */
  format(cmd: FormatCmd): void {
    const api = this.api();
    const cur = this.edit;
    if (!api || !cur) return;
    try {
      if (!applyFormat(api, cmd)) return;
      cur.formatTick++;
      this.refresh('text');
      cur.input.focus();
    } catch (err) {
      this.host.onError(err);
    }
  }

  /** Open `block` of `page` for editing (re-enters the page first: the engine keeps one edit model). */
  private open(page: number, block: EditBlock): void {
    if (this.gating) return;
    const ok = this.host.canEdit();
    if (ok === true) return this.openNow(page, block);
    if (ok === false) return;
    this.gating = true;
    void ok
      .then((allowed) => {
        this.gating = false;
        if (allowed && this.on && !this.edit && this.api()) this.openNow(page, block);
      })
      .catch(() => {
        this.gating = false;
      });
  }

  private openNow(page: number, block: EditBlock): void {
    const api = this.api();
    const layer = this.layer(page);
    if (!api || !layer) return;
    this.hoverPage = -1;
    if (this.entered !== page && this.entered >= 0) api.textEditExit();
    const fresh = api.textEditEnter(page);
    this.entered = page;
    this.blocks.set(page, fresh);
    const target = fresh.find((b) => b.id === block.id) ?? fresh.find((b) => b.text === block.text && b.x === block.x && b.y === block.y);
    if (!target || !api.textEditOpen(target.id)) return;
    const input = new TextInput(this.host.t('textEditorLabel'), {
      onAction: (a) => this.onAction(a),
      onInsert: (text) => this.onAction({ type: 'insert', text }),
      onCompose: (text) => this.compose(text),
    });
    layer.inputHost.append(input.el);
    layer.setHover(null);
    layer.clearEdit();
    this.ghosts.delete(page);
    this.edit = { page, block: target, state: api.textEditState(), tile: null, tileKey: '', input, formatTick: 0 };
    this.status(null);
    this.repaint(true);
    input.focus();
  }

  private onAction(a: TextAction): void {
    const api = this.api();
    const cur = this.edit;
    if (!api || !cur) return;
    try {
      if (a.type === 'commit') return void this.done();
      if (a.type === 'cancel') return this.cancel();
      if (a.type === 'undo' || a.type === 'redo') return this.host.onHistory(a.type);
      if (a.type === 'format') return this.format(a.cmd);
      if (a.type === 'copy' || a.type === 'cut') return this.clipboard(a.type === 'cut');
      this.refresh(runAction(api, a));
    } catch (err) {
      this.host.onError(err);
    }
  }

  /**
   * IME live preview: the composing text is inserted into the engine model (so the normal
   * preview overlay renders it) and swapped for the new composition text on every update.
   * `''` removes it again (`compositionend` then inserts the final text).
   */
  private compose(text: string): void {
    const api = this.api();
    if (!api || !this.edit) return;
    try {
      for (let i = 0; i < this.composeLen; i++) api.textEditBackspace();
      this.composeLen = 0;
      if (text) {
        api.textEditInsert(text);
        this.composeLen = [...text].length;
      }
      this.refresh('text');
    } catch (err) {
      this.host.onError(err);
    }
  }

  private clipboard(cut: boolean): void {
    const api = this.api();
    const s = this.edit && api?.textEditState();
    if (!api || !s || s.selStart === null || s.selEnd === null) return;
    const [lo, hi] = [Math.min(s.selStart, s.selEnd), Math.max(s.selStart, s.selEnd)];
    void navigator.clipboard?.writeText(s.text.slice(lo, hi)).catch(() => undefined);
    if (cut) {
      api.textEditBackspace();
      this.refresh('text');
    }
  }

  private refresh(effect: 'text' | 'caret' | 'none'): void {
    const api = this.api();
    if (!api || !this.edit || effect === 'none') return;
    this.edit.state = api.textEditState();
    this.repaint(effect === 'text');
    this.publish();
  }

  /** Re-raster the tile when needed and paint the overlay. */
  private repaint(force: boolean): void {
    const cur = this.edit;
    const api = this.api();
    const dims = cur && this.host.dims(cur.page);
    const layer = cur && this.layers.get(cur.page);
    if (!cur || !api || !dims || !layer) return;
    const scale = this.host.viewport.scale;
    const dpr = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;
    const key = `${cur.state.text}|${scale}|${dpr}|${cur.formatTick}`;
    if (force || key !== cur.tileKey) {
      try {
        const px = api.textEditRenderBlock(cur.block.id, scale * dpr).imageData;
        const c = cur.tile ?? document.createElement('canvas');
        c.width = px.width;
        c.height = px.height;
        c.getContext('2d')?.putImageData(px, 0, 0);
        cur.tile = c;
        cur.tileKey = key;
      } catch (err) {
        cur.tile = null;
        this.host.onError(err);
      }
    }
    const s = cur.state;
    layer.paint({
      dims, scale, dpr, block: cur.block, caretX: s.caretX, width: s.width, selStartX: s.selStartX, selEndX: s.selEndX,
      ascent: s.ascent, descent: s.descent,
      tile: cur.tile, tileW: cur.tile?.width ?? 0, tileH: cur.tile?.height ?? 0,
    });
  }

  /**
   * Commit the open block. Returns true when the edit was applied or was a no-op (the block is
   * closed); false when the engine refused it (glyphs missing from the font): the block stays open.
   */
  private commit(): boolean {
    const api = this.api();
    const cur = this.edit;
    if (!api || !cur) return true;
    const text = api.textEditState().text;
    if (text === cur.block.text && cur.formatTick === 0) {
      api.textEditCancel();
      this.close();
      return true;
    }
    const res = api.textEditCommit(cur.block.id);
    if (!res.committed) {
      const chars = [...new Set([...res.missing])].join(' ');
      this.status(this.host.t('textMissing', { chars: chars || '?' }));
      return false;
    }
    const { page } = cur;
    api.textEditExit();
    this.entered = -1;
    this.blocks.clear();
    this.ghosts.add(page);
    this.close(true);
    this.host.onCommitted(page);
    return true;
  }

  /** Tear down the open block's UI. `keepGhost` leaves the painted preview until the page repaints. */
  private close(keepGhost = false): void {
    const cur = this.edit;
    if (!cur) return;
    this.edit = null;
    this.composeLen = 0;
    cur.input.el.remove();
    const layer = this.layers.get(cur.page);
    if (layer) {
      if (keepGhost) layer.hideChrome();
      else layer.clearEdit();
    }
    this.status(null);
  }
}
