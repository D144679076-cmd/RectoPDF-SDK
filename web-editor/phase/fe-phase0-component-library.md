# FE Phase 0 — React & Vue Component Library

**Status:** Complete — 2026-06-09
**Effort:** ~6–8 weeks
**Priority:** P0 — enables external developer adoption; PSPDFKit and Apryse both start here

## Context

The `web-editor/` is a tightly coupled Quasar app — consumers cannot install any of its components. PSPDFKit's flagship product is `<PSPDFKitContainer>`; Apryse's is `<WebViewer>`. Without drop-in components, developers must wire WASM, canvas, DPI scaling, and annotation overlays themselves.

This phase creates two independently installable component libraries:
- `packages/pdf-react/` — React 18+ components
- `packages/pdf-vue/` — Vue 3 components (SFCs)
- `packages/pdf-ui-core/` — shared coordinate math, canvas helpers, zero framework dependency

## Package Layout

```
packages/
  pdf-ui-core/          — no framework; coord math + canvas utilities
    src/coords.ts       — PDF pt ↔ CSS px ↔ device px transforms
    src/dpi.ts          — devicePixelRatio utilities
    src/canvas.ts       — renderToCanvas(canvas, doc, page, scale)
    src/layout.ts       — page layout calculations (fit, fill, actual)
    package.json

  pdf-react/
    src/
      PdfViewer.tsx     — full viewer (pages + toolbar + scroll)
      PdfPage.tsx       — single page canvas, lazy-loads
      PdfThumbnails.tsx — sidebar with small renders
      PdfSearchPanel.tsx — find bar + match highlight overlay
      AnnotationLayer.tsx — SVG annotation overlay
      FormLayer.tsx      — AcroForm input overlay
      Toolbar.tsx        — zoom, fit, rotate, download, print
      hooks/
        usePdfDocument.ts
        usePdfRenderer.ts
        useSearch.ts
    package.json

  pdf-vue/
    src/
      PdfViewer.vue
      PdfPage.vue
      PdfThumbnails.vue
      PdfSearchPanel.vue
      AnnotationLayer.vue
      FormLayer.vue
      Toolbar.vue
      composables/
        usePdfDocument.ts
        usePdfRenderer.ts
        useSearch.ts
    package.json
```

## `packages/pdf-ui-core/src/coords.ts`

```typescript
export interface PdfViewport {
  pageWidthPt: number;
  pageHeightPt: number;
  scale: number;         // CSS scale factor (not device pixels)
  dpr: number;           // devicePixelRatio
}

/** PDF user-space point → CSS pixel */
export function ptToCss(ptX: number, ptY: number, vp: PdfViewport): { x: number; y: number } {
  return {
    x: ptX * vp.scale,
    // PDF origin is bottom-left; CSS is top-left
    y: (vp.pageHeightPt - ptY) * vp.scale,
  };
}

/** PDF rect [x1,y1,x2,y2] in pts → CSS rect */
export function pdfRectToCss(rect: [number, number, number, number], vp: PdfViewport) {
  const topLeft = ptToCss(rect[0], rect[3], vp);
  const bottomRight = ptToCss(rect[2], rect[1], vp);
  return {
    left: topLeft.x,
    top: topLeft.y,
    width: bottomRight.x - topLeft.x,
    height: bottomRight.y - topLeft.y,
  };
}

/** CSS pixel → PDF user-space point */
export function cssToPt(cssX: number, cssY: number, vp: PdfViewport): { x: number; y: number } {
  return {
    x: cssX / vp.scale,
    y: vp.pageHeightPt - cssY / vp.scale,
  };
}
```

## `packages/pdf-react/src/PdfPage.tsx`

```tsx
import React, { useEffect, useRef } from 'react';
import type { PdfDocument } from '@pdf-core/sdk';
import { PdfRenderer } from '@pdf-core/sdk';

interface PdfPageProps {
  doc: PdfDocument;
  pageIndex: number;
  scale?: number;
  className?: string;
  onRendered?: (width: number, height: number) => void;
}

export function PdfPage({ doc, pageIndex, scale = 1.0, className, onRendered }: PdfPageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { cssWidth, cssHeight } = PdfRenderer.renderToCanvas(canvas, doc, pageIndex, scale);
    onRendered?.(cssWidth, cssHeight);
  }, [doc, pageIndex, scale]);

  return <canvas ref={canvasRef} className={className} />;
}
```

