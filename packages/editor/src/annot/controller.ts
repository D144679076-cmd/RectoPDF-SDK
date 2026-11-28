import { h } from '../dom';
import { auxTranslator } from '../aux-i18n';
import type { Feature, FeatureHost } from '../features';
import { cssToUser, pdfRectToPageCss } from '../geometry';
import { PageDrag } from '../shared/drag';
import type { DragPoint } from '../shared/drag';
import { WordCache, quadPoints, textOf, wordIndexAt, wordsBetween, unionBox } from '../shared/words';
import type { Word } from '../shared/words';
import { AnnotLayer } from './layer';
import { AnnotState, boxFromCss, centredBox, isMarkup, isShape, kindOf, thinStroke, typeKey } from './model';
import type { Annot, AnnotTool, Box } from './model';
import { AnnotPanel } from './panel';
import { EN, VI } from './strings';
import type { AnnotKey } from './strings';

/** The Annotate tool: creates, selects, edits and lists annotations through the engine. */
export class AnnotController implements Feature {
  readonly panel: HTMLElement;
  readonly state = new AnnotState();
  private readonly t: (k: AnnotKey, v?: Record<string, string | number>) => string;
  private readonly view: AnnotPanel;
  private readonly layer: AnnotLayer;
  private readonly drag: PageDrag;
  private readonly words: WordCache;
  private items: Annot[] = [];
  private active = false;
  private previews: HTMLElement[] = [];
  private stroke: Array<[number, number]> = [];
  private strokeEl: SVGPolylineElement | null = null;

  constructor(private readonly host: FeatureHost) {
    this.t = auxTranslator(EN, VI, host.lang, host.overrides);
    const scale = (): number => host.viewport.scale;
    this.layer = new AnnotLayer(
      { scale, pageEl: (i) => host.viewport.pageEl(i), dims: (i) => host.session()?.sizes[i], label: (k, v) => this.t(k, v) },
      {
        onSelect: (id) => this.select(id),
        onMove: (a, dx, dy) => this.edit(() => this.ed().updateMarkup(a.id, { translate: [dx, dy] }), this.t('announceMoved')),
        onResize: (a, rect) => this.edit(() => this.ed().updateMarkup(a.id, { rect })),
        onDelete: (a) => this.remove(a),
      },
    );
    this.view = new AnnotPanel(this.t, {
      onTool: (tool) => this.state.setTool(tool),
      onColor: (c) => {
        this.state.setColor(c);
        this.patchSelected({ color: c });
      },
      onOpacity: (o) => {
        this.state.setOpacity(o);
        this.patchSelected({ opacity: o });
      },
      onWidth: (w) => this.state.setWidth(w),
      onCentre: () => this.placeAtCentre(),
      onMatch: () => this.markMatch(),
      onNoteAdd: (text) => this.addNote(text),
      onNoteCancel: () => this.state.setPendingNote(null),
      onContents: (id, text) => this.edit(() => this.ed().updateMarkup(id, { contents: text })),
      onDelete: (id) => {
        const a = this.items.find((x) => x.id === id);
        if (a) this.remove(a);
      },
      onPick: (a) => {
        this.state.setTool('select');
        this.select(a.id);
        host.viewport.scrollToRect(a.page, a.rect);
        this.layer.focus(a.id);
      },
    });
    this.panel = this.view.el;
    this.words = new WordCache((p) => host.session()?.textSpans(p) ?? []);
    this.drag = new PageDrag(host.viewport.scroller, {
      start: (p) => this.dragStart(p),
      move: (p) => this.dragMove(p),
      end: (p) => this.dragEnd(p),
      cancel: () => this.clearPreview(),
    });
    this.state.subscribe((v) => {
      this.view.update(v);
      this.view.setSelected(this.items.find((a) => a.id === v.selected) ?? null);
      this.syncMode();
      this.layer.paint(this.items, v.selected);
    });
    this.view.update(this.state.view);
  }

  private ed() {
    const s = this.host.session();
    if (!s) throw new Error('No document is open');
    return s.editor;
  }

  private get allowed(): boolean {
    return this.host.tier() !== 'Free';
  }

  private syncMode(): void {
    const v = this.state.view;
    this.drag.enabled = this.active && this.allowed;
    this.layer.setInteractive(this.active && this.allowed && v.tool === 'select');
    this.host.viewport.scroller.dataset['annotMode'] = this.active ? v.tool : '';
  }

  // ── Feature ───────────────────────────────────────────────────────────

