# Watermark

Add a visible text or image watermark to every page.

## Text watermark (diagonal)

Use `draw_text` to write a label onto each page in PDF user-space coordinates. For a centred diagonal effect, calculate the page centre and rotate using a PDF content-stream transform.

Since `WasmEditor.draw_text` draws straight text (no rotation), the simplest watermark is a horizontal label at the page centre. For a true diagonal, add a free text box annotation with the Rotate property, or draw to a canvas and embed as an image.

```typescript
import { WasmEditor } from 'pdf-core';

function addTextWatermark(editor: WasmEditor, label: string) {
  for (let i = 0; i < editor.page_count(); i++) {
    const doc = editor.borrow_doc();
    const [pageW, pageH] = doc.page_size(i);
    doc.free();

    const fontSize = 36;
    // Approximate text width: ~0.5 × fontSize × charCount
    const textW = label.length * fontSize * 0.5;
    const x = (pageW - textW) / 2;
    const y = pageH / 2;

    editor.draw_text(i, x, y, label, 'Helvetica-Bold', fontSize, 0.6, 0.6, 0.6);
  }
}

const editor = WasmEditor.open(bytes);
addTextWatermark(editor, 'CONFIDENTIAL');
const watermarked = editor.save();
editor.free();
```

## Image watermark (logo on every page)

Fetch a JPEG logo and stamp it on the bottom-right of every page:

```typescript
async function addLogoWatermark(editor: WasmEditor, logoUrl: string, logoW = 80, logoH = 40) {
  const logoBytes = new Uint8Array(await (await fetch(logoUrl)).arrayBuffer());

  // Decode the JPEG dimensions from the SOF marker (or hardcode them)
  const pixelWidth = 200;   // actual JPEG pixel width
  const pixelHeight = 100;  // actual JPEG pixel height

  for (let i = 0; i < editor.page_count(); i++) {
    const doc = editor.borrow_doc();
    const [pageW, pageH] = doc.page_size(i);
    doc.free();

    const margin = 18;
    editor.place_jpeg(
      i,
      pageW - logoW - margin,   // x (bottom-left of image)
      margin,                   // y (from page bottom)
      logoW,                    // display width in pts
      logoH,                    // display height in pts
      logoBytes,
      pixelWidth,
      pixelHeight,
    );
  }
}
```

## Draft overlay using a free text box

```typescript
function addDraftWatermark(editor: WasmEditor) {
  for (let i = 0; i < editor.page_count(); i++) {
    const doc = editor.borrow_doc();
    const [pageW, pageH] = doc.page_size(i);
    doc.free();

    const w = 250, h = 60;
    editor.add_text_box(
      i,
      (pageW - w) / 2,
      (pageH - h) / 2,
      w, h,
      'DRAFT',
      'Helvetica-Bold',
      48,
      0.8, 0.1, 0.1,   // red
      1,               // centre
    );
  }
}
```

## Remove watermarks

To remove a watermark added as a text annotation or text box, use `flatten_all_annotations()` to bake it permanently, or — if the annotations haven't been saved yet — simply discard the editor session without calling `save()`.

Watermarks drawn directly into the content stream via `draw_text` or `place_jpeg` are permanent and cannot be undone after `save()`. Use undo before saving if needed.
