# Handoff after C2

Done and committed: format panel, undo/redo, IME preview, Match accents, delayed loaders (see `.doc/editor-c2-2026-11-27.md`).

Open:
1. WASM download progress and compile phase (SDK change), searching progress + cancel with chunked per-page search (SDK/engine API), worker rendering for smoothness.
2. `docs/docs/guide/pdf-editor.md` has uncommitted C2 edits (format panel, undo, Match accents, IME); commit it once the docs restructuring is committed.
3. Engine gaps E2-5..E2-7 in `.fix_plan/known-limitations-2026-11-24.md`.
4. `src/element.ts` is 643 lines: move search or zoom code out.

Test commands: `cd packages/editor && npx vitest run --coverage`; Playwright env `LD_LIBRARY_PATH=$HOME/.cache/pdfe-pw-libs/root/usr/lib/x86_64-linux-gnu PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1 node_modules/.bin/playwright test --project=chromium --workers=3` (firefox `--workers=1`). New baselines need a second run; look at them.
