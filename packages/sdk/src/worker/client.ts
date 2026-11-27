import { getWasmUrl } from '../_wasm';
import type { WorkerPixels, WorkerRequest, WorkerResponse } from './protocol';

/** Minimal `Worker` surface used by the client (lets tests inject a mock). */
export interface WorkerLike {
  postMessage(msg: WorkerRequest, transfer?: Transferable[]): void;
  terminate(): void;
  onmessage: ((ev: { data: WorkerResponse }) => void) | null;
  onerror: ((ev: unknown) => void) | null;
  onmessageerror?: ((ev: unknown) => void) | null;
}

export interface RenderWorkerOptions {
  /** URL of the `.wasm` binary (same value as `initPdfSdk(wasmUrl)`); resolved against the page URL. */
  wasmUrl?: string;
  /** Test hook: supply the worker instead of constructing the bundled one. */
  workerFactory?: () => WorkerLike;
}

/** Rejection reason for a render that was cancelled before it started. */
export class RenderCancelledError extends Error {
  constructor() {
    super('render cancelled');
    this.name = 'RenderCancelledError';
  }
}

interface Pending {
  resolve: (v: WorkerResponse) => void;
  reject: (e: unknown) => void;
}

/** A started render: its result and a way to cancel it while it is still queued in the worker. */
export interface RenderHandle {
  promise: Promise<WorkerPixels>;
  cancel(): void;
}

/**
 * Main-thread client of the render worker. The worker owns a wasm engine instance and
 * a read-only mirror of the document, so page renders never block the main thread.
 *
 * Edits stay on the main thread (they mutate the editor's document); after each
 * committed edit call {@link update} with a fresh snapshot of the committed state.
 * Requests are processed in order, so a render requested after `update` sees the edit.
 *
 * If the worker cannot start or crashes, {@link broken} becomes `true`, every pending
 * request rejects, and callers should fall back to rendering on the main thread.
 */
export class PdfRenderWorker {
  private seq = 0;
  private readonly pending = new Map<number, Pending>();
  private worker: WorkerLike | null;
  private _broken: Error | null = null;

  private constructor(worker: WorkerLike) {
    this.worker = worker;
    worker.onmessage = (ev) => this.onMessage(ev.data);
    worker.onerror = (ev) => this.fail(new Error(describeError(ev)));
    worker.onmessageerror = () => this.fail(new Error('render worker message error'));
  }

  /**
   * Start a render worker, or return `null` when workers (or module workers) are
   * unavailable in this environment (Node, old browsers, CSP that forbids workers).
   */
  static spawn(opts: RenderWorkerOptions = {}): PdfRenderWorker | null {
    try {
      let w: WorkerLike;
      if (opts.workerFactory) {
        w = opts.workerFactory();
      } else {
        if (typeof Worker === 'undefined') return null;
        w = new Worker(new URL('./render-worker.ts', import.meta.url), { type: 'module' }) as unknown as WorkerLike;
      }
      const client = new PdfRenderWorker(w);
      const url = opts.wasmUrl ?? getWasmUrl();
      client.wasmUrl = url ? absoluteUrl(url) : undefined;
      return client;
    } catch {
      return null;
    }
  }

  private wasmUrl: string | undefined;

  /** The failure that disabled this worker, or `null` while it is healthy. */
  get broken(): Error | null {
    return this._broken;
  }

  /** Send the document bytes (copied, the caller keeps its buffer). Resolves with the page count. */
  open(bytes: Uint8Array): Promise<number> {
    return this.request({ type: 'open', bytes, wasmUrl: this.wasmUrl }).then((r) => (r.type === 'ok' ? (r.pageCount ?? 0) : 0));
  }

  /**
   * Replace the mirrored document with a new snapshot (after a committed edit or undo).
   * `bytes` is transferred (the caller must not reuse the buffer).
   */
  update(bytes: Uint8Array): Promise<void> {
    return this.request({ type: 'update', bytes }, [bytes.buffer as ArrayBuffer]).then(() => undefined);
  }

  /** Render `page` (0-based) at `scale` device px per PDF pt. */
  render(page: number, scale: number): RenderHandle {
    const id = ++this.seq;
    const promise = this.request({ type: 'render', page, scale }, undefined, id).then((r) => {
      if (r.type === 'cancelled') throw new RenderCancelledError();
      if (r.type !== 'rendered') throw new Error('unexpected render worker response');
      return { width: r.width, height: r.height, data: new Uint8ClampedArray(r.buffer) };
    });
    return { promise, cancel: () => this.cancel(id) };
  }

  /** Ask the worker to drop a queued render. A render already running finishes normally. */
  cancel(target: number): void {
    if (this._broken || !this.worker) return;
    this.worker.postMessage({ type: 'cancel', id: ++this.seq, target });
    // The `ok` for the cancel request itself carries no data; ignore it.
    this.pending.set(this.seq, { resolve: () => undefined, reject: () => undefined });
  }

  /** Free the worker's document and terminate it. Safe to call more than once. */
  dispose(): void {
    if (!this.worker) return;
    const w = this.worker;
    this.worker = null;
    this.rejectAll(new Error('render worker disposed'));
    try {
      w.terminate();
    } catch {
      /* already gone */
    }
  }

  private request(req: DistributiveOmit<WorkerRequest, 'id'>, transfer?: Transferable[], id = ++this.seq): Promise<WorkerResponse> {
    if (this._broken) return Promise.reject(this._broken);
    if (!this.worker) return Promise.reject(new Error('render worker disposed'));
    return new Promise<WorkerResponse>((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      try {
        this.worker!.postMessage({ ...req, id } as WorkerRequest, transfer);
      } catch (e) {
        this.pending.delete(id);
        this.fail(e instanceof Error ? e : new Error(String(e)));
        reject(e);
      }
    });
  }

  private onMessage(msg: WorkerResponse): void {
    const p = this.pending.get(msg.id);
    if (!p) return;
    this.pending.delete(msg.id);
    if (msg.type === 'error') p.reject(new Error(msg.message));
    else p.resolve(msg);
  }

  private fail(err: Error): void {
    if (this._broken) return;
    this._broken = err;
    this.rejectAll(err);
    try {
      this.worker?.terminate();
    } catch {
      /* ignore */
    }
  }

  private rejectAll(err: Error): void {
    const all = [...this.pending.values()];
    this.pending.clear();
    for (const p of all) p.reject(err);
  }
}

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

function describeError(ev: unknown): string {
  const e = ev as { message?: string; filename?: string } | null;
  return e?.message ? `render worker error: ${e.message}` : 'render worker failed to start';
}

function absoluteUrl(u: string): string {
  try {
    const base = typeof document !== 'undefined' ? document.baseURI : undefined;
    return new URL(u, base).href;
  } catch {
    return u;
  }
}
