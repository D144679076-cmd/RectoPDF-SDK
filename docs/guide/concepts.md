# Core Concepts

## WASM lifecycle

The WASM module must be **initialised once** before any API call. Call `init()` (the default export) at app startup:

```typescript
import init from 'pdf-core';

await init();   // compiles and links the WASM binary — do this once
```

After `init()` resolves, all exports (`WasmDocument`, `WasmEditor`, `WasmRenderer`, etc.) are ready to use. Calling them before `init()` throws.

::: tip Multiple components
If several components call `init()` concurrently (e.g. two components mount at the same time), only the first call actually loads the WASM — subsequent calls resolve immediately. The `initWasm()` helper in `@pdf-core/pdf-ui-core` implements this singleton pattern for you.
:::

## Three roles: document, editor, renderer

| Class | Role | Created with |
|---|---|---|
| `WasmDocument` | Read-only parsed PDF | `WasmDocument.parse(bytes)` |
| `WasmEditor` | Read-write PDF session | `WasmEditor.open(bytes)` |
| `WasmRenderer` | Stateless pixel renderer | No constructor — only static `render_page()` |

- Use `WasmDocument` when you only need to read: render pages, extract text, list annotations, search.
- Use `WasmEditor` when you need to write: add annotations, edit text, manage pages, fill forms, save.
- After opening an editor you can get a live read-only view via `editor.borrow_doc()` — cheaper than re-parsing.

## Coordinate systems

PDF user-space has its origin at the **bottom-left** corner of the page and measures in **points** (1 pt = 1/72 inch). CSS has its origin at the **top-left** corner.

```
PDF user-space            CSS / canvas
(0,0) = bottom-left       (0,0) = top-left

Y                         ┌──── X
▲                         │
│                         ▼ Y
└──── X
```

To convert a PDF rect `[x1, y1, x2, y2]` (bottom-left origin) to CSS:

```typescript
import { pdfRectToCss, makeViewport } from '@pdf-core/pdf-ui-core';

const [widthPt, heightPt] = doc.page_size(0);
const vp = makeViewport(widthPt, heightPt, scale, devicePixelRatio);
const css = pdfRectToCss([x1, y1, x2, y2], vp);
// css → { left, top, width, height } in CSS pixels
```

## DPR-aware rendering

`WasmRenderer.render_page` accepts a `scale` that controls the physical resolution of the output bitmap. To display crisp on HiDPI screens, multiply your logical CSS scale by `window.devicePixelRatio`:

```typescript
const dpr = window.devicePixelRatio || 1;
const result = WasmRenderer.render_page(doc, pageIndex, cssScale * dpr);
// result.width / dpr === logical CSS width
```

## License tiers

| Tier | Capabilities |
|---|---|
| **Free** (default) | All APIs available, including text search (`search_text`, `search_text_regex`). `save()` burns a visible watermark on every page. |
| **Pro** | No watermark. Page extraction (`extract_pages`). |
| **Enterprise** | No watermark, page extraction, priority support. |

Activate a license at startup:

```typescript
import { activate_license } from 'pdf-core';

activate_license(import.meta.env.VITE_PDF_LICENSE_KEY, Math.floor(Date.now() / 1000));
```

Check the current tier at runtime:

```typescript
import { current_license_tier, current_license_info } from 'pdf-core';

console.log(current_license_tier());  // "Free" | "Pro" | "Enterprise"
const info = JSON.parse(current_license_info());
// { tier, licensee, expiry }
```

## Incremental save model

`WasmEditor.save()` uses PDF's **incremental update** format — the original bytes are preserved and a compact delta is appended. This keeps save times fast (typically < 5ms for annotation-only edits) regardless of document size.

Repeated calls to `save()` each append another incremental update, so the file can grow if many save rounds are performed. For a clean single-revision file, re-parse and re-save after the editing session ends (not required for typical use).

## Text extraction and search

`WasmDocument.extract_text(page)` returns a plain string. For positioned text (used to overlay search highlights), use `extract_text_spans(page)` which returns a JSON array:

```typescript
const spans = JSON.parse(doc.extract_text_spans(0)) as Array<{
  text: string;
  x: number; y: number;          // PDF user-space points (bottom-left origin)
  width: number; height: number;
  font_size: number;
  font_name: string;
}>;
```

`search_text(query, caseSensitive)` searches all pages at once and returns:

```typescript
const results = JSON.parse(doc.search_text('hello', false)) as Array<{
  page_index: number;
  text: string;
  bounds: [number, number, number, number]; // [x1, y1, x2, y2] in PDF pts
}>;
```
