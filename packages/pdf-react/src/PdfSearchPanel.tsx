import React from 'react';
import { useSearch } from './hooks/useSearch.js';

interface PdfSearchPanelProps {
  doc: import('@rectopdf/sdk/wasm').WasmDocument;
  onResultClick: (pageIndex: number) => void;
}

/**
 * Search input + results list. Calls onResultClick with the 0-based page index.
 */
export function PdfSearchPanel({ doc, onResultClick }: PdfSearchPanelProps) {
  const { query, results, search } = useSearch(doc);

  return (
    <div>
      <input
        type="search"
        placeholder="Search in document…"
        value={query}
        onChange={e => search(e.target.value)}
        style={{ width: '100%', padding: '6px 8px', boxSizing: 'border-box' }}
      />
      <div style={{ marginTop: 8 }}>
        {results.length === 0 && query && (
          <p style={{ color: '#888', margin: '4px 8px' }}>No results</p>
        )}
        {results.map((r, i) => (
          <button
            key={i}
            onClick={() => onResultClick(r.page_index)}
            style={{ display: 'block', width: '100%', textAlign: 'left', padding: '4px 8px', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            Page {r.page_index + 1} — {r.text}
          </button>
        ))}
      </div>
    </div>
  );
}
