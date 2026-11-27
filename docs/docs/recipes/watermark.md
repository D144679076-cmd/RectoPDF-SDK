---
title: Add a watermark
description: Add a diagonal or tiled text watermark, or an image watermark, to every page of a PDF with the Recto SDK. Watermarks need a Pro license; this is separate from the trial watermark of the Free tier.
---

# Add a watermark

Call `editor.raw.add_watermark_all_pages(optionsJson)` for a text watermark on every page, or `add_text_watermark(page, optionsJson)` for one page. **Watermark calls need a Pro license.**

::: info Two different watermarks
This recipe adds a watermark you choose. It is unrelated to the **trial watermark** that the Free tier burns onto every file saved from the browser; that one disappears when you activate a Pro or Enterprise key.
:::

## Text watermark on every page

The options are a JSON string. Every key is optional.

| Key | Meaning |
|---|---|
| `text` | The watermark text |
| `font_size` | Size in points |
| `color` | `[r, g, b]`, each 0 to 1 |
| `opacity` | 0 (invisible) to 1 (opaque) |
| `angle_degrees` | Rotation; 45 gives a diagonal |
| `repeat` | `true` to tile the text across the page |
| `tile_spacing` | Gap between tiles in points |

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

editor.raw.add_watermark_all_pages(
  JSON.stringify({ text: 'CONFIDENTIAL', font_size: 48, color: [0.6, 0.6, 0.6], opacity: 0.35, angle_degrees: 45 }),
);

const out = editor.save();
console.log(out.length);
```

Tile the text:

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

editor.raw.add_text_watermark(0, JSON.stringify({ text: 'DRAFT', repeat: true, tile_spacing: 120, opacity: 0.2 }));
console.log(editor.save().length);
```

## Image watermark

Pass raw pixels, their size, the channel count (1 gray, 3 RGB, 4 CMYK), the target rectangle in PDF points and an opacity. To get pixels from a PNG in the browser, draw it on a canvas and read the RGBA data, then drop the alpha channel:

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

const bitmap = await createImageBitmap(await (await fetch('/logo.png')).blob());
const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
const ctx = canvas.getContext('2d')!;
ctx.drawImage(bitmap, 0, 0);
const rgba = ctx.getImageData(0, 0, bitmap.width, bitmap.height).data;

const rgb = new Uint8Array(bitmap.width * bitmap.height * 3);
for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
  rgb[j] = rgba[i]!;
  rgb[j + 1] = rgba[i + 1]!;
  rgb[j + 2] = rgba[i + 2]!;
}

using view = editor.document(); // read-only clone, used only for page sizes
for (let page = 0; page < editor.pageCount(); page++) {
  const { widthPt } = view.pageSize(page);
  editor.raw.add_image_watermark(page, rgb, bitmap.width, bitmap.height, 3, widthPt - 120, 24, widthPt - 24, 72, 0.5);
}
console.log(editor.save().length);
```

## Simple label without a Pro license

If you only need a visible label and cannot use a Pro key, `drawText` writes a line of text at a position (not gated; the saved file still carries the trial watermark on the Free tier):

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

editor.drawText(0, 72, 400, 'CONFIDENTIAL', 'Helvetica-Bold', 36, [0.6, 0.6, 0.6]);
console.log(editor.save().length);
```

Removing a watermark is not a feature of the SDK, and the license forbids removing or circumventing the trial watermark.
