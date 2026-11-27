import type { WorkerRequest, WorkerResponse } from './protocol';

/** The slice of the wasm-bindgen module the handler needs (kept structural so tests can mock it). */
export interface RenderWasm {
  WasmDocument: { parse(bytes: Uint8Array): WasmDocLike };
  WasmRenderer: { render_page(doc: never, page: number, scale: number): RenderResultLike };
}
interface WasmDocLike {
  page_count(): number;
  free(): void;
}
interface RenderResultLike {
  width: number;
  height: number;
  rgba_bytes(): Uint8Array;
  free(): void;
}

interface RenderJob {
  id: number;
  page: number;
  scale: number;
}

const yieldToEventLoop = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

/**
 * Worker-side request handler. Pure logic (no `self`), so it runs under Node in
 * unit tests with the real or a mocked engine.
 *
 * Renders are queued and executed one at a time with a macrotask yield between
 * jobs, so a `cancel` that arrives while earlier renders are running can still
 * remove a job that has not started. A render that is already running cannot be
 * interrupted (the engine call is synchronous).
 */
export class RenderHandler {
  private doc: WasmDocLike | null = null;
  private queue: RenderJob[] = [];
  private pumping = false;

  constructor(
    private readonly wasm: RenderWasm,
    private readonly post: (msg: WorkerResponse, transfer?: Transferable[]) => void,
  ) {}

  /** Handle one request. Never throws: failures are reported as `error` responses. */
  handle(req: WorkerRequest): void {
    try {
      switch (req.type) {
        case 'open':
        case 'update':
          this.replaceDoc(req.bytes);
          this.post({ type: 'ok', id: req.id, pageCount: this.doc?.page_count() });
          break;
        case 'render':
          this.queue.push({ id: req.id, page: req.page, scale: req.scale });
          void this.pump();
          break;
        case 'cancel': {
          const i = this.queue.findIndex((j) => j.id === req.target);
          if (i >= 0) {
            const [job] = this.queue.splice(i, 1);
            this.post({ type: 'cancelled', id: job!.id });
          }
          this.post({ type: 'ok', id: req.id });
          break;
        }
        case 'close':
          this.dispose();
          this.post({ type: 'ok', id: req.id });
          break;
      }
    } catch (e) {
      this.post({ type: 'error', id: req.id, message: e instanceof Error ? e.message : String(e) });
    }
  }

  /** Number of renders waiting (not counting one in progress). */
  get pending(): number {
    return this.queue.length;
  }

  private replaceDoc(bytes: Uint8Array): void {
    const next = this.wasm.WasmDocument.parse(bytes);
    this.doc?.free();
    this.doc = next;
  }

  private dispose(): void {
    this.queue = [];
    this.doc?.free();
    this.doc = null;
  }

  private async pump(): Promise<void> {
    if (this.pumping) return;
    this.pumping = true;
    try {
      for (;;) {
        await yieldToEventLoop();
        const job = this.queue.shift();
        if (!job) break;
        this.run(job);
      }
    } finally {
      this.pumping = false;
    }
  }

  private run(job: RenderJob): void {
    if (!this.doc) {
      this.post({ type: 'error', id: job.id, message: 'render worker has no open document' });
      return;
    }
    let result: RenderResultLike | null = null;
    try {
      result = this.wasm.WasmRenderer.render_page(this.doc as never, job.page, job.scale);
      const { width, height } = result;
      // `rgba_bytes()` already returns a fresh copy out of wasm memory: transfer it, no further copy.
      const bytes = result.rgba_bytes();
      const buffer = bytes.buffer.byteLength === bytes.byteLength ? bytes.buffer : bytes.slice().buffer;
      this.post({ type: 'rendered', id: job.id, width, height, buffer: buffer as ArrayBuffer }, [buffer as ArrayBuffer]);
    } catch (e) {
      this.post({ type: 'error', id: job.id, message: e instanceof Error ? e.message : String(e) });
    } finally {
      result?.free();
    }
  }
}
