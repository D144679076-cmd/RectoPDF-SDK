# @pdf-core/viewer

Read-only PDF viewer build (parse, render, text extraction, search) of the `pdf-core` Rust/WebAssembly engine. Smaller feature set than `@pdf-core/sdk`; no editing, forms, signing, encryption or license activation.

```js
import init, { WasmDocument, WasmRenderer } from '@pdf-core/viewer';

await init();
const doc = WasmDocument.parse(new Uint8Array(buffer));
doc.page_count();
doc.page_size(0);                 // [w, h] in points
const r = WasmRenderer.render_page(doc, 0, 1.5);   // RenderResult { width, height, rgba_bytes() }
ctx.putImageData(new ImageData(new Uint8ClampedArray(r.rgba_bytes()), r.width, r.height), 0, 0);
doc.extract_text(0);
doc.search_text('query', false);  // JSON [{page_index, text, bounds}]
doc.get_outline();                // JSON
doc.get_metadata();               // JSON
```

Same names as `@pdf-core/sdk`. Also exported: `page_geometry`, `extract_text_spans`, `extract_text_columns`,
`extract_text_dehyphenated`, `list_annotations`, `list_layers`, `WasmStreamingDocument`, `init_logging`,
`is_pdf_encrypted`, `available_fonts`.

Limitations: encrypted PDFs cannot be opened (no `crypto` in this build; use `@pdf-core/sdk` for
`parse_with_password`); regex search (`search_text_regex`) and `get_permissions` are SDK-only.

License: Elastic License 2.0 (see `LICENSE`).
