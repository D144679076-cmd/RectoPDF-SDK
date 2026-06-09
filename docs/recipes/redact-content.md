# Redact Content

Permanently remove sensitive information from a PDF. Redactions in pdf-core are a two-step process: **mark** regions for redaction, then **apply** them.

::: warning Permanent and irreversible
Once `apply_redactions()` is called and the result is saved, the underlying content is gone. Test against a copy before running redactions on production documents.
:::

## Basic redaction

```typescript
import { WasmEditor } from 'pdf-core';

const editor = WasmEditor.open(bytes);

// Step 1: mark a rectangle for redaction (page 0, filled with black)
editor.add_redact(
  0,           // page index
  72, 680,     // x, y (bottom-left corner in PDF pts)
  200, 20,     // width, height
  0, 0, 0,     // fill color r, g, b (black)
);

// Step 2: permanently apply — removes content under all redact boxes
editor.apply_redactions();

const redactedBytes = editor.save();
editor.free();
```

## Redact multiple regions on multiple pages

```typescript
function redactRegions(
  editor: WasmEditor,
  regions: Array<{ page: number; x: number; y: number; w: number; h: number }>
) {
  for (const r of regions) {
    editor.add_redact(r.page, r.x, r.y, r.w, r.h, 0, 0, 0);
  }
  editor.apply_redactions();
}
```

## Redact found text

Combine `search_text` with `add_redact` to find and remove all instances of a term:

```typescript
import { WasmDocument, WasmEditor } from 'pdf-core';

function redactTerm(bytes: Uint8Array, term: string): Uint8Array {
  // Use WasmDocument to search first (read-only, faster)
  const doc = WasmDocument.parse(bytes);
  const matches = JSON.parse(doc.search_text(term, false)) as Array<{
    page_index: number;
    bounds: [number, number, number, number];
  }>;
  doc.free();

  const editor = WasmEditor.open(bytes);
  for (const match of matches) {
    const [x1, y1, x2, y2] = match.bounds;
    const padding = 2;  // expand slightly to catch descenders
    editor.add_redact(
      match.page_index,
      x1 - padding, y1 - padding,
      (x2 - x1) + padding * 2,
      (y2 - y1) + padding * 2,
      0, 0, 0,
    );
  }
  editor.apply_redactions();
  const result = editor.save();
  editor.free();
  return result;
}
```

## White-fill redaction (invisible box)

Use white fill to create a white-out effect instead of a black box. Note: this obscures the visual only if the viewer renders backgrounds — use black fill for guaranteed security.

```typescript
editor.add_redact(pageIndex, x, y, width, height, 1, 1, 1);  // white
editor.apply_redactions();
```

## Preview before applying

Render a preview of where redactions will land before calling `apply_redactions()`:

```typescript
// add_redact marks the regions; render_page shows them as coloured boxes
editor.add_redact(0, 72, 680, 200, 20, 0, 0, 0);
const preview = editor.render_page(0, 1.5);   // renders with the redact markers visible
// Paint preview to canvas, let user confirm…
// Then either apply_redactions() or free the editor to cancel
```

## Download redacted PDF

```typescript
const blob = new Blob([redactedBytes], { type: 'application/pdf' });
const url = URL.createObjectURL(blob);
Object.assign(document.createElement('a'), { href: url, download: 'redacted.pdf' }).click();
URL.revokeObjectURL(url);
```
