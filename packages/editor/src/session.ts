import {
  PdfEditor,
  activateLicense,
  initPdfSdk,
  availableFonts,
  isPdfEncrypted,
  PdfRenderWorker,
} from '@rectopdf/sdk';
import type { PdfDocument, SearchMatch, SignatureVerification } from '@rectopdf/sdk';
import { dimsFromGeometry } from './geometry';
import type { PageDims } from './geometry';
import type { Pixels } from './view/render-queue';

/** Thrown when a PDF is encrypted and no password was supplied. */
export class PasswordRequiredError extends Error {
  constructor() {
    super('PDF requires a password');
    this.name = 'PasswordRequiredError';
  }
}

/** Thrown when the supplied password does not open the PDF. */
export class PasswordIncorrectError extends Error {
  constructor() {
    super('Incorrect PDF password');
    this.name = 'PasswordIncorrectError';
  }
}

let sdkReady: Promise<void> | null = null;

/** Initialise the WASM module once per page. Pass `wasmUrl` when self-hosting the binary. */
export function ensureSdk(wasmUrl?: string): Promise<void> {
  if (!sdkReady) {
    sdkReady = initPdfSdk(wasmUrl).catch((e) => {
      sdkReady = null;
      throw e;
    });
  }
  return sdkReady;
}

/** Forget the cached init (tests only). */
export function resetSdkForTests(): void {
  sdkReady = null;
}

/** Why a license key was rejected, as reported by the SDK (`unknown` for foreign errors). */
export interface LicenseFailure {
  message: string;
  kind: string;
}

/** Activate a license key (never throws; returns the failure on rejection). */
export function tryActivateLicense(key: string): LicenseFailure | null {
  try {
    activateLicense(key);
    return null;
  } catch (e) {
    const kind = (e as { kind?: unknown } | null)?.kind;
    return { message: e instanceof Error ? e.message : String(e), kind: typeof kind === 'string' ? kind : 'unknown' };
  }
}

/** Extract the `%PDF-x.y` header version, or `'?'`. */
export function readPdfVersion(bytes: Uint8Array): string {
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 1024));
  const m = /%PDF-(\d+\.\d+)/.exec(head);
  return m ? m[1]! : '?';
}

/** `putImageData` needs a real `ImageData`; the worker returns a plain `{ width, height, data }`. */
function toImageData(px: Pixels): Pixels {
  return typeof ImageData === 'undefined' || px instanceof ImageData ? px : new ImageData(px.data as Uint8ClampedArray<ArrayBuffer>, px.width, px.height);
}

/** An open document: SDK editor + a committed-state document for read access. */
export class DocSession {
  readonly sizes: PageDims[];
  private doc: PdfDocument;
  private worker: PdfRenderWorker | null = null;

  constructor(
    readonly editor: PdfEditor,
    readonly bytes: Uint8Array,
    readonly encrypted: boolean,
  ) {
    this.doc = editor.committedDocument();
    try {
      const n = editor.pageCount();
      this.sizes = Array.from({ length: n }, (_, i) => {
        if (typeof this.doc.pageGeometry !== 'function') return this.doc.pageSize(i);
        const g = this.doc.pageGeometry(i);
        return dimsFromGeometry(g.box, g.rotate);
      });
    } catch (e) {
      this.doc.free();
      throw e;
    }
  }

  get pageCount(): number {
    return this.sizes.length;
  }

  get pdfVersion(): string {
    return readPdfVersion(this.bytes);
  }

  /** Render a page at `scale` device px per PDF pt. Reflects committed edits. */
  render(pageIndex: number, scale: number): Pixels {
    const { imageData } = this.editor.renderPage(pageIndex, scale);
    return imageData;
  }

  /**
   * Start mirroring this document into a render worker so `renderAsync` does not block the
   * main thread. No-op (and the session keeps rendering on the main thread) for encrypted
   * documents, when workers are unavailable, or when the worker fails to start.
   * `factory` is a test hook.
   */
  enableWorker(factory?: () => PdfRenderWorker | null): void {
    if (this.worker || this.encrypted) return;
    const w = factory ? factory() : PdfRenderWorker.spawn();
    if (!w) return;
    this.worker = w;
    w.open(this.bytes).catch(() => this.dropWorker(w));
  }

