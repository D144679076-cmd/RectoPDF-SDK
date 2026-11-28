# Recto

Recto is a PDF SDK written in Rust and compiled to WebAssembly that lets apps view, search, edit, sign and redact PDFs — in the browser or natively.

[Site](https://recto.lynx-lab.org) · [Docs](https://recto.lynx-lab.org/docs/) · [Pricing](https://recto.lynx-lab.org/pricing) · [Free web app](https://recto.lynx-lab.org/app)

Status: pre-1.0, early product. Read the [current limitations](https://recto.lynx-lab.org/docs/guide/pdf-editor#current-limitations) before you plan around a feature.

## Install

```sh
npm install @rectopdf/editor @rectopdf/sdk   # browser: <pdf-editor> + engine
cargo add rectopdf@0.3                       # Rust, i.e. rectopdf = "0.3" in Cargo.toml
```

## Quick start

### HTML

```html
<script type="module">
  import '@rectopdf/editor';
</script>
<pdf-editor src="/file.pdf" tools="view" lang="en" style="height: 100vh"></pdf-editor>
```

`save()` returns the edited PDF as a `Uint8Array`; the `ready`, `change`, `save`, `error` and `pagechange` events are documented in the [`<pdf-editor>` guide](https://recto.lynx-lab.org/docs/guide/pdf-editor).

### React

```sh
npm install @rectopdf/react @rectopdf/sdk
```

```tsx
import { PdfEditor } from '@rectopdf/react';

export function Viewer({ url }: { url: string }) {
  return (
    <PdfEditor
      src={url}
      lang="en"
      onReady={({ pageCount }) => console.log('pages', pageCount)}
      onSave={(bytes) => console.log('send', bytes.length, 'bytes to your backend')}
      style={{ height: '100vh' }}
    />
  );
}
```

### Vue 3

```sh
npm install @rectopdf/vue @rectopdf/sdk
```

```vue
<script setup lang="ts">
import { PdfEditor } from '@rectopdf/vue';
function onSave(bytes: Uint8Array) {
  console.log('saved', bytes.length);
}
</script>

<template>
  <PdfEditor src="/file.pdf" lang="en" style="height: 100vh" @save="onSave" />
</template>
```

### Rust

```toml
rectopdf = { version = "0.3", features = ["render"] }
```

```rust
use rectopdf::render::page_renderer::render_page_rgba;
use rectopdf::PdfDocument;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let doc = PdfDocument::parse(std::fs::read("input.pdf")?)?;
    // scale 1.0 is 72 DPI; returns straight (non-premultiplied) RGBA.
    let (width, height, rgba) = render_page_rgba(&doc, 0, 2.0)?;
    println!("{width}x{height}, {} bytes", rgba.len());
    Ok(())
}
```

Cargo features, search, editing and the `pdf-server` REST binary: [Rust guide](https://recto.lynx-lab.org/docs/guide/rust).

## Packages

| Package | Version | What it is |
|---|---|---|
| crate `rectopdf` | 0.3.0 | The engine: parser, text, render, editing, forms, crypto, signatures. Native and `wasm32-unknown-unknown`. |
| `@rectopdf/sdk` | 0.2.0 | The engine as WebAssembly with a typed JavaScript API. |
| `@rectopdf/viewer` | 0.2.0 | Read-only build (parse, render, text, search); no editing, forms, signing or encryption. |
| `@rectopdf/ui-core` | 0.2.0 | Framework-agnostic coordinate math, DPI and canvas helpers. |
| `@rectopdf/editor` | 0.2.0 | The `<pdf-editor>` Web Component. |
| `@rectopdf/react` | 0.2.0 | React 18+ components. |
| `@rectopdf/vue` | 0.2.0 | Vue 3 components. |

The crate and the npm packages are versioned and released independently (`crate-v*` and `npm-v*` tags).

## Repository layout

| Path | What it is | Ships |
|---|---|---|
| `pdf-editor-rust-core/` | Engine, a git submodule ([RustPDF-core](https://github.com/D144679076-cmd/RustPDF-core)); crate `rectopdf` | Yes (crate) |
| `packages/` | The npm workspaces listed above | Yes (npm) |
| `docs/` | Product site and docs (VitePress), deployed to recto.lynx-lab.org | Yes (site) |
| `apps/quota-worker/` | Cloudflare Worker that enforces the free web app's daily limit | Site infrastructure |
| `clients/` | Python, Java and .NET HTTP clients for the engine's REST server `pdf-server` (Enterprise, `server` feature) | Not published yet |
| `e2e/` | Cross-package end-to-end tests | No |
| `scripts/` | Gate, docs and release scripts | No |
| `commercial-fonts/` | Permissively licensed font library, see its `LICENSE-SUMMARY.md` | No |
| `pdf-app-core/`, `pdf-desktop/`, `pdf-mobile/` | Dioxus native apps (submodules) | Not part of this release |
| `web-editor/` | Older Quasar web editor | Not part of this release |

## Build from source

Prerequisites:

- Rust 1.88 or newer (the crate's `rust-version`) and the `wasm32-unknown-unknown` target
- [wasm-pack](https://rustwasm.github.io/wasm-pack/)
- Node 20
- wasi-sdk 34, only for the SDK build that includes the JavaScript-actions engine (QuickJS)
- `mutool` (Debian/Ubuntu: `apt install mupdf-tools`), only to generate the render snapshot references

Clone with submodules. The submodule URLs are SSH; without a key use the HTTPS rewrite first:

```sh
git config --global url."https://github.com/".insteadOf git@github.com:
git clone --recurse-submodules <repository-url>
```

Engine and WebAssembly builds (run in `pdf-editor-rust-core/`):

| Command | Output |
|---|---|
| `make wasm-viewer` | `packages/viewer/pkg`, the read-only build |
| `make wasm-sdk` | `packages/sdk/pkg`, full SDK with JS actions; needs the wasi-sdk environment (`WASI_SDK`, `CC`, `AR`, `CFLAGS`, `BINDGEN_EXTRA_CLANG_ARGS`), see the `wasi()` helper in `scripts/full-gate.sh` |
| `make wasm-sdk-no-js` | `pkg/`, full SDK without the QuickJS C layer; no wasi-sdk needed |
| `make check-size` | Checks the built `.wasm` files against the size budgets |

`LICENSE_TEST=1` (dev and e2e builds only) embeds the public test license key; see the header of the Makefile.

npm packages (workspaces in `packages/`: `pdf-ui-core`, `sdk`, `editor`, `pdf-react`, `pdf-vue`, `viewer`). Run the WebAssembly build first: the SDK type-checks against the generated `pkg/rectopdf.d.ts`.

```sh
cd packages && npm install
npm --prefix sdk run build      # tsc --noEmit && vite build
npm --prefix editor run build   # tsc --noEmit && vite build
npm --prefix pdf-react run build
npm --prefix pdf-vue run build
```

`@rectopdf/viewer` is built by `make wasm-viewer`; `@rectopdf/ui-core` builds with `tsc`.

## Test

```sh
cd pdf-editor-rust-core
cargo test                                                  # no features
cargo test --features render,ua,forms,signatures,search,crypto,trust-roots
cargo test --features render,ua,forms,signatures,search,crypto,trust-roots,js-actions
cd ../packages/editor
npx vitest run                                              # unit tests (same in each package)
npx playwright test                                         # browser tests
```

The full local gate runs everything: fmt, clippy, tests over the feature sets, `wasm32` build, `cargo audit`, release WASM builds and size checks, `npm pack --dry-run`, package unit tests and the Playwright suites.

```sh
scripts/full-gate.sh   # from the repo root; logs in /tmp/rectopdf-gate
```

It needs wasi-sdk 34 (`WASI_SDK`, default `~/.local/share/wasi-sdk-34.0-x86_64-linux`), the Playwright browsers, and `PW_LIBS` pointing at extra shared libraries if Chromium needs them. Details: [TESTING.md](TESTING.md).

## Docs

- [Getting started](https://recto.lynx-lab.org/docs/guide/getting-started)
- [`<pdf-editor>` guide](https://recto.lynx-lab.org/docs/guide/pdf-editor)
- [React](https://recto.lynx-lab.org/docs/frameworks/react) and [Vue](https://recto.lynx-lab.org/docs/frameworks/vue)
- [Rust crate](https://recto.lynx-lab.org/docs/guide/rust)
- [Licensing](https://recto.lynx-lab.org/docs/guide/licensing)
- [WASM bundle size](https://recto.lynx-lab.org/docs/guide/wasm-bundle-size)
- Recipes: [open and render](https://recto.lynx-lab.org/docs/recipes/open-and-render), [search and highlight](https://recto.lynx-lab.org/docs/recipes/search-and-highlight), [fill a form](https://recto.lynx-lab.org/docs/recipes/fill-a-form), [redact content](https://recto.lynx-lab.org/docs/recipes/redact-content), [sign with PAdES](https://recto.lynx-lab.org/docs/recipes/sign-pades)
- [FAQ](https://recto.lynx-lab.org/docs/faq) and [llms.txt](https://recto.lynx-lab.org/llms.txt)

## License

Recto is licensed under the Elastic License 2.0 (ELv2); the [LICENSE](LICENSE) file is the binding text. You may use, copy, modify and distribute it, including inside commercial products. You may not:

1. offer it to others as a hosted or managed service that gives them a substantial set of its features;
2. move, change, disable or circumvent the license-key checks (for example, patch out the watermark or the tier checks);
3. remove or hide the licensing and copyright notices.

Pro and Enterprise features need a license key: see [pricing](https://recto.lynx-lab.org/pricing) and the [licensing guide](https://recto.lynx-lab.org/docs/guide/licensing).
