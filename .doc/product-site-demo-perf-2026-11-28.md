# Product site demo — Performance Report

**Date:** 2026-11-28
**Scope:** `docs/` demo (Viewer tab, Editor tab) on the built site

## What Was Implemented
- Viewer engine runs in a Web Worker (`docs/public/demo/viewer-worker.js`): streamed WASM download with progress, compile, parse, render, text extraction and search never block the main thread.
- Loaders (all `role="status"`/`aria-live`, reduced-motion safe): engine download with `<progress>` and "x.x / y.y MB", "Compiling the engine…", "Opening the file…", page skeleton with the page's own aspect ratio (no layout jump), "Searching… n pages" with a Cancel button after 0.8 s (cancel restarts the worker), "Extracting text…", "Fetching the sample…". Errors replace the loader with a message and a Retry button.
- Preloading: the engine starts downloading on hover/focus/touchstart of the demo buttons and when the demo section scrolls into view (skipped with `Save-Data`). The Editor tab preloads on hover/focus of its tab.
- Render pipeline: a low-resolution preview (about 0.3 x final scale) paints first, then the final render replaces it; the next page is pre-rendered in the background queue (lower priority than user actions); queued renders for pages the user left are dropped.
- Offline: service worker (`scripts/docs-sw.mjs` -> `sw.js`), see "Offline" below.

## Method
Playwright (`docs/e2e/perf.spec.ts`), real clicks and scrolls; timing is wall-clock around the action until the UI reports the result (read-only polling). Machine: WSL2, 8 logical cores, **load average 7 to 14 during the runs** (other agents were building). Numbers are therefore pessimistic; the idle-laptop target is still unverified. Cold = fresh browser context. Warm = a new page in the same context after a first visit (HTTP cache + service worker cache). "Paced" = the user dwells 1.5 s on each page before flipping (background pre-render has finished); "rapid" = flips with no dwell.

## Results (final build)
| Metric | Chromium | Firefox |
|---|---|---|
| Click "Use a sample" -> first page painted (preview), cold | 1.45 s | 1.48 s |
| same, warm | 1.48 s | 0.83 s |
| Page flip, paced (max of 5) | 185 ms | 57 ms |
| Page flip, rapid (median / max of 8) | 683 ms / 3.98 s | 566 ms / 3.33 s |
| Search "Việt" on the 17-page sample, click -> hits shown | 3.1 s (UI stays responsive) | 1.96 s |
| Editor tab: scroll all 17 pages (down 60 wheel steps, back up 60), blank pages afterwards | none of 17 | none of 17 |

Before (all engine work on the main thread, render at scale 1.4): first page 7.7 s cold and 7.7 s warm (page 1 of the sample is the most expensive page: 3.0 s at scale 1.0, 5.2 s at 1.4 in a direct measurement), page flips 31 to 983 ms with the page frozen, search blocked the UI for about 2 s.

Breakdown (chromium, warm): engine fetch 77 ms (cache), compile and instantiate about 100 ms, parse 12 ms, first render dominates.

## Findings
- Warm first page < 1 s: met on Firefox (0.83 s), not met on Chromium under load (1.5 s). Cause: the first `render_page` call of a fresh engine instance is expensive (one-time font bundle inflate plus the heavy first page), not network or compile. Re-measure on an idle machine with `PERF_STRICT=1 npx playwright test e2e/perf.spec.ts`.
- Page flip < 300 ms: met at reading pace (cache hit after background pre-render). Rapid flipping waits for the render currently running in the worker (the engine cannot cancel a render); queued renders are dropped, so the wait is bounded by one page render.
- Search is slow in the engine itself (about 2 s for 17 pages, `search_text`). It no longer freezes the page. Engine follow-up: per-page search or a cancellable/incremental API.
- Engine tab: `<pdf-editor>` (a106210 build) has its own loading states; any missing loader inside the component is for W6.

## Offline
- Precached shell: all HTML pages under their clean URLs, `/assets`, `/fonts`, `/icons`, manifest. Network-first for HTML (4 s timeout), cache-first for hashed assets, fonts and the heavy files in `/demo` and `/editor`. `/quota` is never intercepted (fail-closed). Cache names `recto-shell-<hash>` and `recto-heavy-<hash>`; `activate` deletes every older `recto-*` cache.
- Heavy files (about 12 MB) are cached after first use: the page asks the worker to keep them once the engine or editor has loaded (so a first visit that never opens the demo does not download them).
- Verified in Chromium and Firefox: after one visit, with `context.setOffline(true)`, `/`, the demo (sample renders, search), `/app` (opens a local PDF, offline banner, search) and `/docs/...` load. WebKit: skipped (Playwright WebKit service workers are unreliable).
- `/app` offline: shows "You're offline — viewing and search work; editing needs a connection to count your free edits"; `beforeEdit` refuses when `navigator.onLine` is false (fail-closed).

## Known Limitations / Follow-up
- Compiled-WASM caching in IndexedDB was not added; the compile is about 100 to 250 ms.
- WebKit perf not recorded.
- The first-render cost is an engine matter (lazy font inflate); a warm-up render of a blank page right after init would move it off the click path.
