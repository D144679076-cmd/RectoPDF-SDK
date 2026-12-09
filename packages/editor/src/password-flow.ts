import type { Translate } from './i18n';
import { PasswordIncorrectError, PasswordRequiredError, openSession } from './session';
import type { DocSession } from './session';
import { passwordDialog } from './view/states';

export interface PasswordPrompt {
  /** Resolves when a session was opened; rejects when cancelled or on a non-password failure. */
  promise: Promise<void>;
  /** Remove the dialog without settling `promise` (used when superseded). */
  dispose(): void;
}

/**
 * Show the in-component password dialog for `bytes` and keep it open until the
 * right password is entered, the user cancels, or the open fails for another reason.
 */
export function promptPassword(opts: {
  t: Translate;
  host: HTMLElement;
  bytes: Uint8Array;
  wrong: boolean;
  isStale(): boolean;
  onOpened(session: DocSession): void | Promise<void>;
  onFatal(e: unknown): void;
  onWrong(e: unknown): void;
}): PasswordPrompt {
  let dlg: ReturnType<typeof passwordDialog> | null = null;
  const dispose = (): void => {
    dlg?.el.remove();
    dlg = null;
  };
  const promise = new Promise<void>((resolve, reject) => {
    const d = passwordDialog(
      opts.t,
      (pw) => {
        if (opts.isStale()) return dispose();
        try {
          const session = openSession(opts.bytes, pw);
          dispose();
          Promise.resolve(opts.onOpened(session)).then(resolve, reject);
        } catch (e) {
          if (e instanceof PasswordIncorrectError || e instanceof PasswordRequiredError) {
            d.setError(opts.t('passwordWrong'));
            opts.onWrong(e);
          } else {
            dispose();
            opts.onFatal(e);
            reject(e);
          }
        }
      },
      () => {
        dispose();
        reject(new Error('Password entry cancelled'));
      },
    );
    dlg = d;
    opts.host.append(d.el);
    if (opts.wrong) {
      d.setError(opts.t('passwordWrong'));
      opts.onWrong(new PasswordIncorrectError());
    }
    d.focus();
  });
  return { promise, dispose };
}
