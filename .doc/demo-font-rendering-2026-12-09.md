# Demo PDF Font Rendering — Implementation Report

**Date:** 2026-12-09
**Scope:** PDF font advances and demo fallback loading

## What Was Implemented
- Fixed simple-font `/Widths` parsing to resolve indirect references before reading the width array.
- Added a regression test that parses a one-page PDF with indirect widths and checks extracted text and its measured advance.
- Added WASM APIs to list distinct unembedded font names and register runtime font programs; exposed both through the TypeScript SDK.
- Added curated, on-demand font loading to the Viewer, landing Editor, and `/app`, including password-open flows.
- Added a Vite font asset manifest/plugin that emits selected font files and their license notices. PDF font assets are excluded from eager service-worker precaching and cached on first request.
- Fixed the standalone editor bundle's WASM glue URL so its split chunks load `rectopdf.js` from the editor asset root.
- Added browser regressions for fallback loading in the Viewer, landing Editor, and `/app`, plus service-worker lazy-cache behavior.

## Design Decisions
- The supplied `casestudy.pdf` embeds its custom TrueType subsets. Its rendering defect is not caused by a missing fallback font: `/Widths` is an indirect object reference, and the parser previously ignored it, leaving the renderer to use a 1000-unit default width.
- Fallback assets are selected per PDF and limited to Calibri/Carlito, Cambria/Caladea, Noto Naskh Arabic, and selected Lohit script fonts. This avoids shipping or preloading the full 156 MB licensed collection.
- Font license summary and individual license notices are included with the selected assets. PDF fallback assets are excluded from service-worker precaching and cached only after a document requests them.
- Site verification used temporary generated output under `docs/.vitepress/dist`; published inputs under `docs/public/` remain unchanged and must be rebuilt from a clean worktree before deployment.

## Test Coverage
- `indirect_simple_widths_produce_correct_extracted_text_advance`: indirect `/Widths` yields text `AB` with the expected 13.5-point advance.
- `parse_simple_widths_handles_unresolvable_indirect_array`: unresolved width references fall back safely.
- `unembedded_font_inventory_skips_fonts_with_embedded_programs`: inventory selects only fonts without embedded programs.
- `unembedded_font_inventory_returns_document_errors`: malformed document structure is reported by the inventory helper.
- `registerMissingFonts` tests cover style selection, missing asset reporting, and avoiding fetches for empty inventories.
- Rust gates: formatting and clippy passed; 661 tests passed and 2 were ignored; the `wasm32-unknown-unknown` build passed.
- Package gates: SDK build and 72 tests passed; editor build and 376 tests passed; standalone web-app bundle built successfully.
- Site gates: production build passed; 21 Chromium demo/editor/app tests and 4 targeted fallback/lazy-cache tests passed. The generated manifest contains 7 families, every selected font asset and license summary is present, and no PDF font files are in the install-time precache.
- The viewer worker was type-checked directly with TypeScript.

## Known Limitations / Follow-up
- The attached `casestudy.pdf` is not present in the current workspace, so the updated renderer has not yet been rerun against that exact file. The report keeps it out of the repository.
- The docs TypeScript snippet check (`npm run check:ts` in `docs/`) reports missing React typings for framework snippets and a Vue `Ref` type mismatch; the production site build and changed worker type-check pass.
- The full JS-enabled `make wasm-sdk` build needs a WASI sysroot for QuickJS and could not run here (`stdio.h` missing). The no-JS SDK and viewer builds used by the demo and `/app` passed.
- Rebuild the release WASM/editor assets from a clean worktree before deployment; generated `docs/public` assets are not committed.
- The curated fallback list is intentionally not exhaustive. Unknown unembedded font families still use the renderer's existing built-in fallback.
