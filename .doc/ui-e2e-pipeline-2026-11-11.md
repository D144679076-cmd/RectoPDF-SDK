# UI E2E Pipeline — Implementation Report

**Date:** 2026-11-11
**Scope:** Automated UI testing pipeline for the web editor (`e2e/`), Playwright + CDP

## What Was Implemented

- `e2e/run.sh` — one-command orchestrator: WASM build check → dep install → Playwright run (chromium) → Markdown report via `scripts/make-report.mjs`. Env variants: `E2E_BROWSER`, `E2E_SKIP_WASM`, single-spec arg.
- `e2e/scripts/make-report.mjs` — JSON → Markdown pass/fail matrix with failure details + artifact paths → `.doc/e2e-report-<date>.md`.
- `e2e/toolchain/bindgen-include/stdio.h` — freestanding stdio stub for the rquickjs-sys bindgen step; `e2e/toolchain/README.md` documents it + local browser-libs install (no sudo).
- 12 Playwright specs under `e2e/tests/`: open-render (3), save-download (3), search (3), annotation, form-fill, text-edit.
- `.github/workflows/ci.yml` — e2e job with WASM build step (same toolchain env as run.sh).
- `TESTING.md` — pipeline usage section.
- pdf-editor-rust-core: new `wasm-core` feature (payload), `wasm = ["wasm-core", "js-actions"]`, `wasm-no-js = ["wasm-core"]`, `wasm-render-no-js = ["wasm-no-js", "render"]`; Makefile targets `wasm-render-no-js`, `wasm-sdk-no-js`. cfg gates moved from `feature = "wasm"` to `feature = "wasm-core"` (lib.rs, wasm/mod.rs, wasm/text_edit.rs tests, tests/wasm_api.rs).

## Design Decisions

- **wasm-no-js for the web editor:** the `js-actions` QuickJS C layer cannot link on `wasm32-unknown-unknown` (no C libc: realloc/vsnprintf/abort undefined). Nothing in the web editor uses the JS engine, so `wasm-render-no-js` drops it (~1 MB smaller, links clean).
- **bindgen target workaround:** bindgen 0.69–0.73 drops ALL function declarations when clang runs with `--target=wasm32-unknown-unknown`. Workaround: `--target=i386-pc-linux-gnu` as the LAST clang arg (last-wins over the wasm32 target rquickjs-sys's build.rs injects) — i386 has the identical ILP32 layout, so generated Rust types match the wasm32 ABI (verified JSValue = u64, 178 fns). Freestanding mode + stub stdio.h avoid host libc headers.
- **`wasm-core` feature split:** `wasm/mod.rs` was gated on `feature = "wasm"`; a `wasm-no-js` build without the flag produced an empty cdylib (37 KB, only one export). Splitting the payload into `wasm-core` lets no-JS variants keep the full bindgen API surface.
- **Playwright over raw CDP:** the repo already had an `e2e/` Playwright scaffold; Playwright's CDP driver + trace/error-context artifacts are agent-friendly (error-context.md gives page snapshots).

## Test Failures Root-Caused and Fixed

1. **search (3 tests):** `data-testid="search-input"` lands on the native `<input>` (Quasar attr fallthrough), not a wrapper div — selectors changed to `[data-testid="search-input"]` directly.
2. **annotation:** (a) `has-text("Annotate")` also matched the mode-switcher "View / Annotate" button → switched back to view mode; fixed with exact-text `button:text-is("Annotate")`. (b) Horizontal-only drag produced a 0-height rect → overlay drag-guard (`<4pt` both axes = accidental click) silently ignored it; fixed with a diagonal drag.
3. **text-edit:** dblclick on the canvas is intercepted by `svg.annotation-overlay.tool-edit-text` (the overlay is what receives block double-clicks in edit-text mode); test now dblclicks the overlay directly. Also verified: save with a stale edit session still downloads (app handles it).

## Test Coverage

- 12/12 chromium e2e tests pass (13.8 s): open+render, page count, thumbnails, save/download (filename, magic bytes, multipage), search (open, navigate, clear), highlight annotation appears in render, form fill, text edit + save.
- Happy-path only for now; error paths live in the Rust unit tests (R5).

## Known Limitations / Follow-up

- Only chromium project runs in CI (firefox/webkit specs skipped); `E2E_BROWSER` exists for local cross-browser runs but those browsers need system libs installed.
- Fixtures are relative symlinks to `pdf-editor-rust-core/tests/fixtures/` (fixed from stale `/home/duy/...` absolute links); CI checkout must keep the submodule layout.
- `savePdf()` intentionally does not flush an open text-edit session (documented DIAGNOSTIC warn in usePdfStore) — e2e only covers the post-Escape save path.
- Probe helper `e2e/probe.mjs` kept for ad-hoc debugging; assumes dev server already on :9000.