  setActive(on: boolean): void {
    this.active = on;
    this.view.setAvailable(this.allowed);
    this.syncMode();
    if (!on) {
      this.clearPreview();
      this.state.setPendingNote(null);
    }
  }

  documentChanged(): void {
    this.words.clear();
    this.state.select(null);
    this.state.setPendingNote(null);
    this.view.setAvailable(this.allowed);
    this.reload();
  }

  scaleChanged(): void {
    this.layer.paint(this.items, this.state.view.selected);
  }

  historyChanged(): void {
    this.words.clear();
    this.reload();
  }

  history(): boolean {
    return false;
  }

  flush(): void {
    /* edits are committed on change events */
  }

  dispose(): void {
    this.drag.destroy();
    this.layer.clear();
    this.clearPreview();
  }

  // ── Items ─────────────────────────────────────────────────────────────

  private reload(): void {
    const s = this.host.session();
    const out: Annot[] = [];
    if (s && this.allowed) {
      for (let p = 0; p < s.pageCount; p++) {
        try {
          for (const a of s.editor.listMarkup(p)) out.push({ ...a, page: p });
        } catch {
          /* a page without readable annotations lists none */
        }
      }
    }
    this.items = out;
    const sel = this.state.view.selected;
    if (sel !== null && !out.some((a) => a.id === sel)) this.state.select(null);
    this.view.setItems(out);
    this.view.setSelected(out.find((a) => a.id === this.state.view.selected) ?? null);
    this.layer.paint(out, this.state.view.selected);
  }

  private select(id: number | null): void {
    this.state.select(id);
    const a = this.items.find((x) => x.id === id);
    if (a) this.state.adopt(a);
  }

  /** Run an engine edit, then refresh pages and lists. */
  private edit(run: () => void, announce?: string): boolean {
    try {
      run();
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      this.host.announce(this.t('failed', { msg }));
      this.view.message(this.t('failed', { msg }));
      this.host.onError(e);
      return false;
    }
    this.host.changed();
    this.reload();
    if (announce) this.host.announce(announce);
    return true;
  }

  private add(page: number, tool: AnnotTool, coords: number[], extra: { contents?: string } = {}): number | null {
    const kind = kindOf(tool);
    if (!kind) return null;
    const v = this.state.view;
    let id: number | null = null;
    const ok = this.edit(() => {
      id = this.ed().addMarkup(page, kind, coords, { color: v.color, opacity: v.opacity, width: v.width, ...extra });
    });
    if (!ok || id === null) return null;
    const type = this.t(typeKey(({ highlight: 'Highlight', underline: 'Underline', strikeout: 'StrikeOut', note: 'Text', ink: 'Ink', square: 'Square', circle: 'Circle' } as const)[kind]));
    this.host.announce(this.t('announceAdded', { type, n: page + 1 }));
    if (tool === 'note' || isShape(tool)) this.select(id);
    return id;
  }

  private remove(a: Annot): void {
    this.edit(() => this.ed().deleteMarkup(a.page, a.id), this.t('announceDeleted'));
  }

  private patchSelected(p: { color?: [number, number, number]; opacity?: number }): void {
    const id = this.state.view.selected;
    if (id !== null && this.allowed) this.edit(() => this.ed().updateMarkup(id, p));
  }

  // ── Creation gestures ─────────────────────────────────────────────────

  private dims(page: number) {
    return this.host.session()?.sizes[page];
  }

  private user(p: DragPoint, x: number, y: number): [number, number] {
    const d = this.dims(p.page);
    return d ? cssToUser(d, x, y, this.host.viewport.scale) : [0, 0];
  }

  private dragStart(p: DragPoint): boolean {
    const tool = this.state.view.tool;
    if (tool === 'select') {
      this.select(null);
      return false;
    }
    if (tool === 'ink') {
      this.stroke = [[p.x, p.y]];
      this.drawStroke(p);
    }
    return true;
  }

  private selection(p: DragPoint): Word[] {
    const words = this.words.get(p.page);
    const a = this.user(p, p.x0, p.y0);
    if (!p.moved) {
      const i = wordIndexAt(words, a[0], a[1], 3);
      return i < 0 ? [] : [words[i]!];
    }
    return wordsBetween(words, a, this.user(p, p.x, p.y));
  }

  private dragMove(p: DragPoint): void {
    const tool = this.state.view.tool;
    if (isMarkup(tool)) this.previewBoxes(p, this.selection(p).map((w) => w.box));
    else if (tool === 'ink') {
      this.stroke.push([p.x, p.y]);
      this.drawStroke(p);
    } else if (isShape(tool)) {
      const d = this.dims(p.page);
      if (d) this.previewBoxes(p, [boxFromCss(d, this.host.viewport.scale, p.x0, p.y0, p.x, p.y)]);
    }
  }

