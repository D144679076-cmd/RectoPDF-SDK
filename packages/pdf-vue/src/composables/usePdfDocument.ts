import { ref, watch, onUnmounted, type Ref } from 'vue';
import { initWasm } from '@pdf-core/pdf-ui-core';

export interface UsePdfDocumentResult {
  doc: Ref<import('@pdf-core/sdk/wasm').WasmDocument | null>;
  loading: Ref<boolean>;
  error: Ref<Error | null>;
}

/**
 * Load and parse a PDF from bytes or a URL (reactive).
 * Initialises the WASM module on first use.
 */
export function usePdfDocument(
  source: Ref<Uint8Array | string | null>,
  password?: Ref<string | undefined>,
): UsePdfDocumentResult {
  const doc = ref<import('@pdf-core/sdk/wasm').WasmDocument | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  watch(
    [source, password ?? ref(undefined)] as const,
    async ([src, pw], _old, onCleanup) => {
      let cancelled = false;
      onCleanup(() => { cancelled = true; });

      const prev = doc.value;
      doc.value = null;
      prev?.free();

      if (!src) return;

      loading.value = true;
      error.value = null;

      try {
        await initWasm();
        const { WasmDocument } = await import('@pdf-core/sdk/wasm');

        let bytes: Uint8Array;
        if (typeof src === 'string') {
          const response = await fetch(src);
          bytes = new Uint8Array(await response.arrayBuffer());
        } else {
          bytes = src;
        }

        const loaded = pw
          ? WasmDocument.parse_with_password(bytes, new TextEncoder().encode(pw))
          : WasmDocument.parse(bytes);

        if (!cancelled) doc.value = loaded;
      } catch (e) {
        if (!cancelled) error.value = e instanceof Error ? e : new Error(String(e));
      } finally {
        if (!cancelled) loading.value = false;
      }
    },
    { immediate: true },
  );

  onUnmounted(() => { doc.value?.free(); doc.value = null; });

  return { doc, loading, error };
}
