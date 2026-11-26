import { useState, useCallback } from 'react';

export interface SearchResult {
  page_index: number;
  text: string;
  bounds: [number, number, number, number];
}

/**
 * Full-document text search against a loaded WasmDocument.
 */
export function useSearch(doc: import('@rectopdf/sdk/wasm').WasmDocument | null) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);

  const search = useCallback((q: string, caseSensitive = false) => {
    setQuery(q);
    if (!q.trim() || !doc) { setResults([]); return; }
    const raw: SearchResult[] = JSON.parse(doc.search_text(q, caseSensitive));
    setResults(raw);
  }, [doc]);

  const clear = useCallback(() => { setQuery(''); setResults([]); }, []);

  return { query, results, search, clear };
}
