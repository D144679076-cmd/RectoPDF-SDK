# Handoff to Part C (E2: in-place text editing + undo/redo)

Parts A and B are done and committed. Part C (see the original task / `PLAN/editor-ui-package-plan-2026-11-24.md`) is NOT started.

## Done

| Part | Repo | Commit | What |
|---|---|---|---|
| A | engine submodule | `551d032` | Text search (all four search fns, WASM `search_text`/`search_text_regex`) is Free tier. `tests/search_free_tier.rs` runs without `cfg(test)` and without a license. CHANGELOG updated. |
| A | parent | `5c6253f` | Editor: unit test message, Playwright "search works on the Free tier" (`?free=1`), manual checklist, docs/guide/concepts.md, known-limitations E1-2 resolved, submodule bump. |
| B | engine submodule | `0b88af3` | Engine rendering fixes: `/Rotate` 90/270 produced a wrong-sized canvas with content clipped away; 180 text was drawn unrotated; vertical/RTL glyph advances drifted; non-zero MediaBox origin shifted glyphs. New `WasmDocument::page_geometry(i) -> [x1,y1,x2,y2,rotate]`. Tests `tests/render_rotation.rs` (5), fixture `tests/fixtures/rotated-pages.pdf`. Also commits `tests/fixtures/vi/` (Vietnamese PDFs + ATTRIBUTION.md; verified NOT in `cargo package --list`). |
| B | parent | see `git log` (the commit that adds this file) | SDK `PdfDocument.pageGeometry()` + `PageGeometry` type; editor `geometry.ts` (`PageDims.box/rotate`, `dimsFromGeometry`, `userToDisplay`, `displayToUser`, `cssToUser`, rotation/origin-aware `pdfRectToPageCss`), `session.ts` uses it; `e2e/fixtures/rotated-pages.pdf` + `scripts/gen-rotation-fixtures.mjs`; `e2e/tests/rotation.spec.ts`; helpers `localFixture()`, `viFixture()`; submodule bump. |

Engine gates at `0b88af3`: fmt --check ok, clippy -D warnings ok (no features and `render,ua,forms,signatures,search,crypto,trust-roots`), `cargo test` 515 passed (no features) / 1305 passed (combo), wasm32 build ok. (`cargo clippy --tests` has pre-existing warnings in license/signatures, untouched.)

Test counts now: editor Vitest 167 passed (11 files), coverage 98.6% lines; Playwright 44 tests x 3 browsers = 132 passed (E1 38 + search-on-Free 0 net (replaced one) + rotation 6); bundle 66.8 KB raw / 19.5 KB gzip; `npm run lint:e2e` clean; SDK vitest 29 passed.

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
- Vietnamese: `pdf-editor-rust-core/tests/fixtures/vi/tieng-viet.pdf`, `truyen-kieu.pdf` (8 pages each, embedded TrueType + ToUnicode, CC BY-SA, ATTRIBUTION.md alongside). Helper `viFixture('tieng-viet.pdf')`. Not yet opened by any test: check which words are editable blocks and that typed diacritics exist in the embedded subset (`missing` result).
- Engine fixtures via `fixture('multipage.pdf')` (3 pages, "Page 1..3"), `minimal.pdf`, `encrypted_aes256.pdf`, `Unit_1.pdf` (23 pages), `text_rtl.pdf`.

## Known issues / not done

- Part C entirely (text tool, text-edit.ts, text-props.ts, i18n, unit + Playwright suites, manual-checklist E2 section, IMPLEMENTATION-E2.md, default `tools` including `text`).
- Visual baselines generated locally on WSL (E1-5); engine text bounds E1-3/E1-1 unchanged.
- The engine test-license secret is the placeholder default; harness key matches it.
- `packages/sdk/node_modules/.vite/vitest/results.json` and `.fix_plan/pades-*.md`, `.fix_plan/small-fixes-*.md` are not mine; left untouched/unstaged.
