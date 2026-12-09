# Text edit overlay bounds — Implementation Report

**Date:** 2026-12-10
**Scope:** `packages/editor` text tool geometry (`src/text/geo.ts`, `src/text/layer.ts`, `src/text/tool.ts`), editor e2e, docs `/app` and demo e2e

## What Was Implemented
- `geo.ts`
  - `pageFontSize(block)` returns `fontSizePage ?? fontSize`.
  - `LineMetrics` + `defaultMetrics(block)`; `blockRect` accepts engine ascent/descent in page points.
  - `tileMatrix`/`tileRect` size the pad from the page-space font size and place the tile from the engine descent.
- `layer.ts`
  - `PaintModel` now carries the open block's `ascent`/`descent`.
  - Cover, outline, selection and caret use the engine metrics; caret insets scale with the page-space font size.
  - Tile cover/matrix use the same descent as the engine tile.
- `tool.ts`
  - Passes `EditState.ascent`/`descent` to the paint model.
- Tests
  - `text-geo.test.ts`: scaled block (`Tf 20` + `Tm 0.5`), explicit metrics, scaled hit-test, tile matrix/rect.
  - `text-tool.test.ts`: outline uses page font size; open box uses engine line metrics.
  - New `e2e/tests/text-geometry.spec.ts`: both directions of `Tf`/`Tm` scaling plus the Vietnamese fixture.
  - `docs/e2e/app.spec.ts`: real text edit through `/app` with a quota claim against `QUOTA_STUB`.
  - `docs/e2e/editor-demo.spec.ts`: asserts the landing demo is deliberately read-only (`tools="view"`, no text tool).
- Tracker: E2-9 (this bug) and test-gap notes for E2-5, E2-6, E2-7, E2-8, JS8, G8-3.

## Design Decisions
- Use the engine's `EditState.ascent`/`descent` for an open block instead of guessing from `Tf`. They are already page-space points and match the preview tile, so no engine/WASM API change was needed.
- Keep the 0.85/0.3 em constants only as a fallback for hover outlines, where no open-block state exists; multiply them by `fontSizePage`, never the raw `Tf` operand.
- Use the same descent for the tile matrix, tile cover and caret so the live preview cannot shift vertically relative to the edit chrome.
- The `/app` test overrides only `quotaUrl` (to the local stub) and keeps the deployed key, so it exercises the real page path; it also counts `/quota/claim` requests.
- The demo test asserts the current read-only contract instead of changing the landing page: the editable surface is `/app`.

## Test Coverage
- `text-geo.test.ts` — page-space sizing, engine metrics, scaled hit-testing, tile placement (happy path).
- `text-tool.test.ts` — edit chrome uses engine metrics; scaled hover uses page-space size.
- `text-geometry.spec.ts` (Chromium) — search hit vs box/caret height for `Tf 20 × Tm 0.5`, `Tf 10 × Tm 2`, and `vi/tieng-viet.pdf`.
- `app.spec.ts` — open a text block, claim one free edit, show the remaining count, cancel cleanly.
- `editor-demo.spec.ts` — landing editor is `tools="view"` with no text tool.

## Verification
- `npx vitest run` — 382 tests, 22 files passed.
- `npx tsc --noEmit` — clean.
- Editor e2e (Chromium, test-key WASM): 138 passed.
- Docs e2e (Chromium): 15 passed.

## Known Limitations / Follow-up
- Hover outline still uses the 0.85/0.3 fallback; it is close but not the font's exact metrics. Opening the block uses the exact engine values.
- For a formatted run larger than the original block, the tile's left pad is based on the block's page font size, not the largest run size. Vertical geometry is exact; the horizontal tile shift can differ by a few points during a size change.
- E2-5 (substitute-glyph preview), E2-6 (Bold state after reopen), JS8 (form JS wiring) and G8-3 (quota gate for Annotate/Forms/Redact) remain open and are recorded with their test gaps.
