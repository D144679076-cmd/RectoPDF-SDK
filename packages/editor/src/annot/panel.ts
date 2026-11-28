import { h } from '../dom';
import { ANNOT_TOOLS, PALETTE, hexToRgb, isMarkup, isShape, rgbToHex, typeKey } from './model';
import type { Annot, AnnotTool, AnnotView, Rgb } from './model';
import type { AnnotKey } from './strings';

type T = (k: AnnotKey, vars?: Record<string, string | number>) => string;

export interface AnnotPanelCallbacks {
  onTool(t: AnnotTool): void;
  onColor(c: Rgb): void;
  onOpacity(o: number): void;
  onWidth(w: number): void;
  onCentre(): void;
  onMatch(): void;
  onNoteAdd(text: string): void;
  onNoteCancel(): void;
  onContents(id: number, text: string): void;
  onDelete(id: number): void;
  onPick(a: Annot): void;
}

/** Right panel of the Annotate tool: sub-tools, colour/opacity, note entry, selection editor, Comments list. */
export class AnnotPanel {
  readonly el: HTMLElement;
  private body: HTMLElement;
  private upsell: HTMLElement;
  private toolBtns = new Map<AnnotTool, HTMLButtonElement>();
  private swatches: HTMLButtonElement[] = [];
  private custom: HTMLInputElement;
  private opacity: HTMLInputElement;
  private opacityOut: HTMLElement;
  private width: HTMLSelectElement;
  private widthRow: HTMLElement;
  private hint: HTMLElement;
  private centre: HTMLButtonElement;
  private match: HTMLButtonElement;
  private matchMsg: HTMLElement;
  private noteBox: HTMLElement;
  private noteText: HTMLTextAreaElement;
  private selBox: HTMLElement;
  private selTitle: HTMLElement;
  private selText: HTMLTextAreaElement;
  private selId: number | null = null;
  private commentsTitle: HTMLElement;
  private list: HTMLElement;

