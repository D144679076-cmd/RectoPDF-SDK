# @rectopdf/editor

`<pdf-editor>` — a framework-free PDF editor Web Component for the Recto engine. Shadow DOM, themeable with CSS variables, works in plain HTML, React, Vue, Angular and Svelte.

```sh
npm install @rectopdf/editor @rectopdf/sdk
```

```html
<script type="module">
  import '@rectopdf/editor';
</script>
<pdf-editor src="/file.pdf" tools="view" lang="en" style="height: 100vh"></pdf-editor>
```

## Attributes

| Attribute | Meaning |
|---|---|
| `src` | URL of a PDF to open |
| `tools` | Comma separated tool groups to show (default: all registered) |
| `lang` | `en` (default) or `vi` |
| `theme` | `light` (default) or `dark` |
| `zoom` | Initial zoom: a number (`1` = 100%) or `fit-width` |
| `license-key` | Ed25519 license key (may be domain-locked). A rejected key shows a banner and emits `error` with `code: "license"` and `detail.licenseKind`; see the licensing guide |
| `wasm-url` | URL of `rectopdf_bg.wasm` if self-hosted |
| `render-worker` | `off` renders pages on the main thread. By default pages render in a Web Worker (own engine instance) and fall back to the main thread when workers are unavailable; encrypted documents always render on the main thread |

## API

```ts
el.load(src: string | ArrayBuffer | Uint8Array, password?: string): Promise<void>
el.save(): Promise<Uint8Array>
el.setTool('select'): void
el.undo(): void; el.redo(): void   // engine history; an open text line is applied first
el.editor            // the @rectopdf/sdk PdfEditor, for advanced use
el.strings = { save: 'Lưu' }   // override UI strings
// events: ready | change | save | error | pagechange  (CustomEvent, detail below)
```

CSS variables: `--pdfe-accent`, `--pdfe-bg`, `--pdfe-surface`, `--pdfe-text`, `--pdfe-radius`, `--pdfe-font`.

The Ctrl/Cmd+S shortcut and the *Save PDF* button emit `save` (`detail.bytes`) and download the file.

License: Elastic License 2.0 (see `LICENSE`).

## Docs

Guide: <https://recto.lynx-lab.org/docs/guide/pdf-editor> · Product site: <https://recto.lynx-lab.org>

Pro and Enterprise features need a license key: <https://recto.lynx-lab.org/pricing>.
