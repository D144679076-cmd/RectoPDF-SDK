---
title: Errors
description: The error classes thrown by @rectopdf/sdk - PdfError, PdfParseError, PdfRenderError, PdfEditError, PdfSearchError and PdfLicenseError with its kinds and codes - and how raw engine errors map to them.
---

# Errors

The SDK throws typed errors that all extend `PdfError`, which extends the standard `Error`. Each keeps the original engine error in `cause`.

| Class | Thrown by | `name` |
|---|---|---|
| `PdfError` | Base class; also thrown when the SDK is used before `initPdfSdk()` | `PdfError` |
| `PdfParseError` | `PdfDocument.open`, `openWithPassword`, `openRemote` | `PdfParseError` |
| `PdfRenderError` | `PdfRenderer.renderPage` and `renderToCanvas` | `PdfRenderError` |
| `PdfEditError` | `PdfEditor.open`, `openWithPassword`, `save`, `extractPages`, signing and verifying, `PdfWriter` | `PdfEditError` |
| `PdfSearchError` | `PdfDocument.search`. Has `kind: "search"` and `code: "search"` | `PdfSearchError` |
| `PdfLicenseError` | `activateLicense`. Has `kind` and `code` | `PdfLicenseError` |

```ts
import { initPdfSdk, openDocument, PdfParseError } from '@rectopdf/sdk';

await initPdfSdk();

try {
  using doc = openDocument(new Uint8Array([1, 2, 3]));
  console.log(doc.pageCount());
} catch (e) {
  if (e instanceof PdfParseError) {
    console.error('Not a readable PDF:', e.message, e.cause);
  } else {
    throw e;
  }
}
```

Most editor methods (annotations, drawing, page operations, form fields, text edit) call the engine directly and throw the engine's plain `Error` rather than a `PdfEditError`. Catch `Error` around them, and test `message` if you need to react to a specific cause. Messages come from the engine and may change between versions, so do not parse them for control flow beyond the license `kind` below.

## License errors

`PdfLicenseError` carries a machine-readable `kind` and `code` (`license_` plus the kind):

| `kind` | `code` |
|---|---|
| `malformed` | `license_malformed` |
| `v1_format` | `license_v1_format` |
| `bad_signature` | `license_bad_signature` |
| `expired` | `license_expired` |
| `wrong_domain` | `license_wrong_domain` |
| `domain_unavailable` | `license_domain_unavailable` |
| `already_activated` | `license_already_activated` |
| `no_release_key` | `license_no_release_key` |
| `unknown` | `license_unknown` |

What each means and how to fix it is in the [error codes table on the Licensing page](../guide/licensing#error-codes).

A different failure is a feature that needs a higher tier. It is not a `PdfLicenseError`: the engine returns `feature '<name>' requires a Pro license` (or `an Enterprise license`, naming the lowest tier that unlocks the feature), which surfaces as an `Error` (or `PdfEditError`) with that message.

## Passwords

A wrong or missing password on an encrypted file surfaces as a `PdfParseError` (document) or `PdfEditError` (editor). To tell the two cases apart, check `isPdfEncrypted(bytes)` first: `<pdf-editor>` does this and shows its password dialog.

```ts
import { initPdfSdk, isPdfEncrypted, openDocument, PdfDocument } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/secret.pdf')).arrayBuffer());

const doc = isPdfEncrypted(bytes) ? PdfDocument.openWithPassword(bytes, 'correct horse') : openDocument(bytes);
console.log(doc.pageCount());
doc.free();
```

## Editor element errors

`<pdf-editor>` reports problems through its `error` event with a `code` of `fetch`, `parse`, `password`, `save`, `license`, `render` or `search`; see the [component guide](../guide/pdf-editor#error-codes).
