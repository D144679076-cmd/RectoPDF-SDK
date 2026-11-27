---
title: Search and highlight text
description: Search a PDF for text with the Recto SDK, get page numbers and bounding boxes, convert them to CSS pixels, draw highlight overlays on a rendered page, and use regular expressions.
---

# Search and highlight text

Call `doc.search(query)`; each match has a page index and a bounding box in PDF points, which you convert to CSS pixels to draw an overlay. Search is free on every tier.

## 1. Find matches

```ts
import { initPdfSdk, openDocument } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using doc = openDocument(bytes);

const matches = doc.search('invoice');          // case-insensitive
const exact = doc.search('Invoice', true);      // case-sensitive
for (const m of matches) console.log(m.pageIndex, m.text, m.bounds); // bounds: [x1, y1, x2, y2] in PDF points
console.log(exact.length);
```

An empty query returns no matches. If the engine fails, `search` throws `PdfSearchError`.

## 2. Draw highlight overlays

Convert each match to CSS pixels with `@rectopdf/ui-core`, using the same scale you rendered the page with:

```ts
import { initPdfSdk, openDocument, PdfRenderer } from '@rectopdf/sdk';
import { makeViewport, pdfRectToCss } from '@rectopdf/ui-core';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using doc = openDocument(bytes);

const pageIndex = 0;
const scale = 1.5;
const canvas = document.querySelector('canvas')!;
PdfRenderer.renderToCanvas(canvas, doc, pageIndex, scale);

const { widthPt, heightPt } = doc.pageSize(pageIndex);
const vp = makeViewport(widthPt, heightPt, scale, window.devicePixelRatio);

const wrap = canvas.parentElement!; // position: relative
for (const m of doc.search('invoice').filter((x) => x.pageIndex === pageIndex)) {
  const r = pdfRectToCss(m.bounds, vp);
  const box = document.createElement('div');
  Object.assign(box.style, {
    position: 'absolute', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`,
    background: 'rgba(250, 204, 21, 0.45)', pointerEvents: 'none',
  });
  wrap.append(box);
}
```

This simple mapping assumes an upright page whose MediaBox starts at (0, 0). For rotated pages or other MediaBox origins read `doc.pageGeometry(i)` (`box` and `rotate`) and transform accordingly; `<pdf-editor>` does this for you.

## 3. Regular expressions

Regex search is on the raw engine object and is free as well:

```ts
import { initPdfSdk, openDocument } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using doc = openDocument(bytes);

try {
  const hits = JSON.parse(doc.raw.search_text_regex('INV-\\d{4,6}', false)) as Array<{ page_index: number; text: string; bounds: number[] }>;
  console.log(hits.map((h) => h.text));
} catch (e) {
  console.warn('invalid pattern', e);
}
```

The Rust regex syntax applies (no look-around or backreferences).

## Limits

- Plain text, not fuzzy. Search does not normalise Unicode forms and is not diacritic-insensitive: `Viet` does not find `Việt`.
- Text inside images (scanned pages) is not searchable; Recto does not do OCR.
- The editor's search box does not offer regular expressions.

To turn matches into saved highlights, see [Add annotations](./add-annotations).
