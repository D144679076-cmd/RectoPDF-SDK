# @rectopdf/sdk

Full-featured PDF SDK for the browser and Node: view, render, edit, annotate, fill forms, sign (PAdES) — powered by a Rust/WebAssembly engine.

```ts
import { initPdfSdk } from '@rectopdf/sdk';
await initPdfSdk();
```

The raw WebAssembly bindings are exposed at `@rectopdf/sdk/wasm`; the UI packages (`@rectopdf/react`, `@rectopdf/vue`, `@rectopdf/ui-core`) depend on this entry point as a peer dependency.

License: Elastic License 2.0 (see `LICENSE`).

## Docs

Guide: <https://recto.lynx-lab.org/docs/guide/getting-started> · Product site: <https://recto.lynx-lab.org>

Pro and Enterprise features need a license key: <https://recto.lynx-lab.org/pricing>.
