# @pdf-core/editor

`<pdf-editor>` — a framework-free PDF editor Web Component for the `pdf-core` engine. Shadow DOM, themeable with CSS variables, works in plain HTML, React, Vue, Angular and Svelte.

```sh
npm install @pdf-core/editor @pdf-core/sdk
```

```html
<script type="module">
  import '@pdf-core/editor';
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
| `wasm-url` | URL of `pdf_core_bg.wasm` if self-hosted |

## API

```ts
el.load(src: string | ArrayBuffer | Uint8Array, password?: string): Promise<void>
el.save(): Promise<Uint8Array>
el.setTool('select'): void
el.undo(): void; el.redo(): void
el.editor            // the @pdf-core/sdk PdfEditor, for advanced use
el.strings = { save: 'Lưu' }   // override UI strings
// events: ready | change | save | error | pagechange  (CustomEvent, detail below)
```

CSS variables: `--pdfe-accent`, `--pdfe-bg`, `--pdfe-surface`, `--pdfe-text`, `--pdfe-radius`, `--pdfe-font`.

The Ctrl/Cmd+S shortcut and the *Save PDF* button emit `save` (`detail.bytes`) and download the file.

License: Elastic License 2.0 (see `LICENSE`).
