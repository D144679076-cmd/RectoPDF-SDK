# Developer Documentation Site — Implementation Report

**Date:** 2026-06-10
**Scope:** FE Phase 0 — Developer Documentation Site

## What Was Implemented

### `docs/` root
- `package.json` — VitePress 1.3+ with `npm run dev / build / preview`
- `.vitepress/config.ts` — sidebar nav, local search, edit-on-GitHub links, footer, brand colour
- `.vitepress/theme/index.ts` + `custom.css` — brand-colour overrides (orange/rust palette)
- `public/logo.svg` — SVG logo
- `index.md` — VitePress home layout with hero, 6 feature cards

### `docs/guide/` (5 pages)
- `getting-started.md` — 5-minute quickstart: install, init, open, render, framework components
- `installation.md` — npm, CDN, self-hosted WASM binary, component libraries, Node.js
- `concepts.md` — WASM lifecycle, document/editor/renderer roles, coordinate systems, DPR, license tiers, incremental save, text extraction
- `memory.md` — `using` keyword, try/finally, React/Vue patterns, common mistakes
- `wasm-bundle-size.md` — size table, serving tips, lazy loading, caching

### `docs/api/` (5 pages)
- `document.md` — full `WasmDocument` API: all static factories, page info, text, search, annotations, metadata, memory
- `editor.md` — full `WasmEditor` API: opening, saving, undo/redo, all annotation types, drawing, images, page management, forms, redaction, metadata, digital signature detection
- `renderer.md` — `WasmRenderer.render_page`, `RenderResult` shape, complete render-to-canvas example, rendering from editor state
- `errors.md` — all error scenarios with examples and recommended handling pattern
- `types.md` — all module-level functions (`init`, `initSync`, `init_logging`, `is_pdf_encrypted`, `activate_license`, `current_license_*`, `available_fonts`), all JSON shape interfaces, `@pdf-core/pdf-ui-core` types

### `docs/frameworks/` (5 pages)
- `vanilla-js.md` — CDN quickstart, multi-page renderer, encrypted PDFs, local Vite setup
- `react.md` — Vite setup, `<PdfViewer>` drop-in, low-level WASM hook, file upload, individual components, Next.js App Router pattern
- `vue.md` — Vite setup, `<PdfViewer>` drop-in, `watchEffect` rendering pattern, file upload, individual components, Nuxt 3
- `nextjs.md` — `next.config.ts`, App Router dynamic import pattern, Pages Router pattern, SSR limitations, Vercel deployment, license env vars
- `webpack.md` — Webpack 5 `asyncWebAssembly`, CRA + CRACO, Webpack 4 fallback, CSP configuration

### `docs/recipes/` (8 pages)
- `open-and-render.md` — URL, file input, fit-width, encrypted, render-all-to-blobs
- `search-and-highlight.md` — search API, add highlight annotations from matches, canvas overlay, React live search example
- `fill-a-form.md` — list fields, set text/checkbox/combo, fill-and-save, React form UI
- `add-annotations.md` — highlight, sticky note, free text box, underline/strikeout, ink, link, flatten, save/download, search-to-highlight helper
- `watermark.md` — text watermark, JPEG logo, draft text box, removal notes
- `merge-documents.md` — extract pages (Pro), reorder, delete, insert blank, rotate
- `redact-content.md` — mark+apply pattern, multi-region, search-and-redact, white fill, preview before apply
- `export-text.md` — plain text, all-pages concat, positioned spans, CSS conversion, JSON indexing, scanned PDF detection, outline export

### `docs/changelog.md`
- Full v0.1.0 changelog covering all WASM exports, `@pdf-core/*` packages

### `.github/workflows/docs.yml`
- Triggers on push to `main` when `docs/**` changes
- Builds VitePress and deploys to `gh-pages` branch via `peaceiris/actions-gh-pages`

## Design Decisions

- **Actual API names throughout** — docs use `WasmDocument`, `WasmEditor`, `WasmRenderer` (the real exported names), not the fictional `PdfDocument`/`PdfRenderer` aliases from the phase spec. This is accurate and avoids consumer confusion.
- **`pdf-core` package name** — docs use the actual package name from `pkg/package.json`, not the spec's `@pdf-core/sdk`.
- **Local search** — VitePress local search (no Algolia API key required for a self-hosted setup). Algolia can be enabled later by replacing `{ provider: 'local' }` with the Algolia config block.
- **`init_logging()` documented as optional dev tool** — matches the actual purpose (Rust logger to console); recommended in dev, safe but unnecessary in prod.
- **DPR pattern consistently shown** — every canvas example uses `cssScale × devicePixelRatio` and divides back for CSS dimensions.

## Known Limitations / Follow-up

- **No live StackBlitz embeds** — the theme/index.ts references `custom.css` but has no StackBlitz component. A real embed needs a VitePress custom component + API key.
- **Algolia search** — docs use local search; upgrade to Algolia DocSearch for full-text search at scale.
- **API autogeneration** — the API reference is hand-written. A typedoc-to-markdown step could keep it in sync with `pdf_core.d.ts` automatically.
- **`available_fonts()` page** — font picker integration is mentioned in `api/types.md` but there is no dedicated recipe for building a font-picker UI.
- **Versioning** — `changelog.md` has a single v0.1.0 entry; a versioned docs site (VitePress 1.4+ multi-version) is a future step once stable releases are cut.
