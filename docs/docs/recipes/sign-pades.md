---
title: Sign a PDF with PAdES (Enterprise)
description: Create PAdES digital signatures B-B, B-T, B-LT and B-LTA with the Recto Rust crate or a signing-enabled WebAssembly build - key and certificate formats, RFC 3161 timestamps, long-term validation data, archive timestamps and verification. Needs an Enterprise license.
---

# Sign a PDF with PAdES

Signing is an **Enterprise** feature. It is available in the Rust crate (`signatures` feature) and, since 2026-11-27, in the SDK's WebAssembly builds, which include `signatures` and `trust-roots` (see [WASM bundle size](../guide/wasm-bundle-size)). The read-only viewer build cannot sign or verify. `<pdf-editor>` has a Sign tool for Enterprise keys (PKCS#8 DER key and DER certificate, offline PAdES B-B; see [Signing in the editor guide](../guide/pdf-editor#signing)); this recipe covers signing in code, which also reaches B-T to B-LTA. The REST server has no signing endpoint.

## Levels

| Level | Adds | You must provide |
|---|---|---|
| B-B | A CMS signature in a signature field | Private key, certificate |
| B-T | An RFC 3161 timestamp over the signature digest | A timestamp authority URL and an HTTP transport |
| B-LT | Revocation data (certificate chain, OCSP, CRL) stored in a `/DSS` dictionary | B-T inputs, `ltv: true`, plus the chain certificates; revocation data is fetched through the transport or supplied |
| B-LTA | An archive timestamp (document timestamp) appended after signing | B-LT inputs |

A requested level is checked against its inputs and never silently downgraded: asking for B-T without a `tsaUrl` is an error. After B-LTA, call `add_archive_timestamp` again from time to time to keep the chain of timestamps valid.

## Key and certificate formats

- The private key is **PKCS#8 RSA in DER** form. Other key types are not supported.
- The certificate is the signer's **X.509 certificate in DER**.
- Intermediate and root certificates go in `chainCerts` (Rust: `chain_certs`) so the signature and revocation checks can find the issuer.
- Converting from PEM: `openssl pkcs8 -topk8 -nocrypt -in key.pem -outform DER -out key.der` and `openssl x509 -in cert.pem -outform DER -out cert.der`.

Keep private keys out of web pages. In the browser, a key in JavaScript is visible to the user; sign on a server or in a controlled environment for real certificates.

## Rust

Needs the `signatures` feature and an Enterprise key. The timestamp request goes through an `HttpTransport` that you provide, because the library never opens sockets by itself. This example wraps a closure around the HTTP client of your choice.

```rust
use std::sync::Arc;

use rectopdf::signatures::{
    add_archive_timestamp, sign_document, verify_signatures, HttpTransport, PadesLevel, SignatureOptions,
};
use rectopdf::PdfError;

/// Adapts any blocking HTTP client: `(url, content_type, body) -> response bytes`.
struct Transport<F: Fn(&str, &str, &[u8]) -> Result<Vec<u8>, String> + Send + Sync>(F);

impl<F: Fn(&str, &str, &[u8]) -> Result<Vec<u8>, String> + Send + Sync> HttpTransport for Transport<F> {
    fn post(&self, url: &str, content_type: &str, body: &[u8]) -> Result<Vec<u8>, PdfError> {
        (self.0)(url, content_type, body).map_err(PdfError::write_error)
    }
    // `get` is only needed to fetch OCSP responses and CRLs; override it for B-LT.
}

fn http_post(_url: &str, _content_type: &str, _body: &[u8]) -> Result<Vec<u8>, String> {
    Err("call your HTTP client here".to_string())
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    rectopdf::license::activate(rectopdf::license::validate_license_key(&std::env::var("RECTO_KEY")?)?)?;

    let pdf = std::fs::read("input.pdf")?;
    let key_der = std::fs::read("key.der")?;   // PKCS#8 RSA private key
    let cert_der = std::fs::read("cert.der")?; // signer certificate

    // B-B: offline, no network.
    let basic = SignatureOptions {
        rect: [50.0, 50.0, 250.0, 100.0], // visible field on page 1, PDF points
        page_index: 0,
        field_name: "Sig1".to_string(),
        reason: Some("Approved".to_string()),
        ..SignatureOptions::default()
    };
    let signed = sign_document(&pdf, &key_der, &cert_der, &basic)?;

    // B-T: add a timestamp authority. B-LT and B-LTA also need `ltv: true`.
    let timestamped = SignatureOptions {
        tsa_url: Some("https://tsa.example.com/rfc3161".to_string()),
        transport: Some(Arc::new(Transport(http_post))),
        pades_level: PadesLevel::Bt,
        ..basic.clone()
    };
    let _ = sign_document(&pdf, &key_der, &cert_der, &timestamped);

    // B-LTA is signed once with level Blta; later, refresh the archive timestamp.
    let transport = Transport(http_post);
    let _ = add_archive_timestamp(&signed, "https://tsa.example.com/rfc3161", &transport);

    for r in verify_signatures(&signed)? {
        println!("{}: valid={} level={}", r.field_name, r.signature_valid, r.pades_level);
    }
    Ok(())
}
```

`verify_signatures` reports for each signature whether it is valid (`signature_valid`), whether it covers the whole file, the signer name, the chain status, the revocation status (`good`, `revoked`, `unknown`) and the derived PAdES level. `verify_signatures_with_transport` also fetches missing OCSP and CRL data.

## JavaScript (signing-enabled build only)

If you build the WebAssembly module yourself with the `signatures` feature (for example `wasm-render-no-js,signatures`), the SDK exposes `signPdf` for offline B-B and `signPdfWithTransport` for B-T, B-LT and B-LTA:

```ts
import { createSyncXhrTransport, initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk('/signing-build/rectopdf_bg.wasm'); // your own build with signatures
const pdf = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());
const key = new Uint8Array(await (await fetch('/key.der')).arrayBuffer());   // demo only: never ship real keys
const cert = new Uint8Array(await (await fetch('/cert.der')).arrayBuffer());

using editor = PdfEditor.open(pdf);

// B-B, offline.
const bb = editor.signPdf(key, cert, { rect: [50, 50, 250, 100], reason: 'Approved' });

// B-T with a timestamp authority. The transport must be synchronous, so it uses XMLHttpRequest;
// run this in a Worker to avoid blocking the page.
using again = PdfEditor.open(pdf);
const bt = again.signPdfWithTransport(key, cert, {
  rect: [50, 50, 250, 100],
  tsaUrl: 'https://tsa.example.com/rfc3161',
  padesLevel: 'B-T',
}, createSyncXhrTransport());

console.log(bb.length, bt.length);
for (const v of again.verifySignatures()) console.log(v.field_name, v.valid, v.pades_level);
```

For B-LT and B-LTA add `ltv: true`, `chainCerts` and, if you have them, `ltvOcsps` and `ltvCrls`. The timestamp authority must allow cross-origin requests from your page, which many public authorities do not; that is another reason to sign server-side.

## Notes

- Signing needs the document to be unmodified in memory: sign the original bytes, then do not edit the result. Editing a signed file with a normal save appends an incremental update, which a verifier reports as not covering the whole file. If you must change a signed PDF, expect to re-sign.
- With `ltv: true`, the `/DSS` update sits outside the signed byte range by design, so `covers_whole_file` is `false` afterwards. This is normal for B-LT.
- Verifying a signature's trust chain needs trust anchors; enable the `trust-roots` feature for the bundled Mozilla roots, or provide your own `TrustStore`.
- Document timestamps use the same transport and are Enterprise features.
