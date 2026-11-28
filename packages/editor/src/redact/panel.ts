import { h } from '../dom';
import type { Mark } from './model';
import type { RedactKey } from './strings';

type T = (k: RedactKey, vars?: Record<string, string | number>) => string;
export type RedactMode = 'text' | 'area';

export interface RedactPanelCallbacks {
  onMode(m: RedactMode): void;
  onMatch(): void;
  onCentre(): void;
  onUndo(): void;
  onRedo(): void;
  onRemove(id: number): void;
  onApply(opener: HTMLElement): void;
}

/** Right panel of the Redact tool: how to mark, the list of marks, Apply. */
export class RedactPanel {
  readonly el: HTMLElement;
  private upsell: HTMLElement;
  private body: HTMLElement;
  private modeBtns = new Map<RedactMode, HTMLButtonElement>();
  private hint: HTMLElement;
  private match: HTMLButtonElement;
  private centre: HTMLButtonElement;
  private msg: HTMLElement;
  private undoBtn: HTMLButtonElement;
  private redoBtn: HTMLButtonElement;
  private title: HTMLElement;
  private list: HTMLElement;
  private applyBtn: HTMLButtonElement;
  private help: HTMLElement;

  constructor(private readonly t: T, private readonly cb: RedactPanelCallbacks) {
    this.upsell = h('p', { class: 'pdfe-upsell', text: t('upsell'), attrs: { 'data-testid': 'redact-upsell' } });
    const modes = h('div', { class: 'pdfe-an-tools', attrs: { role: 'group', 'aria-label': t('modeLabel') } });
    for (const m of ['text', 'area'] as const) {
      const b = h('button', {
        class: 'pdfe-btn pdfe-btn-ghost',
        text: t(m === 'text' ? 'modeText' : 'modeArea'),
        attrs: { type: 'button', 'aria-pressed': 'false', 'data-redact-mode': m },
        on: { click: () => cb.onMode(m) },
      });
      this.modeBtns.set(m, b);
      modes.append(b);
    }
    this.hint = h('p', { class: 'pdfe-hint' });
    this.match = h('button', { class: 'pdfe-btn pdfe-btn-ghost', text: t('markMatch'), attrs: { type: 'button', 'data-testid': 'redact-match' }, on: { click: () => cb.onMatch() } });
    this.centre = h('button', { class: 'pdfe-btn pdfe-btn-ghost', text: t('atCentre'), attrs: { type: 'button', 'data-testid': 'redact-centre' }, on: { click: () => cb.onCentre() } });
    this.msg = h('p', { class: 'pdfe-hint', attrs: { role: 'status', 'aria-live': 'polite', 'data-testid': 'redact-msg' } });
    this.undoBtn = h('button', { class: 'pdfe-btn pdfe-btn-ghost', text: t('undoMark'), attrs: { type: 'button', disabled: true, 'data-testid': 'redact-undo' }, on: { click: () => cb.onUndo() } });
    this.redoBtn = h('button', { class: 'pdfe-btn pdfe-btn-ghost', text: t('redoMark'), attrs: { type: 'button', disabled: true, 'data-testid': 'redact-redo' }, on: { click: () => cb.onRedo() } });
    this.title = h('h4');
    this.list = h('ul', { class: 'pdfe-an-list', attrs: { 'aria-label': t('listLabel'), 'data-testid': 'redact-list' } });
    this.applyBtn = h('button', { class: 'pdfe-btn pdfe-btn-danger', text: t('apply'), attrs: { type: 'button', disabled: true, 'data-testid': 'redact-apply' } });
    this.applyBtn.addEventListener('click', () => cb.onApply(this.applyBtn));
    this.help = h('p', { class: 'pdfe-hint', text: t('applyHelp') });
    this.body = h('div', { class: 'pdfe-an-body' },
      h('p', { class: 'pdfe-hint', text: t('intro'), attrs: { 'data-testid': 'redact-intro' } }),
      modes, this.hint,
      h('div', { class: 'pdfe-an-quick' }, this.match, this.centre, this.msg),
      h('div', { class: 'pdfe-redact-history' }, this.undoBtn, this.redoBtn),
      h('section', { class: 'pdfe-an-comments' }, this.title, this.list),
      this.applyBtn, this.help);
    this.el = h('div', { class: 'pdfe-annot pdfe-redact', attrs: { 'data-testid': 'redact-panel' } }, h('h3', { text: t('title') }), this.upsell, this.body);
    this.setMarks([]);
  }

  setAvailability(a: 'ok' | 'upsell' | 'encrypted'): void {
    this.upsell.hidden = a !== 'upsell';
    if (a === 'encrypted') this.upsell.textContent = this.t('encrypted');
    else this.upsell.textContent = this.t('upsell');
    this.upsell.hidden = a === 'ok';
    this.body.hidden = a !== 'ok';
  }

  setMode(m: RedactMode): void {
    for (const [id, b] of this.modeBtns) b.setAttribute('aria-pressed', String(id === m));
    this.hint.textContent = this.t(m === 'text' ? 'hintText' : 'hintArea');
    this.match.hidden = m !== 'text';
    this.centre.hidden = m !== 'area';
  }

  message(text: string): void {
    this.msg.textContent = text;
  }

  setHistory(canUndo: boolean, canRedo: boolean): void {
    this.undoBtn.disabled = !canUndo;
    this.redoBtn.disabled = !canRedo;
  }

  setMarks(marks: readonly Mark[]): void {
    this.title.textContent = this.t('listTitle', { n: marks.length });
    this.applyBtn.disabled = marks.length === 0;
    if (!marks.length) {
      this.list.replaceChildren(h('li', { class: 'pdfe-hint', text: this.t('listEmpty') }));
      return;
    }
    this.list.replaceChildren(
      ...marks.map((m, i) =>
        h('li', { class: 'pdfe-redact-item', attrs: { 'data-testid': 'redact-item' } },
          h('span', { class: 'pdfe-redact-item-text' },
            h('strong', { text: this.t('itemPage', { n: m.page + 1 }) }),
            ` · ${m.text || this.t('itemArea')}`),
          h('button', {
            class: 'pdfe-btn pdfe-btn-ghost',
            text: this.t('remove'),
            attrs: { type: 'button', 'aria-label': this.t('removeItem', { i: i + 1 }) },
            on: { click: () => this.cb.onRemove(m.id) },
          })),
      ),
    );
  }
}
