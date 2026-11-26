---
title: Vite
description: Use Recto with Vite - no WebAssembly plugin is needed, a minimal config, a dev-server troubleshooting tip, and production build notes.
---

# Vite

Vite needs no plugin for Recto. The SDK references its `.wasm` file with `new URL('pdf_core_bg.wasm', import.meta.url)`, which Vite copies to your build output and rewrites. You do not need `vite-plugin-wasm` or `vite-plugin-top-level-await`.

```sh
npm install @rectopdf/editor @rectopdf/sdk
```

```ts
// main.ts
import '@rectopdf/editor';

const editor = document.querySelector('pdf-editor')!;
editor.addEventListener('ready', () => console.log('ready'));
```

```html
<!-- index.html -->
<pdf-editor src="/sample.pdf" style="height: 100vh"></pdf-editor>
<script type="module" src="/main.ts"></script>
```

## Troubleshooting the dev server

If the `.wasm` request returns your `index.html` or a 404 in development, exclude the SDK from dependency pre-bundling so Vite keeps `import.meta.url` pointing at the real file:

```ts
// vite.config.ts
import { defineConfig } from 'vite';

export default defineConfig({
  optimizeDeps: { exclude: ['@rectopdf/sdk'] },
});
```

## Production

- Serve `.wasm` with `Content-Type: application/wasm` and with Brotli or gzip.
- Vite hashes the file name, so you can cache it for a long time.
- To place the file yourself, use the `wasm-url` attribute; see [Installation](../guide/installation#self-hosting-the-wasm-file).

::: info Verification status
The editor package's own test harness runs under Vite with aliases to the sources and the built `.wasm`. We have not yet run a Vite build against the published npm packages, so confirm the dev-server tip in your project.
:::
