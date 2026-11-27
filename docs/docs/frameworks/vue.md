---
title: Vue 3
description: Use Recto in Vue 3 with the PdfEditor component from @rectopdf/vue - props, emitted events, the exposed methods, the viewer building blocks and composables.
---

# Vue 3

Use `PdfEditor` from `@rectopdf/vue` for a full editor in Vue 3. It wraps the `<pdf-editor>` web component: props become attributes, element events are re-emitted as Vue events, and the instance exposes methods.

```sh
npm install @rectopdf/vue @rectopdf/sdk
```

`@rectopdf/vue` brings `@rectopdf/editor` with it. `vue` 3 and `@rectopdf/sdk` are peer dependencies.

## PdfEditor

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { PdfEditor } from '@rectopdf/vue';

const licenseKey = import.meta.env['VITE_RECTO_KEY'] as string | undefined;
const editor = ref<{ save(): Promise<Uint8Array>; load(s: string | Uint8Array, password?: string): Promise<void> } | null>(null);

function onSave(bytes: Uint8Array) {
  console.log('saved', bytes.length);
}
function onError(detail: { code: string; message: string }) {
  console.warn(detail.code, detail.message);
}
</script>

<template>
  <PdfEditor
    ref="editor"
    src="/file.pdf"
    lang="en"
    theme="light"
    zoom="fit-width"
    :license-key="licenseKey"
    style="height: 100vh"
    @ready="({ pageCount }) => console.log(pageCount)"
    @save="onSave"
    @error="onError"
  />
</template>
```

### Props

`src`, `tools`, `lang`, `theme` (`'light' | 'dark'`), `zoom` (number or `'fit-width'`), `licenseKey`, `wasmUrl` and `strings` map to the element's attributes and property of the same meaning (see the [`<pdf-editor>` guide](../guide/pdf-editor)). Use kebab-case in templates (`:license-key`, `:wasm-url`).

### Events

| Event | Payload |
|---|---|
| `ready` | `{ pageCount }` |
| `change` | `{ dirty, canUndo, canRedo }` |
| `save` | `bytes: Uint8Array` (the bytes themselves, not the event) |
| `error` | `{ error, code, message, licenseKind? }` |
| `pagechange` | `{ page, pageCount }` (1-based) |

### Exposed methods

Through a template ref: `load(source, password?)`, `save()`, `setTool(id)`, `undo()`, `redo()`, and `element` (the underlying `<pdf-editor>` element, for `goToPage`, `setZoom` and `editor`).

## Building blocks

The package also exports `PdfViewer`, `PdfPage`, `PdfThumbnails`, `PdfSearchPanel`, `AnnotationLayer`, `FormLayer` and `Toolbar`, and the composables `usePdfDocument`, `usePdfRenderer` and `useSearch`. They read the raw WebAssembly `WasmDocument` and do not edit.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { PdfViewer, usePdfDocument } from '@rectopdf/vue';

const source = ref<string | null>('/file.pdf');
const { doc, loading, error } = usePdfDocument(source);
</script>

<template>
  <PdfViewer v-if="doc" :doc="doc" :show-thumbnails="true" :show-search="true" />
  <p v-else-if="loading">Loading...</p>
  <p v-else-if="error">Could not open the file.</p>
</template>
```

`usePdfDocument(source, password?)` takes refs, re-opens when they change, initialises the engine, and frees the document when it is replaced or the component unmounts.

## Things to know

- Tell Vue that `pdf-editor` is a custom element only if you use the tag directly: set `compilerOptions.isCustomElement: (tag) => tag === 'pdf-editor'` in your Vue plugin. The `PdfEditor` component does not need it.
- In Nuxt or other server-rendering setups, render the editor on the client only (wrap it in `<ClientOnly>`).
- The same [current limitations](../guide/pdf-editor#current-limitations) as the element apply.
