import React, { useState, useCallback, useRef, useEffect } from 'react';
import { PdfPage } from './PdfPage.js';
import { PdfThumbnails } from './PdfThumbnails.js';
import { PdfSearchPanel } from './PdfSearchPanel.js';
import { Toolbar } from './Toolbar.js';

interface PdfViewerProps {
  doc: import('@rectopdf/sdk/wasm').WasmDocument;
  initialScale?: number;
  showThumbnails?: boolean;
  showSearch?: boolean;
  onScaleChange?: (scale: number) => void;
}

const MIN_SCALE = 0.25;
const MAX_SCALE = 5;
const ZOOM_STEP = 0.25;

/**
 * Full-featured PDF viewer: toolbar, optional thumbnail sidebar, scrollable page list,
 * and optional search panel.
 */
export function PdfViewer({
  doc,
  initialScale = 1.0,
  showThumbnails,
  showSearch,
  onScaleChange,
}: PdfViewerProps) {
  const [scale, setScale] = useState(initialScale);
  const [currentPage, setCurrentPage] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const changeScale = useCallback((next: number) => {
    const clamped = Math.max(MIN_SCALE, Math.min(MAX_SCALE, next));
    setScale(clamped);
    onScaleChange?.(clamped);
  }, [onScaleChange]);

  const scrollToPage = useCallback((pageIndex: number) => {
    setCurrentPage(pageIndex);
    const el = scrollRef.current?.querySelector<HTMLElement>(`[data-page="${pageIndex}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  // Compute fitWidth scale from container width and first page's width in pts.
  const handleFitWidth = useCallback(() => {
    const container = scrollRef.current;
    if (!container || !doc) { changeScale(1.0); return; }
    const [widthPt] = doc.page_size(0);
    const availableWidth = container.clientWidth - 32; // subtract padding
    changeScale(availableWidth / widthPt);
  }, [doc, changeScale]);

  // Track visible page via IntersectionObserver.
  useEffect(() => {
    const scroll = scrollRef.current;
    if (!scroll) return;
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) {
          const idx = Number((visible.target as HTMLElement).dataset.page);
          if (!Number.isNaN(idx)) setCurrentPage(idx);
        }
      },
      { root: scroll, threshold: 0.5 },
    );
    scroll.querySelectorAll<HTMLElement>('[data-page]').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [doc, scale]);

  const pageCount = doc.page_count();

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <Toolbar
        scale={scale}
        onZoomIn={() => changeScale(scale + ZOOM_STEP)}
        onZoomOut={() => changeScale(scale - ZOOM_STEP)}
        onFitPage={() => changeScale(1.0)}
        onFitWidth={handleFitWidth}
      />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {showThumbnails && (
          <aside style={{ width: 140, borderRight: '1px solid #ddd', overflowY: 'auto', flexShrink: 0 }}>
            <PdfThumbnails doc={doc} currentPage={currentPage} onPageSelect={scrollToPage} />
          </aside>
        )}
        <div
          ref={scrollRef}
          style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}
        >
          {Array.from({ length: pageCount }, (_, i) => (
            <div key={i} data-page={i} style={{ position: 'relative' }}>
              <PdfPage doc={doc} pageIndex={i} scale={scale} />
            </div>
          ))}
        </div>
        {showSearch && (
          <aside style={{ width: 240, borderLeft: '1px solid #ddd', padding: 8, overflowY: 'auto', flexShrink: 0 }}>
            <PdfSearchPanel doc={doc} onResultClick={scrollToPage} />
          </aside>
        )}
      </div>
    </div>
  );
}
