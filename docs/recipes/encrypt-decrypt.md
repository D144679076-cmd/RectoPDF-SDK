---
title: Encrypt and decrypt PDFs (Enterprise)
description: Open password-protected PDFs, and write an AES-256 password-encrypted PDF with permissions, in the browser SDK and in Rust. Encrypting on save needs an Enterprise license; opening with a password is free.
---

# Encrypt and decrypt PDFs

**Opening** a password-protected PDF is free on every tier. **Writing** an encrypted PDF (setting a user and owner password and permissions) needs an **Enterprise** license. The engine supports AES-256 (the default), AES-128 and RC4-128 for writing, and reads those and older variants.

## Open an encrypted PDF

```ts
import { initPdfSdk, isPdfEncrypted, openDocument, PdfDocument } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/secret.pdf')).arrayBuffer());

using doc = isPdfEncrypted(bytes) ? PdfDocument.openWithPassword(bytes, 'correct horse') : openDocument(bytes);
console.log(doc.pageCount(), doc.extractText(0).slice(0, 80));
```

The password is tried as both the user and the owner password. A file that has only an owner password (no password needed to open) opens without one. `<pdf-editor>` shows a password dialog automatically.

## Write an encrypted PDF (browser)

Set the options on the raw editor, then use `save_encrypted()` instead of `save()`. Encryption needs a full rewrite of the file, so the incremental `save()` ignores pending encryption settings.

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
using editor = PdfEditor.open(bytes);

editor.raw.set_encryption(
  JSON.stringify({
    user_password: 'open-me',        // needed to open the file ("" = no prompt)
    owner_password: 'owner-secret',  // needed to change permissions; defaults to the user password
    algorithm: 'aes256',             // 'aes256' (default), 'aes128' or 'rc4'
    permissions: { print: true, copy: false, modify: false, annotate: true },
  }),
);

const encrypted = editor.raw.save_encrypted();
console.log(editor.raw.encryption_pending(), encrypted.length);
```

Permission keys (all default to `true`): `print`, `modify`, `copy`, `annotate`, `fill_forms`, `extract_accessibility`, `assemble`, `print_high_quality`. PDF 2.0 output cannot use RC4.

Without an Enterprise key, `set_encryption` throws `feature 'encryption' requires a Pro or Enterprise license`.

## Write an encrypted PDF (Rust)

Needs the `writer` and `crypto` features.

```rust
use rectopdf::editor::PdfEditor;
use rectopdf::license::{activate, validate_license_key};
use rectopdf::writer::encrypt::{EncryptOptions, WriteAlgorithm};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    activate(validate_license_key(&std::env::var("RECTO_KEY")?)?)?; // Enterprise key

    let mut editor = PdfEditor::open(std::fs::read("input.pdf")?)?;
    let mut options = EncryptOptions {
        user_password: "open-me".to_string(),
        owner_password: Some("owner-secret".to_string()),
        algorithm: WriteAlgorithm::Aes256R6,
        ..EncryptOptions::default()
    };
    options.permissions.can_copy_text = false;
    editor.set_encryption(options)?;

    // Encryption is applied by a full rewrite.
    let encrypted = editor.save_new()?;
    std::fs::write("encrypted.pdf", encrypted)?;
    Ok(())
}
```

The REST endpoint `POST /api/v1/encrypt` does the same on the server.

## Permissions are enforced when you edit

When a PDF is opened with a password and its permission flags forbid an action, the browser SDK refuses that edit, for example `Document permissions deny 'annotate'`. The flags are readable with `doc.raw.get_permissions()`.

## Removing a password is not supported

You can open an encrypted PDF with its password and read, render, search and extract from it. Saving an unprotected copy is **not supported yet**: saving a document that was opened encrypted keeps its encryption. If you need decrypted output today, use a different tool for that one step.

## Notes

- AES-256 uses the ISO 32000-2 (revision 6) scheme.
- Encryption protects the file against opening and, depending on the reader, against the actions you disallow. Permission flags are advisory for readers that choose to ignore them.
- Keep passwords out of logs; the SDK does not store them.
