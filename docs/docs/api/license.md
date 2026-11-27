---
title: License functions
description: Reference for the license and utility functions exported by @rectopdf/sdk - activateLicense, currentLicenseInfo, currentLicenseTier, isPdfEncrypted, availableFonts, initLogging and the init functions.
---

# License functions and utilities

These functions are exported from `@rectopdf/sdk`. Call `initPdfSdk()` first.

| Function | Description |
|---|---|
| `initPdfSdk(wasmUrl?)` | Loads and instantiates the WebAssembly module in a browser. Pass the URL of the `.wasm` file to self-host it. |
| `initPdfSdkSync(wasmBytes)` | Synchronous initialisation from the bytes of the `.wasm` file, for Node.js and tests. |
| `activateLicense(key, nowUnixSecs?)` | Validates and activates a license key for this page or process. Throws `PdfLicenseError`. `nowUnixSecs` defaults to the current time; pass `0` to skip the expiry check. |
| `currentLicenseInfo()` | `{ tier, licensee, expiry }`. `expiry` is a Unix timestamp in seconds, or `null` for a key without expiry. Returns tier `"Free"` and an empty licensee when no key is active. |
| `currentLicenseTier()` | `"Free"`, `"Pro"` or `"Enterprise"`. |
| `isPdfEncrypted(bytes)` | Returns `true` when the bytes belong to an encrypted PDF. Reads only the trailer. |
| `availableFonts()` | The font family names the engine can render. Use it to fill a font picker. |
| `initLogging()` | Routes the engine's log output to `console` and installs a panic hook that logs. |

```ts
import { activateLicense, currentLicenseInfo, initLogging, initPdfSdk, PdfLicenseError } from '@rectopdf/sdk';

await initPdfSdk();
initLogging();

try {
  activateLicense('PDL...');
} catch (e) {
  if (e instanceof PdfLicenseError && e.kind === 'wrong_domain') {
    console.warn('This key is locked to another domain');
  } else {
    throw e;
  }
}

const info = currentLicenseInfo();
if (info.expiry !== null) console.log('expires', new Date(info.expiry * 1000).toISOString());
```

A page can activate only one key; see [Licensing](../guide/licensing) for tiers, domain locks and error codes, and [Errors](./errors) for `PdfLicenseError`.
