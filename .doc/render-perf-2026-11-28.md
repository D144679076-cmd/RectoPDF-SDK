# Render performance (engine + worker) — Implementation Report

**Date:** 2026-11-28
**Scope:** page rendering speed in `<pdf-editor>` / SDK; engine hot spots and off-main-thread rendering

## Measurements (before changing anything)
Fixture `tests/fixtures/vi/tieng-viet.pdf` (17 pages, 596x842 pt). Native = release build, `examples/perf_render.rs` (timing + FNV hash of the RGBA output). The box was heavily loaded by other jobs (load average 15-20), so absolute numbers are noisy; ratios are what matter.

### Native, per phase (temporary `Instant` guards around the `OutputDevice` callbacks, not committed)
| Page / scale | total | fill_path | draw_text_span | images | content decode | glyph raster (n) |
|---|---|---|---|---|---|---|
| p1 (index 0), scale 1 | 1900 ms | 1750 ms (315 fills) | 66 ms (1094 spans) | 0.2 ms | 3 ms | 1.3 ms (335) |
| p4 (index 3), scale 1 | 190-300 ms | 107 ms (364 fills) | 55 ms (789 spans) | 6 ms | 0.3 ms | 1 ms (285) |
| whole doc, scale 1 / scale 2 | 4.2 s / 10.8 s | | | | | |

Findings:
1. The 1.7 s of p1 were **315 shading-pattern fills**; each one rasterised the shading over the whole canvas, built a canvas-sized mask, scanned it and composited it over the whole canvas. Cost scales with canvas area, hence 7.1 s at scale 2.
2. On ordinary pages half of the time was `build_clip_mask`: every fill/stroke rebuilt a canvas-sized mask per clip entry.
3. `show_text` re-parsed the font's ToUnicode CMap and `/W` array for **every** Tj/TJ.
4. Not a problem: content decode (<3 ms), glyph rasterisation (1 ms: fonts are already cached by `get_or_parse_font`, the fallback font bundle is inflated once), image decode (already cached), RGBA copy to JS (about 4 ms per page at both scales, WASM `rgba_bytes()` + `Uint8ClampedArray`).

### WASM (Node, same wasm as the browser, release), render only
| | scale 1 (17 pages) | scale 2 |
|---|---|---|
| before | 2154 ms (p1 306 ms) | 2793 ms (p1 310, p5 701) |
| after engine fixes | 953 ms (p1 190) | 1637 ms (p1 158, p5 588) |

(WASM is faster than the loaded native numbers above because the native run was taken while the box was busiest; use the ratios.) Remaining top cost at scale 2: p5 (index 4), a full-page image drawn under a tiling pattern, 588 ms (image scale `scale_rgba_bilinear` per fill, not cached).

## What Was Implemented
Engine (submodule, one commit each):
- `perf(render): cache clip masks per clip stack` (`path_render.rs`): 4-entry per-thread cache keyed by a hash of clip geometry + CTM + canvas size; no invalidation needed.
- `perf(render): rasterise shading patterns and soft-masked objects only inside the path bbox` (`page_renderer.rs`, `canvas.rs::composite_over_region`): p1 1900 -> 200 ms.
- `perf(content): resolve font info once per font per render` (`interpreter.rs`): cache lives in the `ContentInterpreter` (per run), keyed by font object id.
- `perf(render): limit tiling-pattern mask and composite to the path bbox`.
- `feat(wasm): committed_snapshot`: serialise committed state (original + writer pool) without the trial watermark and without touching the editor.
- `examples/perf_render.rs`: timing + output hash probe (`perf_render <pdf> [scale]`).
- Output check: FNV hashes of all 17 pages are identical before/after at scale 1; at scale 2 exactly one pixel (3 bytes) of page 1 differs (shading edge, float rounding of the shifted CTM). Render unit tests, `tests/snapshot.rs` and the full test suite pass.

SDK (`packages/sdk/src/worker/*`):
- `protocol.ts`, `handler.ts` (`RenderHandler`: pure, testable), `render-worker.ts` (worker entry), `client.ts` (`PdfRenderWorker`, `RenderCancelledError`), exported from the SDK index. `PdfEditor.committedSnapshot()`, `getWasmUrl()`.
- `vite.config.ts`: `base: './'`, `worker.rollupOptions.external` so the worker is a 3 kB chunk (`dist/assets/render-worker-*.js`) that imports `@rectopdf/sdk/wasm` like the main bundle.

Editor (`packages/editor`):
- `RenderQueue` accepts an async render function (one job in flight, stale results after `clear()` are dropped).
- `DocSession.enableWorker / renderAsync / refresh -> syncWorker`, `element.ts` wires it; attribute `render-worker="off"` disables; `data-render-worker="on|off"` on the root for diagnostics/tests.
- `vite.webapp.config.ts`: `base: './'` + worker externals (`../rectopdf.js`); `dist-webapp/assets/render-worker-*.js` is new. Editor npm bundle 33.0 KB gzip (limit 50).

