# Handoff E4 (page tools + Sign UI)

Done: page tools (rotate, delete+confirm, move by drag/buttons/Alt+Arrow, extract, multi-select), Sign tool (key+cert files, reason, location, draw rect or invisible), tier gating from `currentLicenseTier()`, en+vi, docs. Engine (submodule): page ops now record undo checkpoints, `page_count` reflects pending edits, visible signature appearance (`src/signatures/appearance.rs`).

Not done: insert pages from another PDF (engine has no insert-into-open-editor API; MergeBuilder only builds new files); PKCS#12 (SDK has no support); engine page renderer draws no annotations, so the signature box is only checked in file bytes.

Open: `src/element.ts` is ~760 lines (R4 split at 600): move zoom or load code out. Extract of non-contiguous selections deletes other pages from a scratch editor. Run `scripts/full-gate.sh` for final confirmation; implementation report `.doc/editor-e4-2026-11-28.md` if missing.

Tests: `cd packages/editor && npx vitest run --coverage`; Playwright with `LD_LIBRARY_PATH=$HOME/.cache/pdfe-pw-libs/root/usr/lib/x86_64-linux-gnu PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1 node_modules/.bin/playwright test --project=chromium --project=webkit --workers=3` (firefox `--workers=1`). Needs wasm built with `LICENSE_TEST=1` (see scripts/full-gate.sh).
