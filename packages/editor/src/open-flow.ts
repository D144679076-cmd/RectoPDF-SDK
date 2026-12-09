import type { Translate } from './i18n';
import { PasswordIncorrectError, PasswordRequiredError, ensureSdk, openSession, tryActivateLicense } from './session';
import type { DocSession } from './session';
import { fetchBytes, fileNameFromUrl } from './io';
import { promptPassword } from './password-flow';
import type { PasswordPrompt } from './password-flow';
import type { DelayedBusy } from './loader';
import type { PdfEditorErrorCode } from './errors';
import type { Store } from './state';
import type { Stage } from './view/states';
import { registerMissingFonts } from './font-fallback';

export interface OpenHost {
  t(): Translate;
  attr(name: string): string | null;
  busy(): DelayedBusy;
  store: Store;
  root(): HTMLElement;
  /** Id of the most recent load request (older ones are abandoned). */
  loadId(): number;
  hasSession(): boolean;
  setStage(s: Stage): void;
  fail(e: unknown, code: PdfEditorErrorCode): void;
  emitError(e: unknown, code: PdfEditorErrorCode, licenseKind?: string): void;
  install(session: DocSession, name: string): void;
  /** Result of activating the `license-key` attribute: the failure kind, or `null` when it is fine. */
  onLicense(failure: string | null): void;
}

/** Fetching, engine start-up, licence activation, password prompt and parsing of a document. */
export class OpenFlow {
  private licenseApplied: string | null = null;
  private dialog: PasswordPrompt | null = null;

  constructor(private readonly host: OpenHost) {}

  async run(source: string | ArrayBuffer | Uint8Array, password: string | undefined, fileName: string | undefined, id: number): Promise<void> {
    let bytes: Uint8Array;
    let name = fileName ?? '';
    try {
      if (typeof source === 'string') {
        bytes = await fetchBytes(source);
        name = name || fileNameFromUrl(source);
      } else {
        bytes = source instanceof Uint8Array ? source : new Uint8Array(source);
      }
    } catch (e) {
      if (id === this.host.loadId()) this.host.fail(e, 'fetch');
      throw e;
    }
    if (id !== this.host.loadId()) return;
    await this.openBytes(bytes, name, password, id);
  }

  private async openBytes(bytes: Uint8Array, name: string, password: string | undefined, id: number): Promise<void> {
    const { host } = this;
    try {
      host.busy().relabel('open', host.t()('loaderEngine'));
      await ensureSdk(host.attr('wasm-url') ?? undefined);
      host.busy().relabel('open', host.t()('loaderOpening'));
      await new Promise<void>((r) => setTimeout(r, 0)); // let the loading state paint before the synchronous parse
    } catch (e) {
      if (id === host.loadId()) host.fail(e, 'engine');
      throw e;
    }
    if (id !== host.loadId()) return;
    const key = host.attr('license-key');
    if (key && key !== this.licenseApplied) {
      this.licenseApplied = key;
      const err = tryActivateLicense(key);
      host.onLicense(err ? err.kind : null);
      if (err) host.emitError(new Error(err.message), 'license', err.kind);
    }
    let session: DocSession;
    try {
      session = openSession(bytes, password);
    } catch (e) {
      if (e instanceof PasswordRequiredError || e instanceof PasswordIncorrectError) {
        return this.askPassword(bytes, name, id, e instanceof PasswordIncorrectError);
      }
      host.fail(e, 'parse');
      throw e;
    }
    await this.installWithFallbackFonts(session, name, id);
  }

  private async installWithFallbackFonts(session: DocSession, name: string, id: number): Promise<void> {
    const { host } = this;
    const assetsBase = host.attr('font-assets-url');
    if (assetsBase) {
      try {
        const failed = await registerMissingFonts(session.unembeddedFontNames(), assetsBase);
        if (failed.length) {
          host.emitError(new Error(`Could not load fallback fonts: ${failed.join(', ')}`), 'fetch');
        }
      } catch (error) {
        host.emitError(error, 'fetch');
      }
    }
    if (id !== host.loadId()) {
      session.free();
      return;
    }
    host.install(session, name);
  }

  private askPassword(bytes: Uint8Array, name: string, id: number, wrong: boolean): Promise<void> {
    const { host } = this;
    host.busy().end('open');
    host.store.set({ loading: false });
    host.setStage(host.hasSession() ? { kind: 'none' } : { kind: 'empty' });
    this.dialog?.dispose();
    const prompt = promptPassword({
      t: host.t(),
      host: host.root(),
      bytes,
      wrong,
      isStale: () => id !== host.loadId(),
      onOpened: (session) => this.installWithFallbackFonts(session, name, id),
      onFatal: (e) => host.fail(e, 'parse'),
      onWrong: (e) => host.emitError(e, 'password'),
    });
    this.dialog = prompt;
    return prompt.promise;
  }

  dispose(): void {
    this.dialog?.dispose();
    this.dialog = null;
  }
}
