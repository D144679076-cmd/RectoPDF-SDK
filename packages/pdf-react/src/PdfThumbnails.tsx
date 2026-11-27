import React from 'react';
import { PdfPage } from './PdfPage.js';

interface PdfThumbnailsProps {
  doc: import('@rectopdf/sdk/wasm').WasmDocument;
  currentPage: number;
  onPageSelect: (pageIndex: number) => void;
  thumbnailScale?: number;
}

/**
 * Vertical list of page thumbnails. Highlights the currently active page.
 */
export function PdfThumbnails({
  doc,
  currentPage,
  onPageSelect,
  thumbnailScale = 0.15,
}: PdfThumbnailsProps) {
  const count = doc.page_count();
  return (
    <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          onClick={() => onPageSelect(i)}
          style={{
            border: i === currentPage ? '2px solid #1976d2' : '2px solid transparent',
            background: 'none',
            padding: 4,
            cursor: 'pointer',
          }}
        >
          <PdfPage doc={doc} pageIndex={i} scale={thumbnailScale} />
          <div style={{ textAlign: 'center', fontSize: 11, marginTop: 2 }}>{i + 1}</div>
        </button>
      ))}
    </div>
  );
}
