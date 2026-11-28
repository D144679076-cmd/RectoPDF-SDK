---
title: Redact content
description: Permanently remove text and graphics from a PDF with the Recto SDK - mark rectangles, apply redactions, save, and verify that the redacted text is really gone. Redaction needs a Pro license.
---

# Redact content

Mark rectangles with `addRedact`, then call `applyRedactions()`. The engine removes the page content inside each rectangle, draws a black box, and **rewrites the whole file**, so the original bytes are not kept. **Redaction needs a Pro license.**

## Redact one area

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

// x, y, width, height in PDF points, origin bottom-left
editor.addRedact(0, 72, 700, 200, 14);
editor.applyRedactions();

const redacted = editor.save();
console.log(redacted.length);
```

The marked area is removed and replaced by a filled rectangle; `/Redact` annotations are stripped from the output.

## Redact every occurrence of a word

Use the search bounds, with a small margin:

```ts
import { initPdfSdk, openDocument, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());

using doc = openDocument(bytes);
const hits = doc.search('Account 12-3456-789', true);

using editor = PdfEditor.open(bytes);
for (const h of hits) {
  const [x1, y1, x2, y2] = h.bounds;
  editor.addRedact(h.pageIndex, x1 - 1, y1 - 2, x2 - x1 + 2, y2 - y1 + 4);
}
editor.applyRedactions();
const out = editor.save();
console.log(`${hits.length} areas redacted, ${out.length} bytes`);
```

## Verify the result

Never trust a redaction you have not checked. Re-open the output and confirm the text is no longer extractable:

```ts
import { initPdfSdk, openDocument } from '@rectopdf/sdk';

await initPdfSdk();
const redacted = new Uint8Array(await (await fetch('/redacted.pdf')).arrayBuffer());
using doc = openDocument(redacted);

const leaked = doc.search('Account 12-3456-789', true);
if (leaked.length > 0) throw new Error('redaction failed');
console.log('no matches left');
```

## Limits

- Redaction acts on the page's content: text, images and drawing operators inside the rectangle are removed. Text inside annotations, form field values, bookmarks, metadata and attachments is **not** touched; remove or flatten those separately.
- The area that is matched against text uses default ascent and descent, not the font's own, so a rectangle that only just touches a line may miss or catch descenders. Add a small margin and verify.
- Redaction is permanent and cannot be undone after saving.
- Scanned pages are images; the box covers the pixels, but there is no OCR.
- `<pdf-editor>` has a **Redact** tool (Pro): mark text or an area, review the marks, confirm, and the editor applies the same engine redaction and reloads the result. See [the editor guide](../guide/pdf-editor).
