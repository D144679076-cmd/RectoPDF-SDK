---
title: Types
description: TypeScript interfaces exported by @rectopdf/sdk - PdfMetadata, OutlineItem, TextSpan, Annotation, PageSize, PageGeometry, SearchMatch, FormField, EditBlock, EditState, SignOptions, SignatureVerification, LicenseInfo and more.
---

# Types

All of these are exported as types from `@rectopdf/sdk`. Coordinates are PDF user space in points, origin at the bottom-left.

```ts
import type { Annotation, PdfMetadata, SearchMatch, SignOptions } from '@rectopdf/sdk';

const meta: PdfMetadata = { title: 'Report' };
const note: Annotation = { subtype: 'Text', rect: [0, 0, 100, 20] };
const hit: SearchMatch = { pageIndex: 0, text: 'invoice', bounds: [72, 700, 130, 712] };
const sign: SignOptions = { rect: [50, 50, 250, 100], reason: 'Approved' };
console.log(meta, note, hit, sign);
```

## Document

| Type | Fields |
|---|---|
| `PdfMetadata` | `title?`, `author?`, `subject?`, `keywords?`, `creator?`, `producer?` (all strings) |
| `OutlineItem` | `title`, `destPage` (0-based), `open`, `children: OutlineItem[]` |
| `PageSize` | `widthPt`, `heightPt` |
| `PageGeometry` | `box: [x1, y1, x2, y2]`, `rotate: 0 \| 90 \| 180 \| 270` |
| `TextSpan` | `text`, `x`, `y`, `width`, `height`, `fontSize`, `fontName` (the family name, e.g. `Arial`; same as `displayFont`), `fontKey` (page resource key, e.g. `F1`), `baseFont` (raw `/BaseFont`, e.g. `ABCDEF+ArialMT`), `displayFont` |
| `Annotation` | `subtype`, `rect: [x1, y1, x2, y2]`, `color?: [r, g, b]`, `quadPoints?: number[]`, `contents?` |
| `SearchMatch` | `pageIndex`, `text`, `bounds: [x1, y1, x2, y2]` |
| `FormField` | `id`, `name`, `fullName`, `fieldType`, `value`, `checked`, `readonly`, `required`, `rect`, `options: string[]` |
| `LicenseInfo` | `tier`, `licensee`, `expiry: number \| null` |

## Rendering

| Type | Fields |
|---|---|
| `PageImageData` | `imageData: ImageData`, `widthPx`, `heightPx` |
| `RenderOptions` | `scale?`, `pageIndex?` |
| `EditBlockImageData` | `imageData`, `widthPx`, `heightPx`, `x`, `y` (top-left in full-page device pixels) |

## Editing

| Type | Fields |
|---|---|
| `EditBlock` | `id`, `text`, `x`, `y`, `width`, `fontSize`, `fontSizePage?`, `fontName` (raw `/BaseFont`), `displayFont` (family name, e.g. `Arial`; empty for an unnamed Type3 font), `fontKey`, `frameIds` |
| `EditState` | `blockId`, `blockFontName`, `text`, `caret`, `caretX`, `selStart`, `selEnd`, `selStartX`, `selEndX` (selection fields may be `null`), `x`, `y`, `fontSize`, `width`, `style` |
| `TextEditCommitResult` | `committed: boolean`, `missing: string` |
| `TextBoxOptions` | `fontName?`, `fontSize?`, `color?: [r, g, b]` (0 to 255), `align?: 0 \| 1 \| 2` |
| `StrokeOptions` | `color?: [r, g, b]` (0 to 1), `lineWidth?` |

## Signing

| Type | Fields |
|---|---|
| `PadesLevel` | `'B-B' \| 'B-T' \| 'B-LT' \| 'B-LTA'` |
| `SignOptions` | `rect` (required), `fieldName?` (default `Sig1`), `pageIndex?` (0), `reason?`, `location?`, `contactInfo?`, `ltv?`, `ltvCrls?`, `ltvOcsps?`, `chainCerts?`, `tsaUrl?`, `padesLevel?`. Certificate and revocation items are base64 strings or raw bytes |
| `FetchTransport` | `(url, method, contentType, body?) => Uint8Array`, a synchronous callback |
| `SignatureVerification` | `field_name`, `valid`, `covers_whole_file`, `signer_name?`, `error?`, `timestamp?`, `timestamp_trusted?`, `chain_valid?`, `chain_complete?`, `chain_len?`, `revocation: 'good' \| 'revoked' \| 'unknown'`, `pades_level`, `doc_timestamp` |

`SignatureVerification` keeps the engine's `snake_case` field names.

Helpers: `buildSignOptionsJson(options)`, `bytesToBase64(bytes)`, `createSyncXhrTransport()` and the constant `SIGNATURES_MISSING`.

## Other

| Type | Description |
|---|---|
| `LicenseErrorKind` | The license rejection reasons; see [Errors](./errors) |
| `RemoteOpenOptions` | `{ onProgress?: (loaded, total) => void }` |

The editor component also exports `PdfEditorErrorCode`, `PdfEditorErrorDetail`, `EditorState`, `Strings`, `StringKey`, `Translate` and `ToolDef` from `@rectopdf/editor`.
