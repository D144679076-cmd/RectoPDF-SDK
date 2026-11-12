# pdf-core Engine — Usage Guide

**Crate:** `pdf-core` (cdylib + rlib)  
**Targets:** native (x86_64, aarch64) + WASM (`wasm32-unknown-unknown`)

---

## Quick Start

### Native (Rust)

```toml
# Cargo.toml
[dependencies]
pdf-core = { path = "../pdf-editor-rust-core", features = ["writer", "forms", "crypto", "signatures"] }
```

```rust
use pdf_core::parser::PdfDocument;

fn main() -> pdf_core::Result<()> {
    let bytes = std::fs::read("document.pdf")?;
    let doc = PdfDocument::parse(bytes)?;
    println!("Pages: {}", doc.page_count()?);
    Ok(())
}
```

### WASM (JavaScript/TypeScript)

Use the high-level SDK instead of the raw WASM bridge:

```bash
npm install @pdf-core/sdk
```

```typescript
import { PdfDocument } from '@pdf-core/sdk';

const doc = await PdfDocument.open(arrayBuffer);
console.log(doc.pageCount);
await doc.close();
```

---

## Feature Flags

Enable only what you need — each flag adds WASM binary size.

| Flag | What it adds | Dependencies |
|------|-------------|-------------|
| *(none)* | Parser, document structure, text extraction | nom, thiserror, flate2, weezl, unicode-bidi |
| `render` | Page rasterizer (RGB pixel output) | fontdue, tiny-skia |
| `writer` | Incremental PDF writer, merge, redact, extract pages | — |
| `forms` | AcroForm read/fill, FDF/XFDF import+export | implies `writer` |
| `crypto` | AES-128/256 decryption, RC4, license system | aes, cbc, sha2, hmac |
| `signatures` | PKCS#7 sign + verify (PAdES) | implies `crypto`; rsa, der, x509-cert |
| `wasm` | `#[wasm_bindgen]` JS bridge (full editor) | implies `writer`, `forms`, `crypto` |
| `wasm-render` | WASM bridge + page rendering | implies `render`, `wasm` |
| `wasm-viewer` | Read-only WASM bridge | no writer/forms/crypto |

```bash
# Minimal viewer WASM
wasm-pack build --features wasm-viewer

# Full editor WASM
wasm-pack build --features wasm

# With signatures
wasm-pack build --features wasm,signatures
```

---

## Core Concepts

### Document Lifecycle

```
bytes (Vec<u8>)
  └─ PdfDocument::parse()
       ├─ XRef table parsed
       ├─ Trailer resolved
       └─ PdfDocument
            ├─ .page_count()
            ├─ .get_page(index)
            ├─ .resolve(obj_ref)
            └─ .trailer
```

### Object Model

All PDF objects are `PdfObject`:

```rust
pub enum PdfObject {
    Null,
    Boolean(bool),
    Integer(i64),
    Real(f64),
    Name(Vec<u8>),          // /Name
    String(Vec<u8>),        // (string) or <hex>
    Array(Vec<PdfObject>),
    Dictionary(PdfDict),    // << key value pairs >>
    Stream(PdfStream),      // dictionary + raw bytes
    Reference(u32, u16),    // 10 0 R
    Indirect(u32, u16, Box<PdfObject>),
}
```

Resolve indirect references with `doc.resolve(&obj)`.

---

## Module Reference

### `parser` — Parse PDF bytes

```rust
use pdf_core::parser::{PdfDocument, PdfObject, PdfDict};

// Parse from bytes
let doc = PdfDocument::parse(bytes)?;

// Parse encrypted PDF
let doc = PdfDocument::parse_with_password(bytes, b"password")?;

// Resolve an indirect reference
let obj = doc.resolve(&reference)?;

// Read trailer dictionary
let root_ref = doc.trailer.get("Root").unwrap();
```

---

### `document` — Structure navigation

