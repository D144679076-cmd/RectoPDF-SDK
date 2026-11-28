import { h } from '../dom';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  /** Mount point (the editor root). */
  host: HTMLElement;
  /** Element to refocus when the dialog closes. */
  returnFocus?: HTMLElement | null;
}

/**
 * Modal confirmation (role=alertdialog, focus trapped, Esc cancels). Focus starts on the
 * cancel button so a stray Enter never confirms a destructive action. Resolves `true` on confirm.
 */
export function confirmDialog(o: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    const id = `pdfe-cf-${Math.random().toString(36).slice(2, 8)}`;
    const cancel = h('button', { class: 'pdfe-btn pdfe-btn-ghost', text: o.cancelLabel, attrs: { type: 'button', 'data-action': 'confirm-cancel' } });
    const ok = h('button', { class: 'pdfe-btn pdfe-btn-primary', text: o.confirmLabel, attrs: { type: 'button', 'data-action': 'confirm-ok' } });
    const done = (v: boolean): void => {
      modal.remove();
      o.returnFocus?.focus();
      resolve(v);
    };
    cancel.addEventListener('click', () => done(false));
    ok.addEventListener('click', () => done(true));
    const dlg = h(
      'div',
      {
        class: 'pdfe-dialog',
        attrs: { role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': `${id}-t`, 'aria-describedby': `${id}-d`, 'data-testid': 'confirm-dialog' },
        on: {
          keydown: (e) => {
            const ke = e as KeyboardEvent;
            if (ke.key === 'Escape') {
              ke.stopPropagation();
              done(false);
            } else if (ke.key === 'Tab') {
              ke.preventDefault();
              ((dlg.getRootNode() as ShadowRoot).activeElement === ok ? cancel : ok).focus();
            }
          },
        },
      },
      h('h2', { text: o.title, attrs: { id: `${id}-t` } }),
      h('p', { text: o.message, attrs: { id: `${id}-d` } }),
      h('div', { class: 'pdfe-dialog-actions' }, cancel, ok),
    );
    const modal = h('div', { class: 'pdfe-modal' }, dlg);
    o.host.append(modal);
    cancel.focus();
  });
}
