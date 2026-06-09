# Fix: Encrypted PDF — Stream Decryption in Renderer

## Context

After the ObjStm decrypt fix, encrypted PDFs now open (password dialog works, page count is correct) but the content renders incorrectly:
1. **Garbled text** — every character is shifted by 29 positions (e.g. `8QLYHUVLW\1DPH` instead of `UniversityName`). Root cause: the ToUnicode CMap stream is decrypted without the encryption step, so the CMap can't be parsed and the renderer falls back to displaying raw CID values directly as Unicode code points.
2. **Missing images** — every JPEG XObject throws `JPEG decode error: Illegal start bytes: XXXX`. Root cause: image streams are passed to the JPEG decoder before being decrypted, so the decoder sees random ciphertext bytes instead of the JPEG SOI marker (0xFF 0xD8).

Both bugs share the same pattern: **`stream.decode()` or `stream.decode_with_doc(doc)` is called on an encrypted stream without first calling `enc.decrypt_stream()`**. The correct path is `PdfDocument::get_stream_data(id)` which handles decrypt → filter in the right order.

---

## Bug 1 — ToUnicode CMap not decrypted

**File: `pdf-editor-rust-core/src/content/interpreter.rs` (~line 1179–1186)**

Current code resolves the ToUnicode reference THEN calls `s.decode()` on the resolved stream — but `decode()` skips decryption:

```rust
// CURRENT (broken for encrypted PDFs):
let cmap = font_obj
    .get("ToUnicode")
    .and_then(|r| doc.resolve(r).ok())           // loses the reference ID
    .and_then(|obj| match obj {
        PdfObject::Stream(s) => s.decode().ok(),  // no decrypt!
        _ => None,
    })
    .and_then(|bytes| CMap::parse(&bytes).ok());
```

**Fix:** Check if it's a reference BEFORE resolving, and call `doc.get_stream_data(id)` (which decrypts first):

```rust
// FIXED:
let cmap = font_obj
    .get("ToUnicode")
    .and_then(|r| match r {
        PdfObject::Reference(id, _) => doc.get_stream_data(*id).ok(),  // decrypt → filter
        PdfObject::Stream(s) => s.decode().ok(),  // inline stream (rare) — keep as-is
        _ => None,
    })
    .and_then(|bytes| CMap::parse(&bytes).ok());
```

---

## Bug 2 — Image XObject streams not decrypted

**Files: `pdf-editor-rust-core/src/content/interpreter.rs` + `src/render/page_renderer.rs`**

The object ID (`obj_num`) is already computed at interpreter.rs ~line 850 when handling the `Do` operator, but it is passed to `handle_do_form` and NOT passed to `draw_image_xobject`:

```rust
// interpreter.rs ~line 872 (current):
device.draw_image_xobject(name, &stream, &self.gfx.current);
// ↑ obj_num is available here but dropped!
```

**Step A — Change the `RenderDevice` trait signature** (interpreter.rs ~line 39):
```rust
fn draw_image_xobject(
    &mut self,
    name: &str,
    obj_id: Option<u32>,   // ← add this
    stream: &PdfStream,
    state: &GraphicsState,
) {}
```

**Step B — Pass `obj_num` at the call site** (interpreter.rs ~line 872):
```rust
device.draw_image_xobject(name, obj_num, &stream, &self.gfx.current);
```

**Step C — Use `get_stream_data` in `draw_image_xobject`** (page_renderer.rs ~line 504):

For the main image (and stencil mask / SMask), replace `stream.decode_with_doc(self.doc)` with `get_stream_data` when an object ID is available:

```rust
let raw = match obj_id.and_then(|id| self.doc.get_stream_data(id).ok()) {
    Some(d) => d,
    None => match stream.decode_with_doc(self.doc) {
        Ok(d) => d,
        Err(e) => { log::warn!("image XObject decode failed: {}", e); return; }
    }
};
```

For the **SMask** (page_renderer.rs ~line 537–545), the SMask ref is in the image dict. Use the same pattern — check if it's a `PdfObject::Reference`, and use `get_stream_data` if so:
```rust
if let Some(smask_ref) = dict.get("SMask") {
    let sm_raw = match smask_ref {
        PdfObject::Reference(sid, _) => self.doc.get_stream_data(*sid).ok(),
        _ => None,
    }.or_else(|| self.doc.resolve(smask_ref).ok()
        .and_then(|o| if let PdfObject::Stream(s) = o { s.decode_with_doc(self.doc).ok() } else { None }));
    // ...
}
```

**Step D — Update any other `RenderDevice` impls** that override `draw_image_xobject` (test stubs, text extractors — add the new `obj_id` param, ignore it).

---

## Rebuild

```bash
cd pdf-editor-rust-core
cargo test
make wasm
```

---

## Verification

1. `cargo test` passes (all 290)
2. `make wasm` succeeds
3. Upload encrypted PDF → password dialog appears
4. Enter correct password → PDF opens, **text is readable** (not shifted), **images appear**
5. Upload a plain PDF → renders normally (no regression)
