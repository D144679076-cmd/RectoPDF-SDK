# React

## Vite + React setup

```sh
npm create vite@latest my-pdf-app -- --template react-ts
cd my-pdf-app
npm install pdf-core @pdf-core/pdf-react vite-plugin-wasm vite-plugin-top-level-await
```

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import wasm from 'vite-plugin-wasm';
import topLevelAwait from 'vite-plugin-top-level-await';

export default defineConfig({
  plugins: [react(), wasm(), topLevelAwait()],
});
```

## Drop-in `<PdfViewer>` component

The simplest integration — zero boilerplate:

```tsx
// App.tsx
import { PdfViewer, usePdfDocument } from '@pdf-core/pdf-react';

export default function App() {
  const { doc, loading, error } = usePdfDocument('/sample.pdf');

  if (loading) return <p>Loading…</p>;
  if (error) return <p>Error: {error.message}</p>;
  if (!doc) return null;

  return (
    <div style={{ height: '100vh' }}>
      <PdfViewer doc={doc} showThumbnails showSearch />
    </div>
  );
}
```

`usePdfDocument` handles WASM initialisation, fetch, and memory cleanup automatically.

## Low-level WASM hook

For custom rendering without the component library:

```tsx
import { useEffect, useRef } from 'react';
import { usePdfDocument } from '@pdf-core/pdf-react';
import { WasmRenderer } from 'pdf-core';
import { getDpr } from '@pdf-core/pdf-ui-core';

function SinglePage({ url, pageIndex = 0 }: { url: string; pageIndex?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { doc } = usePdfDocument(url);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !doc) return;

    const dpr = getDpr();
    const result = WasmRenderer.render_page(doc, pageIndex, 1.5 * dpr);
    canvas.width  = result.width;
    canvas.height = result.height;
    canvas.style.width  = `${result.width  / dpr}px`;
    canvas.style.height = `${result.height / dpr}px`;
    canvas.getContext('2d')!.putImageData(
      new ImageData(new Uint8ClampedArray(result.rgba_bytes()), result.width, result.height),
      0, 0,
    );
    result.free();
  }, [doc, pageIndex]);

  return <canvas ref={canvasRef} />;
}
```

## Providing PDF bytes directly

```tsx
function UploadAndRender() {
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const { doc, loading } = usePdfDocument(bytes);

  return (
    <>
      <input
        type="file"
        accept=".pdf"
        onChange={async e => {
          const file = e.target.files?.[0];
          if (file) setBytes(new Uint8Array(await file.arrayBuffer()));
        }}
      />
      {loading && <p>Parsing…</p>}
      {doc && <PdfViewer doc={doc} />}
    </>
  );
}
```

## Individual components

Import components individually for custom layouts:

```tsx
import {
  PdfPage,
  PdfThumbnails,
  PdfSearchPanel,
  AnnotationLayer,
  Toolbar,
  usePdfDocument,
} from '@pdf-core/pdf-react';
import { useState, useRef } from 'react';

function CustomViewer({ url }: { url: string }) {
  const { doc } = usePdfDocument(url);
  const [scale, setScale] = useState(1.0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState({ w: 0, h: 0 });

  if (!doc) return null;

  return (
    <div style={{ display: 'flex', height: '100vh', flexDirection: 'column' }}>
      <Toolbar
        scale={scale}
        onZoomIn={() => setScale(s => Math.min(s + 0.25, 5))}
        onZoomOut={() => setScale(s => Math.max(s - 0.25, 0.25))}
        onFitPage={() => setScale(1.0)}
        onFitWidth={() => setScale(1.0)}
      />
      <div style={{ display: 'flex', flex: 1 }}>
        <aside style={{ width: 140, borderRight: '1px solid #ddd' }}>
          <PdfThumbnails doc={doc} currentPage={page} onPageSelect={setPage} />
        </aside>
        <main style={{ flex: 1, overflow: 'auto', position: 'relative' }}>
          <PdfPage
            doc={doc}
            pageIndex={page}
            scale={scale}
            onRendered={(w, h) => setPageSize({ w, h })}
          />
          <AnnotationLayer
            doc={doc}
            pageIndex={page}
            pageWidthPt={doc.page_size(page)[0]}
            pageHeightPt={doc.page_size(page)[1]}
            scale={scale}
          />
        </main>
      </div>
    </div>
  );
}
```

## Next.js App Router {#nextjs}

WASM cannot run on the server. Wrap everything in `'use client'` and lazy-import the viewer:

```typescript
// app/pdf-viewer/page.tsx
import dynamic from 'next/dynamic';

const PdfViewer = dynamic(() => import('./PdfViewerClient'), { ssr: false });

export default function Page() {
  return <PdfViewer url="/sample.pdf" />;
}
```

```typescript
// app/pdf-viewer/PdfViewerClient.tsx
'use client';
import { PdfViewer, usePdfDocument } from '@pdf-core/pdf-react';

export default function PdfViewerClient({ url }: { url: string }) {
  const { doc, loading } = usePdfDocument(url);
  if (loading || !doc) return <p>Loading…</p>;
  return <div style={{ height: '100vh' }}><PdfViewer doc={doc} /></div>;
}
```

See the full [Next.js guide](/frameworks/nextjs) for `next.config.ts` settings.
