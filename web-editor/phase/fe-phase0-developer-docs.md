# FE Phase 0 — Developer Documentation Site

**Status:** Complete — 2026-06-10
**Effort:** ~2–3 weeks
**Priority:** P0 — PSPDFKit's docs quality is the #1 driver of their adoption; without docs no external developer can use the SDK

## Context

Currently, the only documentation for external consumers is the auto-generated `pdf_core.d.ts` (490 lines, no prose). There is no getting-started guide, no API reference, no framework integration guides. This phase builds the full documentation site that turns the SDK from "theoretically usable" to "actually adopted."

## Technology

[VitePress](https://vitepress.dev/) — Markdown-first, fast, built-in Algolia search, deployes to GitHub Pages. Used by Vue, Vite, Rollup, Vitest — familiar to the target audience.

## Structure

```
docs/
  .vitepress/
    config.ts           — sidebar nav, theme, algolia search config
    theme/
      index.ts          — custom theme (adds StackBlitz embeds)
  public/
    logo.svg
  index.md              — landing page
  guide/
    getting-started.md  — 5-minute quickstart: install + open + render
    installation.md     — npm, CDN, bundler setup
    concepts.md         — WASM lifecycle, memory management, tiers
    memory.md           — .free(), using, Symbol.dispose deep dive
    wasm-bundle-size.md — which features to include per use case
  api/
    document.md         — PdfDocument class reference
    editor.md           — PdfEditor class reference
    renderer.md         — PdfRenderer class reference
    errors.md           — error types and recovery
    types.md            — interfaces and value types
  frameworks/
    vanilla-js.md       — plain browser + CDN
    react.md            — Vite + React, Next.js App Router
    vue.md              — Vite + Vue 3, Nuxt 3
    nextjs.md           — Next.js specific: dynamic import, no SSR
    webpack.md          — CRA / custom Webpack
  recipes/
    open-and-render.md
    search-and-highlight.md
    fill-a-form.md
    add-annotations.md
    watermark.md
    merge-documents.md
    redact-content.md
    export-text.md
  changelog.md          — generated from CHANGELOG.md
```

## `docs/.vitepress/config.ts`

```typescript
import { defineConfig } from 'vitepress';

export default defineConfig({
  title: 'pdf-core',
  description: 'Fast Rust/WASM PDF SDK for the browser',
  base: '/pdf-core/',    // GitHub Pages base path
  themeConfig: {
    logo: '/logo.svg',
    nav: [
      { text: 'Guide', link: '/guide/getting-started' },
      { text: 'API', link: '/api/document' },
      { text: 'Recipes', link: '/recipes/open-and-render' },
      { text: 'Changelog', link: '/changelog' },
      { text: 'GitHub', link: 'https://github.com/YOUR_ORG/pdf-core' },
    ],
    sidebar: {
      '/guide/': [
        { text: 'Getting Started', link: '/guide/getting-started' },
        { text: 'Installation', link: '/guide/installation' },
        { text: 'Core Concepts', link: '/guide/concepts' },
        { text: 'Memory Management', link: '/guide/memory' },
        { text: 'Bundle Size', link: '/guide/wasm-bundle-size' },
      ],
      '/api/': [
        { text: 'PdfDocument', link: '/api/document' },
        { text: 'PdfEditor', link: '/api/editor' },
        { text: 'PdfRenderer', link: '/api/renderer' },
        { text: 'Error Types', link: '/api/errors' },
        { text: 'Types', link: '/api/types' },
      ],
      '/frameworks/': [
        { text: 'Vanilla JS', link: '/frameworks/vanilla-js' },
        { text: 'React', link: '/frameworks/react' },
        { text: 'Vue 3', link: '/frameworks/vue' },
        { text: 'Next.js', link: '/frameworks/nextjs' },
        { text: 'Webpack', link: '/frameworks/webpack' },
      ],
      '/recipes/': [
        { text: 'Open & Render', link: '/recipes/open-and-render' },
        { text: 'Search & Highlight', link: '/recipes/search-and-highlight' },
        { text: 'Fill a Form', link: '/recipes/fill-a-form' },
        { text: 'Add Annotations', link: '/recipes/add-annotations' },
        { text: 'Watermark', link: '/recipes/watermark' },
        { text: 'Merge Documents', link: '/recipes/merge-documents' },
        { text: 'Redact Content', link: '/recipes/redact-content' },
        { text: 'Export Text', link: '/recipes/export-text' },
      ],
    },
    search: { provider: 'local' },
  },
});
```

## Key Pages

### `docs/guide/getting-started.md`

```markdown
# Getting Started

Install the SDK and render your first PDF in under 5 minutes.

## Install

::: code-group
```sh [npm]
npm install @pdf-core/sdk
```
```sh [pnpm]
pnpm add @pdf-core/sdk
```
```sh [CDN]
<!-- No install needed -->
<script type="module" src="https://cdn.jsdelivr.net/npm/@pdf-core/sdk/pkg/pdf_core.js"></script>
```
:::

## Initialize

```typescript
import { initPdfSdk, PdfDocument, PdfRenderer } from '@pdf-core/sdk';

// Call once at startup
await initPdfSdk();
```

## Open a PDF

```typescript
const response = await fetch('/my-document.pdf');
const bytes = new Uint8Array(await response.arrayBuffer());
using doc = PdfDocument.open(bytes);  // auto-freed at end of block
console.log(`${doc.pageCount()} pages`);
```

## Render a Page

```typescript
const canvas = document.getElementById('canvas') as HTMLCanvasElement;
PdfRenderer.renderToCanvas(canvas, doc, 0, 1.0);
```

> The `using` keyword (TC39 stage 3) auto-calls `.free()` at end of block.
> In environments without `using`, call `doc.free()` manually in a `finally` block.
```

### `docs/guide/memory.md`

```markdown
# Memory Management

WASM objects live on a fixed-size heap. Forgetting to release them causes heap exhaustion.

## The `using` keyword (recommended)

```typescript
{
  using doc = PdfDocument.open(bytes);
  // doc.free() is called automatically when this block exits
}
```

## Manual `.free()`

```typescript
const doc = PdfDocument.open(bytes);
try {
  // use doc
} finally {
  doc.free();
}
```

## What NOT to do

```typescript
// ❌ Memory leak — doc never freed
async function loadPdf(bytes: Uint8Array) {
  return PdfDocument.open(bytes);  // caller must free this
}
```
```

### `docs/frameworks/react.md`

```markdown
# React

## Vite setup

```bash
npm create vite@latest my-pdf-app -- --template react-ts
cd my-pdf-app
npm install @pdf-core/sdk vite-plugin-wasm vite-plugin-top-level-await
```

```typescript
// vite.config.ts
import wasm from 'vite-plugin-wasm';
import topLevelAwait from 'vite-plugin-top-level-await';

export default { plugins: [wasm(), topLevelAwait()] };
```

```tsx
// App.tsx
import { useEffect, useRef, useState } from 'react';
import { initPdfSdk, PdfDocument, PdfRenderer } from '@pdf-core/sdk';

let initialized = false;
async function init() {
  if (!initialized) { await initPdfSdk(); initialized = true; }
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [doc, setDoc] = useState<PdfDocument | null>(null);

  useEffect(() => {
    init().then(() => {
      fetch('/sample.pdf')
        .then(r => r.arrayBuffer())
        .then(buf => setDoc(PdfDocument.open(new Uint8Array(buf))));
    });
    return () => { doc?.free(); };
  }, []);

  useEffect(() => {
    if (!doc || !canvasRef.current) return;
    PdfRenderer.renderToCanvas(canvasRef.current, doc, 0, 1.0);
  }, [doc]);

  return <canvas ref={canvasRef} />;
}
```

## Next.js App Router

```typescript
// app/pdf-viewer/page.tsx
'use client';   // WASM cannot run on the server
import dynamic from 'next/dynamic';
const PdfViewer = dynamic(() => import('./PdfViewer'), { ssr: false });
export default function Page() { return <PdfViewer />; }
```
```

### `docs/guide/wasm-bundle-size.md`

```markdown
# WASM Bundle Size

| Package | Uncompressed | Brotli | Use case |
|---|---|---|---|
| `@pdf-core/viewer` | ~1.8 MB | ~450 KB | Read-only viewer, search |
| `@pdf-core/sdk` | ~3.7 MB | ~900 KB | Full editor |

For comparison: PSPDFKit Web is ~15 MB uncompressed. Apryse WebViewer is ~20 MB.

## Tips

- Serve WASM with `Content-Encoding: br` (brotli) from your CDN
- Load `@pdf-core/sdk` only when the user opens the editor — lazy import via `await import()`
- For viewer-only pages, use `@pdf-core/viewer` — half the size
```

## GitHub Actions Deploy

File: `.github/workflows/docs.yml`

```yaml
name: Deploy docs

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
        working-directory: docs
      - run: npm run build
        working-directory: docs
      - uses: peaceiris/actions-gh-pages@v4
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: docs/.vitepress/dist
```

## Verification

```bash
cd docs
npm install
npm run dev       # local preview at http://localhost:5173
npm run build     # production build
npm run preview   # preview production build locally

# Check all markdown links are valid
npx vitepress check
```