```rust
use pdf_core::document::{Catalog, Page};

// Page count
let n = doc.page_count()?;

// Access page
let page = doc.get_page(0)?;
let mediabox = page.media_box()?;  // [x0, y0, x1, y1]

// Document metadata
let meta = pdf_core::document::metadata::read_metadata(&doc)?;
println!("{:?}", meta.title);

// Outline (bookmarks)
let outline = pdf_core::document::outline::read_outline(&doc)?;
for item in &outline {
    println!("{} → page {}", item.title, item.dest_page);
}
```

---

### `text` — Text extraction + search

```rust
use pdf_core::document::catalog::Catalog;
use pdf_core::document::page::Page;
use pdf_core::text::TextExtractor;

let catalog = Catalog::from_document(&doc)?;
let page_dict = catalog.get_page_dict(&doc, 0)?;
let page = Page::from_dict(&doc, &page_dict)?;

let extractor = TextExtractor::extract_from_page(&doc, &page)?;

// Plain text — words flow left-to-right / top-to-bottom per baseline
let text = extractor.plain_text();

// Column-aware reading order (Phase 3): `min_gap` is the minimum gutter
// width in user-space units that counts as a column separator (a good
// default is twice the body font size, e.g. 24.0 for 12 pt text).
let columns = extractor.plain_text_columns(24.0);

// Hyphen repair (Phase 3): joins line-end hyphenated words, strips soft hyphens
let dehyphenated = extractor.plain_text_dehyphenated();

// Structure: words, lines, per-column word lists
let words = extractor.words();
let lines = extractor.into_lines();
let columns = extractor.into_columns(24.0);

// Rotated runs (Phase 3): Vec<(orientation_degrees, lines)>
// 0° text is excluded; skewed runs are bucketed as OTHER.
let rotated = extractor.rotated_lines();
for (deg, lines) in &rotated {
    println!("{deg}°: {}", lines.len());
}
```

RTL text emitted in *visual* order (the common case) is recovered to logical
order via Unicode UAX #9 (`text::bidi`, `unicode-bidi` crate, WASM-safe).

```rust
// Full-document search (Pro-tier licensed under the `crypto` feature)
use pdf_core::text::search_document;

let results = search_document(&doc, "invoice", /*case_sensitive=*/false)?;
for r in &results {
    println!("Page {} {:?} — {:?}", r.page_index, r.bounds, r.text);
}
```

`SearchResult` carries `page_index`, `text`, and `bounds: [f64; 4]`
(user-space `[x1, y1, x2, y2]`, origin bottom-left). Regex search is
available as `search_document_regex` / `search_page_regex`.

The same extraction modes are exposed on the API surfaces:

| Surface | Calls |
|---|---|
| WASM | `extract_text`, `extract_text_columns(page, minGap)`, `extract_text_dehyphenated(page)` |
| REST | `POST /api/v1/extract-text?mode=plain\|columns\|dehyphenated&min_gap=` |
| Python | `client.extract_text(pdf, page, mode=..., min_gap=...)` |
| Java | `client.extractText(pdf)` / `extractText(pdf, page)` / `extractText(pdf, mode, minGap)` |
| .NET | `client.ExtractTextAsync(pdf)` / `(pdf, page)` / `(pdf, mode, minGap)` |

---

### `editor` — Text editing (requires `writer` feature)

```rust
use pdf_core::editor::{PdfEditor, build_text_model};

// Open for editing
let mut editor = PdfEditor::open(bytes)?;

// Build text model for page 0
let model = build_text_model(editor.document(), 0)?;
for block in &model.blocks {
    println!("Block: {:?}", block.text);
}

// Edit text in a block (replace content)
editor.replace_text_block(0, block_id, "new text")?;

// Apply formatting
use pdf_core::editor::RichFormat;
editor.apply_format(0, span_range, RichFormat {
    bold: Some(true),
    font_size: Some(14.0),
    color: Some([0.0, 0.0, 1.0]),  // RGB blue
    ..Default::default()
})?;

// Commit and get new PDF bytes
let new_bytes = editor.commit()?;
std::fs::write("output.pdf", &new_bytes)?;
```