  private dragEnd(p: DragPoint): void {
    const tool = this.state.view.tool;
    const d = this.dims(p.page);
    const stroke = this.stroke;
    this.clearPreview();
    if (!d) return;
    if (isMarkup(tool)) {
      const sel = this.selection(p);
      if (!sel.length) return this.host.announce(this.t('noText'));
      this.addMarkup(p.page, tool, sel);
    } else if (tool === 'note') {
      const [x, y] = this.user(p, p.x, p.y);
      this.state.setPendingNote({ page: p.page, x, y });
    } else if (tool === 'ink') {
      const pts = thinStroke(stroke);
      if (pts.length >= 2) this.add(p.page, 'ink', pts.flatMap(([x, y]) => this.user(p, x, y)));
    } else if (isShape(tool) && p.moved && Math.abs(p.x - p.x0) > 4 && Math.abs(p.y - p.y0) > 4) {
      this.add(p.page, tool, boxFromCss(d, this.host.viewport.scale, p.x0, p.y0, p.x, p.y));
    }
  }

  private addMarkup(page: number, tool: 'highlight' | 'underline' | 'strikeout', words: Word[]): void {
    const quads = quadPoints(words);
    const box = unionBox(words.map((w) => w.box));
    // Clicking the same word twice (a double click) must not stack identical annotations.
    const dup = this.items.some((a) => a.page === page && a.subtype.toLowerCase() === tool.toLowerCase() && a.rect.every((v, i) => Math.abs(v - box[i]!) < 0.5));
    if (!dup) this.add(page, tool, quads, { contents: textOf(words) });
  }

  private previewBoxes(p: DragPoint, boxes: readonly Box[]): void {
    this.clearPreview();
    const d = this.dims(p.page);
    if (!d) return;
    for (const b of boxes) {
      const r = pdfRectToPageCss(b, d, this.host.viewport.scale);
      const el = h('div', { class: 'pdfe-an-preview', attrs: { 'aria-hidden': 'true' } });
      Object.assign(el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      p.el.append(el);
      this.previews.push(el);
    }
  }

  private drawStroke(p: DragPoint): void {
    if (!this.strokeEl) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'pdfe-an-stroke');
      svg.setAttribute('aria-hidden', 'true');
      this.strokeEl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      svg.append(this.strokeEl);
      p.el.append(svg);
      this.previews.push(svg as unknown as HTMLElement);
    }
    this.strokeEl.setAttribute('points', this.stroke.map(([x, y]) => `${x},${y}`).join(' '));
  }

  private clearPreview(): void {
    for (const el of this.previews) el.remove();
    this.previews = [];
    this.strokeEl = null;
    this.stroke = [];
  }

  // ── Keyboard alternatives ─────────────────────────────────────────────

  private currentPage(): number {
    const s = this.host.session();
    const vp = this.host.viewport;
    const mid = vp.scroller.scrollTop + vp.scroller.clientHeight / 2;
    const L = vp.layout;
    let page = 0;
    for (let i = 0; i < L.tops.length; i++) if (L.tops[i]! <= mid) page = i;
    return Math.min(page, (s?.pageCount ?? 1) - 1);
  }

  private placeAtCentre(): void {
    const tool = this.state.view.tool;
    const page = this.currentPage();
    const d = this.dims(page);
    if (!d || !this.allowed) return;
    if (tool === 'note') {
      const [x, y] = cssToUser(d, d.widthPt / 2, d.heightPt / 2, 1);
      this.state.setPendingNote({ page, x, y });
    } else if (isShape(tool)) this.add(page, tool, centredBox(d));
  }

  private markMatch(): void {
    const tool = this.state.view.tool;
    const m = this.host.currentMatch();
    if (!isMarkup(tool)) return;
    if (!m) return this.view.message(this.t('noMatch'));
    const words = this.words.get(m.page).filter((w) => w.box[0] < m.bounds[2] && w.box[2] > m.bounds[0] && w.box[1] < m.bounds[3] && w.box[3] > m.bounds[1]);
    if (!words.length) return this.view.message(this.t('noText'));
    this.addMarkup(m.page, tool, words);
  }

  private addNote(text: string): void {
    const n = this.state.view.pendingNote;
    if (!n) return;
    this.state.setPendingNote(null);
    this.add(n.page, 'note', [n.x, n.y], { contents: text.trim() });
  }
}

