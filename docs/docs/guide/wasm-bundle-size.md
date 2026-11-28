# WASM Bundle Size

## Size overview

Measured on 2026-11-26 (fonts as one Liberation bundle + one DejaVu bundle, rustc 1.96.1, wasm-pack 0.13.1 with its default `wasm-opt -O`, release profile). Sizes are exact bytes of the shipped `.wasm`; gzip is `gzip -9`, brotli is quality 11 (node `zlib`, identical to `brotli -q 11`). Reproduce with `make measure-size` in `pdf-editor-rust-core/`.

| Package (WASM file) | Raw | gzip -9 | brotli -q 11 |
|---|---|---|---|
| `@rectopdf/viewer` (`rectopdf_viewer_bg.wasm`, render + parse + search, read-only) | 4.88 MB (4,879,171) | 3.48 MB (3,476,008) | 3.21 MB (3,205,027) |
| `@rectopdf/sdk` (`rectopdf_bg.wasm`, full editor incl. JS actions) | 7.09 MB (7,091,621) | 4.34 MB (4,340,693) | 3.80 MB (3,804,001) |
| SDK build without the JS-actions engine (`wasm-render-no-js`, used by the editor e2e) | 6.30 MB (6,302,922) | 4.01 MB (4,012,270) | 3.56 MB (3,564,487) |

### Signing in the browser build (2026-11-27)

Since 2026-11-27 the SDK builds include the `signatures` and `trust-roots` features (PAdES B-B to B-LTA sign and verify; bundled Mozilla root store for chain validation). The viewer build is unchanged. Measured with the same method (`LICENSE_TEST=1` builds, `make measure-size`):

| Build | | Raw | gzip -9 | brotli -q 11 |
|---|---|---|---|---|
| SDK with JS actions (`wasm-sdk`) | before | 7,091,621 | 4,340,693 | 3,804,001 |
| | after | 8,030,600 | 4,737,402 | 4,100,257 |
| SDK without JS actions (`wasm-sdk-no-js`) | before | 6,300,553 | 4,012,134 | 3,563,396 |
| | signatures only | 6,980,261 | 4,264,760 | 3,729,568 |
| | after (signatures + trust-roots) | 7,237,167 | 4,406,088 | 3,858,493 |

Signing therefore costs about +0.94 MB raw / +0.30 MB brotli on the full SDK (+0.30 MB brotli = +7.8 %). Of that, the bundled root store is ~0.26 MB raw / ~0.13 MB brotli. It is included because the WASM API has no way to pass a caller-supplied trust store, and without anchors `chain_valid` would only mean "the chain links up", not "anchored in a known root". The viewer cannot sign or verify.

### Unicode-normalised search (2026-11-27)

The `search` feature now pulls in `unicode-normalization` (NFC/NFD tables) for NFC-insensitive and diacritic-insensitive search. Measured with `LICENSE_TEST=1` builds against the 2026-11-27 signing numbers above (other engine changes in between are included in the delta):

| Build | | Raw | gzip -9 | brotli -q 11 |
|---|---|---|---|---|
| SDK with JS actions | after | 8,176,082 | 4,810,426 | 4,156,628 |
| SDK without JS actions | after | 7,387,190 | 4,478,020 | 3,917,363 |

That is about +0.15 MB raw / +0.06 MB brotli. Still inside the budgets in `scripts/wasm-size-budget.json`, which were left unchanged. The viewer build has no `search` feature and is unaffected.

MB here means 10^6 bytes. The JS glue next to each WASM file is small: 29 KB / 107 KB / 102 KB raw (6 / 19 / 19 KB gzip) for viewer / sdk / sdk-no-js.

Framework packages (concatenated `dist/*.js`, measured 2026-11-26; gzip/brotli are of the concatenation, so a real per-file transfer is slightly larger):

| Package | Raw | gzip -9 | brotli -q 11 |
|---|---|---|---|
| `@rectopdf/pdf-react` | 18.6 KB | 5.3 KB | 4.7 KB |
| `@rectopdf/pdf-vue` | 15.6 KB | 4.9 KB | 4.3 KB |
| `@rectopdf/editor` (`dist/index.js`, excludes the WASM; re-measured 2026-11-28 with page tools and Sign) | 151.3 KB | 42.3 KB | 36.5 KB |

