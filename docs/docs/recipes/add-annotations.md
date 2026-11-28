---
title: Add annotations
description: Add highlights, underlines, strikeouts, sticky notes, free-text boxes, ink strokes, links and stamps to a PDF with the Recto SDK, including highlights from search results. Annotations need a Pro license.
---

# Add annotations

Call the `add*` methods on a `PdfEditor`, then `save()`. Every annotation method needs a **Pro license**; without one it throws `feature 'add_annotation' requires a Pro license`. Coordinates are PDF user space in points, origin bottom-left, page indices are 0-based. Files whose permissions forbid annotating reject the call.

## Highlight, underline, strikeout

`quadPoints` is a flat list of 8 numbers per quadrilateral: top-left, top-right, bottom-left, bottom-right as `x, y` pairs. Colors are RGB from 0 to 1.

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

// A rectangle (100, 700) to (180, 715):
const quad = [100, 715, 180, 715, 100, 700, 180, 700];

editor.addHighlight(0, quad);                     // yellow by default
editor.addUnderline(0, quad, [0.1, 0.1, 0.9]);    // blue
editor.addStrikeout(0, quad, [0.9, 0.1, 0.1]);    // red
const out = editor.save();
console.log(out.length);
```

## Highlight every search match

```ts
import { initPdfSdk, openDocument, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());

using editor = PdfEditor.open(bytes);
using doc = openDocument(bytes);

for (const m of doc.search('invoice')) {
  const [x1, y1, x2, y2] = m.bounds;
  editor.addHighlight(m.pageIndex, [x1, y2, x2, y2, x1, y1, x2, y1]);
}
console.log(editor.save().length);
```

## Notes, text boxes, links, ink

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

// Sticky note: x, y, width, height, contents
editor.addTextAnnotation(0, 100, 700, 24, 24, 'Review this section before signing.');

// Free-text box. Note: text color channels are 0-255 here.
editor.addTextBox(0, 72, 500, 200, 40, 'Approved by Legal', { fontName: 'Helvetica-Bold', fontSize: 12, color: [0, 0, 153], align: 0 });

// Link to a URI
editor.addLink(0, 72, 460, 120, 14, 'https://example.com');

// Freehand ink: flat x, y pairs, color 0-1, line width in points
editor.addInk(0, [100, 400, 110, 420, 120, 405, 130, 410], [0, 0, 0], 2);

console.log(editor.save().length);
```

Standard font names accepted for text boxes and `drawText`: `Helvetica`, `Helvetica-Bold`, `Helvetica-Oblique`, `Helvetica-BoldOblique`, `Times-Roman`, `Times-Bold`, `Times-Italic`, `Times-BoldItalic`, `Courier`, `Courier-Bold`, `Courier-Oblique`, `Courier-BoldOblique`, `Symbol` and `ZapfDingbats`. `availableFonts()` lists the other families the engine can render.

## Stamps

The raw engine has `add_stamp(page, name, x, y, width, height, r, g, b)`:

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

editor.raw.add_stamp(0, 'Approved', 400, 740, 120, 40, 0, 0.5, 0);
console.log(editor.save().length);
```

## Reading and flattening

`openDocument(bytes).listAnnotations(page)` returns the annotations of a page (`subtype`, `rect`, and where present `color`, `quadPoints`, `contents`). `editor.flattenAnnotations(page)` and `editor.flattenAllAnnotations()` (Pro) burn annotations into the page so they cannot be edited.

## Not in the editor UI yet

`<pdf-editor>` has an **Annotate** tool (Pro): highlight, underline, strike-out, notes, ink, rectangles and ellipses, with colour, opacity and a Comments list. For a custom toolbar, call the methods above through `el.editor`.