  constructor(private readonly t: T, private readonly cb: AnnotPanelCallbacks) {
    this.upsell = h('p', { class: 'pdfe-upsell', text: t('upsell'), attrs: { 'data-testid': 'annot-upsell' } });
    const tools = h('div', { class: 'pdfe-an-tools', attrs: { role: 'group', 'aria-label': t('toolsLabel') } });
    for (const d of ANNOT_TOOLS) {
      const b = h('button', {
        class: 'pdfe-btn pdfe-btn-ghost',
        text: t(d.label),
        attrs: { type: 'button', 'aria-pressed': 'false', 'data-annot-tool': d.id },
        on: { click: () => cb.onTool(d.id) },
      });
      this.toolBtns.set(d.id, b);
      tools.append(b);
    }
    this.hint = h('p', { class: 'pdfe-hint', attrs: { 'data-testid': 'annot-hint' } });
    const sw = h('div', { class: 'pdfe-an-swatches', attrs: { role: 'group', 'aria-label': t('colour') } });
    for (const p of PALETTE) {
      const b = h('button', {
        class: 'pdfe-an-swatch',
        attrs: { type: 'button', 'aria-pressed': 'false', 'aria-label': t(p.key), title: t(p.key), 'data-color': rgbToHex(p.rgb) },
        on: { click: () => cb.onColor(p.rgb) },
      });
      b.style.background = rgbToHex(p.rgb);
      this.swatches.push(b);
      sw.append(b);
    }
    this.custom = h('input', {
      class: 'pdfe-an-custom',
      attrs: { type: 'color', 'aria-label': t('colourPick'), title: t('colourPick'), 'data-testid': 'annot-colour' },
      on: { change: () => { const c = hexToRgb(this.custom.value); if (c) cb.onColor(c); } },
    });
    sw.append(this.custom);
    this.opacityOut = h('output', { text: t('opacityValue', { n: 100 }) });
    this.opacity = h('input', {
      attrs: { type: 'range', min: 5, max: 100, step: 5, value: 100, 'aria-label': t('opacity'), 'data-testid': 'annot-opacity' },
      on: {
        input: () => (this.opacityOut.textContent = t('opacityValue', { n: this.opacity.value })),
        change: () => cb.onOpacity(Number(this.opacity.value) / 100),
      },
    });
    this.width = h('select', {
      attrs: { 'aria-label': t('width') },
      on: { change: () => cb.onWidth(Number(this.width.value)) },
    });
    for (const w of [1, 2, 3, 5, 8]) this.width.append(h('option', { text: `${w} pt`, attrs: { value: w } }));
    this.width.value = '2';
    this.widthRow = h('label', { class: 'pdfe-field' }, t('width'), this.width);
    this.centre = h('button', { class: 'pdfe-btn pdfe-btn-ghost', text: t('atCentre'), attrs: { type: 'button', 'data-testid': 'annot-centre' }, on: { click: () => cb.onCentre() } });
    this.match = h('button', { class: 'pdfe-btn pdfe-btn-ghost', text: t('markMatch'), attrs: { type: 'button', 'data-testid': 'annot-match' }, on: { click: () => cb.onMatch() } });
    this.matchMsg = h('p', { class: 'pdfe-hint', attrs: { role: 'status', 'aria-live': 'polite', 'data-testid': 'annot-msg' } });

    this.noteText = h('textarea', { attrs: { rows: 4, 'aria-label': t('noteText'), 'data-testid': 'annot-note-text' }, on: {
      keydown: (e) => {
        const ke = e as KeyboardEvent;
        ke.stopPropagation();
        if (ke.key === 'Enter' && (ke.ctrlKey || ke.metaKey)) { ke.preventDefault(); cb.onNoteAdd(this.noteText.value); }
        else if (ke.key === 'Escape') { ke.preventDefault(); cb.onNoteCancel(); }
      },
    } });
    this.noteBox = h('section', { class: 'pdfe-an-note', attrs: { 'aria-label': t('newNote'), 'data-testid': 'annot-note-form' } },
      h('h4', { text: t('newNote') }),
      this.noteText,
      h('div', { class: 'pdfe-dialog-actions' },
        h('button', { class: 'pdfe-btn pdfe-btn-ghost', text: t('noteCancel'), attrs: { type: 'button' }, on: { click: () => cb.onNoteCancel() } }),
        h('button', { class: 'pdfe-btn pdfe-btn-primary', text: t('noteAdd'), attrs: { type: 'button', 'data-testid': 'annot-note-add' }, on: { click: () => cb.onNoteAdd(this.noteText.value) } }),
      ));
    this.noteBox.hidden = true;

    this.selTitle = h('h4');
    this.selText = h('textarea', { attrs: { rows: 3, 'aria-label': t('contents'), 'data-testid': 'annot-contents' }, on: {
      keydown: (e) => (e as KeyboardEvent).stopPropagation(),
      change: () => { if (this.selId !== null) cb.onContents(this.selId, this.selText.value); },
    } });
    this.selBox = h('section', { class: 'pdfe-an-sel', attrs: { 'data-testid': 'annot-selected' } },
      this.selTitle,
      h('label', { class: 'pdfe-field' }, t('contents'), this.selText),
      h('button', { class: 'pdfe-btn pdfe-btn-ghost', text: t('delete'), attrs: { type: 'button', 'data-testid': 'annot-delete' }, on: { click: () => { if (this.selId !== null) cb.onDelete(this.selId); } } }),
    );
    this.selBox.hidden = true;

    this.commentsTitle = h('h4');
    this.list = h('ul', { class: 'pdfe-an-list', attrs: { 'aria-label': t('commentsList'), 'data-testid': 'comments-list' } });
    this.body = h('div', { class: 'pdfe-an-body' }, tools, this.hint,
      h('div', { class: 'pdfe-an-opts' }, sw, h('label', { class: 'pdfe-field' }, t('opacity'), h('span', { class: 'pdfe-an-range' }, this.opacity, this.opacityOut)), this.widthRow),
      h('div', { class: 'pdfe-an-quick' }, this.centre, this.match, this.matchMsg),
      this.noteBox, this.selBox,
      h('section', { class: 'pdfe-an-comments', attrs: { 'aria-label': t('commentsTitle', { n: 0 }) } }, this.commentsTitle, this.list));
    this.el = h('div', { class: 'pdfe-annot', attrs: { 'data-testid': 'annot-panel' } }, h('h3', { text: t('title') }), this.upsell, this.body);
    this.setAvailable(true);
    this.setItems([]);
  }

