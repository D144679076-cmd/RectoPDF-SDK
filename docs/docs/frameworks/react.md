---
title: React
description: Use Recto in React 18 or later with the PdfEditor component from @rectopdf/react - props, event callbacks, the imperative handle, the viewer building blocks and hooks, and common pitfalls.
---

# React

Use `PdfEditor` from `@rectopdf/react` for a full editor in React 18 or later. It is a thin wrapper around the `<pdf-editor>` web component: props become attributes, element events become callbacks, and a `ref` exposes the methods.

```sh
npm install @rectopdf/react @rectopdf/sdk
```

`@rectopdf/react` brings `@rectopdf/editor` with it. `react` and `react-dom` (18 or later) and `@rectopdf/sdk` are peer dependencies.

## PdfEditor

```tsx
import { useRef } from 'react';
import { PdfEditor } from '@rectopdf/react';
import type { PdfEditorHandle } from '@rectopdf/react';

export function Viewer({ url }: { url: string }) {
  const ref = useRef<PdfEditorHandle>(null);

  return (
    <PdfEditor
      ref={ref}
      src={url}
      lang="en"
      theme="light"
      zoom="fit-width"
      licenseKey={import.meta.env['VITE_RECTO_KEY']}
      onReady={({ pageCount }) => console.log('pages', pageCount)}
      onChange={({ dirty }) => console.log('dirty', dirty)}
      onSave={(bytes) => console.log('send', bytes.length, 'bytes to your backend')}
      onError={({ code, message }) => console.warn(code, message)}
      style={{ height: '100vh' }}
    />
  );
}
```

### Props

| Prop | Type | Maps to |
|---|---|---|
| `src` | `string` | `src` attribute |
| `tools` | `string` | `tools` attribute (comma-separated groups) |
| `lang` | `string` | `lang` attribute: `en` or `vi` |
| `theme` | `'light' \| 'dark'` | `theme` attribute |
| `zoom` | `number \| 'fit-width'` | `zoom` attribute |
| `licenseKey` | `string` | `license-key` attribute |
| `wasmUrl` | `string` | `wasm-url` attribute |
| `strings` | `Strings` | `strings` property (UI text overrides) |
| `className`, `style` | | Applied to the element. Give it a height |
| `onReady` | `({ pageCount }) => void` | `ready` event |
| `onChange` | `({ dirty, canUndo, canRedo }) => void` | `change` event |
| `onSave` | `(bytes: Uint8Array) => void` | `save` event (the callback gets the bytes, not the event) |
| `onError` | `(detail) => void` | `error` event: `{ error, code, message, licenseKind? }` |
| `onPageChange` | `({ page, pageCount }) => void` | `pagechange` event (1-based `page`) |

Attributes, events and their meaning are described in the [`<pdf-editor>` guide](../guide/pdf-editor).

### The handle

`ref` gives you:

| Member | Description |
|---|---|
| `load(source, password?)` | Open a URL, `ArrayBuffer` or `Uint8Array` |
| `save()` | Resolves with the bytes and fires `onSave` |
| `setTool(id)`, `undo()`, `redo()` | Same as the element |
| `element` | The underlying `<pdf-editor>` element (or `null`), for `goToPage`, `setZoom`, `editor` and the rest |

```tsx
import { useRef } from 'react';
import { PdfEditor } from '@rectopdf/react';
import type { PdfEditorHandle } from '@rectopdf/react';

export function Opener() {
  const ref = useRef<PdfEditorHandle>(null);

  async function onFile(file: File) {
    await ref.current?.load(new Uint8Array(await file.arrayBuffer()));
    ref.current?.element?.goToPage(1);
  }

  return (
    <>
      <input type="file" accept="application/pdf" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
      <PdfEditor ref={ref} style={{ height: '80vh' }} />
    </>
  );
}
```

Event listeners are attached directly to the element, not through React's synthetic events, so they work with React 18. Callbacks always see the latest props.

## Building blocks

The package also exports `PdfViewer`, `PdfPage`, `PdfThumbnails`, `PdfSearchPanel`, `AnnotationLayer`, `FormLayer` and `Toolbar`, plus the hooks `usePdfDocument`, `usePdfRenderer` and `useSearch`. They work on the raw WebAssembly `WasmDocument`, not on the SDK's `PdfDocument` class, and they do not edit. Use them if you want to build a custom viewer.

```tsx
import { PdfViewer, usePdfDocument } from '@rectopdf/react';

export function SimpleViewer({ url }: { url: string }) {
  const { doc, loading, error } = usePdfDocument(url);
  if (loading) return <p>Loading...</p>;
  if (error || !doc) return <p>Could not open the file.</p>;
  return <PdfViewer doc={doc} showThumbnails showSearch />;
}
```

`usePdfDocument(source, password?)` takes a URL string or bytes, initialises the engine for you, and frees the document when it is replaced or the component unmounts. `PdfViewer` props are `doc`, `initialScale`, `showThumbnails`, `showSearch` and `onScaleChange`.

## Things to know

- React 18 StrictMode mounts effects twice in development. The wrapper is safe for this; the engine loads once.
- In a server-rendering framework, the editor must render on the client only; see [Next.js](./nextjs).
- The `PdfEditor` wrapper has the same [current limitations](../guide/pdf-editor#current-limitations) as the element: text editing and saving work; formatting, annotation tools, signing and page operations are not in the UI yet.
