# Getting Started

Install the SDK and render your first PDF in under 5 minutes.

## Install

::: code-group

```sh [npm]
npm install pdf-core vite-plugin-wasm vite-plugin-top-level-await
```

```sh [pnpm]
pnpm add pdf-core vite-plugin-wasm vite-plugin-top-level-await
```

```sh [yarn]
yarn add pdf-core vite-plugin-wasm vite-plugin-top-level-await
```

:::

## Configure your bundler

Add the WASM plugin to `vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import wasm from 'vite-plugin-wasm';
import topLevelAwait from 'vite-plugin-top-level-await';

export default defineConfig({
  plugins: [wasm(), topLevelAwait()],
});
```

## Initialise the WASM module

Call this **once** at application startup before any other pdf-core API:

```typescript
import init, { init_logging } from 'pdf-core';

await init();          // load and compile the WASM binary
init_logging();        // optional: route Rust log::* to console.*
```

## Open a PDF

```typescript
import { WasmDocument } from 'pdf-core';

const response = await fetch('/my-document.pdf');
const bytes = new Uint8Array(await response.arrayBuffer());

const doc = WasmDocument.parse(bytes);
console.log(`${doc.page_count()} pages`);
doc.free();            // release WASM memory when done
```

::: tip Using the `using` keyword
TypeScript 5.2+ supports the [Explicit Resource Management](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-2.html) proposal.
Every WASM object implements `Symbol.dispose`, so you can write:

```typescript
{
  using doc = WasmDocument.parse(bytes);
  console.log(doc.page_count()); // doc.free() called automatically
}
```

:::

## Render a page

```typescript
import { WasmDocument, WasmRenderer } from 'pdf-core';

const doc = WasmDocument.parse(bytes);
const canvas = document.getElementById('canvas') as HTMLCanvasElement;

const dpr = window.devicePixelRatio || 1;
const scale = 1.5;                               // logical scale factor
const result = WasmRenderer.render_page(doc, 0, scale * dpr);

canvas.width = result.width;
canvas.height = result.height;
canvas.style.width  = `${result.width  / dpr}px`;
canvas.style.height = `${result.height / dpr}px`;

const ctx = canvas.getContext('2d')!;
ctx.putImageData(
  new ImageData(new Uint8ClampedArray(result.rgba_bytes()), result.width, result.height),
  0, 0,
);
result.free();
doc.free();
```

## Use a framework component

If you prefer a drop-in component, install the React or Vue package instead:

::: code-group

```sh [React]
npm install @pdf-core/pdf-react pdf-core vite-plugin-wasm vite-plugin-top-level-await
```

```sh [Vue]
npm install @pdf-core/pdf-vue pdf-core vite-plugin-wasm vite-plugin-top-level-await
```

:::

Then drop in `<PdfViewer>`:

::: code-group

```tsx [React]
import { PdfViewer, usePdfDocument } from '@pdf-core/pdf-react';

function App() {
  const { doc, loading } = usePdfDocument('/my-document.pdf');
  if (loading || !doc) return <p>Loading…</p>;
  return <PdfViewer doc={doc} showThumbnails showSearch />;
}
```

```vue [Vue]
<script setup lang="ts">
import { PdfViewer, usePdfDocument } from '@pdf-core/pdf-vue';
import { ref } from 'vue';
const source = ref('/my-document.pdf');
const { doc, loading } = usePdfDocument(source);
</script>

<template>
  <PdfViewer v-if="doc" :doc="doc" :show-thumbnails="true" />
  <p v-else-if="loading">Loading…</p>
</template>
```

:::

## Next steps

- [Installation options](/guide/installation) — CDN, Webpack, Node.js
- [Core concepts](/guide/concepts) — WASM lifecycle, coordinate system, tiers
- [Memory management](/guide/memory) — `.free()`, `using`, common patterns
- [API reference](/api/document) — full `WasmDocument` API
