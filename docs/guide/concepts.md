---
title: Core concepts
description: The ideas behind the Recto SDK - initialising WebAssembly once, the document/editor/renderer/writer classes, PDF coordinates versus CSS, device-pixel-ratio rendering, license tiers, incremental saves and text positions.
---

# Core concepts

The SDK has four classes (`PdfDocument`, `PdfEditor`, `PdfRenderer`, `PdfWriter`), one initialisation call, and a few conventions about coordinates and memory. Read this page once and the rest of the API is predictable.

## Initialise once

The WebAssembly module must be loaded once before any SDK call. `<pdf-editor>` does this for you; when you use the SDK directly, do it at start-up:

```ts
import { initPdfSdk } from '@rectopdf/sdk';

await initPdfSdk(); // or initPdfSdk('/static/pdf_core_bg.wasm') to self-host the file
```

Calling any other function first throws `pdf-core WASM not initialized — call initPdfSdk() first`. Calling `initPdfSdk` again is harmless: the underlying module loads only once.

## Four classes

| Class | Role | Create with |
|---|---|---|
| `PdfDocument` | Read-only parsed PDF: page sizes, text, search, outline, annotations | `PdfDocument.open(bytes)`, `PdfDocument.openWithPassword(bytes, password)`, `openDocument(bytes)` |
| `PdfEditor` | Read-write session: edit text, annotate, fill forms, manage pages, sign, save | `PdfEditor.open(bytes)`, `PdfEditor.openWithPassword(bytes, password)`, `openEditor(bytes)` |
| `PdfRenderer` | Static helpers that turn a page of a `PdfDocument` into pixels | `PdfRenderer.renderPage(doc, pageIndex, scale)` |
| `PdfWriter` | Builds a new PDF with blank pages | `PdfWriter.create()` |

- Use `PdfDocument` to read: render, extract text, search.
- Use `PdfEditor` to write. `editor.document()` returns a read-only clone (cheap, independent of later edits) and `editor.committedDocument()` returns a view that reflects every committed edit without saving, which is the cheapest way to re-render after an edit.
- `openRemote(url)` opens a large PDF over HTTP range requests so page 1 can show before the download finishes (files above 5 MB on servers that send `Accept-Ranges: bytes`; otherwise it fetches the whole file).

Every one of these objects holds WebAssembly memory and must be released; see [Memory management](./memory).

## Page numbers and indices

SDK methods take **0-based** page indices. `<pdf-editor>` APIs that face the user (`goToPage`, the `pagechange` event) use **1-based** page numbers.

## Coordinates

PDF user space has its origin at the **bottom-left** of the page and is measured in points (1 pt = 1/72 inch). CSS and canvas use the **top-left**. Search bounds, text spans, annotation rectangles and edit blocks are all in PDF user space.

```
PDF user space            CSS / canvas
(0,0) bottom-left         (0,0) top-left

Y                         ┌──── X
▲                         │
│                         ▼ Y
└──── X
```

`@rectopdf/ui-core` converts between the two:

```ts
import { cssToPt, makeViewport, pdfRectToCss } from '@rectopdf/ui-core';

const vp = makeViewport(595, 842, 1.5, window.devicePixelRatio);
const css = pdfRectToCss([72, 700, 200, 720], vp); // { left, top, width, height } in CSS px
const pt = cssToPt(100, 100, vp);                   // { x, y } in PDF points
```

These helpers use the page height only. For pages with a `/Rotate` entry or a MediaBox that does not start at (0, 0), ask the document: `doc.pageGeometry(i)` returns the `box` and `rotate` you need to map user space onto the rendered image.

## Rendering and device pixel ratio

`PdfRenderer.renderPage(doc, pageIndex, scale)` returns an `ImageData`. `scale` is device pixels per PDF point, so `1` is 72 DPI. On high-density screens multiply your CSS scale by `devicePixelRatio`. `PdfRenderer.renderToCanvas` does this for you and sizes the canvas in CSS pixels:

```ts
import { initPdfSdk, openDocument, PdfRenderer } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using doc = openDocument(bytes);

const canvas = document.querySelector('canvas')!;
const { cssWidth, cssHeight } = PdfRenderer.renderToCanvas(canvas, doc, 0, 1.5);
console.log(cssWidth, cssHeight);
```

## License tiers

The engine starts in the Free tier. A key activates Pro or Enterprise for the page or process; see [Licensing](./licensing) for what each tier unlocks and how to activate.

```ts
import { currentLicenseInfo, currentLicenseTier } from '@rectopdf/sdk';

console.log(currentLicenseTier());  // "Free" | "Pro" | "Enterprise"
console.log(currentLicenseInfo());  // { tier, licensee, expiry } (expiry is a Unix timestamp or null)
```

On the Free tier, the first `save()` in the browser burns a trial watermark onto every page. The watermark is applied once per editor session and is not repeated on later saves.

## Incremental saves

`PdfEditor.save()` writes a PDF **incremental update**: the original bytes are kept and the changes are appended. This is fast, but repeated saves keep growing the file. Encryption on save needs a full rewrite and has its own call; see [Encrypt and decrypt](../recipes/encrypt-decrypt).

If you edit text with the `textEdit*` methods, call `textEditExit()` before `save()`, otherwise the pending line is not in the saved bytes. (`<pdf-editor>` does this for you.)

## Text positions

`doc.extractText(page)` returns plain text. `doc.extractTextSpans(page)` returns each run with its position, size and font name, in PDF user space:

```ts
import { initPdfSdk, openDocument } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using doc = openDocument(bytes);

for (const span of doc.extractTextSpans(0)) {
  console.log(span.text, span.x, span.y, span.width, span.height, span.fontSize, span.fontName);
}

const hits = doc.search('invoice');          // case-insensitive by default
console.log(hits[0]?.pageIndex, hits[0]?.bounds); // [x1, y1, x2, y2] in PDF points
```
