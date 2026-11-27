---
title: Edit text in place
description: Replace a line of text in an existing PDF with the Recto SDK text-edit session - enter a page, open a block, type, commit, flush and save - with the character-coverage and font limits you should expect.
---

# Edit text in place

Open an edit session for a page, pick a text block, replace its text, commit, flush with `textEditExit()`, then save. This is what `<pdf-editor>`'s **Edit text** tool does. It works on every tier, but on the Free tier the saved file is watermarked.

## Replace one line

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

// 1. Enter page 0: returns the editable blocks (roughly one per line of text).
const blocks = editor.textEditEnter(0);
const target = blocks.find((b) => b.text.includes('Draft'));
if (!target) throw new Error('no block contains "Draft"');

// 2. Open the block, replace its whole text, and commit.
if (!editor.textEditOpen(target.id)) throw new Error('block not found');
editor.textEditSelectAll();
editor.textEditInsert('Final');
const result = editor.textEditCommit(target.id);

if (!result.committed) {
  // The font of this line has no glyph for some characters; nothing was changed.
  editor.textEditCancel();
  console.warn('cannot add these characters:', result.missing);
}

// 3. Flush to the document, then save.
editor.textEditExit();
const saved = editor.save();
console.log(saved.length);
```

## How the session works

- `textEditEnter(page)` builds the model for one page. Blocks carry `id`, `text`, position (`x`, `y`, `width`) in PDF points, `fontSize` and `fontName`.
- Only one block is open at a time. `textEditOpen(id)` starts a caret session; `textEditInsert`, `textEditBackspace`, `textEditDeleteForward`, `textEditMove`, `textEditSelectAll` and the rest edit it; `textEditText()` reads the current text.
- `textEditCommit(id)` writes the block back into the page. It returns `{ committed, missing }`. When `committed` is `false` and `missing` lists characters, the line's font lacks glyphs for them and nothing was written.
- `textEditCancel()` discards the open block. `textEditExit()` flushes all committed edits; **call it before `save()`**, otherwise the last edit is not in the saved file.
- After a commit, re-enter the page (`textEditEnter`) before opening another block, because block numbers change.

## Seeing the result

`editor.renderPage(pageIndex, scale)` renders the edited state, so you can show the change without saving. `editor.textEditRenderBlock(id, scale)` renders just the block while it is being edited, which is how the editor draws its live preview.

## Limits

- **Characters must exist in the font.** For an embedded subset font that only has the glyphs the original used, new characters that the subset lacks cannot be added, and `committed` is `false`. For fonts that are not embedded the engine uses a bundled substitute (Liberation or DejaVu), and a non-embedded CJK font falls back to a font without CJK glyphs.
- **One line at a time.** There are no paragraph reflow, multi-line or table operations.
- **Vietnamese and other combining text** works when the font contains the precomposed or combining glyphs. IME composition is handled by the UI layer: insert the finished text with `textEditInsert`.
- Formatting calls exist (`textEditSetFont`, `textEditSetSize`, `textEditToggleBold` and others) but the `<pdf-editor>` UI does not expose them yet, so they have had less real-world testing.
- Search the saved file to confirm: text you replaced is found as the new text, and the old text is gone from the extracted text of that line.
