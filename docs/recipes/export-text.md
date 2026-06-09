# Export Text

Extract text content from a PDF for indexing, display, or processing.

## Plain text per page

```typescript
import { WasmDocument } from 'pdf-core';

const doc = WasmDocument.parse(bytes);

for (let i = 0; i < doc.page_count(); i++) {
  const text = doc.extract_text(i);
  console.log(`--- Page ${i + 1} ---`);
  console.log(text);
}

doc.free();
```

## All text in one string

```typescript
function extractAllText(doc: WasmDocument): string {
  const pages: string[] = [];
  for (let i = 0; i < doc.page_count(); i++) {
    pages.push(doc.extract_text(i));
  }
  return pages.join('\n\n');
}
```

## Positioned text spans

`extract_text_spans` returns word-level positions for layout analysis, search highlighting, or building a selection layer:

```typescript
interface TextSpan {
  text: string;
  x: number; y: number;          // PDF user-space (bottom-left origin)
  width: number; height: number;
  font_size: number;
  font_name: string;
}

const spans: TextSpan[] = JSON.parse(doc.extract_text_spans(0));

spans.forEach(span => {
  console.log(`"${span.text}" at (${span.x.toFixed(1)}, ${span.y.toFixed(1)}) ${span.font_size}pt`);
});
```

## Convert spans to CSS positions

Use `@pdf-core/pdf-ui-core` to convert PDF coordinates to CSS:

```typescript
import { pdfRectToCss, makeViewport } from '@pdf-core/pdf-ui-core';

const [pageW, pageH] = doc.page_size(0);
const scale = 1.5;
const vp = makeViewport(pageW, pageH, scale, window.devicePixelRatio || 1);

const positioned = spans.map(span => ({
  text: span.text,
  css: pdfRectToCss([span.x, span.y, span.x + span.width, span.y + span.height], vp),
}));
```

## Export as JSON for indexing

```typescript
async function indexDocument(url: string) {
  const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
  const doc = WasmDocument.parse(bytes);

  const metadata = JSON.parse(doc.get_metadata());
  const pages = Array.from({ length: doc.page_count() }, (_, i) => ({
    index: i,
    text: doc.extract_text(i),
  }));

  doc.free();

  return {
    title: metadata.title,
    author: metadata.author,
    pageCount: pages.length,
    pages,
  };
}
```

## Scanned PDFs (no extractable text)

For scanned documents, `extract_text` returns an empty string or whitespace. There is no built-in OCR — run an OCR step before parsing, or use the text spans from the OCR engine to overlay a text layer.

To detect whether a page has extractable text:

```typescript
function isScanned(doc: WasmDocument, pageIndex: number): boolean {
  return doc.extract_text(pageIndex).trim().length === 0;
}
```

## Export document outline (bookmarks)

```typescript
interface OutlineItem {
  title: string;
  dest_page: number;
  open: boolean;
  children: OutlineItem[];
}

const outline: OutlineItem[] = JSON.parse(doc.get_outline());

function printOutline(items: OutlineItem[], indent = 0) {
  for (const item of items) {
    console.log(' '.repeat(indent * 2) + `${item.title} → p.${item.dest_page + 1}`);
    printOutline(item.children, indent + 1);
  }
}
printOutline(outline);
```
