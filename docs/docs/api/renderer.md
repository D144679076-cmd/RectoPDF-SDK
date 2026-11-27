---
title: PdfRenderer and PdfWriter
description: API reference for PdfRenderer (render a page to ImageData or a canvas, with device pixel ratio handled) and PdfWriter (create a new PDF with blank pages) in @rectopdf/sdk.
---

# PdfRenderer and PdfWriter

## PdfRenderer

`PdfRenderer` has only static methods. Rendering needs a browser (`ImageData`, `HTMLCanvasElement`) and the SDK build that includes the renderer (the published `@rectopdf/sdk` does; `@rectopdf/viewer` renders through its own raw API, see [Viewer package](../guide/viewer)).

| Method | Description |
|---|---|
| `PdfRenderer.renderPage(doc, pageIndex = 0, scale = 1)` | Renders one page and returns `{ imageData, widthPx, heightPx }`. `scale` is device pixels per PDF point, so `1` is 72 DPI. Throws `PdfRenderError`. |
| `PdfRenderer.renderToCanvas(canvas, doc, pageIndex = 0, cssScale = 1)` | Renders at `cssScale * devicePixelRatio`, sizes the canvas in CSS pixels and returns `{ cssWidth, cssHeight }`. |

```ts
import { initPdfSdk, openDocument, PdfRenderer } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using doc = openDocument(bytes);

const { imageData, widthPx, heightPx } = PdfRenderer.renderPage(doc, 0, 2);
const canvas = document.createElement('canvas');
canvas.width = widthPx;
canvas.height = heightPx;
canvas.getContext('2d')!.putImageData(imageData, 0, 0);
document.body.append(canvas);
```

`RenderOptions` (`scale`, `pageIndex`) is exported as a type for your own wrappers.

To render the edited state of an editor without saving, use `editor.renderPage(pageIndex, scale)` (see [PdfEditor](./editor)).

## PdfWriter

`PdfWriter` builds a new PDF containing blank pages.

| Method | Description |
|---|---|
| `PdfWriter.create()` | New empty writer. Throws `PdfEditError`. |
| `addPage(widthPt = 595, heightPt = 842)` | Appends a blank page (A4 by default; units are points). |
| `build()` | Returns the PDF as a `Uint8Array`. |
| `free()` | Releases memory. |

```ts
import { initPdfSdk, PdfEditor, PdfWriter } from '@rectopdf/sdk';

await initPdfSdk();

using writer = PdfWriter.create();
writer.addPage(595, 842);
writer.addPage(612, 792); // US Letter
const blank = writer.build();

// Put content on the blank pages with an editor.
using editor = PdfEditor.open(blank);
editor.drawText(0, 72, 770, 'Hello from Recto', 'Helvetica', 24);
console.log(editor.save().length);
```

`PdfWriter` creates blank pages only. To generate a tagged accessible PDF with text and structure, use the [Rust crate](../recipes/pdfua-tagged).
