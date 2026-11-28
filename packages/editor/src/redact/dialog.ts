import { h } from '../dom';

export interface RedactDialogOptions {
  host: HTMLElement;
  title: string;
  body: string;
  notes: string;
  ack: string;
  cancel: string;
  confirm: string;
  returnFocus?: HTMLElement | null;
}

/**
 * Strong confirmation (role=alertdialog, focus trapped, Esc cancels). The confirm button stays
 * disabled until the acknowledgement box is ticked; focus starts on Cancel. Resolves `true` on confirm.
 */
export function redactDialog(o: RedactDialogOptions): Promise<boolean> {
  return new Promise((resolve) => {
    const id = `pdfe-rd-${Math.random().toString(36).slice(2, 8)}`;
    const ack = h('input', { attrs: { type: 'checkbox', 'data-testid': 'redact-ack' } });
    const cancel = h('button', { class: 'pdfe-btn pdfe-btn-ghost', text: o.cancel, attrs: { type: 'button', 'data-testid': 'redact-cancel' } });
    const ok = h('button', { class: 'pdfe-btn pdfe-btn-danger', text: o.confirm, attrs: { type: 'button', disabled: true, 'data-testid': 'redact-confirm' } });
    ack.addEventListener('change', () => (ok.disabled = !ack.checked));
    const done = (v: boolean): void => {
      modal.remove();
      o.returnFocus?.focus();
      resolve(v);
    };
    cancel.addEventListener('click', () => done(false));
    ok.addEventListener('click', () => {
      if (ack.checked) done(true);
    });
    const dlg = h(
      'div',
      {
        class: 'pdfe-dialog pdfe-redact-dialog',
        attrs: { role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': `${id}-t`, 'aria-describedby': `${id}-d`, 'data-testid': 'redact-dialog' },
        on: {
          keydown: (e) => {
            const ke = e as KeyboardEvent;
            if (ke.key === 'Escape') {
              ke.stopPropagation();
              done(false);
            } else if (ke.key === 'Tab') {
              const items = [ack, cancel, ok].filter((el) => !(el as HTMLButtonElement).disabled);
              const cur = (dlg.getRootNode() as ShadowRoot).activeElement as HTMLElement | null;
              const i = items.indexOf(cur as HTMLInputElement);
              ke.preventDefault();
              items[(i + (ke.shiftKey ? items.length - 1 : 1)) % items.length]!.focus();
            }
          },
        },
      },
      h('h2', { text: o.title, attrs: { id: `${id}-t` } }),
      h('div', { attrs: { id: `${id}-d` } }, h('p', { text: o.body }), h('p', { text: o.notes })),
      h('label', { class: 'pdfe-redact-ack' }, ack, o.ack),
      h('div', { class: 'pdfe-dialog-actions' }, cancel, ok),
    );
    const modal = h('div', { class: 'pdfe-modal' }, dlg);
    o.host.append(modal);
    cancel.focus();
  });
}
