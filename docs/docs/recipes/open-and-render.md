---
title: Open and render a PDF
description: Open a PDF from a URL, bytes or a file input with the Recto SDK, render a page to a canvas at the right resolution for the screen, handle passwords and large remote files, and free memory correctly.
---

# Open and render a PDF

Open the bytes with `openDocument`, then call `PdfRenderer.renderToCanvas`, which renders at the right resolution for the user's screen. This works on every tier.

## 1. Initialise the engine once

```ts
import { initPdfSdk } from '@rectopdf/sdk';

await initPdfSdk();
```

## 2. Open and render one page

```ts
import { initPdfSdk, openDocument, PdfRenderer } from '@rectopdf/sdk';

await initPdfSdk();

const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using doc = openDocument(bytes);

const canvas = document.querySelector('canvas')!;
const { cssWidth, cssHeight } = PdfRenderer.renderToCanvas(canvas, doc, 0, 1.5); // page 0 at 150 %
console.log(`${doc.pageCount()} pages, page 1 is ${cssWidth}x${cssHeight} CSS px`);
```

`renderToCanvas` multiplies the scale by `devicePixelRatio`, sets the canvas pixel size to the full resolution and its CSS size to the logical size, so the page is sharp on high-density screens.

## 3. Render every page into the DOM

```ts
import { initPdfSdk, openDocument, PdfRenderer } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using doc = openDocument(bytes);

const container = document.querySelector('#pages')!;
for (let i = 0; i < doc.pageCount(); i++) {
  const canvas = document.createElement('canvas');
  container.append(canvas);
  PdfRenderer.renderToCanvas(canvas, doc, i, 1);
}
```

For long documents render only the pages near the viewport (an `IntersectionObserver` works well); `<pdf-editor>` does this with a render queue and a cache.

## 4. Open from a file input

```ts
import { initPdfSdk, openDocument } from '@rectopdf/sdk';

await initPdfSdk();

document.querySelector('input[type=file]')!.addEventListener('change', async (e) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  using doc = openDocument(new Uint8Array(await file.arrayBuffer()));
  console.log(file.name, doc.pageCount());
});
```

## 5. Password-protected files

```ts
import { initPdfSdk, isPdfEncrypted, openDocument, PdfDocument, PdfParseError } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/secret.pdf')).arrayBuffer());

try {
  using doc = isPdfEncrypted(bytes) ? PdfDocument.openWithPassword(bytes, prompt('Password') ?? '') : openDocument(bytes);
  console.log(doc.pageCount());
} catch (e) {
  if (e instanceof PdfParseError) console.warn('Wrong password or damaged file');
  else throw e;
}
```

## 6. Large remote files

`openRemote` fetches with HTTP range requests so the first page is ready before the whole file arrives (files above 5 MB on servers that send `Accept-Ranges: bytes`; otherwise it downloads the file normally):

```ts
import { initPdfSdk, openRemote, PdfRenderer } from '@rectopdf/sdk';

await initPdfSdk();
const doc = await openRemote('/big.pdf', { onProgress: (loaded, total) => console.log(loaded, total) });
try {
  PdfRenderer.renderToCanvas(document.querySelector('canvas')!, doc, 0, 1);
} finally {
  doc.free();
}
```

## Notes

- Free every `PdfDocument` (`using` or `free()`); see [Memory management](../guide/memory).
- Rendering reflects the file as saved. To render the state of an editor with unsaved edits use `editor.renderPage` or `editor.committedDocument()`; see [PdfEditor](../api/editor).
- For a ready-made viewer with thumbnails, search and zoom, use [`<pdf-editor>`](../guide/pdf-editor) with `tools="view"`.
