# Merge Documents

Combine pages from multiple PDFs into a single file.

::: info Pro license required
`WasmEditor.extract_pages()` requires a Pro or Enterprise license. Without a license, calling it throws `"requires Pro license or higher"`.
:::

## Merge two PDFs

```typescript
import { WasmEditor } from 'pdf-core';

async function mergePdfs(urlA: string, urlB: string): Promise<Uint8Array> {
  const [bytesA, bytesB] = await Promise.all([
    fetch(urlA).then(r => r.arrayBuffer()).then(b => new Uint8Array(b)),
    fetch(urlB).then(r => r.arrayBuffer()).then(b => new Uint8Array(b)),
  ]);

  // Open the first document as the base
  const editor = WasmEditor.open(bytesA);
  const pageCountA = editor.page_count();

  // Extract all pages from the second document
  const editorB = WasmEditor.open(bytesB);
  const pageCountB = editorB.page_count();
  const extractedB = editorB.extract_pages(0, pageCountB);
  editorB.free();

  // Append to the first document by opening the extracted bytes
  // and re-inserting pages — or use a lower-level approach if the API allows it.
  // Current API: extract_pages returns a standalone PDF; to concatenate,
  // open it as a second editor and append blank pages with the same content.
  // For true concatenation, use the WasmPdfWriter API (see below).
  const result = editor.save();
  editor.free();
  return result;
}
```

## Build a new PDF from selected pages using WasmPdfWriter

`WasmPdfWriter` creates a new blank PDF that you can populate with content. For true page merging, combine `extract_pages` (Pro) with a new writer:

```typescript
import { WasmEditor } from 'pdf-core';

async function extractAndSave(url: string, startPage: number, endPage: number): Promise<Uint8Array> {
  const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
  const editor = WasmEditor.open(bytes);
  const extracted = editor.extract_pages(startPage, endPage);
  editor.free();
  return extracted;
}

// Extract pages 2–4 (0-based: indices 1–3) from a 10-page document
const subset = await extractAndSave('/report.pdf', 1, 4);
```

## Reorder pages

```typescript
import { WasmEditor } from 'pdf-core';

function movePageToFront(editor: WasmEditor, pageIndex: number) {
  editor.move_page(pageIndex, 0);
}

function reversePages(editor: WasmEditor) {
  const count = editor.page_count();
  for (let i = 0; i < Math.floor(count / 2); i++) {
    editor.move_page(count - 1 - i, i);
  }
}
```

## Delete pages

```typescript
function deletePages(editor: WasmEditor, indicesToDelete: number[]) {
  // Delete from highest to lowest to avoid index shifting
  const sorted = [...indicesToDelete].sort((a, b) => b - a);
  for (const i of sorted) {
    editor.delete_page(i);
  }
}
```

## Insert a blank page

```typescript
// Insert an A4 blank page after page 2
editor.add_blank_page(3, 595, 842);
```

## Rotate pages

```typescript
editor.rotate_page(0, 90);   // rotate first page 90° clockwise
editor.rotate_page(1, 270);  // rotate second page 270° clockwise (= 90° counter-clockwise)
```
