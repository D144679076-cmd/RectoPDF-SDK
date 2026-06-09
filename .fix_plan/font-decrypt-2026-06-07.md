# Fix: Encrypted PDF — Embedded Font Streams Not Decrypted (+ Image Wasm Rebuild)

**Date:** 2026-06-07
**Scope:** `pdf-editor-rust-core` — render + editor font-program loading for encrypted PDFs
**Target implementer:** Sonnet

---

## Problem

An encrypted PDF opens and text is readable, but:

1. **Wrong font** — glyphs render in a generic fallback font, not the document's embedded font.
2. **Missing JPEG images** — every image XObject logs `JPEG decode error: Illegal start bytes: XXXX` (the XXXX value differs per image — the bytes reaching the decoder are still ciphertext).

### Why it happens

Encrypted PDFs store every stream as ciphertext. The correct decode order is **decrypt → defilter (unzip)**. The buggy sites call `stream.decode()` / `stream.decode_with_doc()`, which only defilter — they **skip decryption**. So:

- Embedded `FontFile2`/`FontFile3` program → unzip on ciphertext → garbage → `TrueTypeFont::parse` fails → `.ok()` swallows it → renderer falls back to a built-in font (**wrong font**).
- JPEG image → decoder receives ciphertext → `Illegal start bytes`.

