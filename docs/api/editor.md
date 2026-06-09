# WasmEditor

`WasmEditor` is a read-write PDF session. It wraps the parsed document and accumulates edits in a copy-on-write pool. Call `save()` to serialise the current state to PDF bytes.

## Opening a document

### `WasmEditor.open(bytes)` {#open}

```typescript
static open(bytes: Uint8Array): WasmEditor
```

### `WasmEditor.open_with_password(bytes, password)` {#open-with-password}

```typescript
static open_with_password(bytes: Uint8Array, password: string): WasmEditor
```

`password` is the plain UTF-8 string (not encoded).

## Reading current state

### `page_count()` {#page-count}

```typescript
page_count(): number
```

### `borrow_doc()` {#borrow-doc}

```typescript
borrow_doc(): WasmDocument
```

Returns a `WasmDocument` view of the **original** (unedited) bytes. Cheaper than re-parsing — skips XRef traversal. Call `free()` on the returned document when done.

### `make_committed_doc()` {#make-committed-doc}

```typescript
make_committed_doc(): WasmDocument
```

Returns a `WasmDocument` reflecting all committed edits **without** serialising or re-parsing. Use this to render the current edited state. Cheaper than `save()` + `WasmDocument.parse()`.

### `render_page(page_index, scale)` {#render-page}

```typescript
render_page(page_index: number, scale: number): RenderResult
```

Renders a page from the editor's **current edited state**. This overlays writer-pool objects on the pristine document without a byte reparse.

## Saving

### `save()` {#save}

```typescript
save(): Uint8Array
```

Serialises the document as PDF bytes using an incremental update. Without an active Pro/Enterprise license, a visible watermark is burned onto every page.

```typescript
const bytes = editor.save();
const blob = new Blob([bytes], { type: 'application/pdf' });
const url = URL.createObjectURL(blob);
```

## Undo / Redo

```typescript
can_undo(): boolean
can_redo(): boolean
undo(): boolean    // returns true if a change was reverted
redo(): boolean    // returns true if a change was re-applied
```

## Annotations

All coordinates are in PDF user-space points (origin bottom-left).

### Highlight {#add-highlight}

```typescript
add_highlight(
  page_index: number,
  quad_points: Float64Array,   // flat array of 8·n values for n quads
  r: number, g: number, b: number,   // color in 0–1 range
): void
```

### Underline / Strikeout {#add-underline-strikeout}

```typescript
add_underline(page_index: number, quad_points: Float64Array, r, g, b): void
add_strikeout(page_index: number, quad_points: Float64Array, r, g, b): void
```

### Ink (freehand) {#add-ink}

```typescript
add_ink(
  page_index: number,
  points: Float64Array,   // [x0, y0, x1, y1, …]
  r: number, g: number, b: number,
  line_width: number,
): void
```

### Text annotation (sticky note) {#add-text-annotation}

```typescript
add_text_annotation(
  page_index: number,
  x: number, y: number, width: number, height: number,
  contents: string,
): void
```

### Free text box {#add-text-box}

```typescript
add_text_box(
  page_index: number,
  x: number, y: number, width: number, height: number,
  text: string,
  font_name: string,    // must be a Standard-14 font name
  font_size: number,
  r: number, g: number, b: number,
  align: number,        // 0=left, 1=center, 2=right
): void
```

### Link {#add-link}

```typescript
add_link(
  page_index: number,
  x: number, y: number, width: number, height: number,
  uri: string,
): void
```

### Flatten {#flatten}

```typescript
flatten_annotations(page_index: number): void
flatten_all_annotations(): void
```

Burns annotation visuals into the page content stream, removing the `/Annots` array.

## Drawing

```typescript
draw_text(page_index, x, y, text, font_name, font_size, r, g, b): void
draw_line(page_index, x1, y1, x2, y2, r, g, b, line_width): void
draw_filled_rect(page_index, x, y, width, height, r, g, b): void
draw_stroked_rect(page_index, x, y, width, height, r, g, b, line_width): void
draw_ellipse(page_index, cx, cy, rx, ry, fill_r, fill_g, fill_b, stroke_r, stroke_g, stroke_b, line_width): void
```

## Images

```typescript
// JPEG
place_jpeg(page_index, x, y, display_w, display_h, jpeg_data, pixel_width, pixel_height): void

// Raw RGB (3 bytes per pixel, row-major)
place_rgb_image(page_index, x, y, display_w, display_h, pixels, width, height): void
```

## Page management

```typescript
add_blank_page(index: number, width_pt: number, height_pt: number): void
delete_page(index: number): void
move_page(from_index: number, to_index: number): void
rotate_page(index: number, degrees: number): void   // must be multiple of 90
set_crop_box(index, x1, y1, x2, y2): void
extract_pages(start: number, end: number): Uint8Array  // requires Pro license
```

## Forms (AcroForm)

### `get_form_fields()` {#get-form-fields}

```typescript
get_form_fields(): string   // JSON
```

Returns all interactive form fields:

```typescript
interface FormField {
  id: number;
  name: string;
  full_name: string;
  field_type: string;       // "Tx" | "Btn" | "Ch"
  value: string;
  checked: boolean;         // for checkboxes
  readonly: boolean;
  required: boolean;
  rect: [number, number, number, number];
  options: string[];        // for combo/list fields
}
```

Returns `"[]"` when the document has no `/AcroForm`.

### `set_field_value(field_name, value)` / `get_field_value(field_name)` {#set-field-value}

```typescript
set_field_value(field_name: string, value: string): void
get_field_value(field_name: string): string
```

For checkboxes, pass `"true"` or `"Yes"` to check, anything else to uncheck.

## Redaction

```typescript
add_redact(page_index, x, y, width, height, r, g, b): void
apply_redactions(): void
```

`add_redact` marks a rectangle for redaction. `apply_redactions()` permanently removes the underlying content and fills the area with the specified colour.

## Metadata

```typescript
set_metadata(title: string, author: string, subject: string, keywords: string): void
```

Pass an empty string to leave a field unchanged.

## Digital signatures

```typescript
is_signed(): boolean
```

Returns `true` if the PDF contains a digital signature. Editing and re-saving will invalidate the signature — warn the user before proceeding.

## Memory

```typescript
free(): void
```

Same as `WasmDocument.free()`. Call when the editor session ends, or use `using`.
