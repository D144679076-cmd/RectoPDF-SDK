import { ref, type Ref } from 'vue';

export interface SearchResult {
  page_index: number;
  text: string;
  bounds: [number, number, number, number];
}

/** Full-document text search against a loaded WasmDocument. */
export function useSearch(doc: Ref<import('@rectopdf/sdk/wasm').WasmDocument | null>) {
  const query = ref('');
  const results = ref<SearchResult[]>([]);

  function search(q: string, caseSensitive = false) {
    query.value = q;
    if (!q.trim() || !doc.value) { results.value = []; return; }
    results.value = JSON.parse(doc.value.search_text(q, caseSensitive)) as SearchResult[];
  }

  function clear() {
    query.value = '';
    results.value = [];
  }

  return { query, results, search, clear };
}
