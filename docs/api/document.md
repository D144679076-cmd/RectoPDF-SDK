# WasmDocument

`WasmDocument` is a parsed, **read-only** PDF. It cannot modify the file — use [`WasmEditor`](/api/editor) for mutations.

## Creating a document

### `WasmDocument.parse(bytes)` {#parse}

```typescript
static parse(bytes: Uint8Array): WasmDocument
```

Parses a PDF from a byte buffer. Throws if the bytes are not a valid PDF.

```typescript
const response = await fetch('/document.pdf');
const bytes = new Uint8Array(await response.arrayBuffer());
const doc = WasmDocument.parse(bytes);
```

### `WasmDocument.parse_with_password(bytes, password)` {#parse-with-password}

```typescript
static parse_with_password(bytes: Uint8Array, password: Uint8Array): WasmDocument
```

Opens an encrypted PDF. `password` is the UTF-8 encoded user or owner password. Throws if the password is wrong. Use [`is_pdf_encrypted`](/api/types#is-pdf-encrypted) to check before attempting.

```typescript
const enc = new TextEncoder();
const doc = WasmDocument.parse_with_password(bytes, enc.encode('s3cret'));
```

## Page information

### `page_count()` {#page-count}

```typescript
page_count(): number
```

Returns the total number of pages.

### `page_size(page_index)` {#page-size}

```typescript
page_size(page_index: number): Float64Array
```

Returns `[width_pt, height_pt]` from the page's MediaBox in PDF user-space points (1 pt = 1/72 inch).

Common sizes:
- A4: `[595, 842]`
- US Letter: `[612, 792]`

```typescript
const [w, h] = doc.page_size(0);
console.log(`Page is ${w} × ${h} pts`);
```

## Text

### `extract_text(page_index)` {#extract-text}

```typescript
extract_text(page_index: number): string
```

Returns the plain text content of a page, with whitespace preserved as-is from the PDF stream.

### `extract_text_spans(page_index)` {#extract-text-spans}

```typescript
extract_text_spans(page_index: number): string   // JSON
```

Returns a JSON array of positioned text spans. Each span contains:

```typescript
interface TextSpan {
  text: string;
  x: number;          // PDF user-space x (origin bottom-left)
  y: number;          // PDF user-space y
  width: number;
  height: number;     // approximate (= font_size)
  font_size: number;
  font_name: string;
}
```

```typescript
const spans: TextSpan[] = JSON.parse(doc.extract_text_spans(0));
```

## Search

### `search_text(query, case_sensitive)` {#search-text}

```typescript
search_text(query: string, case_sensitive: boolean): string   // JSON
```

Searches all pages for `query`. Returns a JSON array:

```typescript
interface SearchMatch {
  page_index: number;
  text: string;
  bounds: [number, number, number, number];   // [x1, y1, x2, y2] in PDF pts
}
```

```typescript
const matches: SearchMatch[] = JSON.parse(doc.search_text('invoice', false));
matches.forEach(m => console.log(`Found on page ${m.page_index + 1}`));
```

## Annotations

### `list_annotations(page_index)` {#list-annotations}

```typescript
list_annotations(page_index: number): string   // JSON
```

Returns a JSON array of annotations on the page:

```typescript
interface Annotation {
  subtype: string;                              // e.g. "Highlight", "Ink", "Text"
  rect: [number, number, number, number];       // [x1, y1, x2, y2] in PDF pts
  color?: [number, number, number];             // [r, g, b] in 0–1 range
  quad_points?: number[];                       // for Highlight/Underline/Strikeout
  contents?: string;                            // for Text (sticky note)
}
```

## Metadata and structure

### `get_metadata()` {#get-metadata}

```typescript
get_metadata(): string   // JSON
```

Returns document metadata:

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

### `get_outline()` {#get-outline}

```typescript
get_outline(): string   // JSON
```

Returns the document outline (bookmarks) as a nested array:

```typescript
interface OutlineItem {
  title: string;
  dest_page: number;    // 0-based page index
  open: boolean;
  children: OutlineItem[];
}
```

### `resolve_font_name(page_index, resource_key)` {#resolve-font-name}

```typescript
resolve_font_name(page_index: number, resource_key: string): string
```

Resolves a PDF font resource key (e.g. `"F1"`) to the actual font name (e.g. `"Helvetica-Bold"`). Returns `"Helvetica"` as a fallback.

## Memory

### `free()` {#free}

```typescript
free(): void
```

Releases the WASM heap memory. Must be called when the document is no longer needed. After calling `free()`, all further method calls on the object throw.

Also implements `Symbol.dispose` for the `using` statement.

```typescript
using doc = WasmDocument.parse(bytes);
// doc.free() is called automatically
```