## Design Decisions
- **Worker = read-only render mirror, edits stay on the main thread.** Moving every engine call behind promises would change the whole synchronous SDK/editor API (text tool, hit testing, search, undo). Instead the worker owns its own wasm instance and a parsed copy of the document: `open(bytes)` once, `update(snapshot)` after each committed edit/undo/redo (`DocSession.refresh()` already marks those points). Messages are processed in order, so a render requested after an update always sees it; a render already running when an edit is committed is dropped by the queue epoch. Public APIs are unchanged (additive only).
- Main-thread cost per edit is `committedSnapshot()` (an incremental-update serialisation) + a transfer. Worker-side parse is off-thread.
- Bitmaps come back as a transferred `ArrayBuffer` (no copy), wrapped in `ImageData` on the main thread. `ImageBitmap`/`OffscreenCanvas` were not used: `putImageData` of a transferred buffer is a few ms and works in all three browsers.
- **Cancellation**: the main-thread queue keeps priorities and has at most one render in flight, so a page scrolled past is pruned (existing `prune`) before it reaches the worker; the worker additionally supports `cancel` for queued jobs. A running engine call cannot be interrupted (it is synchronous WASM); renders are now 20-600 ms.
- **Fallback to the main-thread path** when `Worker` is missing or throws (CSP), the worker fails to start/crashes (`broken`), the engine build has no `committed_snapshot`, or the document is encrypted (the snapshot would need the password and re-encryption). A per-page render error is surfaced, not retried.
- Cost: a second copy of the wasm instance (about 8 MB) and of the document.

## Test Coverage
- Engine: `clip_cache_hit_miss_and_correctness`, `composite_region_matches_full_when_src_empty_outside`, `font_info_cached_per_font_and_not_shared_across_runs` (hit, miss, new-run invalidation) plus all existing render/snapshot tests.
- SDK vitest `render-worker.test.ts` (15): handler ordering, update replaces mirror, failed update keeps old doc, cancel, no-document error, real-engine pixel parity; client with a mocked worker (spawn null in Node, factory throw, open/update/render sequencing, cancel, error, dispose).
- Editor vitest: session worker flows (render in worker, snapshot after every refresh, fallback on crash, per-page error surfaced, stale-mirror guard, encrypted/free), async `RenderQueue` (one in flight, stale after `clear()`, errors).
- Playwright `render-worker.spec.ts` x3 browsers (real UI only): scroll through all 17 pages and assert no visible page stays blank more than 4 s (measured worst: chromium 0.35-0.99 s, webkit 1.1 s, firefox 0.40 s); edit text then the repainted page differs (worker coherence), undo changes it, redo reproduces it byte-for-byte; `render-worker="off"` renders on the main thread. Whole editor suite: 217 passed (chromium+webkit), 108 (firefox).

## Results in the browser (headless Chromium, `tieng-viet.pdf`, harness dev server, load 6-15)
Warm = second load in the same context (wasm cached). Page flip = click a far thumbnail until that page is painted (5 samples). Long tasks from `PerformanceObserver('longtask')` across the flips.
| | BASE (old engine, main thread) | ENGINE fixes, main thread | ENGINE + worker |
|---|---|---|---|
| dpr 1 warm first page | 1.03-1.05 s | 0.64 s | 0.83-0.89 s |
| dpr 1 flips (ms) | 1010 419 581 96 129 | 439 229 316 89 141 | 145 110 167 81 154 |
| dpr 1 longest main-thread block in flips | 202 ms (22 tasks) | not measured | 0 |
| dpr 2 warm first page | 1.19-1.30 s | 0.75 s | 0.85-0.86 s |
| dpr 2 flips (ms) | 988 1022 1011 259 370 | 652 401 627 253 331 | 142 258 212 270 314 |
| dpr 2 longest main-thread block in flips | 226 ms (27 tasks) | not measured | 57 ms (2 tasks) |
Scrolling 30 wheel steps over already painted pages produced no long task in any configuration.

The task statement's 3.4 s / 9.4 s baseline was not reproduced on the quiet box (BASE 1.0-1.5 s); it was taken on the loaded box and with the shading-heavy first page dominating.

## Known Limitations / Follow-up
- Targets: first page under 1 s warm: met (0.83-0.89 s, the worker costs about 150-250 ms more than main-thread-only for the first page because it compiles the wasm and parses the file once more). Page flip under 300 ms: met except dpr 2 where the heaviest pages (p5, full-page image under a tiling pattern: 588 ms of engine time in WASM) take 270-340 ms. Main thread never blocked over 50 ms during scroll: met; during flips one 57 ms task remains (canvas `putImageData` of a dpr-2 bitmap).
- Next: share the compiled `WebAssembly.Module` with the worker (or start the worker at `ensureSdk` time) to remove the first-page cost; cache the scaled image / pattern cell across pattern fills (p5); tile-parallel rendering with several workers; `ImageBitmap` path for huge pages.
- The `viewer` package is the raw wasm-pack output without a TS layer, so it has no worker integration; viewers built on the SDK use `PdfRenderWorker` directly (`PdfRenderWorker.spawn()`, `open`, `render`).
- `dist-webapp` now has an extra file `assets/render-worker-*.js`; hosts that copy only `pdf-editor.js` + `rectopdf.js` silently fall back to main-thread rendering (works, but without the speed-up). The docs site copy step (another session's area) should include `assets/`.
- Consumers that pre-bundle `@rectopdf/sdk` in dev (Vite `optimizeDeps`) must exclude it so `new URL(..., import.meta.url)` keeps working; otherwise the worker 404s and the fallback is used.
- The `scale 2` p1 output has one pixel that differs from the pre-change render (see above).
