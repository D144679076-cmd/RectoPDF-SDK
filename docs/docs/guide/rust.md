---
title: Rust crate
description: Use the rectopdf Rust crate natively or as WebAssembly - cargo features explained, three short examples (read and search, render, edit and save), activating a license key in Rust, and the Enterprise pdf-server REST binary.
---

# Rust crate

The Recto engine is a Rust crate named `rectopdf`. It runs natively on Linux, macOS and Windows, and compiles to WebAssembly for the browser. The npm packages are built from it. Use the crate directly for server-side processing, batch jobs, command-line tools and mobile bindings.

```toml
[dependencies]
rectopdf = { version = "0.3", features = ["render", "writer", "crypto"] }
```

The minimum supported Rust version is 1.88 (the `signatures` feature needs it: `rsa 0.10` pulls `sha2 0.11.2`, which requires rustc 1.88; without `signatures` the crate still builds on 1.87). The crate has no default features, so you pay only for what you enable.

## Cargo features

| Feature | Adds | Notes |
|---|---|---|
| (none) | Parser, document model, text extraction, plain search, PDF/A and PDF/UA validation | Everything read-only |
| `search` | Regular-expression search | Pure-Rust regex engine |
| `render` | Page rasterisation to RGBA, the bundled fonts and CMaps | Largest part of the binary |
| `writer` | Editing, annotations, page operations, merge, redaction, watermarks, text editing, PDF/A conversion | |
| `forms` | AcroForm filling, FDF/XFDF | Implies `writer` |
| `crypto` | AES and RC4 decryption and encryption, and the `license` module | Required to activate a key |
| `signatures` | PAdES signing and verification (RSA) | Implies `crypto` and `writer`; Enterprise |
| `trust-roots` | Bundled Mozilla root certificates for chain validation | Implies `signatures` |
| `ua` | Tagged-PDF writer for PDF/UA | Implies `writer`; Enterprise |
| `js-actions` | A JavaScript engine for form actions | Needs a C toolchain for QuickJS |
| `server` | The REST server library and `pdf-server` binary | Native only; Enterprise |
| `wasm`, `wasm-no-js`, `wasm-render`, `wasm-render-no-js`, `wasm-viewer` | WebAssembly bridges used to build the npm packages | Used with `wasm-pack`; see the repository `Makefile` |
| `license-signing` | The `keygen` tool's signing code | Maintainers only; never in a shipped build |

Pick the smallest set. For WebAssembly targets the crate checks that its dependencies build for `wasm32-unknown-unknown`; native-only code sits behind `cfg(not(target_arch = "wasm32"))`.

## Read and search

```rust
use rectopdf::document::catalog::Catalog;
use rectopdf::document::page::Page;
use rectopdf::text::{search_document, TextExtractor};
use rectopdf::PdfDocument;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let doc = PdfDocument::parse(std::fs::read("input.pdf")?)?;
    println!("{} pages", doc.page_count()?);

    // Text of the first page.
    let catalog = Catalog::from_document(&doc)?;
    let page_dict = catalog.get_page_dict(&doc, 0)?;
    let page = Page::from_dict(&doc, &page_dict)?;
    let text = TextExtractor::extract_from_page(&doc, &page)?.plain_text();
    println!("{text}");

    // Search every page, case-insensitive.
    for hit in search_document(&doc, "invoice", false)? {
        println!("page {} at {:?}: {}", hit.page_index, hit.bounds, hit.text);
    }
    Ok(())
}
```

Page indices are 0-based and coordinates are PDF user space. Encrypted files open with `PdfDocument::parse_with_password(bytes, b"password")` (needs `crypto`).

## Render a page

Needs the `render` feature.

```rust
use rectopdf::render::page_renderer::render_page_rgba;
use rectopdf::PdfDocument;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let doc = PdfDocument::parse(std::fs::read("input.pdf")?)?;
    // scale 1.0 is 72 DPI; 2.0 is 144 DPI. Returns straight (non-premultiplied) RGBA.
    let (width, height, rgba) = render_page_rgba(&doc, 0, 2.0)?;
    println!("{width}x{height}, {} bytes", rgba.len());
    Ok(())
}
```

