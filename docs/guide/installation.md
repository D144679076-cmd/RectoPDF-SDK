---
title: Installation and bundlers
description: Which Recto npm packages to install, how the WebAssembly file is loaded in Vite, webpack, Next.js and plain ESM, how to self-host the .wasm file, and what a Content-Security-Policy needs.
---

# Installation and bundlers

Install `@rectopdf/editor` plus `@rectopdf/sdk` for the editor component, or `@rectopdf/sdk` alone for the low-level API. The engine is one `.wasm` file loaded with a standard `new URL(..., import.meta.url)` reference, so no WebAssembly bundler plugin is required.

## Packages

| Package | Install it when | Notes |
|---|---|---|
| `@rectopdf/sdk` | You want the engine from code: open, render, search, extract, edit | Contains the WebAssembly file. Peer dependency of every package below |
| `@rectopdf/editor` | You want the `<pdf-editor>` web component | Depends on `@rectopdf/sdk` and `@rectopdf/ui-core` |
| `@rectopdf/react` | You use React 18+ | `PdfEditor` wrapper plus viewer building blocks |
| `@rectopdf/vue` | You use Vue 3 | `PdfEditor` wrapper plus viewer building blocks |
| `@rectopdf/viewer` | You only need read-only viewing and want a smaller binary | No editing, no encrypted files; see [Viewer package](./viewer) |
| `@rectopdf/ui-core` | You build your own UI | Coordinate math and canvas helpers; installed automatically with the packages above |

```sh
npm install @rectopdf/editor @rectopdf/sdk          # the web component
npm install @rectopdf/sdk                           # engine only
npm install @rectopdf/react @rectopdf/sdk           # React
npm install @rectopdf/vue @rectopdf/sdk             # Vue
```

The packages are versioned together (`0.x`). Before 1.0, a minor version bump may contain breaking changes; check the [changelog](../changelog).

## How the WebAssembly file is loaded

`@rectopdf/sdk` exports a `./wasm` entry that is a `wasm-bindgen` module. Its default `init` function loads the binary with `new URL('pdf_core_bg.wasm', import.meta.url)` and `fetch`. The SDK calls it for you:

```ts
import { initPdfSdk } from '@rectopdf/sdk';

await initPdfSdk(); // call once, before any other SDK function
```

`<pdf-editor>` calls the same function on its own the first time a document is opened, so you do not initialise anything when you use the component.

Bundlers that understand asset URLs copy the `.wasm` file into your build output and rewrite the URL:

| Tool | Works out of the box | Details |
|---|---|---|
| Vite | Yes | [Vite](../frameworks/vite) |
| webpack 5 | Yes | [webpack](../frameworks/webpack) |
| Next.js | Client components only | [Next.js](../frameworks/nextjs) |
| Plain ESM, no bundler | Needs an import map for the bare `@rectopdf/*` specifiers | We have not tested CDN delivery |

## Self-hosting the .wasm file

If your hosting layout moves the file, or you want a long-lived cache header on a fixed URL, pass the URL explicitly:

```html
<pdf-editor src="/sample.pdf" wasm-url="/static/pdf_core_bg.wasm" style="height: 100vh"></pdf-editor>
```

```ts
import { initPdfSdk } from '@rectopdf/sdk';

await initPdfSdk('/static/pdf_core_bg.wasm');
```

Serve the file with `Content-Type: application/wasm` and with Brotli or gzip compression. See [WASM bundle size](./wasm-bundle-size) for measured sizes.

## Content-Security-Policy

Compiling WebAssembly needs permission in a strict CSP. Add `'wasm-unsafe-eval'` to `script-src`. If you self-host the `.wasm` file on another origin, also allow that origin in `connect-src`. The page itself never contacts a Recto server.

## Node.js

The SDK targets the browser. For scripts and tests, `initPdfSdkSync` initialises the module from bytes:

```ts
import { readFileSync } from 'node:fs';
import { initPdfSdkSync, openDocument } from '@rectopdf/sdk';

initPdfSdkSync(readFileSync('node_modules/@rectopdf/sdk/pkg/pdf_core_bg.wasm'));

using doc = openDocument(new Uint8Array(readFileSync('input.pdf')));
console.log(doc.pageCount(), doc.extractText(0));
```

Text extraction, search and metadata work without a browser. Rendering (`PdfRenderer`) builds a browser `ImageData`, so it needs a DOM or a polyfill. For server-side PDF processing at scale use the [Rust crate](./rust) or the Enterprise REST server instead.

## Browser support

The engine needs WebAssembly (all current Chrome, Edge, Firefox and Safari). The editor's own test suite runs in Chromium, Firefox and WebKit. We have not tested older browsers, so we make no claim about them.
