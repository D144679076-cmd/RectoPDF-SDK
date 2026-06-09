# Changelog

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
- **`@pdf-core/pdf-ui-core`** — framework-agnostic utilities
  - Coordinate transforms: `ptToCss`, `pdfRectToCss`, `cssToPt`, `makeViewport`
  - DPR helpers: `getDpr`, `logicalToPhysical`, `physicalToLogical`
  - Canvas renderer: `renderToCanvas`
  - Layout: `computeScale`, `pageCssSize`
  - WASM init singleton: `initWasm`
- **`@pdf-core/pdf-react`** — React 18+ components
  - `<PdfViewer>`, `<PdfPage>`, `<PdfThumbnails>`, `<PdfSearchPanel>`, `<AnnotationLayer>`, `<FormLayer>`, `<Toolbar>`
  - Hooks: `usePdfDocument`, `usePdfRenderer`, `useSearch`
- **`@pdf-core/pdf-vue`** — Vue 3 SFC components
  - `<PdfViewer>`, `<PdfPage>`, `<PdfThumbnails>`, `<PdfSearchPanel>`, `<AnnotationLayer>`, `<FormLayer>`, `<Toolbar>`
  - Composables: `usePdfDocument`, `usePdfRenderer`, `useSearch`
