import { h } from '../dom';
import type { EditStyle } from '@rectopdf/sdk';
import type { Translate } from '../i18n';
import type { FormatCmd } from '../text/format';
import { FormatBar } from './format-bar';

export interface TextPanelCallbacks {
  onDone(): void;
  onCancel(): void;
  /** A formatting control was used. */
  onFormat(cmd: FormatCmd): void;
  /** Font families the engine can render (the font picker lists exactly these). */
  fonts?: readonly string[];
}

/**
 * Right-panel content for the text tool: header, a (future) formatting slot, a status
 * line and Cancel / Done. `formatSlot` is where font/size/colour/alignment controls go.
 */
export class TextPanel {
  readonly el: HTMLElement;
  /** Container for the formatting controls. */
  readonly formatSlot: HTMLElement;
  readonly format: FormatBar;
  private hint: HTMLElement;
  private msg: HTMLElement;
  private doneBtn: HTMLButtonElement;
  private cancelBtn: HTMLButtonElement;

  constructor(private readonly t: Translate, cb: TextPanelCallbacks) {
    this.formatSlot = h('div', { class: 'pdfe-tf-format', attrs: { 'data-testid': 'text-format-slot' } });
    this.format = new FormatBar(t, cb.fonts ?? [], cb.onFormat);
    this.formatSlot.append(this.format.el);
    this.hint = h('p', { class: 'pdfe-hint', attrs: { 'data-testid': 'text-hint' } });
    this.msg = h('p', { class: 'pdfe-tf-msg', attrs: { role: 'status', 'aria-live': 'polite', 'data-testid': 'text-message' } });
    this.cancelBtn = h('button', {
      class: 'pdfe-btn pdfe-btn-ghost',
      text: t('textCancel'),
      attrs: { type: 'button', 'data-action': 'text-cancel', title: `${t('textCancel')} (Esc)`, disabled: true },
      on: { click: cb.onCancel },
    });
    this.doneBtn = h('button', {
      class: 'pdfe-btn pdfe-btn-primary',
      text: t('textDone'),
      attrs: { type: 'button', 'data-action': 'text-done', title: `${t('textDone')} (Enter)`, disabled: true },
      on: { click: cb.onDone },
    });
    this.el = h(
      'div',
      { class: 'pdfe-textpanel', attrs: { 'data-testid': 'text-panel' } },
      h('h3', { text: t('textFormat') }),
      this.formatSlot,
      this.hint,
      this.msg,
      h('div', { class: 'pdfe-tf-actions' }, this.cancelBtn, this.doneBtn),
    );
    this.el.hidden = true;
    this.update(false, null);
  }

  /** Reflect whether a block is open and any warning to show. */
  update(editing: boolean, message: string | null, style: EditStyle | null = null, fontName = ''): void {
    this.format.setStyle(editing ? style : null, editing ? fontName : '');
    this.hint.textContent = this.t(editing ? 'textHintEditing' : 'textHintIdle');
    this.msg.textContent = message ?? '';
    this.msg.hidden = !message;
    this.doneBtn.disabled = !editing;
    this.cancelBtn.disabled = !editing;
  }
}
