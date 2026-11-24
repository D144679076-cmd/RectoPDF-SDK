# @pdf-core/pdf-vue

Vue 3 components (viewer, pages, thumbnails, search, annotation and form layers) for the `pdf-core` PDF engine.

Install alongside the engine package:

```sh
npm install @pdf-core/pdf-vue @pdf-core/sdk
```

License: Elastic License 2.0 (see `LICENSE`).

## `<PdfEditor>`

A full editor UI (viewer, thumbnails, search, save) as a thin wrapper around the `<pdf-editor>` Web Component from `@pdf-core/editor`:

```vue
<PdfEditor ref="editor" src="/file.pdf" lang="en" @save="(bytes) => upload(bytes)" style="height: 100vh" />
```

Props map to attributes, the `ready` / `change` / `save` / `error` / `pagechange` events are re-emitted, and the component instance exposes `load`, `save`, `setTool`, `undo`, `redo`.
