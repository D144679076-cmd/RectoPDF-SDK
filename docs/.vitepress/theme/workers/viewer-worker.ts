/* Web Worker host for the read-only WASM viewer. */
interface ViewerDocument {
  unembedded_font_names(): string;
  page_count(): number;
  page_size(page: number): number[];
  extract_text(page: number): string;
  search_text(query: string, caseSensitive: boolean): string;
  free(): void;
}

interface RenderResult {
  width: number;
  height: number;
  rgba_bytes(): Uint8Array;
  free(): void;
}

interface ViewerModule {
  default(options: { module_or_path: Response }): Promise<void>;
  is_pdf_encrypted?: (bytes: Uint8Array) => boolean;
  register_font(name: string, bytes: Uint8Array): void;
  WasmDocument: { parse(bytes: Uint8Array): ViewerDocument };
  WasmRenderer: { render_page(doc: ViewerDocument, page: number, scale: number): RenderResult };
}

interface WorkerMessage {
  type: string;
  id?: number;
  low?: boolean;
  bytes?: Uint8Array;
  page?: number;
  scale?: number;
  query?: string;
  moduleUrl?: string;
  wasmUrl?: string;
  fontsUrl?: string;
}

type WorkerResult = Record<string, unknown>;

let mod: ViewerModule | null = null;
let doc: ViewerDocument | null = null;
let manifestUrl = '';

type FontStyle = 'regular' | 'bold' | 'italic' | 'boldItalic';

interface FontFamilyAsset {
  aliases: string[];
  variants: Partial<Record<FontStyle, string>>;
}

interface FontAssetManifest {
  families: FontFamilyAsset[];
}

function stripSubsetPrefix(name: string): string {
  return name.replace(/^[A-Z]{6}\+/, '');
}

function splitFontName(name: string): { family: string; style: FontStyle } {
  const clean = stripSubsetPrefix(name).replace(/[,_]/g, '-');
  const italic = /italic|oblique/i.test(clean);
  const bold = /bold|black|heavy|demi/i.test(clean);
  const family = clean
    .replace(/[- ]?(bold|black|heavy|demi|italic|oblique|regular|medium|light).*$/i, '')
    .replace(/[^a-z\d]/gi, '')
    .toLowerCase();
  return { family, style: bold ? (italic ? 'boldItalic' : 'bold') : italic ? 'italic' : 'regular' };
}

async function loadFallbackFonts(): Promise<void> {
  const currentDoc = doc;
  const currentModule = mod;
  if (!currentDoc || !currentModule) throw new Error('Viewer is not initialized');
  let names: string[];
  try {
    names = JSON.parse(currentDoc.unembedded_font_names()) as string[];
  } catch (error) {
    console.warn('[recto] PDF font inventory could not be read', error);
    return;
  }
  if (!names.length) return;

  let manifest: FontAssetManifest;
  try {
    const response = await fetch(manifestUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    manifest = (await response.json()) as FontAssetManifest;
  } catch (error) {
    console.warn('[recto] fallback font manifest could not be loaded', error);
    return;
  }

  const manifestBase = new URL(manifestUrl, self.location.origin);
  const bytesByUrl = new Map<string, Uint8Array>();
  for (const name of names) {
    const { family, style } = splitFontName(name);
    const asset = manifest.families.find((entry) =>
      entry.aliases.some((alias) => alias.replace(/[^a-z\d]/gi, '').toLowerCase() === family),
    );
    const path = asset?.variants[style] ?? asset?.variants.regular;
    if (!path) continue;

    const url = new URL(path, manifestBase).href;
    try {
      let bytes = bytesByUrl.get(url);
      if (!bytes) {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        bytes = new Uint8Array(await response.arrayBuffer());
        bytesByUrl.set(url, bytes);
      }
      currentModule.register_font(name, bytes);
      const withoutSubset = stripSubsetPrefix(name);
      if (withoutSubset !== name) currentModule.register_font(withoutSubset, bytes);
    } catch (error) {
      console.warn(`[recto] fallback font "${name}" could not be loaded`, error);
    }
  }
}

async function streamed(url: string, onProgress: (loaded: number, total: number, done: boolean) => void): Promise<Response> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const len = Number(res.headers.get('content-length')) || 0;
  const total = !res.headers.get('content-encoding') && len > 0 ? len : 4879171;
  if (!res.body) return res;
  const reader = res.body.getReader();
  let loaded = 0;
  onProgress(0, total, false);
  const body = new ReadableStream<Uint8Array>({
    async pull(ctrl) {
      const { done, value } = await reader.read();
      if (done) {
        onProgress(loaded, Math.max(total, loaded), true);
        ctrl.close();
        return;
      }
      loaded += value.length;
      onProgress(loaded, Math.max(total, loaded), false);
      ctrl.enqueue(value);
    },
    cancel: (reason) => reader.cancel(reason),
  });
  return new Response(body, { headers: { 'Content-Type': 'application/wasm' } });
}

