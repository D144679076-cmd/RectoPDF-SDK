import { EditorBase } from './element-base';
import { h } from './dom';
import { createTranslator } from './i18n';
import { KeyRouter } from './keys';
import { OpenFlow } from './open-flow';
import { FeatureManager } from './features';
import type { FeatureHost } from './features';
import { createFeatureHost } from './feature-host';
import { SearchController } from './search';
import { SearchFlow } from './search-flow';
import { licenseTier, renderableFonts } from './session';
import type { DocSession } from './session';
import { buildShell } from './view/shell';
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
import type { PdfEditorErrorCode } from './errors';
import { DelayedBusy } from './loader';
import { EditGate } from './gate';
import { downloadBytes, readFileBytes } from './io';
import { PagesController } from './pages/controller';
import { SignController } from './sign/controller';
import { RectDraw } from './sign/rect-draw';
import type { PageTools } from './view/page-tools';

/**
 * `<pdf-editor>` — PDF viewer/editor Web Component.
 *
 * Attributes: `src`, `tools`, `lang`, `theme`, `zoom`, `license-key`, `wasm-url`, `font-assets-url`.
 * Property: `beforeEdit` (host hook awaited before the first edit of each opened document).
 * Events (CustomEvent): `ready`, `change`, `save`, `error`, `pagechange`, `edit-blocked`.
 */
export class PdfEditorElement extends EditorBase {
  static observedAttributes = ['src', 'tools', 'lang', 'theme', 'zoom', 'license-key', 'wasm-url'];
  
  private built = false;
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
  private gate: EditGate | null = null;
  private busy!: DelayedBusy;
  private commitPage = -1;
  private unsub: (() => void) | null = null;
  private ro: ResizeObserver | null = null;
  private features!: FeatureManager;
  private keys = new KeyRouter(this, {
    hasDoc: () => !!this.session,
    tools: () => enabledTools(parseToolGroups(this.getAttribute('tools'))),
    setTool: (id) => this.setTool(id),
    save: () => void this.saveAndDownload(),
    find: () => this.toolbar.focusSearch(),
    undo: () => this.undo(),
    redo: () => this.redo(),
  });
  private opener = new OpenFlow({
    t: () => this.t,
    attr: (n) => this.getAttribute(n),
    busy: () => this.busy,
    store: this.store,
    root: () => this.root,
    loadId: () => this.loadId,
    hasSession: () => !!this.session,
    setStage: (st) => this.setStage(st),
    fail: (e, c) => this.fail(e, c),
    emitError: (e, c, k) => this.emitError(e, c, k),
    install: (se, n) => this.install(se, n),
    onLicense: (f) => {
      this.licenseFailure = f;
      this.renderLicenseNotice();
    },
  });

  private root!: HTMLElement;
  private toolbar!: Toolbar;
  private thumbs!: Thumbnails;
  private pageTools!: PageTools;
  private pages!: PagesController;
  private signer!: SignController;
  private draw!: RectDraw;
  /** Page operations ran in this session, so undo/redo must rebuild the page views. */
  private pagesTouched = false;
  private pagesAllowed = false;
  private panel!: Panel;
  private text!: TextTool;
  private footer!: Footer;
  private stageEl!: HTMLElement;
  private fileInput!: HTMLInputElement;

