# WasmRenderer

`WasmRenderer` is a **stateless** renderer. It has no constructor — call `render_page()` as a static method.

## `WasmRenderer.render_page(doc, page_index, scale)` {#render-page}

```typescript
static render_page(doc: WasmDocument, page_index: number, scale: number): RenderResult
```

Renders `page_index` (0-based) to a raw RGBA pixel buffer.

| Parameter | Description |
|---|---|
| `doc` | A parsed `WasmDocument` (or the live-view from `WasmEditor.make_committed_doc()`) |
| `page_index` | 0-based page index |
| `scale` | Resolution: `1.0` = 72 DPI, `2.0` = 144 DPI. Pass `cssScale × devicePixelRatio` for HiDPI. |

Returns a [`RenderResult`](#renderresult).

## RenderResult {#renderresult}

### Properties

| Property | Type | Description |
|---|---|---|
| `width` | `number` | Bitmap width in **physical pixels** |
| `height` | `number` | Bitmap height in **physical pixels** |

### Methods

#### `rgba_bytes()` {#rgba-bytes}

```typescript
rgba_bytes(): Uint8Array
```

Returns the raw pixel data as a flat `Uint8Array`. Format: row-major RGBA, 4 bytes per pixel, straight (un-premultiplied) alpha, values 0–255.

::: warning Call before `free()`
The returned `Uint8Array` is a **view into WASM memory**. It becomes invalid after `result.free()`. Always call `rgba_bytes()` and finish using the data **before** calling `free()`.
:::

#### `free()` {#free}

```typescript
free(): void
```

Releases the WASM pixel buffer. Also implements `Symbol.dispose`.

## Complete render-to-canvas example

```typescript
import { WasmDocument, WasmRenderer } from 'pdf-core';

async function renderPage(
  canvas: HTMLCanvasElement,
  doc: WasmDocument,
  pageIndex: number,
  cssScale: number,
) {
  const dpr = window.devicePixelRatio || 1;
  const result = WasmRenderer.render_page(doc, pageIndex, cssScale * dpr);

  // Physical (device) pixel dimensions
  canvas.width  = result.width;
  canvas.height = result.height;

  // Logical (CSS) pixel dimensions
  canvas.style.width  = `${result.width  / dpr}px`;
  canvas.style.height = `${result.height / dpr}px`;

  const ctx = canvas.getContext('2d')!;
  ctx.putImageData(
    new ImageData(
      new Uint8ClampedArray(result.rgba_bytes()),
      result.width,
      result.height,
    ),
    0, 0,
  );

  result.free();  // ✅ after all reads from rgba_bytes()
}
```

## Rendering edited state from an editor

To render a page that reflects uncommitted edits (e.g. after adding an annotation), use `WasmEditor.render_page()` rather than the static renderer. It overlays the editor's copy-on-write changes without a full document serialise:

```typescript
const result = editor.render_page(pageIndex, cssScale * dpr);
// use result the same way — same RenderResult shape
result.free();
```

To render the committed state cheaply without saving, call `editor.make_committed_doc()` and pass the result to `WasmRenderer.render_page`:

```typescript
using committedDoc = editor.make_committed_doc();
const result = WasmRenderer.render_page(committedDoc, pageIndex, scale);
// paint to canvas…
result.free();
```
