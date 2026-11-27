import { h } from '../dom';
import type { Translate } from '../i18n';
import type { BusyView } from '../loader';

/** Slim status bar with a spinner and an optional Cancel button (role=status, announced politely). */
export class BusyBar implements BusyView {
  readonly el: HTMLElement;
  private label = h('span', { class: 'pdfe-busy-label' });
  private cancelBtn: HTMLButtonElement;

  constructor(t: Translate) {
    this.cancelBtn = h('button', { class: 'pdfe-btn pdfe-btn-ghost pdfe-busy-cancel', text: t('cancel'), attrs: { type: 'button', 'data-action': 'busy-cancel' } });
    this.cancelBtn.hidden = true;
    this.el = h(
      'div',
      { class: 'pdfe-busy', attrs: { role: 'status', 'aria-live': 'polite', 'data-testid': 'busy' } },
      h('span', { class: 'pdfe-spinner', attrs: { 'aria-hidden': 'true' } }),
      this.label,
      this.cancelBtn,
    );
    this.el.hidden = true;
  }

  show(text: string, onCancel?: () => void): void {
    this.label.textContent = text;
    this.cancelBtn.hidden = !onCancel;
    this.cancelBtn.onclick = onCancel ?? null;
    this.el.hidden = false;
  }

  hide(): void {
    this.el.hidden = true;
    this.label.textContent = '';
  }
}
