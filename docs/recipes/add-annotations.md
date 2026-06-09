# Add Annotations

Add highlights, sticky notes, ink strokes, underlines, free text boxes, and links to a PDF.

All coordinates are in **PDF user-space points** (origin bottom-left, 1 pt = 1/72 inch).

## Highlight

```typescript
import { WasmEditor } from 'pdf-core';

const editor = WasmEditor.open(bytes);

// quad_points: flat array of 8 values per quadrilateral [x1,y1 x2,y2 x3,y3 x4,y4]
// For a simple rectangle covering the word "Invoice" at (100, 700, 180, 715):
const quad = new Float64Array([
  100, 715,   // top-left
  180, 715,   // top-right
  100, 700,   // bottom-left
  180, 700,   // bottom-right
]);
editor.add_highlight(0, quad, 1, 0.9, 0);  // yellow
```

## Sticky note (Text annotation)

```typescript
editor.add_text_annotation(
  0,           // page index
  100, 700,    // x, y (bottom-left of the annotation icon)
  24, 24,      // width, height
  'Review this section before signing.',
);
```

## Free text box

```typescript
editor.add_text_box(
  0,
  72, 500,     // x, y (bottom-left)
  200, 40,     // width, height
  'Approved by Legal',
  'Helvetica-Bold',
  12,
  0, 0, 0.6,  // r, g, b (dark blue)
  0,           // align: 0=left, 1=center, 2=right
);
```

Available font names: `Helvetica`, `Helvetica-Bold`, `Helvetica-Oblique`, `Helvetica-BoldOblique`,
`Times-Roman`, `Times-Bold`, `Times-Italic`, `Times-BoldItalic`,
`Courier`, `Courier-Bold`, `Courier-Oblique`, `Courier-BoldOblique`,
`Symbol`, `ZapfDingbats`.

## Underline / Strikeout

Same quad_points format as highlight:

```typescript
editor.add_underline(0, quad, 0.1, 0.1, 0.9);   // blue underline
editor.add_strikeout(0, quad, 0.9, 0.1, 0.1);   // red strikeout
```

## Freehand ink stroke

```typescript
// points: interleaved x,y pairs [x0, y0, x1, y1, …]
const stroke = new Float64Array([100, 700, 110, 720, 120, 705, 130, 710]);
editor.add_ink(0, stroke, 0, 0, 0, 2);   // black, 2pt line width
```

## Link annotation

```typescript
editor.add_link(
  0,
  72, 600,    // x, y
  144, 20,    // width, height
  'https://example.com',
);
```

## Flatten (bake into content)

Flattening removes the annotation objects and burns their visual into the page content stream:

```typescript
editor.flatten_annotations(0);       // one page
editor.flatten_all_annotations();    // every page
```

Useful before printing or when the target viewer doesn't support annotations.

## Save and download

```typescript
const savedBytes = editor.save();
editor.free();

const blob = new Blob([savedBytes], { type: 'application/pdf' });
const url = URL.createObjectURL(blob);
const a = Object.assign(document.createElement('a'), { href: url, download: 'annotated.pdf' });
a.click();
URL.revokeObjectURL(url);
```

## Converting search results to highlight quads

```typescript
import { WasmDocument, WasmEditor } from 'pdf-core';

function highlightSearchResults(editor: WasmEditor, doc: WasmDocument, query: string) {
  const matches = JSON.parse(doc.search_text(query, false));
  for (const m of matches) {
    const [x1, y1, x2, y2] = m.bounds;
    const quad = new Float64Array([x1, y2, x2, y2, x1, y1, x2, y1]);
    editor.add_highlight(m.page_index, quad, 1, 0.9, 0);
  }
}
```
