import * as PdfCoreModule from '@rectopdf/sdk/wasm';

type PdfCore = typeof PdfCoreModule;

let _wasm: PdfCore | null = null;
let _wasmUrl: string | undefined;

/** The `.wasm` URL passed to `initPdfSdk` (so a render worker can load the same binary). */
export function getWasmUrl(): string | undefined {
  return _wasmUrl;
}

export function getWasm(): PdfCore {
  if (!_wasm) throw new Error('Recto WASM not initialized — call initPdfSdk() first');
  return _wasm;
}

/** Call once at app startup (browser). Fetches and instantiates the WASM module. */
export async function initPdfSdk(wasmUrl?: string): Promise<void> {
  _wasmUrl = wasmUrl;
  const mod = PdfCoreModule as PdfCore & { default?: (opts?: { module_or_path: string }) => Promise<void> };
  if (mod.default) await mod.default(wasmUrl ? { module_or_path: wasmUrl } : undefined);
  _wasm = mod;
}

/**
 * Synchronous WASM initialisation for Node.js / test environments.
 * Pass the raw `.wasm` bytes (e.g. from `fs.readFileSync`).
 */
export function initPdfSdkSync(wasmBytes: BufferSource): void {
  const mod = PdfCoreModule as PdfCore & { initSync: (opts: { module: BufferSource }) => void };
  mod.initSync({ module: wasmBytes });
  _wasm = mod;
}
