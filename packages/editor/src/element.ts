import css from './styles.css?inline';
import { h } from './dom';
import { createTranslator } from './i18n';
import type { Strings, Translate } from './i18n';
import { clampZoom, fitWidthScale, parseZoomAttr, stepZoom } from './geometry';
import { SearchController } from './search';
import { SearchFlow } from './search-flow';
import { PasswordIncorrectError, PasswordRequiredError, ensureSdk, licenseTier, openSession, renderableFonts, tryActivateLicense } from './session';
import type { DocSession } from './session';
import { buildShell } from './view/shell';
import { promptPassword } from './password-flow';
import type { PasswordPrompt } from './password-flow';
import { Store } from './state';
import { TextTool } from './text/tool';
import type { EditorState, StateKey } from './state';
import { enabledTools, parseToolGroups } from './tools';
import type { Footer } from './view/footer';
import type { Panel } from './view/panel';
import { RenderQueue } from './view/render-queue';
import { renderStage } from './view/states';
import type { Stage } from './view/states';
import type { Thumbnails } from './view/thumbnails';
import type { Toolbar } from './view/toolbar';
import type { Viewport } from './view/viewport';
import type { PdfEditorErrorCode, PdfEditorErrorDetail } from './errors';
import { renderLicenseNotice } from './license-notice';
import { shortcutFor } from './shortcuts';
import { DelayedBusy } from './loader';
import { EditGate } from './gate';
import type { BeforeEditHook, EditBlockedDetail } from './gate';
import { downloadBytes, fetchBytes, fileNameFromUrl, readFileBytes } from './io';
import { PagesController } from './pages/controller';
import { SignController } from './sign/controller';
import { RectDraw } from './sign/rect-draw';
import type { PageTools } from './view/page-tools';

/**
 * `<pdf-editor>` — PDF viewer/editor Web Component.
 *
 * Attributes: `src`, `tools`, `lang`, `theme`, `zoom`, `license-key`, `wasm-url`.
 * Property: `beforeEdit` (host hook awaited before the first edit of each opened document).
 * Events (CustomEvent): `ready`, `change`, `save`, `error`, `pagechange`, `edit-blocked`.
 */
export class PdfEditorElement extends HTMLElement {
  static observedAttributes = ['src', 'tools', 'lang', 'theme', 'zoom', 'license-key', 'wasm-url'];
  private static active: PdfEditorElement | null = null;

  private store = new Store();
  private t: Translate = createTranslator('en');
  private overrides: Strings = {};
  private built = false;
  private session: DocSession | null = null;
  private queue: RenderQueue | null = null;
  private search = new SearchController();
  private searchFlow = new SearchFlow({
    session: () => this.session,
    search: this.search,
    viewport: () => this.viewport,
    store: this.store,
    onError: (e) => this.emitError(e, 'search'),
  });
  private loadId = 0;
  private stage: Stage = { kind: 'empty' };
  private dialog: PasswordPrompt | null = null;
  private gate: EditGate | null = null;
  private busy!: DelayedBusy;
  private commitPage = -1;
  private licenseApplied: string | null = null;
  private licenseFailure: string | null = null;
  private unsub: (() => void) | null = null;
  private ro: ResizeObserver | null = null;

  private root!: HTMLElement;
  private toolbar!: Toolbar;
  private thumbs!: Thumbnails;
  private pageTools!: PageTools;
  private pages!: PagesController;
  private signer!: SignController;
  private draw!: RectDraw;
  private announcer!: HTMLElement;
  /** Page operations ran in this session, so undo/redo must rebuild the page views. */
  private pagesTouched = false;
  private pagesAllowed = false;
  private viewport!: Viewport;
  private panel!: Panel;
  private text!: TextTool;
  private footer!: Footer;
  private stageEl!: HTMLElement;
  private licenseNotice!: HTMLElement;
  private fileInput!: HTMLInputElement;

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

  // ── Public API ──────────────────────────────────────────────────────────

  /** The underlying `@rectopdf/sdk` editor for advanced operations (null before a document is open). */
  get editor() {
    return this.session?.editor ?? null;
  }

