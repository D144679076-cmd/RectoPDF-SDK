# Handoff to Part C2 (E2: text formatting + undo/redo)

Parts A, B and C1 are done and committed. C1 (basic in-place text editing) is described in the section "Part C1 (done)" below and in `IMPLEMENTATION-E2.md`. Part C2 (see `PLAN/editor-ui-package-plan-2026-11-24.md`) is NOT started.

## Done

| Part | Repo | Commit | What |
|---|---|---|---|
| A | engine submodule | `551d032` | Text search (all four search fns, WASM `search_text`/`search_text_regex`) is Free tier. `tests/search_free_tier.rs` runs without `cfg(test)` and without a license. CHANGELOG updated. |
| A | parent | `5c6253f` | Editor: unit test message, Playwright "search works on the Free tier" (`?free=1`), manual checklist, docs/guide/concepts.md, known-limitations E1-2 resolved, submodule bump. |
| B | engine submodule | `0b88af3` | Engine rendering fixes: `/Rotate` 90/270 produced a wrong-sized canvas with content clipped away; 180 text was drawn unrotated; vertical/RTL glyph advances drifted; non-zero MediaBox origin shifted glyphs. New `WasmDocument::page_geometry(i) -> [x1,y1,x2,y2,rotate]`. Tests `tests/render_rotation.rs` (5), fixture `tests/fixtures/rotated-pages.pdf`. Also commits `tests/fixtures/vi/` (Vietnamese PDFs + ATTRIBUTION.md; verified NOT in `cargo package --list`). |
| B | parent | `9fc75ae` | SDK `PdfDocument.pageGeometry()` + `PageGeometry` type; editor `geometry.ts` (`PageDims.box/rotate`, `dimsFromGeometry`, `userToDisplay`, `displayToUser`, `cssToUser`, rotation/origin-aware `pdfRectToPageCss`), `session.ts` uses it; `e2e/fixtures/rotated-pages.pdf` + `scripts/gen-rotation-fixtures.mjs`; `e2e/tests/rotation.spec.ts`; helpers `localFixture()`, `viFixture()`; submodule bump. |

Engine gates at `0b88af3`: fmt --check ok, clippy -D warnings ok (no features and `render,ua,forms,signatures,search,crypto,trust-roots`), `cargo test` 515 passed (no features) / 1305 passed (combo), wasm32 build ok. (`cargo clippy --tests` has pre-existing warnings in license/signatures, untouched.)

Test counts now: editor Vitest 167 passed (11 files), coverage 98.6% lines; Playwright 44 tests x 3 browsers = 132 passed (E1 38 + search-on-Free 0 net (replaced one) + rotation 6); bundle 66.8 KB raw / 19.5 KB gzip; `npm run lint:e2e` clean; SDK vitest 29 passed.

## Part C1 (done)

Commits: `02d7619` (text tool, panel, unit tests), `e8b577c` (Playwright suite, baselines, checklist, `IMPLEMENTATION-E2.md`, known-limitations E2-1..4). Handoff commit follows them.

Where things are (all under `src/`): `text/keys.ts` (`TextEditApi`, `actionForKey`, `runAction`), `text/input.ts` (hidden textarea + IME), `text/geo.ts` (hit/click/tile math, rotation aware), `text/layer.ts` (per-page overlay), `text/tool.ts` (`TextTool`, the state machine; `TextHost` is what element.ts provides), `view/text-panel.ts` (`TextPanel`, has an empty `formatSlot`), `Panel.text/showText()`, `element.ts` (`applyTool`, `afterTextCommit`, `save()` flushes).

State at the end of C1: Vitest 231 (16 files), coverage 98.6% lines / 90.8% branches; Playwright 62 tests x 3 browsers = 186 passed (E1 44 + text-edit 17 + a11y text tool 1); bundle 90.9 KB raw / 25.9 KB gzip (limit 50); `npm run lint:e2e` clean; element.ts is 595 lines (limit 600: move code out before adding more).

