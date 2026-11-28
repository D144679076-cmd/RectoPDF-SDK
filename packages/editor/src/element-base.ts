import css from './styles.css?inline';
import { h } from './dom';
import { createTranslator } from './i18n';
import type { Strings, Translate } from './i18n';
import { Store } from './state';
import type { EditorState } from './state';
import type { PdfEditorErrorCode, PdfEditorErrorDetail } from './errors';
import { renderLicenseNotice } from './license-notice';
import type { BeforeEditHook, EditBlockedDetail } from './gate';
import type { DocSession } from './session';
import type { Viewport } from './view/viewport';
import { ZoomController } from './zoom';

/**
 * Shared plumbing of `<pdf-editor>`: shadow root and styles, UI state, translations, host-facing
 * events, the screen-reader announcer and the licence banner.
 */
export abstract class EditorBase extends HTMLElement {
  protected store = new Store();
  protected t: Translate = createTranslator('en');
  protected overrides: Strings = {};
  protected session: DocSession | null = null;
  protected viewport!: Viewport;
  protected zoom = new ZoomController({
    store: this.store,
    viewport: () => this.viewport,
    session: () => this.session,
    attr: () => this.getAttribute('zoom'),
  });
  protected announcer!: HTMLElement;
  protected licenseNotice!: HTMLElement;
  protected licenseFailure: string | null = null;

  /**
   * Host hook awaited once per opened document, before the first edit (opening a text block).
   * Resolve `true` to allow, `false` (or throw) to keep the document read-only; the editor then
   * emits `edit-blocked`. Set to `null` to disable. The editor contains no quota logic itself.
   */
  beforeEdit: BeforeEditHook | null = null;

  constructor() {
    super();
    const sr = this.attachShadow({ mode: 'open' });
    if (typeof CSSStyleSheet !== 'undefined' && 'replaceSync' in CSSStyleSheet.prototype && 'adoptedStyleSheets' in sr) {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(css);
      sr.adoptedStyleSheets = [sheet];
    } else {
      sr.append(h('style', { text: css }));
    }
  }

  protected abstract syncUndo(): void;

  /** The underlying `@rectopdf/sdk` editor for advanced operations (null before a document is open). */
  get editor() {
    return this.session?.editor ?? null;
  }

  /** Scroll to a page (1-based). */
  goToPage(page: number): void {
    if (!this.session) return;
    this.viewport.scrollToPage(Math.max(1, Math.min(page, this.session.pageCount)) - 1);
  }

  /** Set the zoom (`1` = 100%). */
  setZoom(scale: number): void {
    this.zoom.setClamped(scale);
  }
  zoomIn(): void {
    this.zoom.step(1);
  }
  zoomOut(): void {
    this.zoom.step(-1);
  }
  /** Zoom so the widest page fills the viewport width. */
  fitWidth(): void {
    this.zoom.fitWidth();
  }

  /** Mark the document as having unsaved changes (used by editing tools). */
  markDirty(): void {
    this.store.set({ dirty: true });
    this.syncUndo();
  }



  /** Rebuild the UI after the language or strings changed. */
  protected abstract refreshLanguage(): void;

  /** Override UI strings; missing keys fall back to the selected language, then English. */
  get strings(): Strings {
    return { ...this.overrides };
  }
  set strings(value: Strings) {
    this.overrides = { ...value };
    this.refreshLanguage();
  }

  /** Snapshot of the UI state (read-only). */
  get state(): Readonly<EditorState> {
    return this.store.state;
  }

  /** Append CSS of a lazily loaded module to the shadow root. */
  protected addStyles(text: string): void {
    const sr = this.shadowRoot!;
    if ('adoptedStyleSheets' in sr && typeof CSSStyleSheet !== 'undefined' && 'replaceSync' in CSSStyleSheet.prototype) {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(text);
      sr.adoptedStyleSheets = [...sr.adoptedStyleSheets, sheet];
    } else sr.append(h('style', { text }));
  }

  protected announce(msg: string): void {
    this.announcer.textContent = '';
    setTimeout(() => (this.announcer.textContent = msg), 30);
  }

  protected emitBlocked(detail: EditBlockedDetail): void {
    this.dispatchEvent(new CustomEvent<EditBlockedDetail>('edit-blocked', { detail, bubbles: true, composed: true }));
  }

  protected emitError(error: unknown, code: PdfEditorErrorCode, licenseKind?: string): void {
    const message = error instanceof Error ? error.message : String(error);
    const detail: PdfEditorErrorDetail = { error, code, message };
    if (licenseKind !== undefined) detail.licenseKind = licenseKind;
    this.dispatchEvent(new CustomEvent<PdfEditorErrorDetail>('error', { detail, bubbles: true, composed: true }));
  }

  /** Show (or hide) the licence banner for the last activation result. */
  protected renderLicenseNotice(): void {
    renderLicenseNotice(this.licenseNotice, this.t, this.licenseFailure);
  }
}
