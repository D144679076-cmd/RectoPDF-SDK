---
title: Create a tagged PDF/UA document (Enterprise)
description: Generate an accessible tagged PDF (PDF/UA-1 or UA-2) from scratch with the Rust crate - language, title, headings, paragraphs, figures with alt text - and validate any PDF against PDF/UA. Generation needs an Enterprise license.
---

# Create a tagged PDF/UA document

Use the Rust crate's `TaggedDocument` to **build** a new accessible PDF: it writes the structure tree, the language, the title and the PDF/UA markers for you. Generation needs an **Enterprise** license and the `ua` feature. There is no JavaScript API for this yet, and Recto does not automatically tag an existing untagged PDF.

## Build a small accessible document

```rust
use rectopdf::compliance::validate_pdfua_1;
use rectopdf::license::{activate, validate_license_key};
use rectopdf::writer::tagged::{StructChild, TaggedDocument};
use rectopdf::PdfDocument;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    activate(validate_license_key(&std::env::var("RECTO_KEY")?)?)?; // Enterprise key

    // A non-empty document language is mandatory for PDF/UA.
    let mut doc = TaggedDocument::new("en-US")?;
    doc.set_title("Quarterly report");
    doc.set_author("Example Corp");
    doc.add_page(595.0, 842.0)?;

    // role, font resource, size, x, y, text
    doc.tagged_text(0, "H1", "F1", 18.0, 72.0, 720.0, "Quarterly report")?;
    doc.tagged_text(0, "P", "F1", 12.0, 72.0, 690.0, "Revenue grew in every region.")?;

    // A figure needs alternative text.
    doc.tagged_text(0, "Figure", "F1", 12.0, 72.0, 600.0, "chart")?;
    let root = doc.tree().root();
    let figure = match doc.tree().elem(root)?.children.last() {
        Some(StructChild::Element(id)) => *id,
        _ => return Err("expected a figure element".into()),
    };
    doc.tree_mut().elem_mut(figure)?.alt = Some("Bar chart of revenue by region".to_owned());

    let bytes = doc.finish()?;

    // Validate the result.
    let violations = validate_pdfua_1(&PdfDocument::parse(bytes.clone())?)?;
    assert!(violations.is_empty(), "{violations:?}");
    std::fs::write("report-ua.pdf", bytes)?;
    Ok(())
}
```

Use `TaggedDocument::new_ua2("en-US")` for PDF/UA-2 (ISO 14289-2), which writes PDF 2.0.

## What the writer takes care of

- `/Lang`, `/MarkInfo`, a `StructTreeRoot`, document title display and the PDF/UA identification in the XMP metadata.
- Marked-content identifiers that link each text run to its structure element.
- Role mapping for custom tags with `add_role_mapping(custom, standard)`, and `add_object_ref` to link annotations and form fields into the structure.

Standard structure roles such as `H1`, `P`, `Figure`, `L`, `Table` are used as the `role` argument. Tables and lists have attribute helpers (`table_attrs`, `list_attrs`, `layout_attrs`).

## Validate an existing PDF

Validation is free and works on any PDF:

```rust
use rectopdf::compliance::{validate_pdfua_1, validate_pdfua_2};
use rectopdf::PdfDocument;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let doc = PdfDocument::parse(std::fs::read("input.pdf")?)?;
    for v in validate_pdfua_1(&doc)? {
        println!("{v:?}");
    }
    println!("UA-2 violations: {}", validate_pdfua_2(&doc)?.len());
    Ok(())
}
```

## Limits

- The validator checks structural requirements it knows about; it is not a replacement for a full accessibility audit with a screen reader and a dedicated checker.
- The writer builds new documents from text runs and tags; it does not lay out paragraphs, tables or images for you.
- Fonts: the example uses the font resource name `F1` that the writer provides. Real documents should embed fonts for the languages they contain.