Gotchas learned in C1:
- `[data-tool]` is the toolbar-button selector (tests count it): the root uses `data-active-tool`.
- Engine edit model is single: every commit is followed by `textEditExit()` + page re-render (see `TextTool.commit`). Entering another page while a model is dirty would DROP its edits; the tool always exits first.
- Undo/redo are still disabled: after a text commit I set `dirty` directly instead of `markDirty()` (which calls `syncUndo()`). Ctrl+Z inside the textarea is ignored by `onKey`. C2 must check whether the engine `undo()` reverts a committed (exited) text edit, else use the web-editor snapshot approach (`history.pushSnapshot(save())`).
- The preview tile: engine x/y are unreliable for rotated/origin pages, so the placement is computed in `geo.tileMatrix` from block geometry; tile is opaque white. Verified visually for R90/R180/R270/origin (snapshots `textedit-live-*`).
- Preview width/cover are off on unembedded fonts (E2-2) and block coordinates are wrong for the Chromium-printed vi fixtures (E2-1): `tieng-viet.pdf` has 17 pages (not 8), blocks have y ~ 2663 on an 842 pt page. Vietnamese tests with these files need an engine fix first, or a different fixture (generate one with an embedded TrueType font via a script, record in ATTRIBUTION.md).
- Search of `Việt` (with diacritics) on `tieng-viet.pdf` gives "Search unavailable" (E2-3); ASCII works.
- Playwright: put the env in a script (shell state does not persist between tool calls): `LD_LIBRARY_PATH=$HOME/.cache/pdfe-pw-libs/root/usr/lib/x86_64-linux-gnu:$HOME/.cache/pdfe-pw-libs/root/usr/lib PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1 node_modules/.bin/playwright test ...`; `npx tsc` is intercepted by rtk, use `node_modules/.bin/tsc`. A full 3-browser run takes ~3.5 min (run in background). New screenshot baselines: the first run writes them and fails, the second passes; LOOK at them.
- e2e helpers: `ed.useTextTool()`, `ed.dblclickHit(query, nth)` (real mouse on a search hit, clears the highlight), `ed.textInput/doneButton/cancelButton/textMessage`. Replacement text is typed after `Control+A` because fixture metrics are not accurate enough for word-precise clicks.

What C2 must do:
1. Format bar/panel controls in `TextPanel.formatSlot`: font family, size, colour, alignment, B/I/U/S via `textEditSetFont/Size/Align/ApplyColor/ToggleBold|Italic|Underline|Strike`. Track the format tick like web-editor `formatTickAtOpen`: the no-op check in `TextTool.commit` compares only text, so a pure format change would be discarded as "unchanged" and must be detected. Re-raster key in `repaint` must include the format version; box height should use the largest run font (state `ascent/descent` are in the WASM JSON but dropped by `textEditState()` in the SDK: add them).
2. Undo/redo: enable the toolbar buttons, decide engine undo vs byte snapshots (see gotcha 7), Ctrl+Z/Y while editing a block (undo within the block vs document).
3. Vietnamese: Telex/VNI typing tests (diacritics `ế ệ ư ơ`, composed via real keyboard events in Playwright: Chromium supports `page.keyboard.insertText` only as non-IME input, so test composition at the unit level and use `insertText` for the committed result), check `missing` message for glyphs absent from the embedded subset, and fix or replace the vi fixtures (E2-1).
4. Bold visual snapshot (toggle bold, screenshot of the live preview and the saved result).
5. Optional: IME live preview (E2-4), whole-block deletion shortcut, re-use of the model across commits (avoid exit-per-commit).

## Running tests

```bash
# Rebuild WASM after ANY engine change (pdf-editor-rust-core/pkg is what the harness loads)
cd pdf-editor-rust-core && make wasm-sdk-no-js          # ~1.5 min
# If SDK types changed: cd packages/sdk && npm run build   (editor `npm run build` type-checks against packages/sdk/dist)

# Unit
cd packages/editor && npx vitest run            # or: npx vitest run --coverage
npx tsc --noEmit && npm run build && npm run size && npm run lint:e2e

# Playwright (real WASM). Browser libs live in ~/.cache/pdfe-pw-libs:
export LD_LIBRARY_PATH=$HOME/.cache/pdfe-pw-libs/root/usr/lib/x86_64-linux-gnu:$HOME/.cache/pdfe-pw-libs/root/usr/lib
export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1     # needed for webkit
cd packages/editor && npx playwright test --reporter=dot           # all 3 browsers
npx playwright test e2e/tests/rotation.spec.ts --update-snapshots  # NOTE: tiny diffs (<3%) are NOT rewritten;
#   delete the old e2e/__screenshots__/*/<name>.png first when a rendering change is subtle.
```
Prefix with `rtk`. Note `rtk cargo test` swallows `--nocapture` output; use `rtk proxy cargo test ... -- --nocapture` when debugging.

## Text-edit API and port sources