## Edit and save

Needs `writer` and `crypto` (for the license). Editing functions that are Pro features fail with `PdfError::LicenseRequired` until you activate a key.

```rust
use rectopdf::editor::{rotate_page, PdfEditor};
use rectopdf::license::{activate, validate_license_key};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    // Activate once per process. Without a key, gated features return an error.
    if let Ok(key) = std::env::var("RECTO_KEY") {
        activate(validate_license_key(&key)?)?;
    }

    let original = std::fs::read("input.pdf")?;
    let mut editor = PdfEditor::open(original.clone())?;
    rotate_page(&mut editor, 0, 90)?;

    // Incremental update: the original bytes are kept and the change is appended.
    let updated = editor.save_append(&original)?;
    std::fs::write("rotated.pdf", updated)?;
    Ok(())
}
```

`save_new()` writes a full rewrite instead (needed for encryption on save). Pro and Enterprise features are gated by the license key, and the license terms apply to native use as well.

More: [merge and split](../recipes/merge-documents), [encryption](../recipes/encrypt-decrypt), [PDF/A](../recipes/pdfa-convert), [tagged PDF/UA](../recipes/pdfua-tagged) and [PAdES signatures](../recipes/sign-pades).

## Errors

Every public function returns `Result<T, PdfError>`. The library does not panic on bad input. `PdfError` variants cover lexing, unexpected end of input, invalid tokens, unsupported or failing filters, encrypted documents, header problems, write errors, invalid structure, `LicenseRequired { feature }` and `License { kind, .. }`. Parse-level variants carry the byte offset where the problem was found. License rejections expose a stable code through `LicenseErrorKind::code()`, the same values as the [JavaScript error codes](../guide/licensing#error-codes).

## pdf-server: the REST API (Enterprise)

`pdf-server` exposes the engine over HTTP. It needs an Enterprise key, the `server` feature, and `render` as well if you want the render endpoint.

```sh
RECTOPDF_LICENSE='PDL...' PORT=3000 cargo run --release --features server,render --bin pdf-server
```

The server listens on `0.0.0.0` and the `PORT` you set (default 3000). It accepts a key from the `RECTOPDF_LICENSE` environment variable, or per request in an `Authorization: Bearer <key>` or `X-API-Key` header; any key that is not Enterprise gets `403`. Request bodies are limited to 100 MB. CORS is permissive, so put the server behind your own gateway if browsers must not call it directly.

| Endpoint (POST unless noted) | Input | Result |
|---|---|---|
| `/api/v1/render?page=0&scale=1` | PDF as the request body | PNG |
| `/api/v1/extract-text?mode=plain` | PDF body; `mode` is `plain`, `columns` or `dehyphenated`; optional `page` | JSON `{ "pages": [...] }` |
| `/api/v1/search`, `/api/v1/split`, `/api/v1/encrypt` | PDF body plus query options | JSON matches, or PDF |
| `/api/v1/validate-pdfa`, `/api/v1/convert-pdfa` | PDF body plus query options | Report or PDF |
| `/api/v1/annotate/flatten`, `/api/v1/form/export-fdf`, `/api/v1/form/xfa/detect`, `/api/v1/form/xfa/extract`, `/api/v1/form/xfa/flatten` | PDF body | PDF or form data |
| `/api/v1/merge`, `/api/v1/optimize`, `/api/v1/redact`, `/api/v1/watermark`, `/api/v1/form/import-fdf` | `multipart/form-data` parts | PDF |
| `GET /api/v1/health`, `GET /api/v1/openapi.json` | none | Status and the OpenAPI document |

```sh
curl -X POST --data-binary @input.pdf -H "X-API-Key: PDL..." \
  "http://localhost:3000/api/v1/extract-text?mode=plain"
```

The exact request fields of each endpoint are in the OpenAPI document: run `pdf-server --dump-openapi` or fetch `/api/v1/openapi.json`. There is no signing endpoint; sign with the library.

::: info
The server's names (`pdf-server`, `RECTOPDF_LICENSE`) are the ones in the repository today and may follow the product rename.
:::
