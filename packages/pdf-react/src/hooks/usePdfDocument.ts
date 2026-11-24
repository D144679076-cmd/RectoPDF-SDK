import { useState, useEffect } from 'react';
import { initWasm } from '@pdf-core/pdf-ui-core';

export interface UsePdfDocumentResult {
  doc: import('@pdf-core/sdk/wasm').WasmDocument | null;
  loading: boolean;
  error: Error | null;
}

/**
 * Load and parse a PDF from bytes or a URL.
 * Initialises the WASM module on first use.
 */
export function usePdfDocument(source: Uint8Array | string | null, password?: string): UsePdfDocumentResult {
  const [doc, setDoc] = useState<import('@pdf-core/sdk/wasm').WasmDocument | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!source) { setDoc(null); return; }

    let cancelled = false;
    setLoading(true);
    setError(null);

    (async () => {
      try {
        await initWasm();
        const { WasmDocument } = await import('@pdf-core/sdk/wasm');

        let bytes: Uint8Array;
        if (typeof source === 'string') {
          const response = await fetch(source);
          bytes = new Uint8Array(await response.arrayBuffer());
        } else {
          bytes = source;
        }

        const loaded = password
          ? WasmDocument.parse_with_password(bytes, new TextEncoder().encode(password))
          : WasmDocument.parse(bytes);

        if (!cancelled) setDoc(loaded);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e : new Error(String(e)));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [source, password]);

  // Free WASM memory when doc is replaced or component unmounts.
  useEffect(() => {
    return () => { doc?.free(); };
  }, [doc]);

  return { doc, loading, error };
}
