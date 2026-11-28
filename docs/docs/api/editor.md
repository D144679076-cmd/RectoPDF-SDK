---
title: PdfEditor
description: API reference for PdfEditor in @rectopdf/sdk - open and save, page management, annotations, drawing, images, forms, redaction, metadata, undo and redo, signing, the text-edit session methods, and the raw engine methods for watermarks, encryption and PDF/A.
---

# PdfEditor

`PdfEditor` is a read-write session over one PDF. Open it, change it, `save()` it, and `free()` it. Which operations need a paid tier is listed in [Licensing](../guide/licensing#what-each-tier-unlocks-in-the-engine); a call that needs a higher tier throws a `PdfEditError` that names the feature.

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());

using editor = PdfEditor.open(bytes);
editor.setMetadata('Contract', 'Acme Legal', '', '');
const out = editor.save(); // Uint8Array
console.log(out.length);
```

Coordinates are PDF user space in points with the origin at the bottom-left; page indices are 0-based. Colors are arrays of three numbers; see the notes per method, because the range differs.

## Open, read and save

| Method | Description |
|---|---|
| `PdfEditor.open(bytes)` / `openEditor(bytes)` | Opens a PDF. Throws `PdfEditError`. |
| `PdfEditor.openWithPassword(bytes, password)` | Opens a password-protected PDF. |
| `pageCount()` | Current page count. |
| `document()` | A read-only clone for inspection and rendering; independent of later edits. You own it: free it. |
| `committedDocument()` | A document that reflects every committed edit without serialising. The cheapest way to re-render after an edit. You own it: free it. |
| `renderPage(pageIndex, scale = 1)` | Renders the current edited state to `{ imageData, widthPx, heightPx }`. |
| `save()` | Serialises as an incremental update and returns the bytes. In the Free tier the first save adds the trial watermark. Throws `PdfEditError`. |
| `raw` | The underlying `WasmEditor`; see [raw engine methods](#raw-engine-methods). |

## Pages

| Method | Description |
|---|---|
| `addBlankPage(index, widthPt = 595, heightPt = 842)` | Inserts a blank page at `index`; pass `pageCount()` to append. |
| `deletePage(index)` | Deletes a page. |
| `movePage(fromIndex, toIndex)` | Moves a page. |
| `rotatePage(index, degrees)` | Rotates; `degrees` must be a multiple of 90. |
| `setCropBox(index, x1, y1, x2, y2)` | Sets the crop box. |
| `extractPages(start, end)` | Returns a new PDF made of pages `start` up to but not including `end`. **Pro.** |

## Annotations

All annotation methods are **Pro**. `quadPoints` is a flat array of 8 numbers per highlighted quad. Annotation colors here are RGB with each channel from 0 to 1.

| Method | Description |
|---|---|
| `addHighlight(page, quadPoints, color = [1, 1, 0])` | Highlight. |
| `addUnderline(page, quadPoints, color = [0, 0, 1])` | Underline. |
| `addStrikeout(page, quadPoints, color = [1, 0, 0])` | Strikeout. |
| `addInk(page, points, color = [0, 0, 0], lineWidth = 1)` | Freehand ink; `points` is a flat `x, y, x, y, ...` list. |
| `addTextBox(page, x, y, width, height, text, opts)` | Free-text box. `opts`: `fontName` (default `Helvetica`), `fontSize` (12), `color` (**0 to 255** per channel, default `[0, 0, 0]`), `align` (0 left, 1 centre, 2 right). |
| `addTextAnnotation(page, x, y, width, height, contents)` | Sticky-note text annotation. |
| `addLink(page, x, y, width, height, uri)` | Link to a URI. |
| `addRedact(page, x, y, width, height)` / `applyRedactions()` | Mark an area, then permanently remove the content under all marked areas. **Pro.** |
| `flattenAnnotations(page)` / `flattenAllAnnotations()` | Burn annotations into the page content. **Pro.** |

## Drawing and images

Drawing is not tier-gated, but on the Free tier the saved file is watermarked. Colors are RGB from 0 to 1.

| Method | Description |
|---|---|
| `drawText(page, x, y, text, fontName, fontSize, color = [0, 0, 0])` | One line of text. |
| `drawLine(page, x1, y1, x2, y2, { color, lineWidth })` | Line. |
| `drawFilledRect(page, x, y, width, height, color)` | Filled rectangle. |
| `drawStrokedRect(page, x, y, width, height, { color, lineWidth })` | Outline rectangle. |
| `drawEllipse(page, cx, cy, rx, ry, fill, stroke, lineWidth = 1)` | Ellipse; pass `null` for `fill` or `stroke` to skip that paint. |
| `placeJpeg(page, x, y, displayW, displayH, jpegData, pixelWidth, pixelHeight)` | Place a JPEG. |
| `placeRgbImage(page, x, y, displayW, displayH, pixels, width, height)` | Place raw RGB pixels (3 bytes per pixel, row-major). |

## Forms

Reading fields is free; changing values needs **Pro**.

| Method | Description |
|---|---|
| `getFormFields()` | `FormField[]` with `id`, `name`, `fullName`, `fieldType`, `value`, `checked`, `readonly`, `required`, `rect`, `options`. |
| `getFieldValue(name)` | Current value. |
| `setFieldValue(name, value)` | Sets a value. For a checkbox pass `"true"` or `"Yes"` to check it; for a combo or list pass the export value. |

## Metadata, undo and signatures

| Method | Description |
|---|---|
| `setMetadata(title, author, subject, keywords)` | Updates the document information. An empty string leaves a field unchanged. |
| `undo()` / `redo()` | Returns `true` if a change was reverted or re-applied. |
| `canUndo()` / `canRedo()` | Whether there is something to undo or redo. |
| `isSigned()` | Whether the PDF already carries a digital signature. Editing a signed file invalidates the signature unless you save incrementally. |
| `signPdf(privateKey, cert, options)` | Signs offline and returns the signed bytes. **Enterprise**, and needs a WebAssembly build with signing; see [PAdES signatures](../recipes/sign-pades). |
| `signPdfWithTransport(privateKey, cert, options, transport)` | Signs with a fetch callback for timestamps and revocation data (PAdES B-T, B-LT, B-LTA). |
| `verifySignatures()` / `verifySignaturesWithTransport(transport)` | Verifies all signatures and returns `SignatureVerification[]`. |

The signing and verifying methods throw a `PdfEditError` with the message "signing APIs unavailable" when the loaded WebAssembly build was compiled without signature support. The SDK builds since 2026-11-27 include it; the read-only viewer build does not.

## Text-edit session

These methods drive Word-style, in-place editing of existing text. `<pdf-editor>` uses them for its Edit text tool; see [Edit text in place](../recipes/edit-text) for the sequence.

| Method | Description |
|---|---|
| `textEditEnter(pageIndex)` | Starts an edit session for a page and returns the editable `EditBlock[]`. |
| `textEditOpen(blockId)` | Opens a block for caret editing; `false` if the id is unknown. |
| `textEditInsert(text)`, `textEditBackspace()`, `textEditDeleteForward()`, `textEditDeleteAll()` | Edit the open block. |
| `textEditMove(left, extend)`, `textEditHome(extend)`, `textEditEnd(extend)`, `textEditClick(xPts, extend)`, `textEditSelectAll()`, `textEditSelectWord(xPts)` | Caret and selection. |
| `textEditText()` / `textEditState()` | Current text and the full `EditState` (caret, selection, style). |
| `textEditCommit(blockId)` | Writes the block into the page. Returns `{ committed, missing }`; `committed` is `false` and `missing` lists characters when the font lacks glyphs. |
| `textEditCancel()` | Discards the open block. |
| `textEditExit()` | Flushes edits to the document. Call before `save()`. |
| `textEditRenderBlock(blockId, scale)` | Renders the block to a cropped `ImageData` plus its position. |
| `textEditSetFont(family)`, `textEditSetSize(size)`, `textEditSetAlign('left' \| 'center' \| 'right')`, `textEditApplyColor(r, g, b)`, `textEditToggleBold()`, `textEditToggleItalic()`, `textEditToggleUnderline()`, `textEditToggleStrike()` | Formatting of the open block. |

`availableFonts()` returns the font families the engine can render.

## Raw engine methods

The wrapper does not cover every engine feature. `editor.raw` gives you the WebAssembly object, fully typed. These methods exist in the published browser build:

| Method | Description | Tier |
|---|---|---|
| `add_text_watermark(page, optionsJson)`, `add_watermark_all_pages(optionsJson)` | Text watermark. JSON keys (all optional): `text`, `font_size`, `color` (`[r, g, b]`, 0 to 1), `opacity`, `angle_degrees`, `repeat`, `tile_spacing`. | Pro |
| `add_image_watermark(page, pixels, w, h, channels, x1, y1, x2, y2, opacity)` | Image watermark; `channels` is 1 (gray), 3 (RGB) or 4 (CMYK). | Pro |
| `add_stamp(page, name, x, y, w, h, r, g, b)`, `add_file_attachment(...)` | Stamp and file attachment annotations. | Pro |
| `optimize(optionsJson)` | Returns optimised PDF bytes. | Pro |
| `export_fdf()`, `export_xfdf()`, `import_fdf(bytes)`, `import_xfdf(text)`, `flatten_all_form_fields()` | Form data exchange and flattening. | Pro |
| `set_outline(json)`, `set_layer_visibility(id, visible)` | Bookmarks and optional-content layers. | none |
| `get_permissions()` | Permission flags as JSON. | none |
| `is_xfa_form()`, `extract_xfa_data()` | XFA detection (free) and extraction. | Enterprise for extraction |
| `set_encryption(optionsJson)`, `save_encrypted()`, `clear_encryption()` | Encrypt on save; see [Encrypt and decrypt](../recipes/encrypt-decrypt). | Enterprise |
| `validate_pdfa(level)`, `convert_to_pdfa(level)` | PDF/A validation (free) and conversion; see [Convert to PDF/A](../recipes/pdfa-convert). | Enterprise for conversion |
| `enable_javascript()`, `run_field_action(...)` | Run form field scripts. The engine does not implement the Acrobat `AF*` functions. | none |

The raw methods throw plain `Error`s, not `PdfEditError`.
