import type { Translate } from '../i18n';
import { readFileBytes } from '../io';
import { signBytes } from '../session';
import type { DocSession } from '../session';
import type { DelayedBusy } from '../loader';
import type { SignPanel } from '../view/sign-panel';
import type { RectDraw } from './rect-draw';

export interface SignHost {
  t: Translate;
  panel: SignPanel;
  draw: RectDraw;
  busy: DelayedBusy;
  session(): DocSession | null;
  flushText(): void;
  /** Replace the open document with the signed bytes. */
  replaceDocument(bytes: Uint8Array): Promise<void>;
  announce(msg: string): void;
  onError(e: unknown): void;
}

/** Signs the open document in the browser with a user-supplied key and certificate. */
export class SignController {
  constructor(private readonly host: SignHost) {}

  /**
   * Read the chosen key/certificate, sign the current state and replace the document with the
   * signed PDF. Key bytes are zeroed and the file inputs emptied whatever the outcome.
   */
  async sign(): Promise<void> {
    const { panel, busy, draw } = this.host;
    const t = this.host.t;
    const session = this.host.session();
    const keyFile = panel.key.files?.[0];
    const certFile = panel.cert.files?.[0];
    const drawn = draw.current;
    const invisible = panel.placement === 'invisible';
    if (!session || !keyFile || !certFile || (!invisible && !drawn)) {
      panel.setMessage(t('signNeedInputs'), 'bad');
      return;
    }
    panel.setBusy(true);
    panel.setMessage('', '');
    busy.begin('sign', t('loaderSigning'));
    try {
      this.host.flushText();
      const key = await readFileBytes(keyFile);
      const cert = await readFileBytes(certFile);
      await new Promise<void>((r) => setTimeout(r, 0)); // let the loader paint before the synchronous signing
      const signed = signBytes(session.committedBytes(), {
        key,
        cert,
        reason: panel.reason.value.trim(),
        location: panel.location.value.trim(),
        rect: invisible || !drawn ? null : drawn.rect,
        pageIndex: invisible || !drawn ? 0 : drawn.page,
      });
      panel.clearSecrets();
      draw.clear();
      await this.host.replaceDocument(signed);
      panel.setMessage(t('signDone'), 'ok');
      this.host.announce(t('signDone'));
    } catch (e) {
      const msg = t('signFailed', { msg: e instanceof Error ? e.message : String(e) });
      panel.setMessage(msg, 'bad');
      this.host.announce(msg);
      this.host.onError(e);
    } finally {
      panel.clearSecrets();
      panel.setBusy(false);
      busy.end('sign');
    }
  }
}
