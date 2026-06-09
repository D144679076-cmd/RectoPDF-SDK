# Fix: Committed page render still shows flipped underline/strike lines

**Date:** 2026-06-08
**Scope:** `cache_committed_streams` shadows the wrapped page-content stream with unwrapped bytes

## Context / Confirmed Root Cause

The CTM-flip diagnosis was correct, and the live **editor-box tile is now right**. But after
committing, the **full page** still renders the decoration at the flipped position (2 stray lines
near the page bottom) plus the correct line.

The runtime logs are conclusive — two consecutive lines for the **same object id 1181**:

```
[commit_edit_session] residual CTM ... d=-0.750 ... f=792.0   ← page has a top-level flip
[commit_edit_session] PageContent flushed: ... → Reference(1181) (9124 bytes)  ← WRAPPED (q/Q)
[cache_committed_streams] preload stream_id=1181 bytes=9120 page=0             ← UNWRAPPED
```

- `commit_edit_session` (edit_session.rs ~451) now writes the **wrapped** content (`q … Q`,
  9124 bytes) into the new stream object 1181 — my earlier fix.
- `cache_committed_streams` (text_edit.rs ~1480) re-serializes the model's **unwrapped**
  `session.streams[0].ops` (9120 bytes — exactly the missing `q\n` + `Q\n` = 4 bytes) and calls
  `preload_stream(1181, unwrapped)`.
- `get_stream_data` (objects.rs:485) returns the **decode cache first**, so every committed-render
  path reads the unwrapped bytes and the page flip is still active when the appended decoration
  stream runs → decoration mirrored to the page bottom.

Affected render paths (all read `committed_bytes` → `preload_stream`): `WasmEditor::render_page`
(editor.rs:1030 — the authoritative full-page commit render), `render_committed_block_tile`
(text_edit.rs:2158), and `rebuild_edit_model_doc` (text_edit.rs:1308). The **live** editor tile in
`text_edit_render_block` is correct because it builds its own bytes with the wrap (Edit 2) and does
not read this cache.

## Fix — one shared wrap helper, used by both producers

The two places that serialize the page-content stream must produce **identical** bytes. Extract a
single helper and call it from both.

### Edit A — `src/editor/edit_session.rs`
1. Add a `pub(crate)` helper near `commit_edit_session`:
   ```rust
   /// Serialize page-content ops wrapped in a balanced `q … Q` so any layer
   /// appended after them (decoration rects, watermark) starts from the initial
   /// identity CTM instead of inheriting a transform the content left active.
   /// MUST be the single source of committed page-content bytes — both
   /// `commit_edit_session` and the decode-cache preload in
   /// `cache_committed_streams` use it, or the cache would shadow the object
   /// with mismatched bytes.
   pub(crate) fn wrap_page_content_bytes(ops: &[Operation]) -> Vec<u8> {
       let mut wrapped: Vec<Operation> = Vec::with_capacity(ops.len() + 2);
       wrapped.push(Operation { operator: "q".to_owned(), operands: vec![] });
       wrapped.extend(ops.iter().cloned());
       wrapped.push(Operation { operator: "Q".to_owned(), operands: vec![] });
       serialize_operations(&wrapped)
   }
   ```
2. Replace the inline wrap in `commit_edit_session`'s `PageContent` arm (currently lines ~460–501,
   which also contains the temporary residual-CTM diagnostic block) with:
   ```rust
   let new_bytes = wrap_page_content_bytes(&stream.ops);
   ```
   This also **removes the diagnostic** logging block (its job — confirming the flip — is done).

### Edit B — `src/wasm/text_edit.rs`, `cache_committed_streams` (~1480)
Build the cached bytes per-source so PageContent is wrapped identically:
```rust
.map(|s| {
    let raw = match s.source {
        OpStreamSource::PageContent =>
            crate::editor::edit_session::wrap_page_content_bytes(&s.ops),
        OpStreamSource::FormXObject(_) => serialize_operations(&s.ops),
    };
    (s.source.clone(), raw)
})
```
(Form XObjects are not page content and get no decoration layer appended, so they stay unwrapped.)

## Why this is sufficient
- After Edit B, `preload_stream(1181, …)` inserts the **same** wrapped bytes
  `commit_edit_session` wrote to object 1181 → no shadow mismatch → the full-page commit render and
  `rebuild_edit_model_doc` both see identity CTM before the decoration stream → lines land under the
  text, matching the (already-correct) live tile.
- `render_committed_block_tile` benefits automatically (same cache).

## Risk / Edge cases
- **Wrap nesting across repeated commits:** each FULL-REBUILD re-parses `/Contents` (wrapped text +
  deco) into `session.ops`, so a subsequent commit wraps once more → `q q … Q Q`. Balanced and
  visually correct; depth grows by one per commit cycle. Acceptable; note as a known limitation. (Pre-existing with the first wrap fix — not introduced here.)
- **FormXObject path unchanged** — only page content gets the wrap.
- No new deps; `serialize_operations` and `Operation` already in scope in edit_session.rs.

## Verification
1. `cargo fmt && rtk cargo clippy -- -D warnings && rtk cargo test`
2. `make wasm` (rebuild into `web-editor/src/pkg`).
3. Repro: underline + strike "Vietnam: Banking System", commit, click out → **page shows the line
   under the title only; no stray lines at the page bottom**. Live tile already correct.
4. Confirm the `[cache_committed_streams] preload stream_id=1181 bytes=…` now reports the **same**
   byte count as `[commit_edit_session] … (… bytes)` (both wrapped).
5. Remove temporary diagnostic (done in Edit A). Write report `.doc/fix-underline-strike-ctm-2026-06-08.md` (R12).
