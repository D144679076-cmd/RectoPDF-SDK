# @rectopdf/sdk

Full-featured PDF SDK for the browser and Node: view, render, edit, annotate, fill forms, sign (PAdES) — powered by a Rust/WebAssembly engine.

```ts
import { initPdfSdk } from '@rectopdf/sdk';
await initPdfSdk();
```

The raw WebAssembly bindings are exposed at `@rectopdf/sdk/wasm`; the UI packages (`@rectopdf/react`, `@rectopdf/vue`, `@rectopdf/ui-core`) depend on this entry point as a peer dependency.

License: Elastic License 2.0 (see `LICENSE`).
