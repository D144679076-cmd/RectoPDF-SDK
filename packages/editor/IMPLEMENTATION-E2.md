# @pdf-core/editor — Step E2 Implementation Report (part C1 only so far)

**Date:** 2026-11-25
**Scope:** `text` tool of `<pdf-editor>`: in-place text editing, basic flow (parts A and B: search on Free tier, rotation/MediaBox geometry, are in `HANDOFF-E2.md`). Part C2 (format controls, undo/redo, Vietnamese typing tests) is NOT done.

## What Was Implemented
- `src/tools.ts`: `text` tool registered (group `text`, icon `text`, label "Edit text" / "Sửa chữ"), so it is in the default tool set and removed by `tools="view"`.
- `src/text/keys.ts`: `TextEditApi` (the subset of `PdfEditor` the tool drives), `TextAction`, `actionForKey()` (key to command) and `runAction()` (command to SDK call, returns `text | caret | none`).
- `src/text/input.ts`: `TextInput`, a hidden labelled `<textarea>` for keyboard and IME. Command keys become actions; printable input arrives via `input`; `compositionstart/end` plumbing: keys and `input` events are ignored while composing, the finished text is inserted once from `compositionend` (`insertCompositionText` input events after it are ignored, Safari order).
- `src/text/geo.ts`: block rect/hit test in user space, `xPtsAt` (click to offset along the baseline for `textEditClick`, via `cssToUser`, so it works on rotated pages and MediaBox origins), `tileMatrix`/`tileRect` (canvas transform that places the engine's upright block tile on a rotated page).
- `src/text/layer.ts`: `EditLayer`, per-page overlay: hover outline, preview canvas (white cover + block tile), selection band, caret (CSS blink), edit outline; the hidden textarea lives next to the caret (IME popup placement).
- `src/text/tool.ts`: `TextTool` state machine (idle / hover / editing): lazy `textEditEnter` per page on hover, re-enter before `textEditOpen`, mouse down opens or places the caret, drag selects, double-click selects a word, commit (no-op edits cancel), cancel, `flush()` (commit + `textEditExit`), `reset()`, `relayout()` on zoom, ghost preview until the page repaints after a commit.
- `src/view/text-panel.ts` + `Panel.text`/`showText()`: right panel in text mode: "Text format" header, empty `formatSlot` for C2, hint/warning line, Cancel and Done.
- `element.ts`: tool switch (`applyTool`), `afterTextCommit` (session refresh, render queue cleared, viewport invalidated, `dirty`), `save()` flushes first, doc load/fail/teardown reset the tool, Ctrl+Z is ignored inside a textarea. Moved `PdfEditorErrorCode/Detail` to `errors.ts`, `Stage`/`renderStage` to `view/states.ts`, `parseZoomAttr` to `geometry.ts` (element.ts must stay < 600 lines, now 595).
- `viewport.ts`: `pageEl(i)`, callbacks `onPaint(page)` and `onScale()`.
- i18n EN + VI strings; styles for the layer and panel.

## Design Decisions
- The engine keeps ONE edit model: every commit is followed by `textEditExit()` (flush to the writer pool) and a page re-render, so the next hover/open rebuilds the model. Simple and safe, at the price of a model rebuild per commit.
- A commit is only sent when the text differs from the block's original text; otherwise `textEditCancel()` (no dirty flag, no engine churn).
- `committed:false` (glyphs missing from the font) keeps the block open and shows the missing characters in the panel; Esc discards.
- Marking dirty uses the store directly, not `markDirty()`: that would call `syncUndo()` and could enable Undo, which stays disabled until C2.
- Preview tile placement is computed from the block geometry and the tile pixel size (not from the engine's x/y, which ignore MediaBox origin and rotation), then rotated with a canvas transform; verified with the 4 rotation fixtures (screenshots).
- Mouse events (not pointer events) so `preventDefault` on mousedown keeps focus in the hidden textarea.
- Caret blink is a CSS animation (no timers, respects reduced motion).

## Test Coverage
Vitest (231 tests, 16 files): `text-keys` (key mapping, key to SDK call), `text-input` (typing, paste flattening, Telex-style composition, Safari late input, cancelled composition), `text-geo` (hit test, rotated/origin click mapping, tile matrix per rotation), `text-tool` (27: open, no-op cancel, commit/exit order, Esc, Enter, missing glyphs, keys, IME, drag, double-click, switching blocks/pages, hover, errors, flush, reset, ghost, relayout, clipboard), `element-text` (tool in defaults, panel swap, Done/Cancel/Esc, save flush order, undo not triggered, leaving tool exits, reload resets, panel/helper units).
Playwright (real UI only, 3 browsers): `e2e/tests/text-edit.spec.ts` (17 per browser): replace line + Done + save + reopen + search (new found, old not), Esc, Cancel button, Enter, key editing, click outside, page 2, two pages in one session, save while open, switching tool, panel, hover outline, 4 rotated/origin pages (live and saved screenshots + search hit position), Vietnamese fixture smoke. a11y: axe in the text tool idle and editing. Updated: tab order (Edit text after Select), tool-count tests.
Replacement text is typed after Ctrl+A: the fixtures' engine metrics are not accurate enough for sub-word click precision (see limitations).

## Known Limitations / Follow-up
- See `.fix_plan/known-limitations-2026-11-24.md` E2-1..E2-4: block coordinates of the Chromium-printed Vietnamese fixtures are outside the page (engine), preview cover narrower than the original on unembedded Helvetica, `Việt` search error, no live IME preview.
- Free-tier saves add a watermark (all edit tests run with the harness Pro key).
- Not in C1: font/size/colour/alignment/B-I-U-S controls, undo/redo, multi-line/paragraph editing, deleting a whole block via keyboard when not editing.