---

### `render` — Page rasterizer (requires `render` feature)

```rust
use pdf_core::render::render_page_rgba;

// Render page 0 at 2× scale (144 DPI)
let (width, height, rgba) = render_page_rgba(&doc, 0, 2.0)?;
// rgba: width × height × 4 bytes, RGBA (1 byte per channel, origin top-left)

// Save as PNG (native only)
image::save_buffer("page0.png", &rgba, width, height, image::ColorType::Rgba8)?;
```

There is no `Renderer` struct — the rasterizer exposes free functions in
`pdf_core::render`:

| Function | Notes |
|---|---|
| `render_page_rgba(&doc, page_index, scale)` | Returns `(width, height, RGBA bytes)` — the simple entry point |
| `render_page(&doc, &page, scale)` | Returns a `PixmapBuffer` (page already loaded) |
| `render_tile_*` / `render_page_with_*` | Cache-aware and custom-resolver variants for incremental/tile use |

Rendering covers all 17 blend modes (ISO 32000-1 §11.3.5, incl. the four
non-separable HSL modes), shadings 1–7 (function/axial/radial + free-form,
lattice-form, Coons and tensor mesh patches with `/Function` override),
image decodes DCT/CCITT/JBIG2/JPX (JPEG 2000 wavelet-lite subset), hard
`/Mask` (stencil + chroma-key) and ExtGState soft masks — including soft
masks applied under text.

---

### `forms` — AcroForm read + fill (requires `forms` feature)

```rust
use pdf_core::forms::{read_form_fields, set_text_field, set_checkbox, FieldType};

// Read all fields
let fields = read_form_fields(&doc)?;
for f in &fields {
    println!("{} ({:?}) = {:?}", f.full_name, f.field_type, f.value);
}

// Open for editing
let mut editor = PdfEditor::open(bytes)?;

// Fill a text field by name
set_text_field(&mut editor, "full_name", "Jane Smith")?;

// Check a checkbox
set_checkbox(&mut editor, "agree_terms", true)?;

// Save
let new_bytes = editor.commit()?;
```

**FDF/XFDF:**

```rust
use pdf_core::forms::{export_fdf, export_xfdf, import_fdf, import_xfdf};

// Export form data
let fdf_bytes = export_fdf(&doc)?;
let xfdf_bytes = export_xfdf(&doc)?;

// Import form data (fills fields in place)
let mut editor = PdfEditor::open(bytes)?;
import_fdf(&mut editor, &fdf_bytes)?;
let new_bytes = editor.commit()?;
```

---

### `annotations` — Read + create annotations (requires `writer` feature)

```rust
use pdf_core::forms::appearance::{
    freetext_appearance, highlight_appearance, stamp_appearance,
    ink_appearance, polygon_appearance,
};
use pdf_core::writer::annotations::{add_annotation, flatten_annotations};

// Add a freetext annotation
let mut editor = PdfEditor::open(bytes)?;
let ap_stream = freetext_appearance("Hello", [0.0, 0.0, 0.0], 12.0, [200.0, 50.0])?;
add_annotation(&mut editor, 0, ap_stream, [100.0, 700.0, 300.0, 750.0])?;

// Flatten all annotations (burn into page content)
flatten_annotations(&mut editor, 0)?;

let new_bytes = editor.commit()?;
```

---

### `signatures` — Sign + verify (requires `signatures` feature)

```rust
use pdf_core::signatures::{sign_document, verify_signatures, SignatureStatus};

// Sign a document
let private_key_der = std::fs::read("key.der")?;
let cert_der = std::fs::read("cert.der")?;

let signed_bytes = sign_document(
    bytes,
    &private_key_der,
    &cert_der,
    Some(/* unix timestamp */ 1_718_000_000),
)?;

// Verify signatures in an existing document
let results = verify_signatures(&doc)?;
for sig in &results {
    match sig.status {
        SignatureStatus::Valid   => println!("Valid: {}", sig.cert_subject),
        SignatureStatus::Invalid => println!("INVALID — document tampered"),
        SignatureStatus::Unknown => println!("Could not verify"),
    }
}
```

