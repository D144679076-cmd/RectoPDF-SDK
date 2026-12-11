# Changelog

Package names in this log use the final Recto names (`@rectopdf/*`, crate `rectopdf`). Earlier entries were written under the product's former working names and have been updated to the final names.

## Unreleased

### Fixed

- `PdfDocument.extractTextSpans()` returned the engine's raw field names (`font_size`, `font_name`), so `fontSize` and `fontName` were `undefined`. Spans now have the documented camelCase fields.

### Added

- Readable font names. `TextSpan` gains `fontKey` (the page resource key, e.g. `F1`), `baseFont` (the raw `/BaseFont`, e.g. `ABCDEF+ArialMT`) and `displayFont` (the family, e.g. `Arial`); `fontName` is the family. `EditBlock` gains `displayFont`. The family is read from the font embedded in the PDF first (TrueType/OpenType `name` table, CFF, Type 1 `/FontName`), then from `/FontDescriptor /FontFamily`, then from common PostScript names (`ArialMT` → `Arial`, `TimesNewRomanPSMT` → `Times New Roman`). Word exports whose fonts are all called `CIDFont+F1`, `CIDFont+F2`, … now show `Calibri`, `Arial` and so on.
- `<pdf-editor>`: the font picker names the open block's own font, e.g. "Arial (original)", instead of "Original font".

### Changed

- `EditState.blockFontName` (from `textEditState()`) is now the family name (`Arial`) instead of the `/BaseFont` without its subset tag (`ArialMT`).

## [0.2.0] — 2026-11-28

First release of the npm packages (`@rectopdf/sdk`, `@rectopdf/viewer`, `@rectopdf/ui-core`, `@rectopdf/editor`, `@rectopdf/react`, `@rectopdf/vue`) and of the `rectopdf` crate 0.3.0. The editor ships text editing with a format panel and undo/redo, page tools, Sign, Annotate, Forms and Redact; see the [`<pdf-editor>` guide](./guide/pdf-editor) for the current limitations. It also contains the 2026-11-24 publish-readiness entries below, which were never published on their own.

### Changed

- Updated the Rust engine's `serde_json` dependency to 1.0.157 to include upstream security fixes.
- **Breaking: the product is now Recto.** The engine crate is `rectopdf` and the npm packages are `@rectopdf/sdk`, `@rectopdf/editor`, `@rectopdf/viewer`, `@rectopdf/ui-core`, `@rectopdf/react` and `@rectopdf/vue`. Nothing was published under the old names, so there is no compatibility layer. The WebAssembly files are now `rectopdf.js` / `rectopdf_bg.wasm` (SDK) and `rectopdf_viewer.js` / `rectopdf_viewer_bg.wasm` (viewer). The build environment variables are `RECTOPDF_LICENSE_PRIVATE_KEY`, `RECTOPDF_REQUIRE_RELEASE_KEY` and `RECTOPDF_LICENSE`. The trial watermark reads "UNLICENSED - Recto trial". License keys already issued keep working.
- A call that needs a higher tier now fails with a message naming the tier it needs (`requires a Pro license` or `requires an Enterprise license`).

### Added

- `@rectopdf/editor`: the `<pdf-editor>` web component with page view, thumbnails, search, zoom, password dialog, save, English and Vietnamese UI, and in-place text editing. See the [component guide](./guide/pdf-editor) and its limitations.
- `PdfEditor` wrappers in `@rectopdf/react` and `@rectopdf/vue`.
- Licensing: Ed25519-signed, domain-lockable keys verified offline (replaces the earlier HMAC format, which is rejected with `v1_format`). Typed `PdfLicenseError` with `kind` and `code`.
- Search is available on the Free tier, including Vietnamese diacritics.
- `@rectopdf/viewer` now exports its API (parse, render, text, search, outline, metadata).
- Documentation: new guides, recipes (PAdES, PDF/A, PDF/UA, encryption, text editing) and a Vietnamese edition of the key pages.

