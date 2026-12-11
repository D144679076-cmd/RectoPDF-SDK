import { DEMO_BASE, EDITOR_BASE, SIZES } from '../../recto';

export interface SearchHit { page_index: number; text: string; bounds: [number, number, number, number] }

export interface LoadState { phase: 'idle' | 'download' | 'compile' | 'ready' | 'error'; loaded: number; total: number }

/** Raw sizes (bytes) used when the server hides Content-Length (compressed transfer). */
export const VIEWER_RAW_BYTES = 4964210;
export const EDITOR_RAW_BYTES = 7569589;

export const SAMPLE_URL = `${DEMO_BASE}sample.pdf`;
export const mb = (n: number): string => (n / 1e6).toFixed(1);
export const fmtMB = (s: LoadState): string => `${mb(s.loaded)} / ${mb(s.total)} MB`;

/** Fetch `url` as a stream, reporting progress. Resolves to a Response that yields the same bytes. */
async function streamed(url: string, rawFallback: number, onProgress: (l: number, t: number, done: boolean) => void): Promise<Response> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const encoded = res.headers.get('content-encoding');
  const len = Number(res.headers.get('content-length')) || 0;
  const total = !encoded && len > 0 ? len : rawFallback;
  if (!res.body) return res;
  const reader = res.body.getReader();
  let loaded = 0;
  onProgress(0, total, false);
  const body = new ReadableStream<Uint8Array>({
    async pull(ctrl) {
      const { done, value } = await reader.read();
      if (done) { onProgress(loaded, Math.max(total, loaded), true); ctrl.close(); return; }
      loaded += value.length;
      onProgress(loaded, Math.max(total, loaded), false);
      ctrl.enqueue(value);
    },
    cancel: (r) => reader.cancel(r),
  });
  return new Response(body, { headers: { 'Content-Type': 'application/wasm' }, status: 200 });
}

/** Ask the service worker (if any) to keep these files for offline use. */
function keepOffline(urls: string[]): void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  void navigator.serviceWorker.ready.then((r) => r.active?.postMessage({ type: 'cache', urls })).catch(() => undefined);
}

// ---- viewer engine: a Web Worker hosting @rectopdf/viewer ----------------------------------------
let state: LoadState = { phase: 'idle', loaded: 0, total: VIEWER_RAW_BYTES };
const listeners = new Set<(s: LoadState) => void>();
const setState = (p: Partial<LoadState>): void => { state = { ...state, ...p }; listeners.forEach((f) => f(state)); };
export function onEngineState(f: (s: LoadState) => void): () => void {
  listeners.add(f); f(state);
  return () => listeners.delete(f);
}

export interface OpenResult { encrypted?: boolean; pages?: number; sizes?: [number, number][] }
export interface Rendered { w: number; h: number; px: Uint8ClampedArray; ms: number }

/** Promise-based client for viewer-worker.js. All heavy calls run off the main thread. */
export class EngineClient {
  private w: Worker;
  private next = 1;
  private pending = new Map<number, { ok: (v: any) => void; err: (e: Error) => void }>();
  constructor() {
    this.w = new Worker(new URL('../workers/viewer-worker.ts', import.meta.url), { type: 'module' });
    this.w.onmessage = (e: MessageEvent) => {
      const m = e.data;
      if (m.type === 'progress') { setState({ loaded: m.loaded, total: m.total, phase: m.phase }); return; }
      const p = this.pending.get(m.id);
      if (!p) return;
      this.pending.delete(m.id);
      if (m.ok) p.ok(m); else p.err(new Error(m.error));
    };
    this.w.onerror = () => { for (const p of this.pending.values()) p.err(new Error('worker crashed')); this.pending.clear(); };
  }
  private call<T>(type: string, args: object = {}, opts: { low?: boolean; transfer?: Transferable[] } = {}): Promise<T> {
    const id = this.next++;
    return new Promise<T>((ok, err) => {
      this.pending.set(id, { ok, err });
      this.w.postMessage({ id, type, low: opts.low, ...args }, opts.transfer ?? []);
    });
  }
  init(): Promise<unknown> {
    return this.call('init', {
      moduleUrl: `${DEMO_BASE}rectopdf_viewer.js`,
      wasmUrl: `${DEMO_BASE}rectopdf_viewer_bg.wasm`,
      fontsUrl: '/fonts/pdf/manifest.json',
    });
  }
  open(bytes: Uint8Array): Promise<OpenResult> {
    const copy = bytes.slice();
    return this.call<OpenResult>('open', { bytes: copy }, { transfer: [copy.buffer] });
  }
  async render(page: number, scale: number, low = false): Promise<Rendered> {
    const r = await this.call<{ w: number; h: number; buf: ArrayBuffer; ms: number }>('render', { page, scale }, { low });
    return { w: r.w, h: r.h, px: new Uint8ClampedArray(r.buf), ms: r.ms };
  }
  async text(page: number): Promise<string> { return (await this.call<{ text: string }>('text', { page })).text; }
  async search(query: string): Promise<SearchHit[]> { return JSON.parse((await this.call<{ json: string }>('search', { query })).json) as SearchHit[]; }
  /** Forget queued page renders (user moved on); their promises reject with 'dropped'. */
  dropRenders(): void { this.w.postMessage({ type: 'dropRenders' }); }
  terminate(): void { this.w.terminate(); for (const p of this.pending.values()) p.err(new Error('cancelled')); this.pending.clear(); }
}

