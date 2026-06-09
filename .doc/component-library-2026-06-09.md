# Component Library — Implementation Report

**Date:** 2026-06-09
**Scope:** FE Phase 0 — React & Vue Component Library

## What Was Implemented

### `packages/pdf-ui-core/`
- `src/types.ts` — shared interfaces: `PdfViewport`, `CssRect`, `CssPoint`, `PageLayout`, `FitMode`
- `src/coords.ts` — `ptToCss`, `pdfRectToCss`, `cssToPt`, `makeViewport` (PDF ↔ CSS coordinate transforms)
- `src/dpi.ts` — `getDpr`, `logicalToPhysical`, `physicalToLogical`
- `src/canvas.ts` — `renderToCanvas` (WASM render → ImageData → canvas, returns CSS dims)
- `src/layout.ts` — `computeScale` (fit/fill/actual modes), `pageCssSize`
- `src/init.ts` — `initWasm` singleton that initialises the WASM module once and is safe to call multiple times
- `src/index.ts` — barrel re-exports everything above

### `packages/pdf-react/`
- `src/hooks/usePdfDocument.ts` — loads a PDF from `Uint8Array | string`; handles WASM init, async fetch, password; frees WASM memory on unmount
- `src/hooks/usePdfRenderer.ts` — renders a page onto a canvas ref whenever doc/pageIndex/scale change; DPR-aware
- `src/hooks/useSearch.ts` — wraps `WasmDocument.search_text`; returns reactive `query`/`results`/`search`/`clear`
- `src/PdfPage.tsx` — single-page canvas; delegates to `usePdfRenderer`
- `src/PdfThumbnails.tsx` — vertical thumbnail list with active-page highlight
- `src/PdfSearchPanel.tsx` — search input + results list using `useSearch`
- `src/AnnotationLayer.tsx` — SVG overlay for Highlight annotations; uses `pdfRectToCss`
- `src/FormLayer.tsx` — positioned HTML input overlay skeleton for AcroForm fields
- `src/Toolbar.tsx` — zoom, fit-page, fit-width, rotate, download, print
- `src/PdfViewer.tsx` — full viewer composing all above; IntersectionObserver for page tracking; fit-width from container measurement
- `src/__tests__/PdfPage.test.tsx` — Vitest/Testing Library test with mocked WASM
- `package.json`, `tsconfig.json`

### `packages/pdf-vue/`
- `src/composables/usePdfDocument.ts` — reactive ref-based equivalent of the React hook; uses `watch` + `onUnmounted`
- `src/composables/usePdfRenderer.ts` — `watchEffect` renderer; reads all reactive state before first `await` (matches existing web-editor pattern)
- `src/composables/useSearch.ts` — ref-based search state
- `src/PdfPage.vue`, `PdfThumbnails.vue`, `PdfSearchPanel.vue`, `AnnotationLayer.vue`, `FormLayer.vue`, `Toolbar.vue`, `PdfViewer.vue` — 1:1 SFC equivalents of the React components
- `src/index.ts` — barrel re-exports
- `package.json`, `tsconfig.json`, `vite.config.ts` (lib build with `vite-plugin-dts`)

### `packages/package.json`
- npm workspaces manifest linking all three packages

## Design Decisions

- **`pdf-core` is a peer dep** — the WASM package is large and consumers control its version; the libraries import it with dynamic `import('pdf-core')` to keep the WASM out of the bundle's synchronous chunk.
- **`initWasm` singleton** — prevents double-init when multiple components mount simultaneously; safe to call from any hook/composable.
- **DPR baked into renderer hooks** — physical canvas pixels are `scale × dpr`; CSS size is `physical / dpr`. This matches the existing `usePageRenderer` pattern in `web-editor/`.
- **`WasmDocLike` interface in `canvas.ts`** — `pdf-ui-core` has no direct dep on `pdf-core`; consumers pass a compliant renderer object, keeping the core package framework-and-WASM agnostic.
- **`FormLayer` is a skeleton** — `WasmDocument` exposes `list_annotations` per page but `WasmEditor.get_form_fields()` returns all fields without a page filter. Full per-page form support requires extending the WASM API or client-side filtering by rect; left as a follow-up.
- **Vue `watchEffect` renderer** — all reactive reads happen synchronously before the first `await`, matching the existing web-editor pattern that avoids missed dependency tracking at the `await` boundary.
- **`AnnotationLayer` page dimensions as props** — avoids coupling the layer to internal page-size logic; callers pass `pageWidthPt`/`pageHeightPt` from `doc.page_size(i)`.

## Test Coverage

- `packages/pdf-react/src/__tests__/PdfPage.test.tsx`
  - Mocks `pdf-core` (WASM) and `@pdf-core/pdf-ui-core`'s `initWasm`
  - Happy-path: renders a canvas element after mount

## Known Limitations / Follow-up

- **FormLayer**: needs per-page field filtering once WASM API exposes it.
- **Storybook**: story files not yet created; phase spec shows `PdfPage.stories.tsx` as the template.
- **pdf-react build**: uses `tsc` directly; could switch to Vite lib mode (like pdf-vue) for tree-shaking and smaller output.
- **IntersectionObserver in PdfViewer**: the observer is set up in `onMounted`/`useEffect` but doesn't re-observe when page count changes (e.g. after page add/delete). A `MutationObserver` or a key-reset would fix this.
- **Lazy rendering**: `PdfViewer` renders all pages eagerly. Production use should adopt the `useLazyRender` pattern from `web-editor/` (visibility + priority queue).