The proven-correct path is `PdfDocument::get_stream_data(id)` at [objects.rs:483](../pdf-editor-rust-core/src/parser/objects.rs#L483), which runs `enc.decrypt_stream(id, gen, raw)` then `filters::apply_pipeline`. For **unencrypted** PDFs it returns the same bytes as `decode_with_doc` (no enc handler present), so there is **no regression risk**.

### Current status of each defect

| Defect | Source state | Action needed |
|--------|-------------|---------------|
| Images | **Already fixed in source** ([page_renderer.rs:513](../pdf-editor-rust-core/src/render/page_renderer.rs#L513), call site [interpreter.rs:875](../pdf-editor-rust-core/src/content/interpreter.rs#L875)). Deployed wasm `web-editor/src/pkg/pdf_core_bg.wasm` (18:10) is **older** than the source edits (18:19). | **Just `make wasm`** — no code change. |
| Wrong font | Two decode sites still use the broken `stream.decode()` pattern. | **Edit both, then `make wasm`.** |

---

## Change 1 — Render font loader (the user-visible bug)

**File:** `pdf-editor-rust-core/src/render/page_renderer.rs`
**Function:** `get_ttf_bytes` (around line 686–740)

### Exact current code (end of the function, ~lines 732–740)

```rust
        let ff_ref = desc.get("FontFile2").or_else(|| desc.get("FontFile3"))?;
        let ff_obj = self.doc.resolve(ff_ref).ok()?;
        let stream = match ff_obj {
            PdfObject::Stream(s) => s,
            _ => return None,
        };

        stream.decode().ok()
    }
```

### Replace with

```rust
        let ff_ref = desc.get("FontFile2").or_else(|| desc.get("FontFile3"))?;

        // Encrypted PDFs: the font-program stream is ciphertext on disk and must
        // be decrypted before parsing. `get_stream_data` does decrypt → defilter
        // in the correct order; for unencrypted PDFs it returns the same bytes as
        // `decode_with_doc`, so there is no behaviour change there.
        if let PdfObject::Reference(id, _) = ff_ref {
            if let Ok(data) = self.doc.get_stream_data(*id) {
                return Some(data);
            }
        }

        let ff_obj = self.doc.resolve(ff_ref).ok()?;
        let stream = match ff_obj {
            PdfObject::Stream(s) => s,
            _ => return None,
        };

        stream.decode_with_doc(self.doc).ok()
    }
```

**Notes for implementer:**
- `ff_ref` is the value straight from `desc.get(...)`. For an indirectly-stored FontFile (the normal case) it is `PdfObject::Reference(id, _)`, so the fast decrypt path fires.
- The fallback line changes `stream.decode()` → `stream.decode_with_doc(self.doc)` so inline/edge cases still resolve filter references. Confirm `PdfObject` is already imported in this file (it is — used throughout).

---

## Change 2 — Editor font loader (same defect, edit-text path)

**File:** `pdf-editor-rust-core/src/editor/text_encode.rs`
**Function:** `embedded_truetype_program` (around line 155–190)

### Exact current code (~lines 184–189)

```rust
    let ff = desc.get("FontFile2")?;
    let bytes = match doc.resolve(ff).ok()? {
        PdfObject::Stream(s) => s.decode().ok()?,
        _ => return None,
    };
    TrueTypeFont::parse(&bytes).ok()
}
```

### Replace with

```rust
    let ff = desc.get("FontFile2")?;
    // Encrypted PDFs: decrypt the font-program stream before parsing (decrypt →
    // defilter). `get_stream_data` is a no-op vs. `decode_with_doc` when the file
    // is not encrypted, so this is safe for plain PDFs too.
    if let PdfObject::Reference(id, _) = ff {
        if let Ok(data) = doc.get_stream_data(*id) {
            return TrueTypeFont::parse(&data).ok();
        }
    }
    let bytes = match doc.resolve(ff).ok()? {
        PdfObject::Stream(s) => s.decode_with_doc(doc).ok()?,
        _ => return None,
    };
    TrueTypeFont::parse(&bytes).ok()
}
```

**Notes for implementer:**
- `doc` is the `&PdfDocument` parameter already in scope.
- Confirm `PdfObject` is imported in `text_encode.rs` (it is — used at lines 164–186).

---

## Change 3 — Rebuild wasm (this is what makes images work)

No code change. The image fix already landed in source but never compiled into the deployed bundle.

```bash
cd pdf-editor-rust-core
make wasm
```

This recompiles **all three fixes** (image obj_id path already in source + the two font edits above) into `web-editor/src/pkg/pdf_core_bg.wasm`. The Makefile `wasm` target builds with `--features wasm-render --no-default-features` → output to `../web-editor/src/pkg`.

---

## Verification

### Build / test (from `pdf-editor-rust-core/`)

```bash
cargo fmt --check
cargo clippy -- -D warnings        # must be clean
cargo test                          # expect 296 passed, 2 ignored
cargo build --target wasm32-unknown-unknown
make wasm                           # REQUIRED — updates the deployed bundle
```

Use `rtk` prefix per project convention (`rtk cargo test`, etc.).

### Manual (running app — hard-reload browser to load new wasm)

1. Open the encrypted PDF, enter the correct password.
2. **Text renders in the embedded font** — compare a glyph against the source; it should no longer look like a generic system sans-serif.
3. **JPEG images appear**; the console shows **no** `Illegal start bytes` warnings.
4. Open a plain (unencrypted) PDF → fonts and images render exactly as before (no regression).

### What "fixed" looks like in the console

Before: repeated `image decode error: ... Illegal start bytes: B920` etc.
After: those lines are gone; `[image] xobject name=...` debug lines may remain (they are not errors).

---

## Edge cases / notes

- **CFF / FontFile3 (OTF):** Change 1 covers `FontFile3` too (the `.or_else`). If the CFF parser path has its own separate decode site, grep `FontFile3` again after editing — current grep shows only `page_renderer.rs` and writer code reference it, and the writer is the *embedding* side (not affected).
- **Type1 / FontFile (no number):** not present in this document; `get_ttf_bytes` only looks at FontFile2/3. Out of scope for this fix.
- **Why text was already readable but font wrong:** two different streams. ToUnicode CMap (already fixed) supplies the correct *characters*; FontFile supplies the *glyph shapes*. Char map fixed + glyph source still broken = right letters, wrong font.
- **No new tests strictly required** (behaviour change only triggers under encryption, which needs an encrypted fixture with an embedded font). If `tests/fixtures/encrypted.pdf` has an embedded FontFile2, consider a render-smoke test asserting `get_ttf_bytes` returns `Some`. Otherwise note as a follow-up.

---

## Implementation Report

After the edits + rebuild, write `.doc/font-decrypt-2026-06-07.md` per the project report format (What Was Implemented / Design Decisions / Test Coverage / Known Limitations). Cross-reference `.doc/renderer-decrypt-2026-06-07.md` and explicitly note that the earlier image fix required this wasm rebuild to take effect in the app.
