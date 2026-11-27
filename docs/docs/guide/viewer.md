---
title: Viewer package
description: What @rectopdf/viewer is - a smaller read-only WebAssembly build for parsing, rendering, text extraction and plain-text search - with its raw API, size, and limits (no encrypted PDFs, no regular-expression search, no editing).
---

# Viewer package

`@rectopdf/viewer` is a smaller, read-only build of the Recto engine. It parses, renders, extracts text and searches, and nothing else: no editing, forms, signing, encryption or license activation. Choose it when you only need to display PDFs and want the smallest download. If you need `<pdf-editor>` or any editing, use `@rectopdf/sdk`.

```sh
npm install @rectopdf/viewer
```

The package is the raw WebAssembly API (`snake_case` methods that return JSON strings), not the TypeScript wrapper classes of `@rectopdf/sdk`.

```ts
import init, { WasmDocument, WasmRenderer } from '@rectopdf/viewer';

await init(); // loads the .wasm file once

const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
const doc = WasmDocument.parse(bytes);
try {
  console.log(doc.page_count(), doc.page_size(0)); // page_size returns [width, height] in points

  const result = WasmRenderer.render_page(doc, 0, 1.5); // scale = device pixels per point
  const canvas = document.querySelector('canvas')!;
  canvas.width = result.width;
  canvas.height = result.height;
  canvas
    .getContext('2d')!
    .putImageData(new ImageData(new Uint8ClampedArray(result.rgba_bytes()), result.width, result.height), 0, 0);
  result.free(); // free only after you have read the pixels

  console.log(doc.extract_text(0));
  console.log(JSON.parse(doc.search_text('invoice', false))); // [{ page_index, text, bounds }]
  console.log(JSON.parse(doc.get_outline()), JSON.parse(doc.get_metadata()));
} finally {
  doc.free();
}
```

## What it exports

| Export | Purpose |
|---|---|
| `default` (init) | Loads the `.wasm` file. Call once. Accepts an optional `.wasm` URL |
| `initSync(module)` | Synchronous initialisation from `.wasm` bytes |
| `WasmDocument.parse(bytes)` | Opens an unencrypted PDF |
| `WasmDocument` methods | `page_count`, `page_size`, `page_geometry`, `extract_text`, `extract_text_spans`, `extract_text_columns`, `extract_text_dehyphenated`, `search_text`, `get_outline`, `get_metadata`, `list_annotations`, `list_layers`, `free` |
| `WasmRenderer.render_page(doc, pageIndex, scale)` | Returns a `RenderResult` with `width`, `height` and `rgba_bytes()` |
| `WasmStreamingDocument` | Progressive loading with HTTP range requests (the SDK's `openRemote` is built on it) |
| `is_pdf_encrypted(bytes)`, `available_fonts()`, `init_logging()` | Utilities |

Page indices are 0-based. Coordinates in search results and text spans are PDF user space (origin bottom-left). Free `WasmDocument` and `RenderResult` objects; see [Memory management](./memory).

## Limits

- **No encrypted PDFs.** There is no `parse_with_password`. Opening a password-protected file fails. Use `@rectopdf/sdk` for those. `is_pdf_encrypted` lets you detect them first.
- **No regular-expression search.** `search_text` is plain text, case-sensitive or not. `search_text_regex` and `get_permissions` exist only in the SDK.
- **No editing, forms, signing, watermark or license functions.** Because it has no license activation, everything in it is the Free tier by definition: viewing, text extraction and search have no limits and no watermark (watermarks apply only when you save an edited file).
- **Raw API only.** For a ready interface use `<pdf-editor>` with `tools="view"`, which adds search, thumbnails and zoom but loads the larger SDK build.

## Size

Measured on 2026-11-26: the viewer's `.wasm` file is 4.88 MB raw and 3.21 MB with brotli, about 1.4 MB smaller raw than the SDK build without the JavaScript-actions engine. See [WASM bundle size](./wasm-bundle-size) for all numbers and the method.