- SDK: `packages/sdk/src/editor.ts` — `textEditEnter(page)` -> blocks (`id,text,x,y,width,fontSize,fontName,fontKey,frameIds`; x/y are USER-SPACE baseline coordinates incl. MediaBox origin, unrotated), `textEditOpen/Cancel/Commit/Exit/State`, `textEditInsert/Backspace/DeleteForward/DeleteAll/Move/Home/End/Click/SelectAll/SelectWord/Text`, `textEditSetFont/Size/Align/ApplyColor/ToggleBold|Italic|Underline|Strike`, `textEditRenderBlock(id, scale)` (RGBA tile + x,y in device px), `undo/redo/canUndo/canRedo`. `text_edit_frame_ids` has no SDK wrapper yet (blocks already carry `frameIds`).
- Port from `web-editor/src/components/AnnotationOverlay.vue` (key handling ~L750-880, hidden input + `compositionend` ~L175/L880-910, open/commit ~L710-1190, glyph-layer/compose/caret ~L520-700, drag-select ~L985-1030) and `web-editor/src/stores/usePdfStore.ts` (`enterTextEdit` L610, formatting wrappers L650-690, `textEditCommit` L845, undo/redo L280-310).

## Gotchas found

1. **Coordinates**: blocks/search bounds are raw user space. Map with `userToDisplay(page, x, y)` / `cssToUser` (geometry.ts) — never assume origin (0,0) or rotation 0. A click maps to `textEditClick(xPts)` where xPts is the x offset along the block baseline in PDF points; for rotated pages the baseline direction is rotated, so project the click onto the block axis (the web-editor never handled rotation; this is new work). `textEditRenderBlock` tiles are in unrotated page-pixel space: verify with the rotated fixture whether they must be rotated when composited.
2. **Save must flush**: call `textEditExit()` before `save()` (web-editor logs this as a known diagnostic: otherwise the in-memory edit is not in the writer pool).
3. **Re-enter before open**: the WASM keeps ONE edit model; call `textEditEnter(page)` right before `textEditOpen` (web-editor `reenterForPage`). Editing is scoped to the current page; commit the active block before changing page.
4. **Commit no-op**: if text and format tick are unchanged, `textEditCancel()` instead of commit (avoids dirtying the doc). `textEditCommit` returns `{committed, missing}`; `missing` = glyphs not in the embedded font — show a message.
5. **Preview**: the render tile is opaque white; draw a white cover over the original text, then the tile, then selection (translucent, ON TOP) and caret. Re-raster only when text/format/scale changes (cache key), selection/caret moves just recompose. Blink caret ~530 ms.
6. **IME**: hidden textarea; ignore `input` while `isComposing`, insert on `compositionend` (`e.data`), clear the textarea.
7. **Undo/redo**: the web-editor keeps its own byte-snapshot history (`history.pushSnapshot(editor.save())` before commit, restore by reopening). The SDK `undo()/redo()` are engine-level; check that a committed text edit is undoable there before relying on it, otherwise snapshot like the web-editor.
8. **Free tier save adds a watermark** (editor.rs `watermarked`); the default harness injects a Pro key (disable with `?free=1`), so edit/save tests run licensed.
9. Test PDF `rotated-pages.pdf` uses unembedded Helvetica without /Widths, so glyph spacing looks wide; positions/orientation are right. Search bounds for multi-word queries are unreliable (E1-1; "Hello" gives [40,140,160,164] on every page), so rotation specs search for "Hello".
10. e2e rule: only real UI gestures (ESLint bans `evaluate`, component API etc.). No click->PDF hook exists; test text-edit placement via screenshots / search after save+reopen.

## Fixtures

- `packages/editor/e2e/fixtures/rotated-pages.pdf` (6 pages: R0, R90, R180, R270, O0 origin 100,50, O90; each "Hello <tag>", red square at user lower-left, blue at upper-right; regenerate with `node scripts/gen-rotation-fixtures.mjs`). Same file in `pdf-editor-rust-core/tests/fixtures/`. Helper `localFixture('rotated-pages.pdf')`.
- Vietnamese: `pdf-editor-rust-core/tests/fixtures/vi/tieng-viet.pdf` (17 pages), `truyen-kieu.pdf` ( embedded TrueType + ToUnicode, CC BY-SA, ATTRIBUTION.md alongside). Helper `viFixture('tieng-viet.pdf')`. Not yet opened by any test: check which words are editable blocks and that typed diacritics exist in the embedded subset (`missing` result).
- Engine fixtures via `fixture('multipage.pdf')` (3 pages, "Page 1..3"), `minimal.pdf`, `encrypted_aes256.pdf`, `Unit_1.pdf` (23 pages), `text_rtl.pdf`.

## Known issues / not done

- Part C2 (format controls `text-props`, undo/redo, Vietnamese typing tests, bold snapshot). C1 items (text tool, i18n, unit + Playwright suites, checklist, IMPLEMENTATION-E2.md, default tools) are done.
- Visual baselines generated locally on WSL (E1-5); engine text bounds E1-3/E1-1 unchanged.
- The engine test-license secret is the placeholder default; harness key matches it.
- `packages/sdk/node_modules/.vite/vitest/results.json` and `.fix_plan/pades-*.md`, `.fix_plan/small-fixes-*.md` are not mine; left untouched/unstaged.
