# npm packages quality sweep — Implementation Report

**Date:** 2026-11-27
**Scope:** `packages/` (sdk, editor, viewer, ui-core, react, vue): R5, R9, T2, packaging, E1-6

## What Was Implemented
- `pdf-react`: hook tests (`usePdfDocument`, `usePdfRenderer`, `useSearch`), component tests
  (Viewer, Page, Thumbnails, SearchPanel, AnnotationLayer, FormLayer, Toolbar), index export test,
  coverage gate (80% lines/statements/functions, 70% branches). `test:cov` script.
- `pdf-vue`: same set for composables and `.vue` components (there were only `PdfEditor` tests).
- `pdf-ui-core`: new vitest suite (coords, layout, dpi, `renderToCanvas`, `initWasm`) with the same gate.
- `@rectopdf/sdk/wasm` is aliased to `src/__tests__/wasm-stub.ts` in react and vue vitest configs.
- `ui-core` and `react` compile with `module`/`moduleResolution` `NodeNext` and carry explicit `.js` extensions.
- `scripts/check-esm.mjs` (+ `npm run smoke:esm` in `packages/`): static check of dist imports, then imports each
  package by name in bare Node.
- Editor e2e "Vietnamese (Chromium) fixture" uses `test.slow()`.
- Packaging: no `.map` files in tarballs (maps pointed at unshipped `src/`), viewer lists its four `pkg` files and
  excludes the wasm-pack `pkg/LICENSE` / `pkg/README.md` duplicates.
- `sdk` vitest alias and wasm fixture paths moved from the gitignored `web-editor/src/pkg` to `packages/sdk/pkg`.

## Design Decisions
- Alias stub instead of `vi.mock('@rectopdf/sdk/wasm')` for component tests: concurrent first-time dynamic imports of a
  mocked module resolved to the real module in vitest 1.6 (several pages rendering at once), which called the real WASM.
- ESM guard is `NodeNext` (tsc rejects extensionless imports) rather than a lint rule; vite-bundled packages (sdk, editor,
  vue) have no relative imports in dist, so they are covered by the import smoke only.
- Smoke tiers: sdk, ui-core, viewer import with no globals; editor, react, vue need `HTMLElement` and `customElements`
  because the editor defines its custom element at import time. A two-global stub is enough, no jsdom.
- T2: measured alone, ~21 s of real engine work (open 3 s, search 2 s, commit 4.4 s, save+reopen 3.5 s, 3 more searches).
  Waits are already event-driven, nothing to cut without dropping an assertion, so `test.slow()` (180 s).

## Test Coverage
- react 44 tests (93% lines), vue 43 (98%), ui-core 13 (100%). Happy and error paths: parse failure, non-Error throw,
  failed WASM init, stale load after source change, free on replace/unmount, password path, missing canvas/context.
- `FormLayer` (both frameworks) renders no fields because it has no per-page field source; tests pin "renders nothing".

## Known Limitations / Follow-up
- `FormLayer` is a stub (React 49% lines, Vue 81%); wire real fields, then replace the pin tests.
- `PdfViewer` (Vue) never disconnects its `IntersectionObserver` on unmount; React does.
- `usePdfRenderer` (both) has no cancellation: a render started before unmount still runs.
- `packages/` has no root lockfile (`/package-lock.json` is gitignored), so CI installs are not reproducible.
- 4,872 files under `packages/sdk/node_modules` are tracked in git; any root workspace install deletes/rewrites them.
- Viewer has no TS source and no unit tests (engine-only package); covered by `packages/viewer/e2e`.
