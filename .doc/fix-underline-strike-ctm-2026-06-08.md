# fix-underline-strike-ctm — Implementation Report

**Date:** 2026-06-08
**Scope:** Underline / strikethrough decoration mis-placed on the committed page render (CTM double-transform + decode-cache shadow)

## Problem

A page whose content stream leaves a non-identity CTM active (here a top-level flip
`cm`: residual CTM `a=0.75 b=0 c=0 d=-0.75 e=0 f=792`) caused committed underline/strike
rects — emitted in a *separate appended* `/Contents` stream — to inherit that flip and
render mirrored toward the page bottom (two stray lines) instead of under the title.

Two distinct defects, fixed in two stages:

1. **CTM not reset before appended layers.** The appended decoration stream ran under the
   page's residual CTM. Fixed by wrapping page content in a balanced `q … Q` so appended
   layers start at identity CTM. (Live editor tile: `text_edit_render_block` wraps its kept
   text ops the same way — already in place and confirmed correct by the user.)

2. **Decode-cache shadow (this report's core fix).** `commit_edit_session` wrote the
   **wrapped** bytes to the new `/Contents` stream object, but `cache_committed_streams`
   re-serialized the model's **unwrapped** `session.streams[0].ops` and called
   `preload_stream(same_id, unwrapped)`. Since `PdfDocument::get_stream_data` returns the
   decode cache first, every committed-render path (`WasmEditor::render_page`,
   `render_committed_block_tile`, `rebuild_edit_model_doc`) read the unwrapped bytes — so the
   flip was still active when the decoration stream ran. Confirmed by two runtime logs for the
   same id 1181: `flushed … (9124 bytes)` (wrapped) vs `preload stream_id=1181 bytes=9120`
   (unwrapped — exactly the missing `q\n`+`Q\n`).

## What Was Implemented

### `src/editor/edit_session.rs`
- **`wrap_page_content_bytes(ops: &[Operation]) -> Vec<u8>`** (`pub(crate)`): the single source
  of committed page-content bytes — serializes ops wrapped in balanced `q … Q`.
- `commit_edit_session` `PageContent` arm now calls `wrap_page_content_bytes(&stream.ops)`
  instead of an inline wrap. Removed the temporary residual-CTM diagnostic block (its purpose —
  confirming the flip — was served; logs showed `d=-0.750`).

### `src/wasm/text_edit.rs`
- `cache_committed_streams` now serializes each stream per-source: `PageContent` →
  `wrap_page_content_bytes(&s.ops)`, `FormXObject` → `serialize_operations(&s.ops)` (unchanged).
  The preload now stores the **same** wrapped bytes the flushed object holds → no shadow mismatch.

## Design Decisions

- **One shared helper, not two inline wraps.** The producer (`commit_edit_session`) and the
  decode-cache preload (`cache_committed_streams`) must emit byte-identical content because the
  cache shadows the object by id. A single `pub(crate)` helper makes drift impossible; the prior
  bug existed precisely because only one of the two sites was wrapped.
- **FormXObjects left unwrapped.** They are not page content and get no appended decoration
  layer, so wrapping them would be inert churn.
- **Wrap, not CTM-inverse.** Balancing with `q/Q` needs no `Matrix::inverse` (absent from the
  `Matrix` API) and is robust for the common case of a single unbalanced top-level transform.

## Test Coverage

- Existing 302 tests pass; clippy clean; native + wasm build clean.
- No new unit test: the defect is a cross-function byte-identity invariant between
  `commit_edit_session` and `cache_committed_streams`, exercised only through the full WASM
  commit→render pipeline. Verified manually in the web editor (see below) and via the matching
  byte counts in the two `[commit_edit_session]` / `[cache_committed_streams]` logs.

## Known Limitations / Follow-up

- **Wrap nesting across repeated commits.** Each FULL-REBUILD re-parses `/Contents` (wrapped
  text + deco) back into `session.ops`; a subsequent commit wraps once more → `q q … Q Q`. The
  nesting is balanced and visually correct, but `q/Q` depth grows by one per commit cycle of the
  same page. If this ever matters (huge edit histories), strip a leading balanced `q…Q` before
  re-wrapping, or track a "already wrapped" marker.
- **Genuinely unbalanced malformed content** (extra stray `Q`) is not normalized by the wrap; a
  full CTM-inverse approach would be needed, deferred as out-of-scope.
