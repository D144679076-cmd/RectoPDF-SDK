import * as PdfCoreModule from '@pdf-core/sdk/wasm';

type PdfCore = typeof PdfCoreModule;

let _wasm: PdfCore | null = null;

export function getWasm(): PdfCore {
  if (!_wasm) throw new Error('pdf-core WASM not initialized — call initPdfSdk() first');
  return _wasm;
}

/** Call once at app startup (browser). Fetches and instantiates the WASM module. */
export async function initPdfSdk(wasmUrl?: string): Promise<void> {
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
