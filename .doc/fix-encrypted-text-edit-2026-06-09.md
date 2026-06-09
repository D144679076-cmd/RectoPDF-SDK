# fix-encrypted-text-edit — Implementation Report

**Date:** 2026-06-09
**Scope:** Encrypted PDF text edit entry (`edit_session`, `text_editor`)

## What Was Implemented

- `src/editor/edit_session.rs` — replaced `decode_page_contents` to use `doc.get_stream_data(id)` for Reference streams instead of `s.decode()` on the raw (still-encrypted) stream bytes.
- `src/editor/text_editor.rs` — same fix applied to the copy of `decode_page_contents` in the legacy frame path.
- `web-editor/src/stores/usePdfStore.ts` — added `console.error` to the previously silent `catch {}` in `enterTextEdit` so WASM errors surface in the browser console.
- `tests/real_pdf.rs` — added `aes256_encrypted_pdf_build_edit_session_succeeds` regression test gated on `crypto,writer` features.
- `src/license/mod.rs` — fixed a pre-existing missing `fn expired_key_is_rejected()` declaration that prevented the crate from compiling.

## Design Decisions

- **`doc.get_stream_data(id)` instead of `s.decode()`**: `get_stream_data` follows the decrypt → decompress → cache pattern already used everywhere else in the codebase (`page::Page::decode_contents`, object-stream loader). `s.decode()` only applies filter pipelines to whatever bytes are in `raw_data` — on an encrypted PDF those bytes are still ciphertext, so FlateDecode fails immediately.
- **No changes to the encryption or caching architecture**: the `decoded_stream_cache` already holds decrypted+decompressed bytes in memory; re-encryption only happens at `save()` time. The fix is purely a call-site correction.
- **Both copies fixed**: `edit_session.rs` is the primary path (called by `text_edit_enter`); `text_editor.rs` is the legacy Phase-1 path. Both had the same bug.
- **`cfg(all(feature = "crypto", feature = "writer"))`** on the new test because `editor` is gated behind `writer`, and the fixture requires `crypto`.

## Test Coverage

- `aes256_encrypted_pdf_build_edit_session_succeeds` (real_pdf.rs) — opens `encrypted_aes256.pdf` with password `"test"`, calls `build_edit_session(&doc, 0)`, asserts `Ok`. Directly catches any regression of the decrypt-before-decompress invariant.

## Known Limitations / Follow-up

- The `encrypted_aes256.pdf` fixture is a single-page document. A multi-page encrypted fixture would give broader coverage (pages whose `/Contents` is an array of references).
- The legacy `decode_page_contents` in `text_editor.rs` is only reachable via `enter_edit_mode` / `commit_text_edit` (Phase-1 path). These are superseded by the Word-style engine but not yet removed.