## `packages/pdf-react/src/PdfThumbnails.tsx`

```tsx
import React, { useCallback } from 'react';
import type { PdfDocument } from '@pdf-core/sdk';
import { PdfPage } from './PdfPage';

interface PdfThumbnailsProps {
  doc: PdfDocument;
  currentPage: number;
  onPageSelect: (pageIndex: number) => void;
  thumbnailScale?: number;
}

export function PdfThumbnails({
  doc, currentPage, onPageSelect, thumbnailScale = 0.15,
}: PdfThumbnailsProps) {
  const count = doc.pageCount();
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
```

## `packages/pdf-react/src/PdfSearchPanel.tsx`

```tsx
import React, { useState, useCallback } from 'react';
import type { PdfDocument, SearchResult } from '@pdf-core/sdk';

interface PdfSearchPanelProps {
  doc: PdfDocument;
  onResultClick: (pageIndex: number) => void;
}

export function PdfSearchPanel({ doc, onResultClick }: PdfSearchPanelProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);

  const handleSearch = useCallback((q: string) => {
    setQuery(q);
    if (!q.trim()) { setResults([]); return; }
    setResults(doc.search(q));
  }, [doc]);

  return (
    <div>
      <input
        type="search"
        placeholder="Search in document…"
        value={query}
        onChange={e => handleSearch(e.target.value)}
        style={{ width: '100%', padding: '6px 8px', boxSizing: 'border-box' }}
      />
      <div style={{ marginTop: 8 }}>
        {results.length === 0 && query && <p style={{ color: '#888' }}>No results</p>}
        {results.map((r, i) => (
          <button
            key={i}
            onClick={() => onResultClick(r.page)}
            style={{ display: 'block', width: '100%', textAlign: 'left', padding: '4px 8px' }}
          >
            Page {r.page + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
```

## `packages/pdf-react/src/AnnotationLayer.tsx`

```tsx
import React, { useMemo } from 'react';
import type { PdfDocument, Annotation } from '@pdf-core/sdk';
import { pdfRectToCss } from '@pdf-core/pdf-ui-core';
import type { PdfViewport } from '@pdf-core/pdf-ui-core';

interface AnnotationLayerProps {
  doc: PdfDocument;
  pageIndex: number;
  viewport: PdfViewport;
}

export function AnnotationLayer({ doc, pageIndex, viewport }: AnnotationLayerProps) {
  const annotations = useMemo(() => doc.listAnnotations(pageIndex), [doc, pageIndex]);

  return (
    <svg
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      width="100%" height="100%"
    >
      {annotations.map((ann, i) => {
        const css = pdfRectToCss(ann.rect, viewport);
        const color = ann.color ? `rgb(${ann.color.map(c => c * 255).join(',')})` : 'yellow';
        if (ann.subtype === 'Highlight') {
          return (
            <rect
              key={i}
              x={css.left} y={css.top}
              width={css.width} height={css.height}
              fill={color} fillOpacity={0.4}
            />
          );
        }
        return null; // other subtypes: extend here
      })}
    </svg>
  );
}
```

## `packages/pdf-react/src/Toolbar.tsx`

```tsx
import React from 'react';

interface ToolbarProps {
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitPage: () => void;
  onFitWidth: () => void;
  onRotate?: () => void;
  onDownload?: () => void;
  onPrint?: () => void;
}

export function Toolbar({
  scale, onZoomIn, onZoomOut, onFitPage, onFitWidth, onRotate, onDownload, onPrint,
}: ToolbarProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 8px', background: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
      <button onClick={onZoomOut} title="Zoom out">−</button>
      <span>{Math.round(scale * 100)}%</span>
      <button onClick={onZoomIn} title="Zoom in">+</button>
      <button onClick={onFitPage} title="Fit page">⤢</button>
      <button onClick={onFitWidth} title="Fit width">↔</button>
      {onRotate && <button onClick={onRotate} title="Rotate">↻</button>}
      {onDownload && <button onClick={onDownload} title="Download">⬇</button>}
      {onPrint && <button onClick={onPrint} title="Print">🖨</button>}
    </div>
  );
}
```

## `packages/pdf-react/src/PdfViewer.tsx`

