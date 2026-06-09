# Next.js

WASM cannot execute during server-side rendering. All pdf-core usage must be wrapped in client-only boundaries.

## Setup

```sh
npx create-next-app@latest my-pdf-app --typescript
cd my-pdf-app
npm install pdf-core @pdf-core/pdf-react vite-plugin-wasm vite-plugin-top-level-await
```

Next.js uses Webpack under the hood. Enable async WebAssembly in `next.config.ts`:

```typescript
// next.config.ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  webpack(config) {
    config.experiments = { ...config.experiments, asyncWebAssembly: true };
    return config;
  },
};

export default nextConfig;
```

## App Router (recommended)

### Pattern 1: `dynamic()` with `ssr: false`

The most common pattern — defer the entire viewer until the client is ready:

```typescript
// app/viewer/page.tsx
import dynamic from 'next/dynamic';

// Never render on the server
const PdfViewerClient = dynamic(() => import('./PdfViewerClient'), { ssr: false });

export default function ViewerPage() {
  return <PdfViewerClient url="/sample.pdf" />;
}
```

```typescript
// app/viewer/PdfViewerClient.tsx
'use client';
import { PdfViewer, usePdfDocument } from '@pdf-core/pdf-react';

export default function PdfViewerClient({ url }: { url: string }) {
  const { doc, loading, error } = usePdfDocument(url);

  if (loading) return <div className="p-4">Loading…</div>;
  if (error) return <div className="p-4 text-red-500">Error: {error.message}</div>;
  if (!doc) return null;

  return (
    <div style={{ height: '100vh' }}>
      <PdfViewer doc={doc} showThumbnails showSearch />
    </div>
  );
}
```

### Pattern 2: `'use client'` + `Suspense`

```typescript
// app/viewer/page.tsx
import { Suspense } from 'react';
import PdfViewerClient from './PdfViewerClient';

export default function Page() {
  return (
    <Suspense fallback={<p>Loading viewer…</p>}>
      <PdfViewerClient url="/sample.pdf" />
    </Suspense>
  );
}
```

```typescript
// app/viewer/PdfViewerClient.tsx
'use client';
// same as Pattern 1
```

## Pages Router

```typescript
// pages/viewer.tsx
import dynamic from 'next/dynamic';

const PdfViewer = dynamic(
  () => import('../components/PdfViewerClient'),
  { ssr: false, loading: () => <p>Loading…</p> },
);

export default function ViewerPage() {
  return <PdfViewer url="/sample.pdf" />;
}
```

## Important limitations

::: warning SSR is not supported
Any file that imports from `pdf-core` or `@pdf-core/pdf-react` must be a Client Component (`'use client'`) or wrapped with `dynamic({ ssr: false })`. Importing WASM in a Server Component will fail at build time.
:::

::: warning `next/image` and WASM files
If you're serving the WASM binary from `public/`, ensure it's not processed by Next.js image optimisation. Store it in `public/wasm/` and reference it by URL.
:::

## Vercel deployment

Vercel automatically enables `asyncWebAssembly` for Next.js projects. No additional configuration needed beyond the `next.config.ts` change above.

## Environment variable for license key

```typescript
// next.config.ts
const nextConfig = {
  env: {
    NEXT_PUBLIC_PDF_LICENSE_KEY: process.env.PDF_LICENSE_KEY,
  },
  // …
};
```

```typescript
// PdfViewerClient.tsx
'use client';
import { useEffect } from 'react';
import { activate_license } from 'pdf-core';

export function useLicense() {
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_PDF_LICENSE_KEY;
    if (key) activate_license(key, Math.floor(Date.now() / 1000));
  }, []);
}
```
