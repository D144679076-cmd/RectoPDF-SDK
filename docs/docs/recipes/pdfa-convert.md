---
title: Convert a PDF to PDF/A (Enterprise)
description: Validate a PDF against PDF/A-1b, 2b or 3b and convert it in place with the Recto SDK or Rust, what the conversion changes, and the limits you must check - fonts, validator coverage and certification. Conversion needs an Enterprise license.
---

# Convert a PDF to PDF/A

Call `editor.raw.convert_to_pdfa('2b')` and then `save()`. Conversion to PDF/A-1b, 2b or 3b needs an **Enterprise** license; validation is free. The conversion adds what the standards require that can be added automatically, and it does not certify the result: validate and test the output with your own tools.

## Validate

`validate_pdfa(level)` returns a JSON array of violations. An empty array means no violations were found by Recto's validator.

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

const violations = JSON.parse(editor.raw.validate_pdfa('2b')) as Array<{ rule: string; description: string; obj_id: number | null }>;
for (const v of violations) console.log(v.rule, v.description, v.obj_id);
```

Levels are `'1b'`, `'2b'` and `'3b'`; anything else throws.

## Convert

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

try {
  editor.raw.convert_to_pdfa('2b');
} catch (e) {
  // Do not reuse this editor: after a failed conversion it may hold partial edits.
  console.error('PDF/A conversion failed:', e);
  throw e;
}

const pdfa = editor.save();
console.log(pdfa.length);
```

## What conversion does

- Adds an sRGB output intent and XMP metadata that declares the PDF/A part and conformance.
- Removes JavaScript.
- Embeds a font program for every font that is not embedded. If no program can be resolved, the conversion fails with an error that names the font.

## Limits

- **Fonts.** The whole TrueType face is embedded without subsetting (roughly 100 to 200 KB per face), so output can be larger. Symbol, ZapfDingbats and non-embedded CID (CJK) fonts fail unless the host registers a font program. Fonts used only in patterns or in graphics-state resources are not walked.
- **Validator coverage.** The validator exempts the Standard 14 fonts and inspects page-level resources only, so a file can pass validation yet still be non-conformant in a stricter validator. Use an independent PDF/A validator for compliance work.
- **Conformance level b only.** Levels 1b, 2b and 3b (the basic level); levels a and u are not produced. 3b is converted exactly like 2b.
- **Encryption.** PDF/A forbids encryption, so convert an unprotected source file.

## Rust

Needs `writer` and `crypto`; the validator needs no feature.

```rust
use rectopdf::compliance::{convert_to_pdfa_2b, validate_pdfa_2b};
use rectopdf::editor::PdfEditor;
use rectopdf::license::{activate, validate_license_key};
use rectopdf::PdfDocument;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    activate(validate_license_key(&std::env::var("RECTO_KEY")?)?)?; // Enterprise key

    let original = std::fs::read("input.pdf")?;
    let mut editor = PdfEditor::open(original.clone())?;
    convert_to_pdfa_2b(&mut editor)?;
    let converted = editor.save_append(&original)?;

    let violations = validate_pdfa_2b(&PdfDocument::parse(converted.clone())?)?;
    for v in &violations {
        println!("{}: {}", v.rule, v.description);
    }
    std::fs::write("output-pdfa.pdf", converted)?;
    Ok(())
}
```

The REST server offers `POST /api/v1/validate-pdfa` and `POST /api/v1/convert-pdfa`.
