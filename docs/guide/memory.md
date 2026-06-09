# Memory Management

WASM objects live on a **fixed-size heap** separate from JavaScript's GC. Forgetting to release them does not trigger the GC — it causes heap exhaustion that throws at the next allocation.

Every pdf-core object (`WasmDocument`, `WasmEditor`, `RenderResult`, `EditBlockRender`) has a `.free()` method and implements `Symbol.dispose`.

## The `using` keyword (recommended)

TypeScript 5.2+ and the TC39 Explicit Resource Management proposal add `using` for automatic cleanup:

```typescript
import { WasmDocument } from 'pdf-core';

{
  using doc = WasmDocument.parse(bytes);
  console.log(doc.page_count()); // doc.free() called automatically at block exit
}
```

`using` calls `.free()` even if an exception is thrown.

::: warning Transpilation
`using` requires TypeScript ≥ 5.2 with `"target": "ES2022"` or later, or a Babel/SWC plugin. Verify your build config supports it before using it in production.
:::

## Manual `.free()` in a `try/finally`

The safe fallback for any environment:

```typescript
const doc = WasmDocument.parse(bytes);
try {
  const result = WasmRenderer.render_page(doc, 0, 1.0);
  try {
    paintToCanvas(canvas, result);
  } finally {
    result.free();
  }
} finally {
  doc.free();
}
```

## React pattern

React hooks should free the document in the cleanup returned from `useEffect`:

```typescript
useEffect(() => {
  let doc: WasmDocument | null = null;
  let cancelled = false;

  (async () => {
    const bytes = await fetchPdf(url);
    if (cancelled) return;
    doc = WasmDocument.parse(bytes);
    setDoc(doc);
  })();

  return () => {
    cancelled = true;
    doc?.free();
  };
}, [url]);
```

The `usePdfDocument` hook in `@pdf-core/pdf-react` handles this automatically.

## Vue pattern

Use `onUnmounted` to free the document:

```typescript
const doc = ref<WasmDocument | null>(null);

onUnmounted(() => {
  doc.value?.free();
  doc.value = null;
});
```

The `usePdfDocument` composable in `@pdf-core/pdf-vue` handles this automatically.

## What NOT to do

```typescript
// ❌ Memory leak — caller receives ownership but might forget to free
async function loadPdf(url: string) {
  const bytes = await fetchBytes(url);
  return WasmDocument.parse(bytes);  // caller must free this
}

// ❌ Free then use (use-after-free)
doc.free();
doc.page_count(); // throws — WASM object is gone

// ❌ Free in render — RenderResult.free() must be called AFTER ctx.putImageData
const result = WasmRenderer.render_page(doc, 0, 1.0);
result.free(); // ❌ too early — rgba_bytes() is now invalid
ctx.putImageData(new ImageData(new Uint8ClampedArray(result.rgba_bytes()), ...), 0, 0);
```

## Correct RenderResult pattern

```typescript
const result = WasmRenderer.render_page(doc, pageIndex, scale);
// Use the result FIRST, free LAST
canvas.width  = result.width;
canvas.height = result.height;
ctx.putImageData(
  new ImageData(new Uint8ClampedArray(result.rgba_bytes()), result.width, result.height),
  0, 0,
);
result.free(); // ✅ free after all reads from rgba_bytes()
```
