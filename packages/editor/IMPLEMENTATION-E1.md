# @pdf-core/editor — Step E1 Implementation Report

**Date:** 2026-11-24
**Scope:** `<pdf-editor>` Web Component, E1 (open, view, zoom, thumbnails, search, save) + React/Vue wrappers + test pipeline + CI

## What Was Implemented

### Package `packages/editor` (`@pdf-core/editor` 0.2.0)
- `src/element.ts` — `PdfEditorElement` (`<pdf-editor>`): attributes `src`, `tools`, `lang`, `theme`, `zoom`, `license-key`, `wasm-url`; API `load(src|bytes, password?, fileName?)`, `save()`, `setTool()`, `undo()`, `redo()`, `goToPage()`, `setZoom/zoomIn/zoomOut/fitWidth()`, `markDirty()` (for later editing tools), `editor` (SDK `PdfEditor`), `strings`; events `ready`, `change`, `save`, `error` (`code`: fetch/parse/password/save/license/render/search), `pagechange`.
- `src/state.ts` — pub/sub `Store` (tool, zoom, page, dirty, undo/redo flags, search cursor); `src/tools.ts` — data-driven tool registry (`registerTool`), only `select` registered in E1; `src/i18n.ts` — EN + VI with `lang` attribute, `strings` overrides and English fallback; `src/icons.ts` — inline SVG paths copied from the design.
- `src/geometry.ts` — zoom presets, fit-width (via `@pdf-core/pdf-ui-core` `computeScale`), vertical page layout, visible range / current page, PDF-rect to CSS mapping (`pdfRectToCss`).
- `src/session.ts` — SDK wrapper (`PdfEditor.open/openWithPassword`, render via `editor.renderPage`, search, `verifySignatures`, license activation, one-time WASM init); `src/io.ts` (fetch, FileReader fallback, Blob download); `src/dropzone.ts`; `src/password-flow.ts`; `src/search.ts`.
- `src/view/`: `viewport.ts` (lazy page stack, search highlight overlay), `render-queue.ts` (port of web-editor's `useRenderQueue`: priority queue + LRU cache), `thumbnails.ts`, `toolbar.ts`, `footer.ts`, `panel.ts` (Document panel), `states.ts` (empty/loading/error cards, password dialog), `shell.ts` (layout assembly), `src/styles.css` (design tokens and layout from the approved mockup; `--pdfe-accent/-bg/-surface/-text/-radius/-font`; dark theme; side columns hidden under 900 px).
- Tooling: `vite.config.ts` (lib build, SDK/ui-core external), `vite.harness.config.ts` + `e2e/harness.html|ts` (test harness, serves engine fixtures at `/fixtures/`), `playwright.config.ts`, `eslint.config.js` (e2e "act like a user" rules), `scripts/check-size.mjs`, `scripts/gen-test-license.mjs`.
- `e2e/manual-checklist.md` — exploratory QA checklist for the later Chrome pass.

### Wrappers
- `packages/pdf-react/src/PdfEditor.tsx` (props to attributes, native listeners for events, `ref` handle) and `packages/pdf-vue/src/PdfEditor.vue` (render-function SFC, emits, `expose`); both exported from their index and depend on `@pdf-core/editor ^0.2.0`.
- Fixed the pdf-react test setup (explicit vitest imports, jsdom config, canvas/ImageData stubs) so `npm test` works.

### CI / publish
- `.github/workflows/ci.yml`: new jobs `editor-unit` (WASM build, SDK/ui-core/editor build, size budget, coverage >= 80%, e2e lint rule, wrapper builds + tests) and `editor-ui` (matrix chromium/firefox/webkit, Playwright browser cache, report artifact on failure).
- `.github/workflows/publish.yml`: `@pdf-core/editor` added to the tag-version check, build order and publish order (after sdk/pdf-ui-core, before react/vue). **R1 fix:** the npm job now installs wasi-sdk and exports the same CC/AR/CFLAGS/BINDGEN settings as the e2e job before `make wasm-sdk`.

## Design Decisions
- **One element, no framework**; wrappers only forward props/events. React listeners are attached with `addEventListener` (not synthetic events); Vue uses a render function so no `isCustomElement` compiler config is needed by consumers.
- **Lazy rendering is arithmetic, not IntersectionObserver**: page boxes always exist and are sized from the document; the viewport computes the visible window from `scrollTop` and the cached layout. Same code path in jsdom and browsers, trivially unit-testable. Pages beyond +/-4 of the window release their canvas. Thumbnails use IntersectionObserver when available (render all otherwise).
- **Cache is `ImageData`, not `ImageBitmap`**; the low-resolution placeholder tier of web-editor was dropped for E1 (zoom reuses the old bitmap, CSS-scaled, until the crisp render lands).
- **Render queue yields a macrotask before picking each job**, so jobs enqueued in the same tick compete by priority and can be promoted (found by a unit test: the first job used to run regardless of priority). `clear()` bumps an epoch so a job waiting for its turn never renders against a freed document. `prune()` only drops PREFETCH jobs; thumbnails (BACKGROUND) are kept.
- **`save()` returns bytes and emits `save` (no download); the Save button and Ctrl/Cmd+S call it and additionally download** through a Blob-URL anchor. Ctrl+S also works with nothing focused if this was the last-used editor.
- **Search failures are surfaced, not swallowed** (search itself is Free tier since engine 551d032, so this only fires on real engine errors): the UI shows "Search unavailable" and emits `error` (`code: 'search'`).
- **Password flow lives in the component** (`role=dialog`, focus trap, Esc cancels); a wrong password keeps the dialog open and emits `error` (`code: 'password'`) without tearing down any open document.
- **Visual baselines are per browser, not per OS** (`snapshotPathTemplate`), `maxDiffPixelRatio` 0.03.
- **Licensed features in tests**: since G7 keys are Ed25519-signed. `gen-test-license.mjs` signs a Pro key with the committed TEST private key (`pdf-editor-rust-core/tests/fixtures/license/test-ed25519.key`); dev/CI WASM builds embed the matching test public key (no env needed). The harness injects the key unless `?free=1`.
- The Document panel shows `Signature check unavailable` when the WASM build has no signature support (`verifySignatures` throws); with support it summarises valid/invalid and PAdES levels.

## Test Coverage
- **Unit (Vitest + jsdom), `packages/editor`: 150 tests, 11 files**, v8 coverage 98.7% lines (threshold 80% lines/statements/functions, 70% branches, fails below). Files: `state` (store transitions, dirty, tool, search cursor), `geometry` (zoom steps, fit-width, layout, visible range, PDF<->CSS round trip at 0.5-4x), `i18n` (fallbacks, overrides, placeholders), `render-queue`, `session` (SDK mocked: password errors, license, version), `viewport` (lazy window, release, zoom anchor, highlights, scroll coalescing), `chrome` (toolbar per tool registry, footer, panel, dialog, thumbnails, search controller, dom/icons), `io`, `element` + `element-interaction` (public API, events, password flow, save/download, shortcuts, drag-drop, search, zoom, lifecycle), `e2e-lint` (the lint rule rejects forbidden calls and the real e2e dir is clean).
- **Wrappers:** pdf-react 7 tests (6 new for `PdfEditor` with Testing Library + the existing PdfPage test), pdf-vue 7 tests (Vue Test Utils): props to attributes (set/update/remove), strings property, events to callbacks/emits (latest callback, cleanup on unmount), ref/expose methods.
- **Playwright (real WASM, no mocks), 38 tests x 3 browsers**: open via picker / drag-drop / `src` / missing src / corrupt bytes / encrypted (wrong then right password, Esc cancel); Document panel; lazy rendering and page indicator on a 23-page file (End/Home, wheel); zoom in/out/fit-width and `zoom` attribute; thumbnail click and active outline; search (x / y, step, wrap, no results, highlights follow zoom, Ctrl+F, Free-tier message); save via button and Ctrl+S, download captured, re-opened through the picker and by drop, page count and searchable text verified, byte header as an extra check; keyboard Tab order; axe (empty, loaded, dialog, error state, Vietnamese) with no serious/critical violations; attributes (`tools`, `lang`, `theme`, <900 px layout); visual snapshots (toolbar, sidebar, first page at 100%, empty state).
- **User-only rule:** `eslint.config.js` bans `evaluate*`, `$eval`, `waitForFunction`, `dispatchEvent`, `addInitScript` and the component API names in `e2e/**`; the single exemption is `helpers/synthetic-drop.ts` (builds a `DataTransfer` with a real file). Run in CI (`npm run lint:e2e`).
- **Bundle size:** `dist/index.js` 66 KB raw / 19.3 KB gzip (limit 50 KB; SDK and WASM excluded). `npm run size` fails CI above the limit.

## Known Limitations / Follow-up
- No tool other than `select` exists yet; text edit, annotate, forms, redact, sign, page operations and the low-res tier of the render queue are for E2-E4. `canUndo/canRedo` are wired but nothing mutates the document in E1.
- Page rotation / non-zero MediaBox origins are not handled in the PDF-to-CSS mapping (unit tests cover scale only, not 90/180/270 rotation).
- Engine caveat seen while testing: `search_text` returns tall/odd bounds for some text (e.g. `Unit_1.pdf`, "the": height ~327 pt), so highlights there are misplaced; `multipage.pdf` bounds are exact. Not an editor bug.
- `verifySignatures` is unavailable in the no-JS SDK build used for tests, so the signed-document panel path is covered by unit tests with a mocked SDK only.
- Existing e2e CI job passes `-I e2e/toolchain/bindgen-include` relative to the submodule directory, where that path does not exist; the publish job uses the absolute path. Worth checking the older job.
- Visual baselines were generated on the local WSL machine (system fonts, no Inter); CI fonts may differ and require regenerating baselines (`npm run e2e:update`) on first CI run.
- A single Firefox "Page crashed" happened once in a full 3-browser run on the local machine; the test passed 6/6 when repeated (CI retries twice).
- `npm install` in `packages/` was not run locally (sandbox); dependencies were installed per package without touching `packages/sdk/node_modules`. CI uses the workspace install exactly as `publish.yml` already did, so the first CI run validates it.
