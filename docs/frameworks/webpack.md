# Webpack

Webpack 5 supports WebAssembly via the `experiments.asyncWebAssembly` flag.

## Webpack 5 configuration

```javascript
// webpack.config.js
module.exports = {
  experiments: {
    asyncWebAssembly: true,
  },
  // …
};
```

For Create React App (CRA), you cannot modify `webpack.config.js` directly without ejecting. Use CRACO or `@craco/craco` instead:

## Create React App (CRACO)

```sh
npm install @craco/craco
```

```javascript
// craco.config.js
module.exports = {
  webpack: {
    configure(webpackConfig) {
      webpackConfig.experiments = {
        ...webpackConfig.experiments,
        asyncWebAssembly: true,
      };
      return webpackConfig;
    },
  },
};
```

Update `package.json` scripts:

```json
{
  "scripts": {
    "start": "craco start",
    "build": "craco build",
    "test": "craco test"
  }
}
```

## Usage in a CRA/Webpack app

With async WASM enabled, import and initialise as usual:

```typescript
// src/pdfCore.ts — initialise once, export the singleton
import init, { init_logging } from 'pdf-core';

let initPromise: Promise<void> | null = null;

export function ensurePdfCore(): Promise<void> {
  if (!initPromise) {
    initPromise = init().then(() => { init_logging(); });
  }
  return initPromise;
}
```

```typescript
// src/App.tsx
import { useEffect, useRef } from 'react';
import { WasmDocument, WasmRenderer } from 'pdf-core';
import { ensurePdfCore } from './pdfCore';

export function PdfPage({ url }: { url: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await ensurePdfCore();
      const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
      if (cancelled) return;

      const doc = WasmDocument.parse(bytes);
      const canvas = canvasRef.current!;
      const dpr = window.devicePixelRatio || 1;
      const result = WasmRenderer.render_page(doc, 0, 1.5 * dpr);
      canvas.width  = result.width;
      canvas.height = result.height;
      canvas.style.width  = `${result.width  / dpr}px`;
      canvas.style.height = `${result.height / dpr}px`;
      canvas.getContext('2d')!.putImageData(
        new ImageData(new Uint8ClampedArray(result.rgba_bytes()), result.width, result.height),
        0, 0,
      );
      result.free();
      doc.free();
    })();
    return () => { cancelled = true; };
  }, [url]);

  return <canvas ref={canvasRef} />;
}
```

## Webpack 4

Webpack 4 does not support WebAssembly natively. Options:

1. **Upgrade to Webpack 5** — strongly recommended.
2. **Use `wasm-loader`** with `wasm-pack`'s `--target web` output:

```sh
npm install -D wasm-loader
```

```javascript
module.exports = {
  module: {
    rules: [
      {
        test: /\.wasm$/,
        type: 'javascript/auto',
        use: 'wasm-loader',
      },
    ],
  },
};
```

Webpack 4 support is best-effort — Webpack 5 is the recommended path.

## Content Security Policy

If your app uses a strict CSP, add the WASM source to your `Content-Security-Policy` header:

```
Content-Security-Policy: script-src 'self' 'wasm-unsafe-eval';
```

The `'wasm-unsafe-eval'` directive is required by all browsers to compile WebAssembly from a byte buffer.
