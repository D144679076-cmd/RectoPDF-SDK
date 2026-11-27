---
title: webpack
description: Use Recto with webpack 5 - the engine loads through a standard asset URL, so you need no WebAssembly experiment; the one rule to add if your config treats .wasm files specially.
---

# webpack

With webpack 5, Recto works as a normal ES module dependency. The SDK loads its `.wasm` file with `new URL('rectopdf_bg.wasm', import.meta.url)`, which webpack emits as an asset. You do not need `experiments.asyncWebAssembly` or a WebAssembly loader.

```sh
npm install @rectopdf/editor @rectopdf/sdk
```

```ts
// index.ts
import '@rectopdf/editor';

document.querySelector('pdf-editor')!.setAttribute('src', '/sample.pdf');
```

## If your config handles `.wasm` files

If you enabled `experiments.asyncWebAssembly` for another library, webpack may try to compile Recto's `.wasm` file as a module instead of copying it. Force it to be an asset:

```js
// webpack.config.js
module.exports = {
  module: {
    rules: [{ test: /rectopdf.*\.wasm$/, type: 'asset/resource' }],
  },
};
```

## Self-hosting

To serve the file from a fixed URL, copy `node_modules/@rectopdf/sdk/pkg/rectopdf_bg.wasm` to your static directory and set `wasm-url`; see [Installation](../guide/installation#self-hosting-the-wasm-file).

## Content-Security-Policy

Add `'wasm-unsafe-eval'` to `script-src`.

::: info Verification status
We have not yet built a webpack project against the published packages. The rule above is the standard way to keep a file as an asset; tell us if your setup needs more.
:::