const handlers: Record<string, (message: WorkerMessage) => Promise<WorkerResult> | WorkerResult> = {
  async init({ moduleUrl, wasmUrl, fontsUrl }) {
    if (!moduleUrl || !wasmUrl || !fontsUrl) throw new Error('Viewer initialization URLs are missing');
    mod = (await import(/* @vite-ignore */ moduleUrl)) as ViewerModule;
    manifestUrl = fontsUrl;
    const res = await streamed(wasmUrl, (loaded, total, done) =>
      postMessage({ type: 'progress', loaded, total, phase: done ? 'compile' : 'download' }),
    );
    await mod.default({ module_or_path: res });
    return {};
  },
  async open({ bytes }) {
    if (!bytes) throw new Error('PDF bytes are missing');
    const currentModule = mod;
    if (!currentModule) throw new Error('Viewer is not initialized');
    if (currentModule.is_pdf_encrypted?.(bytes)) return { encrypted: true };
    const next = currentModule.WasmDocument.parse(bytes);
    if (doc) doc.free();
    doc = next;
    await loadFallbackFonts();
    const n = doc.page_count();
    const sizes = [];
    for (let i = 0; i < n; i++) {
      const size = doc.page_size(i);
      sizes.push([size[0], size[1]]);
    }
    return { pages: n, sizes };
  },
  render({ page, scale }) {
    const currentModule = mod;
    const currentDoc = doc;
    if (!currentModule || !currentDoc || page === undefined || scale === undefined) {
      throw new Error('Viewer page is not ready');
    }
    const started = performance.now();
    const rendered = currentModule.WasmRenderer.render_page(currentDoc, page, scale);
    const pixels = rendered.rgba_bytes();
    const result = { w: rendered.width, h: rendered.height, buf: pixels.buffer as ArrayBuffer, ms: performance.now() - started };
    rendered.free();
    return result;
  },
  text({ page }) {
    if (!doc || page === undefined) throw new Error('Viewer page is not ready');
    return { text: doc.extract_text(page) };
  },
  search({ query }) {
    if (!doc || query === undefined) throw new Error('Viewer document is not ready');
    const started = performance.now();
    const json = doc.search_text(query, false);
    return { json, ms: performance.now() - started };
  },
};

const high: WorkerMessage[] = [];
const low: WorkerMessage[] = [];
let busy = false;

async function pump(): Promise<void> {
  if (busy) return;
  busy = true;
  for (;;) {
    const message = high.shift() || low.shift();
    if (!message) break;
    try {
      const handler = handlers[message.type];
      if (!handler) throw new Error(`Unknown worker message: ${message.type}`);
      const result = await handler(message);
      const buffer = result['buf'];
      const transfer = buffer instanceof ArrayBuffer ? [buffer] : [];
      postMessage({ id: message.id, ok: true, ...result }, transfer);
    } catch (error) {
      postMessage({ id: message.id, ok: false, error: String((error as Error)?.message || error) });
    }
  }
  busy = false;
}

self.onmessage = (event: MessageEvent<WorkerMessage>) => {
  const message = event.data;
  if (message.type === 'dropRenders') {
    for (const queue of [high, low]) {
      for (let index = queue.length - 1; index >= 0; index--) {
        if (queue[index].type === 'render') {
          postMessage({ id: queue[index].id, ok: false, error: 'dropped' });
          queue.splice(index, 1);
        }
      }
    }
    return;
  }
  (message.low ? low : high).push(message);
  void pump();
};
