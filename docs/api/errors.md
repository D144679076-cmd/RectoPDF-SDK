# Error Types

pdf-core errors are thrown as standard JavaScript `Error` objects with a descriptive message. No custom error classes are exported — all errors can be caught with a plain `try/catch`.

## Common error scenarios

### Parse failure

Thrown by `WasmDocument.parse()` when the input is not a valid PDF.

```typescript
try {
  const doc = WasmDocument.parse(bytes);
} catch (e) {
  console.error('Not a valid PDF:', (e as Error).message);
}
```

Common messages:
- `"not a valid PDF: missing %PDF header"` — file is corrupt or not a PDF
- `"not a valid PDF: xref table missing"` — truncated file
- `"unexpected end of file"` — truncated/incomplete download

### Encrypted PDF

Thrown by `WasmDocument.parse()` when the PDF is password-protected and no password was provided.

```typescript
import { is_pdf_encrypted, WasmDocument } from 'pdf-core';

if (is_pdf_encrypted(bytes)) {
  const doc = WasmDocument.parse_with_password(bytes, enc.encode(password));
} else {
  const doc = WasmDocument.parse(bytes);
}
```

### Wrong password

Thrown by `parse_with_password` / `WasmEditor.open_with_password` when the password is incorrect.

```typescript
try {
  const doc = WasmDocument.parse_with_password(bytes, enc.encode(wrongPw));
} catch (e) {
  // message includes "wrong password" or "decryption failed"
}
```

### Page index out of range

Thrown by any method accepting `page_index` when the index is `< 0` or `≥ page_count()`.

```typescript
try {
  doc.page_size(999);
} catch (e) {
  // "page index out of range: 999 >= 10"
}
```

### Use-after-free

Thrown when calling any method on an object after `.free()` has been called.

```typescript
doc.free();
doc.page_count(); // throws: "null pointer passed to rust"
```

### License errors

Thrown by `activate_license()` when the key is malformed, the signature is invalid, or a license was already activated.

```typescript
try {
  activate_license(key, Math.floor(Date.now() / 1000));
} catch (e) {
  console.error('License activation failed:', (e as Error).message);
}
```

### Pro-only features

Calling `WasmEditor.extract_pages()` without a Pro or Enterprise license throws:

```
"requires Pro license or higher"
```

## Error handling pattern

All WASM errors are fatal at the call site — there is no partial-success result. The recommended pattern:

```typescript
async function safeParse(bytes: Uint8Array, password?: string) {
  try {
    if (password) {
      return WasmDocument.parse_with_password(bytes, new TextEncoder().encode(password));
    }
    if (is_pdf_encrypted(bytes)) {
      throw new Error('PDF is password-protected');
    }
    return WasmDocument.parse(bytes);
  } catch (err) {
    // Normalise to Error
    throw err instanceof Error ? err : new Error(String(err));
  }
}
```

## Rust panic messages

If `init_logging()` was called at startup, Rust panics appear in the browser console as readable `console.error` messages instead of the generic "unreachable executed" WASM trap. Enable it in development:

```typescript
import init, { init_logging } from 'pdf-core';
await init();
if (import.meta.env.DEV) init_logging();
```
