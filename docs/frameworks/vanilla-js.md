# Vanilla JS

No framework, no bundler. Use the ES module directly from a CDN or as a local file.

## CDN quickstart

```html
<!DOCTYPE html>
<html>
<head>
  <title>PDF Viewer</title>
  <style>
    body { margin: 0; background: #525659; display: flex; justify-content: center; padding: 20px; }
    canvas { box-shadow: 0 4px 20px rgba(0,0,0,0.5); }
  </style>
</head>
<body>
  <canvas id="canvas"></canvas>

  <script type="module">
    import init, { WasmDocument, WasmRenderer, init_logging }
      from 'https://cdn.jsdelivr.net/npm/pdf-core/pdf_core.js';

    await init();
    init_logging();   // optional

    const resp = await fetch('/sample.pdf');
    const bytes = new Uint8Array(await resp.arrayBuffer());
    const doc = WasmDocument.parse(bytes);

    const canvas = document.getElementById('canvas');
    const dpr = window.devicePixelRatio || 1;
    const scale = 1.5;
    const result = WasmRenderer.render_page(doc, 0, scale * dpr);

    canvas.width  = result.width;
    canvas.height = result.height;
    canvas.style.width  = `${result.width  / dpr}px`;
    canvas.style.height = `${result.height / dpr}px`;

    canvas.getContext('2d').putImageData(
      new ImageData(new Uint8ClampedArray(result.rgba_bytes()), result.width, result.height),
      0, 0,
    );
    result.free();
    doc.free();
  </script>
</body>
</html>
```

## Multi-page viewer

```javascript
import init, { WasmDocument, WasmRenderer } from 'https://cdn.jsdelivr.net/npm/pdf-core/pdf_core.js';

await init();

async function renderAllPages(pdfUrl, container) {
  const bytes = new Uint8Array(await (await fetch(pdfUrl)).arrayBuffer());
  const doc = WasmDocument.parse(bytes);
  const dpr = window.devicePixelRatio || 1;
  const scale = 1.5;

  for (let i = 0; i < doc.page_count(); i++) {
    const canvas = document.createElement('canvas');
    canvas.style.display = 'block';
    canvas.style.margin = '0 auto 16px';
    container.appendChild(canvas);

    const result = WasmRenderer.render_page(doc, i, scale * dpr);
    canvas.width  = result.width;
    canvas.height = result.height;
    canvas.style.width  = `${result.width  / dpr}px`;
    canvas.style.height = `${result.height / dpr}px`;
    canvas.getContext('2d').putImageData(
      new ImageData(new Uint8ClampedArray(result.rgba_bytes()), result.width, result.height),
      0, 0,
    );
    result.free();
  }

  doc.free();
}

renderAllPages('/document.pdf', document.getElementById('viewer'));
```

## Handling encrypted PDFs

```javascript
import { is_pdf_encrypted, WasmDocument } from '...';

async function openPdf(bytes, password) {
  if (is_pdf_encrypted(bytes)) {
    if (!password) throw new Error('PDF requires a password');
    return WasmDocument.parse_with_password(bytes, new TextEncoder().encode(password));
  }
  return WasmDocument.parse(bytes);
}
```

## Local Vite setup (no CDN)

```sh
npm create vite@latest my-pdf-viewer -- --template vanilla-ts
cd my-pdf-viewer
npm install pdf-core vite-plugin-wasm vite-plugin-top-level-await
```

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import wasm from 'vite-plugin-wasm';
import topLevelAwait from 'vite-plugin-top-level-await';
export default defineConfig({ plugins: [wasm(), topLevelAwait()] });
```

```typescript
// main.ts
import init, { WasmDocument, WasmRenderer } from 'pdf-core';
await init();
// … same as above
```