```tsx
import React, { useState, useCallback, useRef } from 'react';
import type { PdfDocument } from '@pdf-core/sdk';
import { PdfPage } from './PdfPage';
import { PdfThumbnails } from './PdfThumbnails';
import { PdfSearchPanel } from './PdfSearchPanel';
import { Toolbar } from './Toolbar';

interface PdfViewerProps {
  doc: PdfDocument;
  initialScale?: number;
  showThumbnails?: boolean;
  showSearch?: boolean;
}

export function PdfViewer({ doc, initialScale = 1.0, showThumbnails, showSearch }: PdfViewerProps) {
  const [scale, setScale] = useState(initialScale);
  const [currentPage, setCurrentPage] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToPage = useCallback((pageIndex: number) => {
    setCurrentPage(pageIndex);
    const el = scrollRef.current?.querySelector(`[data-page="${pageIndex}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Toolbar
        scale={scale}
        onZoomIn={() => setScale(s => Math.min(s + 0.25, 5))}
        onZoomOut={() => setScale(s => Math.max(s - 0.25, 0.25))}
        onFitPage={() => setScale(1.0)}
        onFitWidth={() => setScale(1.0)} // real impl: measure container width
      />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {showThumbnails && (
          <aside style={{ width: 140, borderRight: '1px solid #ddd', overflowY: 'auto' }}>
            <PdfThumbnails doc={doc} currentPage={currentPage} onPageSelect={scrollToPage} />
          </aside>
        )}
        <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
          {Array.from({ length: doc.pageCount() }, (_, i) => (
            <div key={i} data-page={i} style={{ marginBottom: 16 }}>
              <PdfPage doc={doc} pageIndex={i} scale={scale} />
            </div>
          ))}
        </div>
        {showSearch && (
          <aside style={{ width: 240, borderLeft: '1px solid #ddd', padding: 8 }}>
            <PdfSearchPanel doc={doc} onResultClick={scrollToPage} />
          </aside>
        )}
      </div>
    </div>
  );
}
```

## Vue equivalents (`packages/pdf-vue/src/`)

Each React component maps 1:1 to a Vue SFC. The composables in `pdf-react/hooks/` become Vue composables in `pdf-vue/composables/`. Logic is shared via `@pdf-core/pdf-ui-core`. Example:

```vue
<!-- PdfPage.vue -->
<template>
  <canvas ref="canvasRef" :class="className" />
</template>

<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import type { PdfDocument } from '@pdf-core/sdk'
import { PdfRenderer } from '@pdf-core/sdk'

const props = defineProps<{
  doc: PdfDocument
  pageIndex: number
  scale?: number
  className?: string
}>()
const emit = defineEmits<{ rendered: [width: number, height: number] }>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
watchEffect(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  const { cssWidth, cssHeight } = PdfRenderer.renderToCanvas(
    canvas, props.doc, props.pageIndex, props.scale ?? 1.0,
  )
  emit('rendered', cssWidth, cssHeight)
})
</script>
```

## Storybook

Add `packages/pdf-react/.storybook/` and `packages/pdf-vue/.storybook/`:

```typescript
// PdfPage.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { PdfPage } from '../src/PdfPage';

const meta: Meta<typeof PdfPage> = { component: PdfPage };
export default meta;
type Story = StoryObj<typeof PdfPage>;

export const MinimalPdf: Story = {
  args: { pageIndex: 0, scale: 1.0 },
  // doc loaded via loader
};
```

## Tests

```typescript
// packages/pdf-react/src/__tests__/PdfPage.test.tsx
import { render, waitFor } from '@testing-library/react';
import { PdfDocument } from '@pdf-core/sdk';
import { PdfPage } from '../PdfPage';
import { readFileSync } from 'fs';

it('renders a canvas element without throwing', async () => {
  const bytes = new Uint8Array(readFileSync('../../pdf-editor-rust-core/tests/fixtures/minimal.pdf'));
  const doc = PdfDocument.open(bytes);
  const { container } = render(<PdfPage doc={doc} pageIndex={0} scale={1.0} />);
  await waitFor(() => expect(container.querySelector('canvas')).toBeTruthy());
  doc.free();
});
```

## Verification

```bash
cd packages/pdf-react
npm install && npm run build
npm test

cd ../pdf-vue
npm install && npm run build
npm test

# Storybook
cd packages/pdf-react
npx storybook dev
# Visually verify PdfViewer, PdfThumbnails, PdfSearchPanel, AnnotationLayer render correctly
```
