---
title: Merge and split documents
description: Merge several PDFs into one with the Rust crate or the Enterprise REST API, and extract a page range into a new PDF in the browser with the SDK. Merge and extract need a Pro license.
---

# Merge and split documents

In the browser, the SDK can **extract a page range** into a new PDF (`extractPages`, Pro). **Merging** several PDFs is available in the Rust crate (`MergeBuilder`, Pro) and as the Enterprise REST endpoint `POST /api/v1/merge`; the browser SDK does not expose a merge call yet.

## Split: extract pages in the browser

`extractPages(start, end)` returns a new PDF made of pages `start` up to but not including `end` (0-based). It needs a Pro license.

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

const firstThree = editor.extractPages(0, 3);
const lastPage = editor.extractPages(editor.pageCount() - 1, editor.pageCount());
console.log(firstThree.length, lastPage.length);
```

To split a document into one file per page, loop over the page indices.

## Reorder, delete and add pages

Within a single document you can rearrange pages in the browser (not gated; saved files carry the trial watermark on the Free tier):

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

editor.movePage(2, 0);          // third page to the front
editor.deletePage(1);
editor.rotatePage(0, 90);
editor.addBlankPage(editor.pageCount()); // append an A4 page
console.log(editor.pageCount(), editor.save().length);
```

## Merge in Rust

```rust
use rectopdf::editor::MergeBuilder;
use rectopdf::license::{activate, validate_license_key};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    // Merging needs a Pro license key.
    activate(validate_license_key(&std::env::var("RECTO_KEY")?)?)?;

    let merged = MergeBuilder::new()
        .add_source(std::fs::read("a.pdf")?)?
        .add_source(std::fs::read("b.pdf")?)?
        .merge()?;
    std::fs::write("merged.pdf", merged)?;
    Ok(())
}
```

Extracting a range in Rust is `rectopdf::editor::extract_pages(bytes, 0..3)`.

## Merge with the REST API (Enterprise)

```sh
curl -X POST -H "X-API-Key: $RECTO_KEY" \
  -F "a=@a.pdf" -F "b=@b.pdf" \
  http://localhost:3000/api/v1/merge -o merged.pdf
```

The parts are merged in the order they appear in the request. See the [Rust crate](../guide/rust#pdf-server-the-rest-api-enterprise) page for running the server.