let loading: Promise<EngineClient> | null = null;
let current: EngineClient | null = null;
/** Lazily starts the worker, which streams and compiles the WASM (progress via onEngineState). Idempotent. */
export function loadEngine(): Promise<EngineClient> {
  if (!loading) {
    setState({ phase: 'download', loaded: 0 });
    const c = new EngineClient();
    current = c;
    const t0 = performance.now();
    loading = c.init().then(() => {
      performance.measure('recto:engine-init', { start: t0 });
      setState({ phase: 'ready' });
      keepOffline([`${DEMO_BASE}rectopdf_viewer.js`, `${DEMO_BASE}rectopdf_viewer_bg.wasm`, SAMPLE_URL]);
      return c;
    });
    loading.catch(() => { loading = null; current = null; c.terminate(); setState({ phase: 'error' }); });
  }
  return loading;
}
/** Cancel a long operation by throwing the worker away; the next loadEngine() starts a fresh one. */
export function resetEngine(): void { current?.terminate(); current = null; loading = null; setState({ phase: 'idle', loaded: 0 }); }
/** Start loading early (hover, focus, touchstart, section scrolled into view). Never throws. */
export function preloadEngine(): void { void loadEngine().catch(() => undefined); }

// ---- editor bundle ---------------------------------------------------------------------------
let editorLoading: Promise<void> | null = null;
export const editorState: { value: LoadState } = { value: { phase: 'idle', loaded: 0, total: EDITOR_RAW_BYTES } };
const editorListeners = new Set<(s: LoadState) => void>();
const setEditor = (p: Partial<LoadState>): void => { editorState.value = { ...editorState.value, ...p }; editorListeners.forEach((f) => f(editorState.value)); };
export function onEditorState(f: (s: LoadState) => void): () => void { editorListeners.add(f); f(editorState.value); return () => editorListeners.delete(f); }

/**
 * Loads the `<pdf-editor>` bundle and warms the HTTP/service-worker cache with the engine WASM while reporting
 * progress, so the editor's own fetch of `rectopdf_bg.wasm` is instant.
 */
export function loadEditorBundle(base = EDITOR_BASE): Promise<void> {
  if (!editorLoading) {
    setEditor({ phase: 'download', loaded: 0 });
    editorLoading = (async () => {
      const [wasm] = await Promise.all([
        streamed(`${base}rectopdf_bg.wasm`, EDITOR_RAW_BYTES, (loaded, total, done) => setEditor({ loaded, total, phase: done ? 'compile' : 'download' })),
        import(/* @vite-ignore */ `${base}pdf-editor.js`),
      ]);
      await wasm.arrayBuffer(); // drain so the response is stored
      setEditor({ phase: 'ready' });
      keepOffline([`${base}pdf-editor.js`, `${base}rectopdf.js`, `${base}rectopdf_bg.wasm`]);
    })();
    editorLoading.catch(() => { editorLoading = null; setEditor({ phase: 'error' }); });
  }
  return editorLoading;
}
export function preloadEditor(): void { void loadEditorBundle().catch(() => undefined); }

export { SIZES };