  /** Override UI strings; missing keys fall back to the selected language, then English. */
  get strings(): Strings {
    return { ...this.overrides };
  }
  set strings(value: Strings) {
    this.overrides = { ...value };
    this.refreshLanguage();
  }

  /**
   * Host hook awaited once per opened document, before the first edit (opening a text block).
   * Resolve `true` to allow, `false` (or throw) to keep the document read-only; the editor then
   * emits `edit-blocked`. Set to `null` to disable. The editor contains no quota logic itself.
   */
  beforeEdit: BeforeEditHook | null = null;

  /** Snapshot of the UI state (read-only). */
  get state(): Readonly<EditorState> {
    return this.store.state;
  }

  /**
   * Open a PDF from a URL, `ArrayBuffer` or `Uint8Array`.
   * Encrypted files prompt for a password unless `password` is given.
   * Resolves when the document is displayed; rejects on failure (also emits `error`).
   */
  async load(source: string | ArrayBuffer | Uint8Array, password?: string, fileName?: string): Promise<void> {
    this.ensureBuilt();
    const id = ++this.loadId;
    this.setStage({ kind: 'loading' });
    this.store.set({ loading: true });
    this.busy.begin('open', this.t('loaderOpening'));
    try {
      await this.loadInner(source, password, fileName, id);
    } finally {
      this.busy.end('open');
    }
  }

