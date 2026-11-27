---
title: Memory management (free)
description: Why every Recto SDK object must be released with free() or a using declaration, with correct patterns for plain TypeScript, React and Vue, and the mistakes to avoid.
---

# Memory management

WebAssembly objects live on a heap that the JavaScript garbage collector does not manage. Every `PdfDocument`, `PdfEditor`, `PdfWriter` and the raw objects behind them must be released with `free()`, or the memory stays allocated until the page closes.

All four SDK classes have a `free()` method and implement `Symbol.dispose`, so they work with the `using` keyword.

## The `using` keyword (recommended)

TypeScript 5.2 and later support explicit resource management. The object is freed at the end of the block, even when an exception is thrown:

```ts
import { initPdfSdk, openDocument } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());

{
  using doc = openDocument(bytes);
  console.log(doc.pageCount()); // doc.free() runs when the block ends
}
```

::: warning Transpilation
`using` needs TypeScript 5.2 or later (or a Babel or SWC plugin) and a runtime or helper that provides `Symbol.dispose`. Check that your build supports it before relying on it in production; otherwise use `try/finally`.
:::

## `try/finally`

The fallback that works everywhere:

```ts
import { initPdfSdk, PdfEditor } from '@rectopdf/sdk';

await initPdfSdk();
const bytes = new Uint8Array(await (await fetch('/doc.pdf')).arrayBuffer());

const editor = PdfEditor.open(bytes);
try {
  editor.setMetadata('Quarterly report', '', '', '');
  const saved = editor.save();
  console.log(saved.length);
} finally {
  editor.free();
}
```

## What you must free

| You get it from | Free it? |
|---|---|
| `PdfDocument.open`, `openDocument`, `openRemote` | Yes |
| `PdfEditor.open`, `openEditor` | Yes |
| `editor.document()` and `editor.committedDocument()` | Yes, each call returns a new document that you own. Free the old one before asking for a new one |
| `PdfWriter.create()` | Yes |
| `PdfRenderer.renderPage` / `renderToCanvas` | No. The SDK frees the intermediate pixel buffer itself and returns a plain `ImageData` |
| `el.editor` from `<pdf-editor>` | No. The element owns it |

## React

Free the document in the cleanup of the effect that created it:

```tsx
import { useEffect, useState } from 'react';
import { initPdfSdk, openDocument } from '@rectopdf/sdk';
import type { PdfDocument } from '@rectopdf/sdk';

export function usePageCount(url: string): number | null {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let doc: PdfDocument | null = null;
    let cancelled = false;
    (async () => {
      await initPdfSdk();
      const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
      if (cancelled) return;
      doc = openDocument(bytes);
      setCount(doc.pageCount());
    })();
    return () => {
      cancelled = true;
      doc?.free();
    };
  }, [url]);

  return count;
}
```

The `usePdfDocument` hook in `@rectopdf/react` does this for the raw WebAssembly document it returns.

## Vue

```ts
import { onUnmounted, ref } from 'vue';
import { openDocument } from '@rectopdf/sdk';
import type { PdfDocument } from '@rectopdf/sdk';

const doc = ref<PdfDocument | null>(null);

export function load(bytes: Uint8Array): void {
  doc.value?.free();
  doc.value = openDocument(bytes);
}

onUnmounted(() => {
  doc.value?.free();
  doc.value = null;
});
```

## Mistakes to avoid

```ts
import { openDocument } from '@rectopdf/sdk';
import type { PdfDocument } from '@rectopdf/sdk';

// Leak: the caller receives ownership and may forget to free.
export function loadPdf(bytes: Uint8Array): PdfDocument {
  return openDocument(bytes); // document the ownership, or return a disposable scope instead
}

// Use after free: any call on a freed object throws.
export function broken(bytes: Uint8Array): number {
  const doc = openDocument(bytes);
  doc.free();
  return doc.pageCount(); // throws: the WebAssembly object is gone
}
```
