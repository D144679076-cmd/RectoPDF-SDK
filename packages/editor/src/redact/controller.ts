import { PdfEditor } from '@rectopdf/sdk';
import { h } from '../dom';
import { auxTranslator } from '../aux-i18n';
import type { Feature, FeatureHost } from '../features';
import { cssToUser, pdfRectToPageCss } from '../geometry';
import { PageDrag } from '../shared/drag';
import type { DragPoint } from '../shared/drag';
import { WordCache, lineBoxes, textOf, wordIndexAt, wordsBetween, wordsInRect } from '../shared/words';
import type { Box, Word } from '../shared/words';
import { redactDialog } from './dialog';
import { RedactMarks, boxesOverlap } from './model';
import type { Mark } from './model';
import { RedactPanel } from './panel';
import type { RedactMode } from './panel';
import { EN, VI } from './strings';
import type { RedactKey } from './strings';

/** The Redact tool: collects marks (text or areas), then removes the content for good. */
export class RedactController implements Feature {
  readonly panel: HTMLElement;
  readonly marks = new RedactMarks();
  private readonly t: (k: RedactKey, v?: Record<string, string | number>) => string;
  private readonly view: RedactPanel;
  private readonly drag: PageDrag;
  private readonly words: WordCache;
  private mode: RedactMode = 'text';
  private active = false;
  private overlays: HTMLElement[] = [];
  private previews: HTMLElement[] = [];
  private busy = false;

  constructor(private readonly host: FeatureHost) {
    this.t = auxTranslator(EN, VI, host.lang, host.overrides);
    this.view = new RedactPanel(this.t, {
      onMode: (m) => this.setMode(m),
      onMatch: () => this.markMatch(),
      onCentre: () => this.markCentre(),
      onUndo: () => this.history('undo'),
      onRedo: () => this.history('redo'),
      onRemove: (id) => {
        this.marks.remove(id);
        this.host.announce(this.t('removedAnnounce'));
      },
      onApply: (opener) => void this.apply(opener),
    });
    this.panel = this.view.el;
    this.words = new WordCache((p) => host.session()?.textSpans(p) ?? []);
    this.drag = new PageDrag(host.viewport.scroller, {
      move: (p) => this.dragMove(p),
      end: (p) => this.dragEnd(p),
      cancel: () => this.clearPreview(),
    });
    this.marks.subscribe(() => this.refresh());
    this.setMode('text');
    this.refresh();
  }

  private get availability(): 'ok' | 'upsell' | 'encrypted' {
    if (this.host.tier() === 'Free') return 'upsell';
    return this.host.session()?.encrypted ? 'encrypted' : 'ok';
  }

  private setMode(m: RedactMode): void {
    this.mode = m;
    this.view.setMode(m);
    this.view.message('');
  }

  private refresh(): void {
    this.view.setMarks(this.marks.marks);
    this.view.setHistory(this.marks.canUndo, this.marks.canRedo);
    this.paint();
  }

  // ── Feature ───────────────────────────────────────────────────────────

  setActive(on: boolean): void {
    this.active = on;
    this.view.setAvailability(this.availability);
    this.drag.enabled = on && this.availability === 'ok';
    this.host.viewport.scroller.dataset['redactOn'] = on ? this.mode : '';
    if (!on) this.clearPreview();
  }

  documentChanged(): void {
    this.words.clear();
    this.marks.reset();
    this.view.setAvailability(this.availability);
    this.drag.enabled = this.active && this.availability === 'ok';
  }

  scaleChanged(): void {
    this.paint();
  }

  historyChanged(): void {
    this.words.clear();
  }

  history(kind: 'undo' | 'redo'): boolean {
    return kind === 'undo' ? this.marks.undo() : this.marks.redo();
  }

  flush(): void {
    /* marks live in the UI only; nothing to commit */
  }

  dispose(): void {
    this.drag.destroy();
    this.clearPreview();
    for (const o of this.overlays) o.remove();
  }

  // ── Marking ───────────────────────────────────────────────────────────

  private dims(page: number) {
    return this.host.session()?.sizes[page];
  }

  private user(p: DragPoint, x: number, y: number): [number, number] {
    const d = this.dims(p.page);
    return d ? cssToUser(d, x, y, this.host.viewport.scale) : [0, 0];
  }

  private selected(p: DragPoint): Word[] {
    const words = this.words.get(p.page);
    const a = this.user(p, p.x0, p.y0);
    if (!p.moved) {
      const i = wordIndexAt(words, a[0], a[1], 3);
      return i < 0 ? [] : [words[i]!];
    }
    return wordsBetween(words, a, this.user(p, p.x, p.y));
  }

  private areaBox(p: DragPoint): Box {
    const [ax, ay] = this.user(p, p.x0, p.y0);
    const [bx, by] = this.user(p, p.x, p.y);
    return [Math.min(ax, bx), Math.min(ay, by), Math.max(ax, bx), Math.max(ay, by)];
  }

  private dragMove(p: DragPoint): void {
    this.clearPreview();
    const boxes = this.mode === 'text' ? this.selected(p).map((w) => w.box) : [this.areaBox(p)];
    this.draw(p.el, p.page, boxes, 'pdfe-an-preview', this.previews);
  }

