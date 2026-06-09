# Search & Highlight

Find text in a PDF and draw highlight boxes over the matching words.

## Search all pages

```typescript
import { WasmDocument } from 'pdf-core';

interface SearchMatch {
  page_index: number;
  text: string;
  bounds: [number, number, number, number];   // [x1, y1, x2, y2] in PDF pts
}

function search(doc: WasmDocument, query: string, caseSensitive = false): SearchMatch[] {
  return JSON.parse(doc.search_text(query, caseSensitive));
}

const matches = search(doc, 'invoice');
console.log(`Found ${matches.length} results`);
```

## Add highlight annotations to matches

This writes the highlights into the PDF so they are preserved when you save:

```typescript
import { WasmEditor } from 'pdf-core';

function highlightMatches(
  editor: WasmEditor,
  matches: SearchMatch[],
  r = 1, g = 0.9, b = 0,   // yellow
) {
  for (const match of matches) {
    const [x1, y1, x2, y2] = match.bounds;
    // add_highlight expects quad_points: 8 values per quad [x1,y1 x2,y2 x3,y3 x4,y4]
    const quad = new Float64Array([
      x1, y2,   // top-left (PDF: bottom-left of text, flipped for quad)
      x2, y2,   // top-right
      x1, y1,   // bottom-left
      x2, y1,   // bottom-right
    ]);
    editor.add_highlight(match.page_index, quad, r, g, b);
  }
}
```

## Draw hit-test overlay on canvas (no permanent change)

To draw transient highlight boxes over a rendered page without modifying the PDF:

```typescript
import { pdfRectToCss, makeViewport } from '@pdf-core/pdf-ui-core';

function drawHighlightOverlay(
  ctx: CanvasRenderingContext2D,
  matches: SearchMatch[],
  doc: WasmDocument,
  pageIndex: number,
  scale: number,
) {
  const [widthPt, heightPt] = doc.page_size(pageIndex);
  const vp = makeViewport(widthPt, heightPt, scale, window.devicePixelRatio || 1);

  ctx.save();
  ctx.fillStyle = 'rgba(255, 220, 0, 0.4)';
  for (const match of matches.filter(m => m.page_index === pageIndex)) {
    const css = pdfRectToCss(match.bounds, vp);
    ctx.fillRect(css.left, css.top, css.width, css.height);
  }
  ctx.restore();
}
```

## React example with live search

```tsx
import { useCallback } from 'react';
import { PdfPage, useSearch, usePdfDocument } from '@pdf-core/pdf-react';

function SearchableViewer({ url }: { url: string }) {
  const { doc } = usePdfDocument(url);
  const { query, results, search } = useSearch(doc ?? null);

  if (!doc) return null;

  return (
    <div style={{ display: 'flex' }}>
      <aside style={{ width: 260, padding: 8 }}>
        <input
          type="search"
          placeholder="Search…"
          value={query}
          onChange={e => search(e.target.value)}
          style={{ width: '100%' }}
        />
        <p>{results.length} result(s)</p>
        {results.map((r, i) => (
          <div key={i} style={{ padding: '2px 4px', fontSize: 12 }}>
            p.{r.page_index + 1} — {r.text}
          </div>
        ))}
      </aside>
      <div style={{ flex: 1 }}>
        {Array.from({ length: doc.page_count() }, (_, i) => (
          <PdfPage key={i} doc={doc} pageIndex={i} scale={1.5} />
        ))}
      </div>
    </div>
  );
}
```
