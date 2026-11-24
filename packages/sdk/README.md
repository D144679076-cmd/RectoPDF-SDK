# @pdf-core/sdk

Full-featured PDF SDK for the browser and Node: view, render, edit, annotate, fill forms, sign (PAdES) — powered by a Rust/WebAssembly engine (`pdf-core`).

```ts
import { initPdfSdk } from '@pdf-core/sdk';
await initPdfSdk();
```

The raw WebAssembly bindings are exposed at `@pdf-core/sdk/wasm`; the UI packages (`@pdf-core/pdf-react`, `@pdf-core/pdf-vue`, `@pdf-core/pdf-ui-core`) depend on this entry point as a peer dependency.

License: Elastic License 2.0 (see `LICENSE`).
