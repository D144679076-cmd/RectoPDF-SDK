---
title: Export text from a PDF
description: Extract plain text, positioned text spans, multi-column reading order and de-hyphenated text from a PDF with the Recto SDK, and save the result as a text file.
---

# Export text from a PDF

Call `doc.extractText(pageIndex)` for plain text, or `doc.extractTextSpans(pageIndex)` for each text run with its position and font. Text extraction works on every tier.

## Plain text of every page

```ts
import { initPdfSdk, openDocument } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using doc = openDocument(bytes);

const pages: string[] = [];
for (let i = 0; i < doc.pageCount(); i++) pages.push(doc.extractText(i));
const text = pages.join('\n\n');
console.log(text.length);
```

## Positioned spans

Each span is in PDF user space (origin bottom-left, points):

```ts
import { initPdfSdk, openDocument } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using doc = openDocument(bytes);

const spans = doc.extractTextSpans(0);
const largest = spans.reduce((a, b) => (b.fontSize > a.fontSize ? b : a));
console.log(`largest text: "${largest.text}" at ${largest.fontSize} pt, font ${largest.fontName}`);
```

## Reading order and hyphenation

Two raw engine methods help with typeset documents:

```ts
import { initPdfSdk, openDocument } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using doc = openDocument(bytes);

// Columns are separated when the gap between words is at least `minGap` points.
const twoColumns = doc.raw.extract_text_columns(0, 24);
// Words split by a hyphen at a line end are joined again.
const joined = doc.raw.extract_text_dehyphenated(0);
console.log(twoColumns.length, joined.length);
```

Text is extracted in the engine's reading order, with right-to-left runs reordered. Scanned pages without a text layer return an empty string.

## Download as a .txt file

```ts
import { initPdfSdk, openDocument } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using doc = openDocument(bytes);

const text = Array.from({ length: doc.pageCount() }, (_, i) => doc.extractText(i)).join('\n\n');
const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
const a = document.createElement('a');
a.href = url;
a.download = 'document.txt';
a.click();
URL.revokeObjectURL(url);
```

On the server, the same extraction is available in Rust (`TextExtractor`) and as the Enterprise REST endpoint `POST /api/v1/extract-text`; see the [Rust crate](../guide/rust).
