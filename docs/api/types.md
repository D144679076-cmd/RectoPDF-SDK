# Types & Interfaces

## Module-level functions

### `init(input?)` {#init}

```typescript
export default function init(
  input?: RequestInfo | URL | Response | BufferSource | WebAssembly.Module
): Promise<InitOutput>
```

The default export. Loads and compiles the WASM binary. Must be awaited before any other API call. Accepts an optional URL, `Response`, `ArrayBuffer`, or pre-compiled `WebAssembly.Module`. Safe to call multiple times — only the first call does real work.

### `initSync(module)` {#init-sync}

```typescript
function initSync(module: BufferSource | WebAssembly.Module): InitOutput
```

Synchronous WASM initialisation for Node.js scripts and test environments. Requires the WASM binary as a buffer.

```typescript
import { readFileSync } from 'fs';
import { initSync } from 'pdf-core/pdf_core.js';

initSync(readFileSync('./node_modules/pdf-core/pdf_core_bg.wasm'));
```

### `init_logging()` {#init-logging}

```typescript
function init_logging(): void
```

Routes Rust `log::*` calls to `console.error/warn/log`. Also installs a panic hook that prints readable Rust stack traces. Call once after `await init()`. Useful in development; safe (but unnecessary) in production.

### `is_pdf_encrypted(bytes)` {#is-pdf-encrypted}

```typescript
function is_pdf_encrypted(bytes: Uint8Array): boolean
```

Returns `true` if the PDF byte buffer has an `/Encrypt` entry in its trailer. Fast — only parses the XRef trailer.

### `activate_license(key, now_unix_secs)` {#activate-license}

```typescript
function activate_license(key: string, now_unix_secs: number): void
```

Activates a license key for the current WASM session. `now_unix_secs` is used to validate expiry — pass `Math.floor(Date.now() / 1000)`. Throws if the key is malformed, the signature is invalid, the key is expired or locked to another domain, or a license was already activated. The message starts with a stable `[license:<kind>]` token (`malformed`, `v1_format`, `bad_signature`, `expired`, `wrong_domain`, `domain_unavailable`, `already_activated`); `@pdf-core/sdk` turns it into a `PdfLicenseError`. See the [licensing guide](/guide/licensing).

### `current_license_tier()` {#current-license-tier}

```typescript
function current_license_tier(): string   // "Free" | "Pro" | "Enterprise"
```

### `current_license_info()` {#current-license-info}

```typescript
function current_license_info(): string   // JSON
```

Returns `{ tier: string, licensee: string, expiry: number | null }`.

### `available_fonts()` {#available-fonts}

```typescript
function available_fonts(): string   // JSON string[]
```

Returns a JSON array of font family names that `WasmEditor.add_text_box()` and `draw_text()` can render. Use this to populate a font-family picker.

## JSON shapes

These are the shapes of JSON strings returned by various methods.

### TextSpan

Returned by `WasmDocument.extract_text_spans(page_index)`:

```typescript
interface TextSpan {
  text: string;
  x: number; y: number;            // PDF user-space (bottom-left origin)
  width: number; height: number;   // height ≈ font_size
  font_size: number;
  font_name: string;
}
```

### SearchMatch

Returned by `WasmDocument.search_text(query, case_sensitive)`:

```typescript
interface SearchMatch {
  page_index: number;
  text: string;
  bounds: [number, number, number, number];   // [x1, y1, x2, y2] in PDF pts
}
```

### Annotation

Returned by `WasmDocument.list_annotations(page_index)`:

```typescript
interface Annotation {
  subtype: string;                              // e.g. "Highlight", "Ink", "Text", "Link"
  rect: [number, number, number, number];       // [x1, y1, x2, y2] in PDF pts
  color?: [number, number, number];             // [r, g, b] in 0–1 range
  quad_points?: number[];                       // for Highlight / Underline / Strikeout
  contents?: string;                            // for Text sticky note
}
```

### Metadata

Returned by `WasmDocument.get_metadata()`:

```typescript
interface Metadata {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
}
```

### OutlineItem

Returned by `WasmDocument.get_outline()` as a nested array:

```typescript
interface OutlineItem {
  title: string;
  dest_page: number;      // 0-based
  open: boolean;
  children: OutlineItem[];
}
```

### FormField

Returned by `WasmEditor.get_form_fields()`:

```typescript
interface FormField {
  id: number;
  name: string;
  full_name: string;
  field_type: 'Tx' | 'Btn' | 'Ch';   // text, button/checkbox, choice
  value: string;
  checked: boolean;
  readonly: boolean;
  required: boolean;
  rect: [number, number, number, number];
  options: string[];          // for combo/list fields
}
```

### LicenseInfo

Returned by `current_license_info()`:

```typescript
interface LicenseInfo {
  tier: 'Free' | 'Pro' | 'Enterprise';
  licensee: string;
  expiry: number | null;     // Unix timestamp, or null for perpetual
}
```

## @pdf-core/pdf-ui-core types

### PdfViewport

Used by coordinate transform functions in `@pdf-core/pdf-ui-core`:

```typescript
interface PdfViewport {
  pageWidthPt: number;
  pageHeightPt: number;
  scale: number;    // CSS scale factor
  dpr: number;      // devicePixelRatio
}
```

Build one with `makeViewport(widthPt, heightPt, scale, dpr)`.

### FitMode

```typescript
type FitMode = 'actual' | 'fit' | 'fill';
```

Used by `computeScale()`:
- `'actual'` — 1:1 (72 DPI)
- `'fit'` — largest scale that fits the page inside the container
- `'fill'` — scale to fill the container width