  // ── Public API ──────────────────────────────────────────────────────────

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
      await this.opener.run(source, password, fileName, id);
    } finally {
      this.busy.end('open');
    }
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
      this.features.flush();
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

  // ── Custom element lifecycle ────────────────────────────────────────────

  connectedCallback(): void {
    this.ensureBuilt();
    document.addEventListener('keydown', this.keys.onDocKey);
    const src = this.getAttribute('src');
    if (src && !this.session) void this.load(src).catch(() => undefined);
  }

  disconnectedCallback(): void {
    document.removeEventListener('keydown', this.keys.onDocKey);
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
        if (this.session) this.zoom.applyInitial();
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
          this.features?.scaleChanged();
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
      onStatus: (st) => this.panel.text.update(st.editing, st.message, st.style, st.fontName),
      onHistory: (k) => this.step(k),
      onError: (e) => this.emitError(e, 'render'),
    });
    this.root.addEventListener('keydown', this.keys.onKey);
    this.root.addEventListener('pointerdown', this.keys.markActive);
    this.root.addEventListener('focusin', this.keys.markActive);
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
      (r) => this.panel.sign.setRect(r ? { page: r.page + 1, w: Math.abs(r.rect[2] - r.rect[0]), h: Math.abs(r.rect[3] - r.rect[1]) } : null),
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
    this.features?.dispose();
    this.features = new FeatureManager(
      this.featureHost(),
      (id, el) => {
        this.panel.mountFeature(id, el);
        if (this.store.state.tool === id) this.panel.showMode(id);
      },
      () => this.t('loaderModule'),
    );
    this.applyTool(this.store.state.tool);

    this.unsub = this.store.subscribe((changed, s) => this.onState(changed, s));
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => {
        if (this.session && this.store.state.fitWidth) this.zoom.refit();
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
    this.panel.showMode(tool);
    void this.features?.select(tool);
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
    this.toolbar.update(this.store.state);
    this.footer.update(this.store.state);
  }

  protected syncUndo(): void {
    const s = this.session;
    this.store.set({ canUndo: !!s && s.canUndo(), canRedo: !!s && s.canRedo() });
  }

  protected refreshLanguage(): void {
    if (this.built) this.buildUI();
  }

  private setStage(stage: Stage): void {
    this.stage = stage;
    renderStage(this.stageEl, this.t, stage, () => this.fileInput.click());
  }

  // ── Loading ─────────────────────────────────────────────────────────────

  private async loadFile(file: File): Promise<void> {
    return this.load(await readFileBytes(file), undefined, file.name);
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
    if (initial) this.zoom.applyInitial(false);
    this.viewport.setDocument(session.sizes, this.queue, this.store.state.zoom);
    this.thumbs.setDocument(session.sizes, this.queue);
    this.thumbs.setActive(this.store.state.currentPage);
    this.panel.text.format.setFonts(renderableFonts());
    this.panel.setInfo(session.info());
    const tier = licenseTier();
    this.pagesAllowed = tier !== 'Free';
    this.pagesTouched = false;
    this.draw.clear();
    this.panel.sign.setAvailability(tier !== 'Enterprise' ? 'upsell' : session.verifySignatures() === null ? 'unsupported' : 'ok');
    this.refreshPageTools();
    if (initial && this.store.state.fitWidth) this.zoom.refit();
    this.syncAll();
    this.features.documentChanged();
  }

  private refreshPageTools(): void {
    this.pageTools.update({ allowed: this.pagesAllowed, hasDoc: !!this.session, pageCount: this.store.state.pageCount, selection: this.thumbs.selection });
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
    this.panel.setInfo(s.info());
    this.searchFlow.reset();
    this.draw.clear();
    this.syncUndo();
    this.refreshPageTools();
    this.features.documentChanged();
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
    this.opener.dispose();
    this.features?.dispose();
  }

  // ── Tool modules ────────────────────────────────────────────────────────

  private featureHost(): FeatureHost {
    return createFeatureHost({
      attr: (n) => this.getAttribute(n),
      overrides: () => this.overrides,
      root: this.root,
      viewport: this.viewport,
      session: () => this.session,
      announce: (m) => this.announce(m),
      changed: () => this.contentChanged(),
      touched: () => this.markDirty(),
      setTool: (id) => this.setTool(id),
      flushText: () => this.text.flush(),
      currentMatch: () => this.search.current(),
      replace: async (bytes) => {
        await this.load(bytes, undefined, this.store.state.fileName || 'document.pdf');
        this.store.set({ tool: 'select', dirty: true });
      },
      busy: this.busy,
      onError: (e) => this.emitError(e, 'render'),
      addStyles: (css) => this.addStyles(css),
    });
  }

  /** The engine document changed through a tool module: refresh, repaint and mark dirty. */
  private contentChanged(): void {
    this.text.flush();
    this.session?.refresh();
    this.queue?.clear();
    this.viewport.invalidate();
    if (this.session) this.thumbs.setDocument(this.session.sizes, this.queue, this.thumbs.selection);
    this.searchFlow.reset();
    this.store.set({ dirty: true });
    this.syncUndo();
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
    if (this.features.history(kind)) return;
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
    if (changed) this.features.historyChanged();
    this.syncUndo();
  }
}

/** Register `<pdf-editor>` (idempotent). */
export function defineEditor(tag = 'pdf-editor'): void {
  if (typeof customElements !== 'undefined' && !customElements.get(tag)) {
    customElements.define(tag, PdfEditorElement);
  }
}
