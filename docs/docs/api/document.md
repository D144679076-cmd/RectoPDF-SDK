---
title: PdfDocument
description: API reference for PdfDocument in @rectopdf/sdk - open a PDF read-only, get page sizes and geometry, extract text and text spans, search, read metadata, outline and annotations, and use the raw WebAssembly object for regex search.
---

# PdfDocument

`PdfDocument` is a read-only parsed PDF. Open it, read from it, and `free()` it. Every method below is synchronous.

```ts
import { initPdfSdk, PdfDocument } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());

using doc = PdfDocument.open(bytes);
console.log(doc.pageCount(), doc.getMetadata().title);
```

## Opening

| Method | Description |
|---|---|
| `PdfDocument.open(bytes)` | Parses PDF bytes. Throws `PdfParseError` if the file is not a readable PDF, or if it is encrypted and needs a password. Encrypted files whose user password is empty (owner-password-only protection) open without a password. |
| `PdfDocument.openWithPassword(bytes, password)` | Parses a password-protected PDF. The password is a string; it is UTF-8 encoded for the engine. The password is tried as both user and owner password. Throws `PdfParseError` on a wrong password. |
| `openDocument(bytes)` | Same as `PdfDocument.open`, intended for `using` declarations. |
| `openRemote(url, { onProgress })` | Opens a remote PDF with HTTP range requests; see [Core concepts](../guide/concepts). Returns a `Promise<PdfDocument>`. |
| `isPdfEncrypted(bytes)` | Quick check (reads only the trailer) whether bytes are encrypted. |

## Pages

| Method | Returns |
|---|---|
| `pageCount()` | Number of pages. |
| `pageSize(pageIndex)` | `{ widthPt, heightPt }` in points. |
| `pageGeometry(pageIndex)` | `{ box: [x1, y1, x2, y2], rotate: 0 \| 90 \| 180 \| 270 }`: the MediaBox in user space and the page rotation. Use it to map search bounds, text spans and annotation rectangles onto the rendered (rotated) image. |

Page indices are 0-based. An out-of-range index throws an error from the engine.

## Text

| Method | Returns |
|---|---|
| `extractText(pageIndex)` | Plain text of one page. |
| `extractTextSpans(pageIndex)` | `TextSpan[]`: each run with `text`, `x`, `y`, `width`, `height`, `fontSize`, `fontName`, `fontKey`, `baseFont`, `displayFont`, in user space (origin bottom-left). `fontName` is the family name a person would recognise (`Arial`, `Times New Roman`), read from the embedded font when the file has one. |
| `search(query, caseSensitive = false)` | `SearchMatch[]` across all pages: `{ pageIndex, text, bounds }`. Throws `PdfSearchError` if the search fails. An empty query returns no matches. |
| `resolveFontName(pageIndex, resourceKey)` | The real font name for a font resource key such as `"F1"`. |

Search is available on every tier. It does not normalise Unicode and is not diacritic-insensitive.

## Document information

| Method | Returns |
|---|---|
| `getMetadata()` | `PdfMetadata`: `title`, `author`, `subject`, `keywords`, `creator`, `producer` (each optional). |
| `getOutline()` | `OutlineItem[]`: the bookmark tree (`title`, `destPage`, `open`, `children`). |
| `listAnnotations(pageIndex)` | `Annotation[]`: `subtype`, `rect`, and when present `color`, `quadPoints`, `contents`. |

## The raw object

`doc.raw` returns the underlying WebAssembly `WasmDocument` for engine methods that the wrapper does not cover. Its methods use `snake_case` and return JSON strings.

```ts
import { initPdfSdk, openDocument } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using doc = openDocument(bytes);

// Regular-expression search (Free tier). Throws if the pattern is invalid.
const hits = JSON.parse(doc.raw.search_text_regex('INV-\\d{4}', false)) as Array<{
  page_index: number;
  text: string;
  bounds: [number, number, number, number];
}>;
console.log(hits.length);

// Text in reading order for multi-column pages, and with line-end hyphens removed.
console.log(doc.raw.extract_text_columns(0, 20));
console.log(doc.raw.extract_text_dehyphenated(0));

// Permission flags of an encrypted file, and optional-content layers.
console.log(doc.raw.get_permissions());
console.log(doc.raw.list_layers());
```

## Freeing

`doc.free()` or `using` releases the WebAssembly memory. See [Memory management](../guide/memory).