  private dragEnd(p: DragPoint): void {
    this.clearPreview();
    if (this.mode === 'text') {
      const sel = this.selected(p);
      if (!sel.length) return this.host.announce(this.t('noText'));
      this.addWords(p.page, sel);
    } else if (p.moved) {
      this.addArea(p.page, this.areaBox(p));
    }
  }

  private addWords(page: number, words: readonly Word[]): void {
    this.marks.add(lineBoxes(words).map((box) => ({ page, box, text: textOf(words.filter((w) => w.box[1] < box[3] && w.box[3] > box[1])) })));
    this.host.announce(this.t('markedAnnounce', { n: page + 1 }));
  }

  private addArea(page: number, box: Box): void {
    const text = textOf(wordsInRect(this.words.get(page), box));
    this.marks.add([{ page, box, text }]);
    this.host.announce(this.t('markedAnnounce', { n: page + 1 }));
  }

  private markMatch(): void {
    const m = this.host.currentMatch();
    if (!m) return this.view.message(this.t('noMatch'));
    const hit = wordsInRect(this.words.get(m.page), m.bounds);
    if (!hit.length) return this.view.message(this.t('noText'));
    this.view.message('');
    this.addWords(m.page, hit);
  }

  private markCentre(): void {
    const vp = this.host.viewport;
    const mid = vp.scroller.scrollTop + vp.scroller.clientHeight / 2;
    let page = 0;
    vp.layout.tops.forEach((top, i) => {
      if (top <= mid) page = i;
    });
    const d = this.dims(page);
    if (!d) return;
    const [cx, cy] = cssToUser(d, d.widthPt / 2, d.heightPt / 2, 1);
    this.addArea(page, [cx - 80, cy - 12, cx + 80, cy + 12]);
  }

  // ── Drawing ───────────────────────────────────────────────────────────

  private draw(pageEl: HTMLElement, page: number, boxes: readonly Box[], cls: string, into: HTMLElement[], label?: (i: number) => string): void {
    const d = this.dims(page);
    if (!d) return;
    boxes.forEach((b, i) => {
      const r = pdfRectToPageCss(b, d, this.host.viewport.scale);
      const el = h('div', { class: cls, attrs: label ? { role: 'img', 'aria-label': label(i), 'data-testid': 'redact-mark' } : { 'aria-hidden': 'true' } });
      Object.assign(el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      pageEl.append(el);
      into.push(el);
    });
  }

  private paint(): void {
    for (const o of this.overlays) o.remove();
    this.overlays = [];
    let n = 0;
    for (const m of this.marks.marks) {
      const el = this.host.viewport.pageEl(m.page);
      if (el) this.draw(el, m.page, [m.box], 'pdfe-redact-mark', this.overlays, () => this.t('markLabel', { i: ++n, n: m.page + 1 }));
    }
  }

  private clearPreview(): void {
    for (const p of this.previews) p.remove();
    this.previews = [];
  }

  // ── Apply ─────────────────────────────────────────────────────────────

  private async apply(opener: HTMLElement): Promise<void> {
    const marks = [...this.marks.marks];
    const session = this.host.session();
    if (!session || !marks.length || this.busy) return;
    const n = marks.length;
    const ok = await redactDialog({
      host: this.host.root,
      title: n === 1 ? this.t('dlgTitleOne') : this.t('dlgTitle', { n }),
      body: this.t('dlgBody'),
      notes: this.t('dlgNotes'),
      ack: this.t('dlgAck'),
      cancel: this.t('dlgCancel'),
      confirm: this.t('dlgApply'),
      returnFocus: opener,
    });
    if (!ok) return;
    this.busy = true;
    this.host.busy.begin('redact', this.t('loader'));
    try {
      this.host.flushText();
      await new Promise<void>((r) => setTimeout(r, 0)); // let the loader paint before the synchronous work
      const out = redactBytes(session.save(), marks);
      this.marks.reset();
      await this.host.replaceDocument(out);
      this.host.announce(this.t('done', { n }));
      this.view.message(this.t('done', { n }));
    } catch (e) {
      const msg = this.t('failed', { msg: e instanceof Error ? e.message : String(e) });
      this.view.message(msg);
      this.host.announce(msg);
      this.host.onError(e);
    } finally {
      this.busy = false;
      this.host.busy.end('redact');
    }
  }
}

/**
 * Remove the marked content from a PDF: annotations under a mark are deleted (their text could
 * repeat the content), then the engine rewrites the affected pages and returns a new file.
 */
export function redactBytes(bytes: Uint8Array, marks: readonly Mark[]): Uint8Array {
  const ed = PdfEditor.open(bytes);
  try {
    const pages = new Map<number, Mark[]>();
    for (const m of marks) pages.set(m.page, [...(pages.get(m.page) ?? []), m]);
    for (const [page, list] of pages) {
      for (const a of ed.listMarkup(page)) {
        if (list.some((m) => boxesOverlap(a.rect, m.box))) ed.deleteMarkup(page, a.id);
      }
    }
    for (const m of marks) ed.addRedact(m.page, m.box[0], m.box[1], m.box[2] - m.box[0], m.box[3] - m.box[1]);
    ed.applyRedactions();
    return ed.save();
  } finally {
    ed.free();
  }
}
