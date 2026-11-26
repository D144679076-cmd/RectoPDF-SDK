# Editor fixes (W2) — Implementation Report

**Date:** 2026-11-27
**Scope:** `<pdf-editor>` undo/redo state, `V` shortcut, engine-load error, signature panel

## What Was Implemented
- `afterTextCommit` now calls `syncUndo()`, so Undo enables after a text commit. Undo/redo/commit also reset the cached search (`resetSearch()`), otherwise repeating the same query after Undo returned stale matches.
- `ToolDef.shortcut` (`select` = `v`); `onKey` handles plain single-key tool shortcuts outside text fields, without Shift/Ctrl/Alt, only for enabled tools.
- New error code `engine` (WASM download/instantiate failure) with `errorEngine` in en + vi, instead of `parse` ("file is damaged").
- Document panel lists each signature as `<signer>: Integrity OK | Integrity check failed` (`doc-signature` test id), en + vi.

## Design Decisions
- Search is cleared (not recomputed) after a mutation: the next Enter re-searches the live document.
- Only Select advertises a shortcut; the Text tool tooltip never did, so no `T` key was added.

## Test Coverage
- Unit: element-text (Undo enabled after commit, click Undo, Redo enabled), element-interaction (V with/without modifiers, in field, disabled tool), element.test (engine code + en/vi message), chrome.test (signer list).
- e2e (real UI): text-edit.spec (edit, Undo restores via search, Redo; V shortcut), engine-error.spec (bad `wasm-url`), signing.spec (sign/download/reopen/tamper).

## Known Limitations / Follow-up
- `<pdf-editor>` has no Sign UI; the panel only verifies.
- A tool switch via V during an active text edit uses the existing tool-change path.