---

### `license` — Subscription tiers (requires `crypto` feature)

```rust
use pdf_core::license::{activate, Tier};

// Activate a license key (once at startup)
activate("YOUR-BASE64URL-LICENSE-KEY")?;

// Gate a feature
pdf_core::license::require(Tier::Pro, "edit_text")?;   // Err if below Pro
pdf_core::license::require(Tier::Enterprise, "sign")?; // Err if below Enterprise
```

**Tiers:**
- `Free` — view-only; trial watermark on save
- `Pro` — full editing: text edit, forms, annotations, page ops, AES decrypt
- `Enterprise` — Pro + signatures, PDF/A, REST API

---

### `writer` — Low-level PDF output (requires `writer` feature)

```rust
use pdf_core::editor::{PdfEditor, MergeBuilder};

// Merge documents
let doc_a = std::fs::read("a.pdf")?;
let doc_b = std::fs::read("b.pdf")?;
let merged = MergeBuilder::new()
    .add(&doc_a)?
    .add(&doc_b)?
    .build()?;

// Extract pages
let mut editor = PdfEditor::open(doc_a)?;
let extracted = editor.extract_pages(&[0, 2])?;  // pages 1 and 3
```

---

## Error Handling

All public functions return `Result<T, PdfError>`. Every error carries a byte offset.

```rust
use pdf_core::error::PdfError;

match PdfDocument::parse(bytes) {
    Ok(doc) => { /* ... */ }
    Err(PdfError::Encrypted { offset }) =>
        println!("Encrypted at byte {offset}"),
    Err(PdfError::InvalidStructure { msg, offset }) =>
        println!("Bad structure at {offset}: {msg}"),
    Err(e) => println!("Error: {e}"),
}
```

Common variants:

| Variant | Meaning |
|---------|---------|
| `Encrypted` | File needs password |
| `WrongPassword` | Incorrect password |
| `InvalidStructure` | Malformed PDF |
| `UnsupportedFilter` | Unknown stream filter |
| `LicenseRequired` | Feature needs higher tier |
| `IoError` | Native I/O failure |

---

## WASM / JavaScript API

After `wasm-pack build --features wasm`, the `pkg/` directory contains:

```
pkg/
  pdf_core.js       — JS module
  pdf_core_bg.wasm  — compiled WASM
  pdf_core.d.ts     — TypeScript types
```

**Direct WASM (low-level):**

```javascript
import init, { init_logging, WasmDocument, WasmEditor } from './pkg/pdf_core.js';

await init();
init_logging();  // routes log::* to console

const bytes = new Uint8Array(await file.arrayBuffer());
const doc = WasmDocument.from_bytes(bytes);
console.log(doc.page_count());

// Edit
const editor = WasmEditor.open(bytes);
editor.set_text("Hello");
const newBytes = editor.commit();

doc.free();
editor.free();
```

**Recommended — use the SDK wrapper** (`packages/sdk/`) which handles memory, types, and lifecycle automatically.

---

## Logging

In native:
```rust
env_logger::init();  // set RUST_LOG=pdf_core=debug
```

In WASM:
```javascript
import { init_logging } from './pkg/pdf_core.js';
init_logging();  // routes to console.warn / console.log
```

Library code uses `log::warn!` / `log::debug!` — never `println!`.

---

## Build Commands Reference

```bash
# Native debug
cargo build

# Native release
cargo build --release

# WASM viewer (minimal, smallest)
wasm-pack build --target web --features wasm-viewer -- --release

# WASM editor (full)
wasm-pack build --target web --features wasm -- --release

# WASM with signatures
wasm-pack build --target web --features wasm,signatures -- --release

# Check WASM compatibility
cargo build --target wasm32-unknown-unknown --features wasm

# Run all tests
cargo test --all-features

# Lint
cargo clippy --all-features -- -D warnings
```
