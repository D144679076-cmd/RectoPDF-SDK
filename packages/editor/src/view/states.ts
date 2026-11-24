import { clear, h } from '../dom';
import { icon } from '../icons';
import type { Translate } from '../i18n';

/** Empty drop-zone card shown before a document is open. */
export function emptyState(t: Translate, onOpen: () => void): HTMLElement {
  return h(
    'div',
    { class: 'pdfe-state', attrs: { 'data-testid': 'empty-state' } },
    h('div', { class: 'pdfe-state-icon', html: icon('open', 28) }),
    h('h2', { text: t('emptyTitle') }),
    h('p', { text: t('emptyHint') }),
    h('button', { class: 'pdfe-btn pdfe-btn-primary', text: t('open'), attrs: { type: 'button' }, on: { click: onOpen } }),
  );
}

/** Spinner-less loading message (kept text-only for reduced-motion users). */
export function loadingState(t: Translate): HTMLElement {
  return h('div', { class: 'pdfe-state', attrs: { 'data-testid': 'loading-state', role: 'status', 'aria-busy': 'true' } }, h('p', { text: t('loading') }));
}

/** Visible error state with a way out. */
export function errorState(t: Translate, message: string, onOpen: () => void): HTMLElement {
  return h(
    'div',
    { class: 'pdfe-state is-error', attrs: { 'data-testid': 'error-state', role: 'alert' } },
    h('h2', { text: t('errorTitle') }),
    h('p', { text: message }),
    h('button', { class: 'pdfe-btn pdfe-btn-ghost', text: t('open'), attrs: { type: 'button' }, on: { click: onOpen } }),
  );
}

export interface PasswordDialog {
  el: HTMLElement;
  /** Show or clear the inline error. */
  setError(msg: string | null): void;
  focus(): void;
}

/** In-component password prompt (never `window.prompt`). */
export function passwordDialog(
  t: Translate,
  onSubmit: (password: string) => void,
  onCancel: () => void,
): PasswordDialog {
  const input = h('input', {
    attrs: { type: 'password', id: 'pdfe-pw', autocomplete: 'off', 'aria-describedby': 'pdfe-pw-err pdfe-pw-hint', required: true },
  });
  const err = h('p', { class: 'pdfe-err', attrs: { id: 'pdfe-pw-err', role: 'alert' } });
  err.hidden = true;
  const cancel = h('button', {
    class: 'pdfe-btn pdfe-btn-ghost',
    text: t('cancel'),
    attrs: { type: 'button', 'data-action': 'cancel' },
    on: { click: onCancel },
  });
  const submit = h('button', { class: 'pdfe-btn pdfe-btn-primary', text: t('submit'), attrs: { type: 'submit' } });
  const form = h(
    'form',
    {
      class: 'pdfe-dialog',
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pdfe-pw-title', 'data-testid': 'password-dialog' },
      on: {
        submit: (e) => {
          e.preventDefault();
          onSubmit(input.value);
        },
        keydown: (e) => {
          const ke = e as KeyboardEvent;
          if (ke.key === 'Escape') {
            ke.stopPropagation();
            onCancel();
          } else if (ke.key === 'Tab') {
            // Simple focus trap across the three controls.
            const order = [input, cancel, submit];
            const i = order.indexOf((form.getRootNode() as ShadowRoot).activeElement as HTMLInputElement);
            const next = order[(i + (ke.shiftKey ? order.length - 1 : 1)) % order.length]!;
            ke.preventDefault();
            next.focus();
          }
        },
      },
    },
    h('h2', { text: t('passwordTitle'), attrs: { id: 'pdfe-pw-title' } }),
    h('p', { text: t('passwordHint'), attrs: { id: 'pdfe-pw-hint' } }),
    h('label', { class: 'pdfe-field' }, t('passwordLabel'), input),
    err,
    h('div', { class: 'pdfe-dialog-actions' }, cancel, submit),
  );
  const el = h('div', { class: 'pdfe-modal' }, form);
  return {
    el,
    setError(msg) {
      err.hidden = !msg;
      err.textContent = msg ?? '';
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg) {
        input.select();
      }
    },
    focus() {
      input.focus();
    },
  };
}

/** What the stage (overlay on the page area) currently shows. */
export type Stage = { kind: 'empty' } | { kind: 'loading' } | { kind: 'error'; message: string } | { kind: 'none' };

/** Replace the stage content for `stage` (`onOpen` opens the file picker). */
export function renderStage(stageEl: HTMLElement, t: Translate, stage: Stage, onOpen: () => void): void {
  clear(stageEl);
  if (stage.kind === 'empty') stageEl.append(emptyState(t, onOpen));
  else if (stage.kind === 'loading') stageEl.append(loadingState(t));
  else if (stage.kind === 'error') stageEl.append(errorState(t, stage.message, onOpen));
}
