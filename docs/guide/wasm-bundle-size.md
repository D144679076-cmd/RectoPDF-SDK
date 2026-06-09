# WASM Bundle Size

## Size overview

| Package | Uncompressed | Gzip | Brotli |
|---|---|---|---|
| `pdf-core` (full editor + renderer) | ~3.7 MB | ~1.1 MB | ~900 KB |
| `@pdf-core/pdf-react` (components) | ~15 KB | ~5 KB | ~4 KB |
| `@pdf-core/pdf-vue` (components) | ~18 KB | ~6 KB | ~5 KB |

For comparison: PSPDFKit Web is ~15 MB uncompressed; Apryse WebViewer is ~20 MB.

## Serving the WASM binary

Always serve with Brotli or Gzip compression. Most CDNs and hosting platforms do this automatically for `.wasm` files when you enable compression.

Verify your server sends the correct content type:

```
Content-Type: application/wasm
Content-Encoding: br      (or gzip)
```

## Lazy loading (recommended)

Don't load the WASM eagerly on page load. Load it only when the user opens the PDF viewer:

```typescript
// ✅ Lazy — WASM not loaded until the button is clicked
async function openEditor() {
  const { default: init, WasmDocument, WasmRenderer } = await import('pdf-core');
  await init();
  const doc = WasmDocument.parse(bytes);
  renderPage(doc, 0, canvas);
}
```

In React:

```tsx
const PdfViewer = lazy(() => import('./PdfViewer')); // defers the import
```

In Next.js:

```tsx
const PdfViewer = dynamic(() => import('./PdfViewer'), { ssr: false });
```

## Caching

The browser caches the WASM binary by URL. To maximise cache hits:

1. Deploy `pdf_core_bg.wasm` with a long `Cache-Control: max-age=31536000, immutable` header.
2. Include the package version in the file path (Vite does this automatically via content hashing).

After the first load, subsequent visits compile the WASM from the compiled `WebAssembly.Module` stored in the browser cache — startup time drops to < 10ms.

## Multiple pages / tabs

The WASM binary is loaded once per origin. If your app opens multiple tabs, each tab has its own WASM instance (browsers do not share WASM memory across tabs).

## Tips for minimal bundle

- Import only the functions you use — tree-shaking removes unused JS glue code.
- The WASM binary itself is not tree-shakeable (it's a single pre-compiled artifact), but unused Rust functions are eliminated during the Rust build.
- For read-only viewers that don't need editing, a viewer-only build can be produced by compiling the Rust crate with only the `render` feature flag.
