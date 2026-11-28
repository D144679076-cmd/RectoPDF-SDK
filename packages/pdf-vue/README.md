# @rectopdf/vue

Vue 3 components (viewer, pages, thumbnails, search, annotation and form layers) for the Recto PDF engine.

Install alongside the engine package:

```sh
npm install @rectopdf/vue @rectopdf/sdk
```

License: Elastic License 2.0 (see `LICENSE`).

## `<PdfEditor>`

A full editor UI (viewer, thumbnails, search, save) as a thin wrapper around the `<pdf-editor>` Web Component from `@rectopdf/editor`:

```vue
<PdfEditor ref="editor" src="/file.pdf" lang="en" @save="(bytes) => upload(bytes)" style="height: 100vh" />
```

Props map to attributes, the `ready` / `change` / `save` / `error` / `pagechange` events are re-emitted, and the component instance exposes `load`, `save`, `setTool`, `undo`, `redo`.

## Docs

Guide: <https://recto.lynx-lab.org/docs/frameworks/vue> · Product site: <https://recto.lynx-lab.org>

Pro and Enterprise features need a license key: <https://recto.lynx-lab.org/pricing>.
