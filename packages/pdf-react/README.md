# @pdf-core/pdf-react

React 18+ components (viewer, pages, thumbnails, search, annotation and form layers) for the `pdf-core` PDF engine.

Install alongside the engine package:

```sh
npm install @pdf-core/pdf-react @pdf-core/sdk
```

License: Elastic License 2.0 (see `LICENSE`).

## `<PdfEditor>`

A full editor UI (viewer, thumbnails, search, save) as a thin wrapper around the `<pdf-editor>` Web Component from `@pdf-core/editor`:

```tsx
import { PdfEditor, type PdfEditorHandle } from '@pdf-core/pdf-react';

const ref = useRef<PdfEditorHandle>(null);
<PdfEditor ref={ref} src="/file.pdf" lang="en" onSave={(bytes) => upload(bytes)} style={{ height: '100vh' }} />;
```

Props map to attributes, `onReady` / `onChange` / `onSave` / `onError` / `onPageChange` to the element's events, and `ref` exposes `load`, `save`, `setTool`, `undo`, `redo`.