  /** Whether renders currently go to a healthy worker. */
  get workerActive(): boolean {
    return !!this.worker && !this.worker.broken;
  }

  private dropWorker(w: PdfRenderWorker): void {
    if (this.worker === w) this.worker = null;
    w.dispose();
  }

  /**
   * Render a page without blocking the main thread when a worker is active; falls back to the
   * synchronous main-thread render if there is no worker or it fails. Reflects committed edits.
   */
  renderAsync(pageIndex: number, scale: number): Promise<Pixels> {
    const w = this.worker;
    if (!w || w.broken) return Promise.resolve(this.render(pageIndex, scale));
    return w.render(pageIndex, scale).promise.then(toImageData).catch((e: unknown) => {
      if (w.broken || this.worker !== w) {
        this.dropWorker(w);
        return this.render(pageIndex, scale);
      }
      throw e;
    });
  }

  /** Full-text search across pages. */
  search(query: string, ignoreDiacritics = false): SearchMatch[] {
    return this.doc.search(query, { caseSensitive: false, ignoreDiacritics });
  }

  /** Verify signatures; `null` when the build has no signature support. */
  verifySignatures(): SignatureVerification[] | null {
    try {
      return this.editor.verifySignatures();
    } catch {
      return null;
    }
  }

  /** Serialise the current state to PDF bytes. */
  save(): Uint8Array {
    return this.editor.save();
  }

  canUndo(): boolean {
    return this.editor.canUndo();
  }

  canRedo(): boolean {
    return this.editor.canRedo();
  }

  undo(): boolean {
    return this.editor.undo();
  }

  redo(): boolean {
    return this.editor.redo();
  }

  /** Refresh the read-only view after an edit. */
  refresh(): void {
    this.doc.free();
    this.doc = this.editor.committedDocument();
    this.syncWorker();
  }

  /** Mirror the committed state into the render worker (cheap no-op without one). */
  private syncWorker(): void {
    const w = this.worker;
    if (!w) return;
    try {
      const snap = this.editor.committedSnapshot();
      // Engine without `committed_snapshot`: the mirror would go stale, so stop using the worker.
      if (!snap) return this.dropWorker(w);
      w.update(snap).catch(() => this.dropWorker(w));
    } catch {
      this.dropWorker(w);
    }
  }

  free(): void {
    if (this.worker) this.dropWorker(this.worker);
    try {
      this.doc.free();
    } catch {
      /* already freed */
    }
    try {
      this.editor.free();
    } catch {
      /* already freed */
    }
  }
}

function safeIsEncrypted(bytes: Uint8Array): boolean {
  try {
    return isPdfEncrypted(bytes);
  } catch {
    return false;
  }
}

/**
 * Open PDF bytes. Throws `PasswordRequiredError` / `PasswordIncorrectError`
 * for encrypted files, or the SDK's `PdfEditError` for damaged input.
 */
export function openSession(bytes: Uint8Array, password?: string): DocSession {
  const encrypted = safeIsEncrypted(bytes);
  try {
    const editor =
      encrypted && password !== undefined ? PdfEditor.openWithPassword(bytes, password) : PdfEditor.open(bytes);
    try {
      return new DocSession(editor, bytes, encrypted);
    } catch (e) {
      // The engine object exists but the session could not be built (e.g. broken page tree):
      // release it now, nothing else holds a reference.
      try {
        editor.free();
      } catch {
        /* already freed */
      }
      throw e;
    }
  } catch (e) {
    if (encrypted) {
      if (password === undefined) throw new PasswordRequiredError();
      throw new PasswordIncorrectError();
    }
    throw e;
  }
}

const FALLBACK_FONTS = ['Helvetica', 'Times-Roman', 'Courier'] as const;

/** Font families the engine can render (the font picker lists exactly these); Standard-14 base families when unavailable. */
export function renderableFonts(): string[] {
  try {
    const list = availableFonts();
    return list.length ? list : [...FALLBACK_FONTS];
  } catch {
    return [...FALLBACK_FONTS];
  }
}
