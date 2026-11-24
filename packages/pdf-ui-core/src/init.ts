let initialised = false;
let initPromise: Promise<void> | null = null;

/**
 * Initialise the pdf-core WASM module.
 * Safe to call multiple times — only loads once.
 * Pass the URL of the WASM binary if you host it yourself.
 */
export async function initWasm(wasmUrl?: string): Promise<void> {
  if (initialised) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    // Dynamic import so bundlers can tree-shake and handle WASM correctly.
    const mod = await import('@pdf-core/sdk/wasm');
    await mod.default(wasmUrl);
    initialised = true;
  })();

  return initPromise;
}