  private async loadInner(source: string | ArrayBuffer | Uint8Array, password: string | undefined, fileName: string | undefined, id: number): Promise<void> {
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
      if (id === this.loadId) this.fail(e, 'fetch');
      throw e;
    }
    if (id !== this.loadId) return;
    await this.openBytes(bytes, name, password, id);
  }

  /** Serialise the document, emit `save` with the bytes and mark it clean. */
  async save(): Promise<Uint8Array> {
    const session = this.session;
    if (!session) throw new Error('No document is open');
    let bytes: Uint8Array;
    this.busy.begin('save', this.t('loaderSaving'));
    try {
      await new Promise<void>((r) => setTimeout(r, 0)); // let the indicator paint before the synchronous serialisation
      this.text.flush();
      bytes = session.save();
    } catch (e) {
      this.emitError(e, 'save');
      throw e;
    } finally {
      this.busy.end('save');
    }
    this.store.set({ dirty: false, savedAt: Date.now() });
    this.dispatchEvent(new CustomEvent('save', { detail: { bytes }, bubbles: true, composed: true }));
    return bytes;
  }

  /** Select a tool by id. Unknown or disabled tools are ignored. */
  setTool(tool: string): void {
    if (!enabledTools(parseToolGroups(this.getAttribute('tools'))).some((t) => t.id === tool)) return;
    this.store.set({ tool });
  }

  /** Undo the last committed edit. */
  undo(): void {
    this.step('undo');
  }

  /** Redo the last undone edit. */
  redo(): void {
    this.step('redo');
  }

  /** Scroll to a page (1-based). */
  goToPage(page: number): void {
    if (!this.session) return;
    this.viewport.scrollToPage(Math.max(1, Math.min(page, this.session.pageCount)) - 1);
  }

  /** Set the zoom (`1` = 100%). */
  setZoom(scale: number): void {
    this.applyZoom(clampZoom(scale), false);
  }
  zoomIn(): void {
    this.applyZoom(stepZoom(this.store.state.zoom, 1), false);
  }
  zoomOut(): void {
    this.applyZoom(stepZoom(this.store.state.zoom, -1), false);
  }
  /** Zoom so the widest page fills the viewport width. */
  fitWidth(): void {
    if (!this.session) return;
    this.applyZoom(this.fitScale(), true);
  }

  /** Mark the document as having unsaved changes (used by editing tools). */
  markDirty(): void {
    this.store.set({ dirty: true });
    this.syncUndo();
  }

  // ── Custom element lifecycle ────────────────────────────────────────────

  connectedCallback(): void {
    this.ensureBuilt();
    document.addEventListener('keydown', this.onDocKey);
    const src = this.getAttribute('src');
    if (src && !this.session) void this.load(src).catch(() => undefined);
  }

  disconnectedCallback(): void {
    document.removeEventListener('keydown', this.onDocKey);
    queueMicrotask(() => {
      if (!this.isConnected) this.teardown();
    });
  }

  attributeChangedCallback(name: string, oldValue: string | null, value: string | null): void {
    if (!this.built || oldValue === value) return;
    switch (name) {
      case 'src':
        if (value) void this.load(value).catch(() => undefined);
        break;
      case 'tools':
        this.toolbar.setTools(enabledTools(parseToolGroups(value)), this.store.state.tool);
        break;
      case 'lang':
        this.refreshLanguage();
        break;
      case 'zoom':
        if (this.session) this.applyInitialZoom();
        break;
      default:
        break;
    }
  }

  // ── Build ───────────────────────────────────────────────────────────────

  private ensureBuilt(): void {
    if (this.built) return;
    this.built = true;
    this.buildUI();
  }

  private buildUI(): void {
    this.unsub?.();
    this.viewport?.destroy();
    this.ro?.disconnect();
    const sr = this.shadowRoot!;
    this.t = createTranslator(this.getAttribute('lang') ?? 'en', this.overrides);
    const onFile = (f: File): void => void this.loadFile(f).catch(() => undefined);
    const shell = buildShell(this.t, {
      toolbar: {
        onTool: (id) => this.setTool(id),
        onUndo: () => this.undo(),
        onRedo: () => this.redo(),
        onFind: (q, back) => this.searchFlow.find(q, back),
        onQueryChange: (q) => this.searchFlow.onQueryChange(q),
        onMatchAccents: (on) => this.searchFlow.setMatchAccents(on),
        onOpen: () => this.fileInput.click(),
        onSave: () => void this.saveAndDownload(),
      },
      footer: { onZoomIn: () => this.zoomIn(), onZoomOut: () => this.zoomOut(), onFitWidth: () => this.fitWidth() },
      viewport: {
        onPageChange: (p) => this.store.set({ currentPage: p }),
        onError: (e) => this.emitError(e, 'render'),
        onPaint: (p) => this.onPagePainted(p),
        onScale: () => {
          this.text.relayout();
          this.draw?.paint();
        },
      },
      text: { onDone: () => this.text.done(), onCancel: () => this.text.cancel(), onFormat: (c) => this.text.format(c) },
      sign: { onSign: () => void this.signer.sign(), onPlacement: () => this.draw.setActive(this.store.state.tool === 'sign' && this.panel.sign.placement === 'visible') },
      pages: {
        onAction: (a, opener) => void this.pages.run(a, opener),
        onSelect: () => this.refreshPageTools(),
        onMove: (from, to) => this.pages.move(from, to),
      },
      onFile,
      onPickPage: (i) => this.viewport.scrollToPage(i),
    });
    ({ root: this.root, toolbar: this.toolbar, thumbs: this.thumbs, viewport: this.viewport, pageTools: this.pageTools } = shell);
    ({ panel: this.panel, footer: this.footer, stageEl: this.stageEl, fileInput: this.fileInput } = shell);
    this.toolbar.setTools(enabledTools(parseToolGroups(this.getAttribute('tools'))), this.store.state.tool);
    this.text = new TextTool({
      viewport: this.viewport,
      t: this.t,
      api: () => this.session?.editor ?? null,
      dims: (p) => this.session?.sizes[p],
      canEdit: () => this.gate?.check() ?? true,
      onCommitted: (p) => this.afterTextCommit(p),
      onStatus: (st) => this.panel.text.update(st.editing, st.message, st.style),
      onHistory: (k) => this.step(k),
      onError: (e) => this.emitError(e, 'render'),
    });
    this.root.addEventListener('keydown', this.onKey);
    const mark = (): void => {
      PdfEditorElement.active = this;
    };
    this.root.addEventListener('pointerdown', mark);
    this.root.addEventListener('focusin', mark);
    for (const n of [...sr.childNodes]) if (n.nodeName !== 'STYLE') sr.removeChild(n);
    sr.append(this.root);
    this.licenseNotice = shell.licenseNotice;
    this.announcer = h('div', { class: 'pdfe-sr', attrs: { role: 'status', 'aria-live': 'polite', 'data-testid': 'announcer' } });
    this.root.append(this.announcer);
    this.busy = new DelayedBusy(shell.busy);
    this.renderLicenseNotice();
    this.pages = new PagesController({
      t: this.t,
      root: this.root,
      tools: this.pageTools,
      busy: this.busy,
      session: () => this.session,
      selection: () => this.thumbs.selection,
      allowed: () => this.pagesAllowed,
      flushText: () => this.text.flush(),
      rebuilt: (sel, page) => this.rebuildPages(sel, page, true),
      download: (bytes, name) => downloadBytes(bytes, name, this.shadowRoot!),
      fileName: () => this.store.state.fileName,
      onError: (e) => this.emitError(e, 'pages'),
    });
    this.draw = new RectDraw(
      { scroller: shell.scroller, get scale() { return shell.viewport.scale; }, pageEl: (i) => shell.viewport.pageEl(i), dims: (i) => this.session?.sizes[i] },
      (r) => {
        const d = r ? this.session?.sizes[r.page] : undefined;
        this.panel.sign.setRect(r ? { page: r.page + 1, w: Math.abs(r.rect[2] - r.rect[0]), h: Math.abs(r.rect[3] - r.rect[1]) } : null);
        void d;
      },
      (n) => this.t('signRectLabel', { n }),
    );
    this.signer = new SignController({
      t: this.t,
      panel: this.panel.sign,
      draw: this.draw,
      busy: this.busy,
      session: () => this.session,
      flushText: () => this.text.flush(),
      replaceDocument: (bytes) => this.replaceWithSigned(bytes),
      announce: (m) => this.announce(m),
      onError: (e) => this.emitError(e, 'sign'),
    });
    this.applyTool(this.store.state.tool);

    this.unsub = this.store.subscribe((changed, s) => this.onState(changed, s));
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => {
        if (this.session && this.store.state.fitWidth) this.refit();
      });
      this.ro.observe(shell.scroller);
    }
    this.syncAll();
    if (this.session) this.attachSession(this.session, false);
    else this.setStage(this.stage);
  }

  // ── State sync ──────────────────────────────────────────────────────────

  private onState(changed: ReadonlySet<StateKey>, s: Readonly<EditorState>): void {
    this.toolbar.update(s);
    this.footer.update(s);
    if (changed.has('tool')) this.applyTool(s.tool);
    if (changed.has('currentPage')) {
      this.thumbs.setActive(s.currentPage);
      if (s.hasDoc) {
        this.dispatchEvent(
          new CustomEvent('pagechange', { detail: { page: s.currentPage + 1, pageCount: s.pageCount }, bubbles: true, composed: true }),
        );
      }
    }
    if (s.hasDoc && (changed.has('dirty') || changed.has('canUndo') || changed.has('canRedo'))) {
      this.dispatchEvent(
        new CustomEvent('change', { detail: { dirty: s.dirty, canUndo: s.canUndo, canRedo: s.canRedo }, bubbles: true, composed: true }),
      );
    }
  }

  private applyTool(tool: string): void {
    this.root.dataset['activeTool'] = tool;
    this.panel.showMode(tool === 'text' ? 'text' : tool === 'sign' ? 'sign' : 'doc');
    this.text.setActive(tool === 'text');
    this.draw?.setActive(tool === 'sign' && this.panel.sign.placement === 'visible');
    this.root.dataset['signDraw'] = tool === 'sign' && this.panel.sign.placement === 'visible' ? 'on' : 'off';
  }

  /** The engine flushed a text edit: re-render the pages and mark the document dirty. */
  private afterTextCommit(page: number): void {
    // Re-rendering after a commit can be slow: show "Applying edit…" (after the delay) until the page is repainted.
    this.commitPage = page;
    this.busy.begin('commit', this.t('loaderApplying'));
    setTimeout(() => this.busy.end('commit'), 4000);
    this.session?.refresh();
    this.queue?.clear();
    this.viewport.invalidate();
    this.searchFlow.reset();
    this.store.set({ dirty: true });
    this.syncUndo();
  }

  private onPagePainted(page: number): void {
    this.text.pagePainted(page);
    if (page === this.commitPage) {
      this.commitPage = -1;
      this.busy.end('commit');
    }
  }

  private syncAll(): void {
    const s = this.store.state;
    this.toolbar.update(s);
    this.footer.update(s);
  }

  private syncUndo(): void {
    const s = this.session;
    this.store.set({ canUndo: !!s && s.canUndo(), canRedo: !!s && s.canRedo() });
  }

  private refreshLanguage(): void {
    if (this.built) this.buildUI();
  }

  private setStage(stage: Stage): void {
    this.stage = stage;
    renderStage(this.stageEl, this.t, stage, () => this.fileInput.click());
  }

  // ── Loading ─────────────────────────────────────────────────────────────

  private async loadFile(file: File): Promise<void> {
    const bytes = await readFileBytes(file);
    return this.load(bytes, undefined, file.name);
  }

  private async openBytes(bytes: Uint8Array, name: string, password: string | undefined, id: number): Promise<void> {
    try {
      this.busy.relabel('open', this.t('loaderEngine'));
      await ensureSdk(this.getAttribute('wasm-url') ?? undefined);
      this.busy.relabel('open', this.t('loaderOpening'));
      await new Promise<void>((r) => setTimeout(r, 0)); // let the loading state paint before the synchronous parse
    } catch (e) {
      if (id === this.loadId) this.fail(e, 'engine');
      throw e;
    }
    if (id !== this.loadId) return;
    const key = this.getAttribute('license-key');
    if (key && key !== this.licenseApplied) {
      this.licenseApplied = key;
      const err = tryActivateLicense(key);
      this.licenseFailure = err ? err.kind : null;
      this.renderLicenseNotice();
      if (err) this.emitError(new Error(err.message), 'license', err.kind);
    }
    let session: DocSession;
    try {
      session = openSession(bytes, password);
    } catch (e) {
      if (e instanceof PasswordRequiredError || e instanceof PasswordIncorrectError) {
        return this.askPassword(bytes, name, id, e instanceof PasswordIncorrectError);
      }
      this.fail(e, 'parse');
      throw e;
    }
    this.install(session, name);
  }

  private askPassword(bytes: Uint8Array, name: string, id: number, wrong: boolean): Promise<void> {
    this.busy.end('open');
    this.store.set({ loading: false });
    this.setStage(this.session ? { kind: 'none' } : { kind: 'empty' });
    this.dialog?.dispose();
    const prompt = promptPassword({
      t: this.t,
      host: this.root,
      bytes,
      wrong,
      isStale: () => id !== this.loadId,
      onOpened: (session) => this.install(session, name),
      onFatal: (e) => this.fail(e, 'parse'),
      onWrong: (e) => this.emitError(e, 'password'),
    });
    this.dialog = prompt;
    return prompt.promise;
  }

  private install(session: DocSession, name: string): void {
    this.text.reset();
    this.queue?.clear();
    this.session?.free();
    this.session = session;
    this.gate = new EditGate(session.bytes, () => this.store.state.fileName, () => this.beforeEdit, (d) => this.emitBlocked(d));
    this.search.clear();
    this.store.set({
      hasDoc: true,
      loading: false,
      fileName: name || 'document.pdf',
      pageCount: session.pageCount,
      currentPage: 0,
      dirty: false,
      savedAt: null,
      query: '',
      matchIndex: -1,
      matchCount: 0,
      searchFailed: false,
    });
    this.syncUndo();
    this.attachSession(session, true);
    this.dispatchEvent(new CustomEvent('ready', { detail: { pageCount: session.pageCount }, bubbles: true, composed: true }));
  }

  private attachSession(session: DocSession, initial: boolean): void {
    if (initial || !this.queue) {
      if (this.getAttribute('render-worker') !== 'off') session.enableWorker();
      this.queue = new RenderQueue((p, scale) => {
        const out = session.renderAsync(p, scale);
        // Exposed for diagnostics and e2e tests: whether renders currently run in the worker.
        this.root.dataset['renderWorker'] = session.workerActive ? 'on' : 'off';
        return out;
      });
    }
    this.setStage({ kind: 'none' });
    if (initial) this.applyInitialZoom(false);
    this.viewport.setDocument(session.sizes, this.queue, this.store.state.zoom);
    this.thumbs.setDocument(session.sizes, this.queue);
    this.thumbs.setActive(this.store.state.currentPage);
    this.panel.text.format.setFonts(renderableFonts());
    this.panel.setInfo(this.docInfo(session));
    const tier = licenseTier();
    this.pagesAllowed = tier !== 'Free';
    this.pagesTouched = false;
    this.draw.clear();
    this.panel.sign.setAvailability(tier !== 'Enterprise' ? 'upsell' : session.verifySignatures() === null ? 'unsupported' : 'ok');
    this.refreshPageTools();
    if (initial && this.store.state.fitWidth) this.refit();
    this.syncAll();
  }

  private docInfo(session: DocSession) {
    return { pageCount: session.pageCount, version: session.pdfVersion, encrypted: session.encrypted, signatures: session.verifySignatures() };
  }

  private refreshPageTools(): void {
    this.pageTools.update({ allowed: this.pagesAllowed, hasDoc: !!this.session, pageCount: this.store.state.pageCount, selection: this.thumbs.selection });
  }

  private announce(msg: string): void {
    this.announcer.textContent = '';
    setTimeout(() => (this.announcer.textContent = msg), 30);
  }

  /**
   * The page structure changed (rotate, delete, move, or an undo/redo of one): rebuild the
   * viewport, thumbnails and facts from the engine's committed state.
   */
  private rebuildPages(selection: number[], page: number, userEdit: boolean): void {
    const s = this.session;
    if (!s) return;
    this.text.reset();
    s.refresh();
    this.queue?.clear();
    const top = this.viewport.scroller.scrollTop;
    const cur = Math.max(0, Math.min(page, s.pageCount - 1));
    this.viewport.setDocument(s.sizes, this.queue, this.store.state.zoom);
    this.thumbs.setDocument(s.sizes, this.queue, selection);
    this.store.set({ pageCount: s.pageCount, currentPage: cur, ...(userEdit ? { dirty: true } : {}) });
    this.thumbs.setActive(cur);
    this.panel.setInfo(this.docInfo(s));
    this.searchFlow.reset();
    this.draw.clear();
    this.syncUndo();
    this.refreshPageTools();
    if (userEdit) {
      this.pagesTouched = true;
      this.viewport.scrollToPage(cur);
    } else {
      this.viewport.scroller.scrollTop = top;
    }
  }

  /** Replace the open document with freshly signed bytes (undo history starts over). */
  private async replaceWithSigned(bytes: Uint8Array): Promise<void> {
    const name = this.store.state.fileName || 'document.pdf';
    await this.load(bytes, undefined, name);
    this.store.set({ tool: 'select' });
    this.dispatchEvent(new CustomEvent('signed', { detail: { bytes }, bubbles: true, composed: true }));
  }

  private fail(e: unknown, code: PdfEditorErrorCode): void {
    this.text.reset();
    this.queue?.clear();
    this.session?.free();
    this.session = null;
    this.gate = null;
    this.queue = null;
    this.viewport.setDocument(null, null, this.store.state.zoom);
    this.thumbs.setDocument(null, null);
    this.panel.setInfo(null);
    this.store.reset();
    this.setStage({ kind: 'error', message: code === 'fetch' ? this.t('errorFetch') : code === 'engine' ? this.t('errorEngine') : this.t('errorParse') });
    this.emitError(e, code);
  }

  private teardown(): void {
    this.loadId++;
    this.text.reset();
    this.viewport.setDocument(null, null, this.store.state.zoom);
    this.queue?.clear();
    this.session?.free();
    this.session = null;
    this.gate = null;
    this.queue = null;
    this.dialog?.dispose();
    this.dialog = null;
  }

  private emitBlocked(detail: EditBlockedDetail): void {
    this.dispatchEvent(new CustomEvent<EditBlockedDetail>('edit-blocked', { detail, bubbles: true, composed: true }));
  }

  private emitError(error: unknown, code: PdfEditorErrorCode, licenseKind?: string): void {
    const message = error instanceof Error ? error.message : String(error);
    const detail: PdfEditorErrorDetail = { error, code, message };
    if (licenseKind !== undefined) detail.licenseKind = licenseKind;
    this.dispatchEvent(new CustomEvent<PdfEditorErrorDetail>('error', { detail, bubbles: true, composed: true }));
  }

  /** Show (or hide) the license banner for the last activation result. */
  private renderLicenseNotice(): void {
    renderLicenseNotice(this.licenseNotice, this.t, this.licenseFailure);
  }

  // ── Zoom ────────────────────────────────────────────────────────────────

  private fitScale(): number {
    const maxW = Math.max(...(this.session?.sizes.map((s) => s.widthPt) ?? [0]));
    return fitWidthScale(maxW, this.viewport.scroller.clientWidth);
  }

  private applyInitialZoom(apply = true): void {
    const z = parseZoomAttr(this.getAttribute('zoom'));
    if (z.fit) {
      this.store.set({ fitWidth: true });
      if (apply) this.refit();
    } else {
      this.store.set({ fitWidth: false, zoom: z.zoom });
      if (apply) this.viewport.setScale(z.zoom);
    }
  }

  private refit(): void {
    const scale = this.fitScale();
    if (Math.abs(scale - this.store.state.zoom) < 0.005 && this.viewport.scale === this.store.state.zoom) return;
    this.store.set({ zoom: scale, fitWidth: true });
    this.viewport.setScale(scale);
  }

  private applyZoom(scale: number, fit: boolean): void {
    if (!this.session) return;
    this.store.set({ zoom: scale, fitWidth: fit });
    this.viewport.setScale(scale);
  }

  // ── Save / undo ─────────────────────────────────────────────────────────

  private async saveAndDownload(): Promise<void> {
    if (!this.session) return;
    try {
      const bytes = await this.save();
      const name = this.store.state.fileName || 'document.pdf';
      downloadBytes(bytes, /\.pdf$/i.test(name) ? name : `${name}.pdf`, this.shadowRoot!);
    } catch {
      /* already reported through the `error` event */
    }
  }

  private step(kind: 'undo' | 'redo'): void {
    const s = this.session;
    if (!s) return;
    // An open block is committed first (it becomes the newest undo step) so undo/redo never loses typing.
    this.text.flush();
    const changed = kind === 'undo' ? s.undo() : s.redo();
    if (changed && this.pagesTouched) {
      this.rebuildPages(this.thumbs.selection, this.store.state.currentPage, false);
      this.store.set({ dirty: true });
    } else if (changed) {
      s.refresh();
      this.queue?.clear();
      this.viewport.invalidate();
      this.searchFlow.reset();
      this.store.set({ dirty: true });
    }
    this.syncUndo();
  }

  // ── Keyboard ────────────────────────────────────────────────────────────

  private onKey = (e: KeyboardEvent): void => {
    // Note: the text tool's own textarea handles Ctrl/Cmd+Z/Y itself (and stops the event).
    const inField = e.composedPath().some((n) => (n instanceof HTMLTextAreaElement || (n instanceof HTMLInputElement && n.type !== 'file')));
    const act = shortcutFor(e, inField, !!this.session, enabledTools(parseToolGroups(this.getAttribute('tools'))));
    if (!act) return;
    e.preventDefault();
    if (act.kind === 'tool') this.setTool(act.tool);
    else if (act.kind === 'save') void this.saveAndDownload();
    else if (act.kind === 'find') this.toolbar.focusSearch();
    else if (act.kind === 'redo') this.redo();
    else this.undo();
  };

  /** Handles shortcuts when nothing in the page has focus (body) and this editor was last used. */
  private onDocKey = (e: KeyboardEvent): void => {
    if (e.composedPath().includes(this)) return;
    const ae = document.activeElement;
    if (ae && ae !== document.body) return;
    const act = PdfEditorElement.active;
    if (act && act !== this) return;
    if (!act && document.querySelectorAll('pdf-editor').length > 1) return;
    this.onKey(e);
  };
}

/** Register `<pdf-editor>` (idempotent). */
export function defineEditor(tag = 'pdf-editor'): void {
  if (typeof customElements !== 'undefined' && !customElements.get(tag)) {
    customElements.define(tag, PdfEditorElement);
  }
}