  setAvailable(ok: boolean): void {
    this.upsell.hidden = ok;
    this.body.hidden = !ok;
  }

  /** Reflect the tool state. */
  update(v: Readonly<AnnotView>): void {
    for (const [id, b] of this.toolBtns) b.setAttribute('aria-pressed', String(id === v.tool));
    const hex = rgbToHex(v.color);
    for (const s of this.swatches) s.setAttribute('aria-pressed', String(s.dataset['color'] === hex));
    this.custom.value = hex;
    this.opacity.value = String(Math.round(v.opacity * 100));
    this.opacityOut.textContent = this.t('opacityValue', { n: Math.round(v.opacity * 100) });
    this.width.value = String(v.width);
    const d = ANNOT_TOOLS.find((x) => x.id === v.tool);
    this.hint.textContent = d ? this.t(d.hint) : '';
    this.widthRow.hidden = !(v.tool === 'ink' || isShape(v.tool) || this.selType === 'Ink' || this.selType === 'Square' || this.selType === 'Circle');
    this.centre.hidden = !(v.tool === 'note' || isShape(v.tool));
    this.match.hidden = !isMarkup(v.tool);
    if (v.tool !== 'select') this.matchMsg.textContent = '';
    this.noteBox.hidden = !v.pendingNote;
    if (v.pendingNote) {
      this.noteText.value = '';
      queueMicrotask(() => this.noteText.focus());
    }
  }

  private selType = '';

  /** Show the editor for the selected annotation (or hide it). */
  setSelected(a: Annot | null): void {
    this.selId = a?.id ?? null;
    this.selType = a?.subtype ?? '';
    this.selBox.hidden = !a;
    if (!a) return;
    this.selTitle.textContent = this.t('selected', { type: this.t(typeKey(a.subtype)) });
    this.selText.value = a.contents;
    this.markCurrent();
  }

  message(text: string): void {
    this.matchMsg.textContent = text;
  }

  focusContents(): void {
    this.selText.focus();
  }

  /** Rebuild the Comments list. */
  setItems(items: readonly Annot[]): void {
    this.commentsTitle.textContent = this.t('commentsTitle', { n: items.length });
    if (!items.length) {
      this.list.replaceChildren(h('li', { class: 'pdfe-hint', text: this.t('commentsEmpty') }));
      return;
    }
    this.list.replaceChildren(
      ...items.map((a) =>
        h('li', {}, h('button', {
          class: 'pdfe-an-item',
          attrs: { type: 'button', 'data-annot-item': a.id, 'aria-pressed': 'false' },
          on: { click: () => this.cb.onPick(a) },
        },
        h('span', { class: 'pdfe-an-item-head', text: `${this.t(typeKey(a.subtype))} · ${this.t('itemPage', { n: a.page + 1 })}` }),
        a.contents ? h('span', { class: 'pdfe-an-item-text', text: a.contents }) : null)),
      ),
    );
    this.markCurrent();
  }

  private markCurrent(): void {
    for (const b of this.list.querySelectorAll<HTMLElement>('[data-annot-item]')) b.setAttribute('aria-pressed', String(Number(b.dataset['annotItem']) === this.selId));
  }
}
