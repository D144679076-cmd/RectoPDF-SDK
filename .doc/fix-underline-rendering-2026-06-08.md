# fix-underline-rendering — Implementation Report

**Date:** 2026-06-08
**Scope:** Underline / strikethrough rendering after commit (live tile + page preview)

## What Was Implemented

### `src/editor/text_edit_engine.rs`
- `TextEditEngine::apply_style_runs(&mut self, runs: &[StyleRun])` — overwrites per-character styles from a committed run sequence, then resyncs the typing style via the existing `refresh_typing_style`. Clamped to current buffer length.
- Unit test `apply_style_runs_restores_underline` — verifies a fresh engine seeded plain gets `underline=true` applied correctly across all chars.

### `src/wasm/editor.rs`
- `WasmEditor::committed_style_runs: HashMap<usize, Vec<StyleRun>>` — stores per-block committed style runs keyed by block id. Initialized to empty in both `open()` and `open_with_password()` constructors.

### `src/wasm/text_edit.rs`
- **`commit_block_runs_impl` (C1):** After `commit_block_runs`, captures `engine.style_runs()` for the active block and inserts into `committed_style_runs`. Avoids re-entry hazard by collecting into an owned `Vec` before the map insert.
- **`flush_and_cache` (C2):** Moved `cache_committed_streams` call to _before_ the decoration layer draw (while `/Contents` is still a single `Reference`). After `layer.commit` turns `/Contents` into an array, calls `cache_deco_stream` to cache the decoration stream separately. Added an `else` branch that also calls `cache_committed_streams` for the non-dirty path.
- **`cache_deco_stream` (C3, new method):** Reads the last `Reference` in the `/Contents` array, serializes the decoration ops via `build_decoration_ops` + `serialize_operations`, and inserts the bytes into `committed_bytes` under that id. Mirrors the call shapes used in `cache_committed_streams`.
- **`text_edit_open` (C4):** After seeding the engine, looks up `committed_style_runs[block_id]`. If found and the run coverage matches the buffer length, calls `apply_style_runs` to restore underline/strike state. Logs a warning and skips on length mismatch.
- **`text_edit_commit` is_formatted path (C5):** Calls `rebuild_edit_model_doc()` after `flush_and_cache` so that immediate renders pick up the committed text + decoration bytes. Does not advance `text_edit_model_generation` (preserves the required FULL-REBUILD on next `text_edit_enter`).
- **`text_edit_enter` FULL-REBUILD tail (C6):** Calls `committed_style_runs.clear()` after updating `text_edit_blocks`. Block ids are renumbered post-rebuild and the decoration stream is merged into `stream0`, making the old per-id cache stale.
- **`text_edit_exit` (C7):** Calls `committed_style_runs.clear()` to release memory and prevent stale data bleeding into the next open session.

## Design Decisions

- **Cache text stream before deco layer:** `cache_committed_streams` bails on array `/Contents` (by design — it can't resolve a single id). The only window where the text stream id is unambiguous is between `commit_edit_session` and `layer.commit`. Moving the cache call there is the minimal fix without changing `cache_committed_streams` itself.
- **Separate `cache_deco_stream`:** Rather than patching `cache_committed_streams` to handle arrays, we keep the helper focused on the single-ref case and add a narrow new method for the post-deco case. Simpler, lower blast radius.
- **Style-run cache keyed by block id, not by text hash:** Text content doesn't change during a pure-formatting commit, but re-hashing on every open would be unnecessary. The length-guard in C4 gives sufficient safety against misapplication after a concurrent text edit.
- **No `text_edit_model_generation` advance on is_formatted commit (C5):** A multi-run commit changes op counts; the next `text_edit_enter` must do a FULL-REBUILD (which renumbers blocks and merges the deco stream). Advancing the generation would suppress that rebuild. The existing code already did not advance; C5 preserves that behavior.
- **Clear on FULL-REBUILD, not on every enter:** The fast-path `text_edit_enter` leaves block ids and model unchanged, so the style cache remains valid. Only FULL-REBUILD renumbers ids.

## Test Coverage

| Test | File | What it covers |
|------|------|----------------|
| `apply_style_runs_restores_underline` | `text_edit_engine.rs` | Happy path: plain engine, apply underline runs, verify all chars have `underline=true` |

Existing 302 tests all pass. WASM build clean. Clippy clean.

## Known Limitations / Follow-up

- **Reopen across sessions:** `committed_style_runs` lives in `WasmEditor` (in-memory). A full page reload re-creates `WasmEditor` from the PDF bytes, so style runs must be re-derived from the document. At that point a FULL-REBUILD reads the merged decoration stream, so no restoration is needed — the behavior is correct.
- **Same-session length mismatch:** If the committed text is mutated by another path between commit and reopen (unlikely in current flow), the guard falls back to seed style silently. A future improvement could re-derive runs from the committed stream ops instead.
- **Array `/Contents` on first commit of a fresh page:** If `commit_edit_session` ever produces an array rather than a single reference on a page that never had a text stream, `cache_committed_streams` would also bail. This is pre-existing behavior; C2 does not change it.
