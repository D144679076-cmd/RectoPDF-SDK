# Installation

## npm / pnpm / yarn

```sh
npm install pdf-core
```

`pdf-core` ships a `.wasm` file alongside the JS bindings. Your bundler must be configured to handle WebAssembly.

### Vite (recommended)

```sh
npm install -D vite-plugin-wasm vite-plugin-top-level-await
```

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import wasm from 'vite-plugin-wasm';
import topLevelAwait from 'vite-plugin-top-level-await';

export default defineConfig({
  plugins: [wasm(), topLevelAwait()],
});
```

### Webpack 5

See the [Webpack guide](/frameworks/webpack) for the `experiments.asyncWebAssembly` setup.

### Next.js

See the [Next.js guide](/frameworks/nextjs). WASM cannot run during SSR — always use `'use client'` and dynamic imports.

## CDN (no bundler)

For quick prototypes, load the module directly from a CDN:

```html
<script type="module">
  import init, { WasmDocument, WasmRenderer } from
    'https://cdn.jsdelivr.net/npm/pdf-core/pdf_core.js';

  await init();

  const resp = await fetch('/sample.pdf');
  const bytes = new Uint8Array(await resp.arrayBuffer());
  const doc = WasmDocument.parse(bytes);
  console.log(`${doc.page_count()} pages`);
  doc.free();
</script>
```

::: warning COOP/COEP headers
Some CDN hosts require `Cross-Origin-Opener-Policy: same-origin` and
`Cross-Origin-Embedder-Policy: require-corp` headers for SharedArrayBuffer
support. These are not required by pdf-core itself, but the browser may log
warnings. See your server/CDN docs if needed.
:::

## Self-hosted WASM binary

If your CSP or deployment policy prevents fetching `.wasm` from a CDN, pass the binary path explicitly:

```typescript
import init from 'pdf-core';
import wasmUrl from 'pdf-core/pdf_core_bg.wasm?url';  // Vite import

await init(wasmUrl);
```

Or load it as an `ArrayBuffer`:

```typescript
const wasmResp = await fetch('/assets/pdf_core_bg.wasm');
await init(wasmResp);
```

## Component libraries

| Package | Description |
|---|---|
| `@pdf-core/pdf-react` | React 18+ drop-in components |
| `@pdf-core/pdf-vue` | Vue 3 SFC drop-in components |
| `@pdf-core/pdf-ui-core` | Framework-agnostic coord math + canvas utilities |

All three have `pdf-core` as a peer dependency — install it alongside them.

## Node.js

pdf-core targets the browser (`wasm32-unknown-unknown`) but can run in Node.js 18+ via the `--experimental-wasm-modules` flag:

```sh
node --experimental-wasm-modules my-script.mjs
```

Use `initSync` to avoid async complications in Node scripts:

```javascript
import { readFileSync } from 'fs';
import { initSync, WasmDocument } from 'pdf-core/pdf_core.js';

const wasmBuffer = readFileSync('./node_modules/pdf-core/pdf_core_bg.wasm');
initSync(wasmBuffer);

const bytes = readFileSync('./document.pdf');
const doc = WasmDocument.parse(new Uint8Array(bytes));
console.log(doc.page_count());
doc.free();
```