## 0.2.0 publish-readiness snapshot — 2026-11-24 (not published separately)

npm packages (`@rectopdf/sdk`, `@rectopdf/viewer`, `@rectopdf/ui-core`, `@rectopdf/react`, `@rectopdf/vue`) and the `rectopdf` crate (0.3.0) are now publish-ready.

### Changed

- **Breaking:** `@rectopdf/ui-core`, `@rectopdf/react` and `@rectopdf/vue` now import the WASM bindings from `@rectopdf/sdk/wasm` (peer dependency `@rectopdf/sdk@^0.2.0`) instead of the unpublished bare engine module. `@rectopdf/sdk` no longer declares a separate engine peer dependency.
- All packages: SPDX license `Elastic-2.0` with a bundled `LICENSE`, `repository`/`homepage`/`bugs`/`keywords`, `publishConfig.access = public`, and a `files` whitelist (wasm artifacts included for `sdk` and `viewer`).
- `@rectopdf/react` and `@rectopdf/vue` depend on `@rectopdf/ui-core@^0.2.0` (was `workspace:*`).

### Fixed

- `@rectopdf/react` build: `rootDir` error caused by a path alias into `pdf-ui-core/src`; test files excluded from the library build.

## [0.1.0] — 2026-06-09

### Added

- **`WasmDocument`** — parse, inspect, and search PDF documents
  - `parse(bytes)`, `parse_with_password(bytes, password)`
  - `page_count()`, `page_size(page_index)`
  - `extract_text(page_index)`, `extract_text_spans(page_index)`
  - `list_annotations(page_index)`, `search_text(query, case_sensitive)`
  - `get_metadata()`, `get_outline()`, `resolve_font_name(page_index, key)`
- **`WasmEditor`** — full read-write PDF editing session
  - Open and save with incremental update model
  - Annotation types: Highlight, Ink, Text (sticky note), FreeText, Underline, Strikeout, Link, Redact
  - Drawing primitives: `draw_text`, `draw_line`, `draw_filled_rect`, `draw_stroked_rect`, `draw_ellipse`
  - Image placement: `place_jpeg`, `place_rgb_image`
  - Page management: add, delete, move, rotate, crop, extract
  - AcroForm support: `get_form_fields()`, `set_field_value()`, `get_field_value()`
  - Undo/redo stack
  - Metadata editing
  - Digital signature detection (`is_signed()`)
  - Word-style text editing with caret, selection, rich-text formatting
- **`WasmRenderer`** — stateless DPR-aware page renderer returning raw RGBA pixels
- **`RenderResult`** — RGBA pixel buffer with width/height; implements `Symbol.dispose`
- **`WasmPdfWriter`** — builder for creating new blank PDFs
- **Module functions**: `init`, `initSync`, `init_logging`, `is_pdf_encrypted`
- **License functions**: `activate_license`, `current_license_tier`, `current_license_info`
- **`@rectopdf/ui-core`** — framework-agnostic utilities
  - Coordinate transforms: `ptToCss`, `pdfRectToCss`, `cssToPt`, `makeViewport`
  - DPR helpers: `getDpr`, `logicalToPhysical`, `physicalToLogical`
  - Canvas renderer: `renderToCanvas`
  - Layout: `computeScale`, `pageCssSize`
  - WASM init singleton: `initWasm`
- **`@rectopdf/react`** — React 18+ components
  - `<PdfViewer>`, `<PdfPage>`, `<PdfThumbnails>`, `<PdfSearchPanel>`, `<AnnotationLayer>`, `<FormLayer>`, `<Toolbar>`
  - Hooks: `usePdfDocument`, `usePdfRenderer`, `useSearch`
- **`@rectopdf/vue`** — Vue 3 SFC components
  - `<PdfViewer>`, `<PdfPage>`, `<PdfThumbnails>`, `<PdfSearchPanel>`, `<AnnotationLayer>`, `<FormLayer>`, `<Toolbar>`
  - Composables: `usePdfDocument`, `usePdfRenderer`, `useSearch`
