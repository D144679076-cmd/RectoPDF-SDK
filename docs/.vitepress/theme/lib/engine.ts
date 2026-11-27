import { DEMO_BASE, EDITOR_BASE, SIZES } from '../../recto';

/** Minimal typings for the read-only viewer build (@rectopdf/viewer, rectopdf_viewer.js). */
export interface RenderResult { width: number; height: number; rgba_bytes(): Uint8Array; free(): void }
export interface WasmDoc {
  page_count(): number;
  page_size(page: number): ArrayLike<number>;
  extract_text(page: number): string;
  search_text(query: string, caseSensitive: boolean): string;
  free(): void;
}
export interface ViewerModule {
  default: (opts: { module_or_path: Response | string }) => Promise<unknown>;
  WasmDocument: { parse(bytes: Uint8Array): WasmDoc };
  WasmRenderer: { render_page(doc: WasmDoc, page: number, scale: number): RenderResult };
  is_pdf_encrypted?: (bytes: Uint8Array) => boolean;
}
export interface SearchHit { page_index: number; text: string; bounds: [number, number, number, number] }

export interface LoadState { phase: 'idle' | 'download' | 'compile' | 'ready' | 'error'; loaded: number; total: number }

/** Raw sizes (bytes) used when the server hides Content-Length (compressed transfer). */
export const VIEWER_RAW_BYTES = 4879171;
export const EDITOR_RAW_BYTES = 6900000;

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

// ---- viewer engine (singleton) --------------------------------------------------------------
let state: LoadState = { phase: 'idle', loaded: 0, total: VIEWER_RAW_BYTES };
const listeners = new Set<(s: LoadState) => void>();
const setState = (p: Partial<LoadState>): void => { state = { ...state, ...p }; listeners.forEach((f) => f(state)); };
let loading: Promise<ViewerModule> | null = null;

export function onEngineState(f: (s: LoadState) => void): () => void {
  listeners.add(f); f(state);
  return () => listeners.delete(f);
}

/** Lazily loads the viewer glue and WASM (streamed, with progress, compiled while downloading). Idempotent. */
export function loadEngine(): Promise<ViewerModule> {
  if (!loading) {
    setState({ phase: 'download', loaded: 0 });
    loading = (async () => {
      const mod = (await import(/* @vite-ignore */ `${DEMO_BASE}rectopdf_viewer.js`)) as ViewerModule;
      const wasm = await streamed(`${DEMO_BASE}rectopdf_viewer_bg.wasm`, VIEWER_RAW_BYTES, (loaded, total, done) =>
        setState({ loaded, total, phase: done ? 'compile' : 'download' }));
      await mod.default({ module_or_path: wasm });
      setState({ phase: 'ready' });
      keepOffline([`${DEMO_BASE}rectopdf_viewer.js`, `${DEMO_BASE}rectopdf_viewer_bg.wasm`, SAMPLE_URL]);
      return mod;
    })();
    loading.catch(() => { loading = null; setState({ phase: 'error' }); });
  }
  return loading;
}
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
