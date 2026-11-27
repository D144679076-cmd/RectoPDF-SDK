---
title: Next.js
description: Use Recto in Next.js - render the editor in a client-only component, why it cannot run during server rendering, and how the WebAssembly file is served.
---

# Next.js

The editor must render in the browser only. Wrap it in a client component and load it with `dynamic(..., { ssr: false })`, because `<pdf-editor>` is a custom element and needs `HTMLElement`, which does not exist while Next.js renders on the server.

```sh
npm install @rectopdf/react @rectopdf/sdk
```

## App Router

Create a client component that loads the editor lazily:

```tsx
'use client';

import dynamic from 'next/dynamic';

const PdfEditor = dynamic(() => import('@rectopdf/react').then((m) => m.PdfEditor), { ssr: false });

export default function Editor({ src }: { src: string }) {
  return <PdfEditor src={src} licenseKey={process.env['NEXT_PUBLIC_RECTO_KEY']} style={{ height: '100vh' }} />;
}
```

Use it from a server or client page:

<!-- docs-check: skip multi-file example, imports ./Editor from the previous block -->
```tsx
import Editor from './Editor';

export default function Page() {
  return <Editor src="/sample.pdf" />;
}
```

`NEXT_PUBLIC_` variables are inlined into the browser bundle. That is fine for a Recto key, because it is verified in the browser and is locked to your domain; it is not a secret you must hide.

## Pages Router

Use the same `dynamic(..., { ssr: false })` call directly in the page file.

## The WebAssembly file

The SDK loads its `.wasm` file with `new URL('rectopdf_bg.wasm', import.meta.url)`, which Next.js treats as a static asset on the client. If your deployment puts assets elsewhere, set the URL yourself:

```tsx
'use client';

import dynamic from 'next/dynamic';

const PdfEditor = dynamic(() => import('@rectopdf/react').then((m) => m.PdfEditor), { ssr: false });

export default function Editor({ src }: { src: string }) {
  return <PdfEditor src={src} wasmUrl="/rectopdf_bg.wasm" style={{ height: '100vh' }} />;
}
```

Copy `node_modules/@rectopdf/sdk/pkg/rectopdf_bg.wasm` into `public/` in your build step if you choose this option.

## Server-side use

Do not import `@rectopdf/sdk` in a Server Component or API route to render pages: its renderer produces browser `ImageData`. For server-side PDF processing use the [Rust crate](../guide/rust) or the Enterprise REST server.

::: info Verification status
These steps follow how Next.js handles client components and asset URLs. We have not yet run a Next.js build against the published packages, so tell us if your setup needs extra configuration.
:::