Earlier versions of this page quoted "~900 KB brotli" and "3.7 MB raw". Those figures were never measured and were wrong: the engine embeds about 5 MB of fonts and 0.8 MB of CMaps, so the real brotli size is about 3.3 to 3.9 MB. We have **not** measured competitor SDKs, so this page makes no comparison with them.

### Where the bytes go

Of the SDK-without-JS build before the size work (9.45 MB raw), about 6.45 MB was embedded data: the 12 Liberation faces plus DejaVu Sans (5.12 MB raw TrueType), the 71 Adobe CMaps (0.78 MB, already gzip), an ICC profile (23 KB) and ~0.5 MB of other tables. The remaining ~3 MB is code: the engine itself (~1.3 MB), `tiny-skia` (~0.34 MB), `ttf-parser` (~0.25 MB), `rustybuzz` (~0.23 MB), the regex engine (~0.25 MB), and smaller crates. The QuickJS layer adds about 0.79 MB raw (SDK vs. SDK-without-JS). See `pdf-editor-rust-core/.doc/wasm-bundle-size-2026-11-26.md` for the method and the full tables.

Since 2026-11-26 the bundled fonts are stored as two brotli bundles (all 12 Liberation faces in one stream, DejaVu Sans in another) and inflated lazily on first use. Compared with embedding the raw TrueType files this cuts the raw size by 31 to 39 % and gzip by 18 to 21 %, while brotli q11 transfer size is **0.6 to 1.6 % larger** (the .wasm's own brotli compresses raw TrueType about as well as any pre-compression can). The first render that needs a Liberation face pays a one-time inflate of ~4.4 MB (measured +15 to 20 ms in node on a loaded machine); later renders are unaffected. Getting much below ~3.2 MB brotli requires dropping bundled data.

## Serving the WASM binary

Always serve with Brotli or Gzip compression. Most CDNs and hosting platforms do this automatically for `.wasm` files when you enable compression.

Verify your server sends the correct content type:

```
Content-Type: application/wasm
Content-Encoding: br      (or gzip)
```

## Lazy loading (recommended)

Do not load the WebAssembly file on page load. Load it when the user opens a PDF:

```ts
// The engine is downloaded and compiled only when this function runs.
export async function openEditor(bytes: Uint8Array) {
  const { initPdfSdk, PdfEditor } = await import('@rectopdf/sdk');
  await initPdfSdk();
  return PdfEditor.open(bytes);
}
```

`<pdf-editor>` already loads the engine lazily: it initialises the SDK the first time a document is opened. To avoid even the component's JavaScript, import it on demand:

```ts
document.querySelector('#open')!.addEventListener('click', async () => {
  await import('@rectopdf/editor'); // registers <pdf-editor>
  document.querySelector('pdf-editor')!.load('/doc.pdf');
});
```

In React use `lazy(() => import('./Editor'))`; in Next.js use `dynamic(() => import('./Editor'), { ssr: false })`.

## Caching

The browser caches the WASM binary by URL. To maximise cache hits:

1. Deploy `rectopdf_bg.wasm` with a long `Cache-Control: max-age=31536000, immutable` header.
2. Include a content hash or the package version in the file path (Vite and webpack do this for asset files).

## Multiple pages / tabs

The WASM binary is loaded once per origin. If your app opens multiple tabs, each tab has its own WASM instance (browsers do not share WASM memory across tabs).

## Tips for minimal bundle

- The WASM binary itself is not tree-shakeable (it's a single pre-compiled artifact), but unused Rust functions are eliminated during the Rust build.
- For read-only viewers that do not need editing, use `@rectopdf/viewer` (built with the `wasm-viewer` feature): it is about 1.4 MB smaller raw than the no-JS SDK build, but it cannot open encrypted files.
- Building the Rust crate yourself with `make wasm-viewer WASM_SMALL=1` uses `opt-level="z"` + LTO and is ~11 % smaller raw (~4 % brotli) but renders roughly 65 % slower in our measurement, so the published packages do not use it.
