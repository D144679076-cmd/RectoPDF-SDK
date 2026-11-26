# WASM Bundle Size

## Size overview

Measured on 2026-11-26 (submodule commit `29ad497`, rustc 1.96.1, wasm-pack 0.13.1 with its default `wasm-opt -O`, release profile). Sizes are exact bytes of the shipped `.wasm`; gzip is `gzip -9`, brotli is quality 11 (node `zlib`, identical to `brotli -q 11`). Reproduce with `make measure-size` in `pdf-editor-rust-core/`.

| Package (WASM file) | Raw | gzip -9 | brotli -q 11 |
|---|---|---|---|
| `@pdf-core/viewer` (`pdf_core_viewer_bg.wasm`, render + parse + search, read-only) | 5.00 MB (5,001,066) | 3.60 MB (3,596,223) | 3.32 MB (3,324,517) |
| `@pdf-core/sdk` (`pdf_core_bg.wasm`, full editor incl. JS actions) | 7.21 MB (7,213,514) | 4.46 MB (4,461,423) | 3.92 MB (3,923,150) |
| SDK build without the JS-actions engine (`wasm-render-no-js`, used by the editor e2e) | 6.42 MB (6,424,815) | 4.13 MB (4,131,800) | 3.68 MB (3,682,180) |

MB here means 10^6 bytes. The JS glue next to each WASM file is small: 29 KB / 107 KB / 102 KB raw (6 / 19 / 19 KB gzip) for viewer / sdk / sdk-no-js.

Framework packages (concatenated `dist/*.js`, measured 2026-11-26; gzip/brotli are of the concatenation, so a real per-file transfer is slightly larger):

| Package | Raw | gzip -9 | brotli -q 11 |
|---|---|---|---|
| `@pdf-core/pdf-react` | 18.6 KB | 5.3 KB | 4.7 KB |
| `@pdf-core/pdf-vue` | 15.6 KB | 4.9 KB | 4.3 KB |
| `@pdf-core/editor` (`dist/index.js`, excludes the WASM) | 93.1 KB | 26.5 KB | 23.1 KB |

Earlier versions of this page quoted "~900 KB brotli" and "3.7 MB raw". Those figures were never measured and were wrong: the engine embeds about 5 MB of fonts and 0.8 MB of CMaps, so the real brotli size is about 3.3 to 3.9 MB. We have **not** measured competitor SDKs, so this page makes no comparison with them.

### Where the bytes go

Of the SDK-without-JS build before the size work (9.45 MB raw), about 6.45 MB was embedded data: the 12 Liberation faces plus DejaVu Sans (5.12 MB raw TrueType), the 71 Adobe CMaps (0.78 MB, already gzip), an ICC profile (23 KB) and ~0.5 MB of other tables. The remaining ~3 MB is code: the engine itself (~1.3 MB), `tiny-skia` (~0.34 MB), `ttf-parser` (~0.25 MB), `rustybuzz` (~0.23 MB), the regex engine (~0.25 MB), and smaller crates. The QuickJS layer adds about 0.79 MB raw (SDK vs. SDK-without-JS). See `pdf-editor-rust-core/.doc/wasm-bundle-size-2026-11-26.md` for the method and the full tables.

Since 2026-11-26 the bundled fonts are stored as brotli bundles and inflated lazily on first use. That cut the raw size by 32 to 38 % and gzip by 17 to 19 %, but **raised brotli transfer size by 4 to 5 %** (the .wasm's own brotli already compressed the raw TrueType well, better than any pre-compression can). If your host serves brotli, the transfer size is what the table above shows; there is no free lunch for brotli below ~3.3 MB without dropping bundled data.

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
- For read-only viewers that don't need editing, use `@pdf-core/viewer` (built with the `wasm-viewer` feature): it is about 1.4 MB smaller raw than the no-JS SDK build.
- Building the Rust crate yourself with `make wasm-viewer WASM_SMALL=1` uses `opt-level="z"` + LTO and is ~11 % smaller raw (~4 % brotli) but renders roughly 65 % slower in our measurement, so the published packages do not use it.
