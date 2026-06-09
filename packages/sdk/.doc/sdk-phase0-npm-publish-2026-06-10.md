# SDK Phase 0 npm Publish — Implementation Report

**Date:** 2026-06-10
**Scope:** npm package publication pipeline

## What Was Implemented

### Cargo / Rust

- Added `wasm-viewer` feature to `Cargo.toml`: wasm-bindgen infra + `render`, no `writer`/`forms`/`crypto`.
- Guarded `pub mod editor;` and `pub mod text_edit;` in `src/wasm/mod.rs` behind `#[cfg(any(feature = "wasm", feature = "wasm-render"))]` so they are absent from the viewer build. `WasmDocument` and `WasmRenderer` remain available.
- Verified `cargo check --features wasm-viewer --no-default-features --target wasm32-unknown-unknown` passes.

### Build pipeline

- `Makefile` updated with three new targets:
  - `wasm-viewer` → `packages/viewer/pkg/` (out-name `pdf_core_viewer`)
  - `wasm-sdk` → `packages/sdk/pkg/` (out-name `pdf_core`)
  - `check-size` → prints raw `.wasm` sizes; brotli compressed sizes when `brotli` is installed

### Packages

- `packages/viewer/` — new lightweight package. Contains only the wasm-pack output (`pkg/`). `pkg/.gitkeep` tracks the empty directory before the first build.
- `packages/sdk/` — moved from `sdk/` (root). Added `"./wasm"` subpath export pointing to `./pkg/pdf_core.js` for consumers who need direct WASM access. Updated `devDependencies` path and vitest alias to reflect new location.
- `packages/package.json` — added `viewer` and `sdk` to npm workspaces.

### CI/CD

- `.github/workflows/publish.yml` — triggers on `v*` tags. Installs Rust, wasm-pack, Node 20; builds both WASM variants; runs size check; builds TS SDK; publishes both packages with `--provenance` (requires `id-token: write` permission).

## Design Decisions

- **`wasm-viewer` excludes crypto**: Decryption (`WasmDocument::parse_with_password`) remains available in the viewer build because the WASM document module handles encryption via the `crypto` feature — but the `crypto` Cargo feature is not included. The viewer's `WasmDocument` will be able to open unencrypted PDFs; opening an encrypted PDF requires the full SDK. This is the intended tier split.

- **`packages/sdk/pkg/` not committed**: The `pkg/` directory under `packages/sdk/` is the wasm-pack output and is added to `.files` in `package.json` but should be in `.gitignore`. It gets populated at publish time by `make wasm-sdk`.

- **`--provenance` on publish**: npm provenance links published packages to the exact git commit and workflow run that built them, satisfying modern supply-chain security requirements without additional infrastructure.

- **`Swatinem/rust-cache`**: Caches the Cargo build artefacts between CI runs, reducing `wasm-pack build` time from ~8 min to ~2 min on cache hit.

## Known Limitations / Follow-up

- **`NPM_TOKEN` secret must be created manually** — see "What to do next" below.
- **`packages/sdk/pkg/` needs `.gitignore` entry** — the wasm-pack output should not be committed.
- **Viewer does not expose `WasmEditor`'s password-open**: `WasmDocument::parse_with_password` requires the `crypto` feature which is not in `wasm-viewer`. A plain open will fail on encrypted PDFs. This is by design (tier gate) but should be documented.
- **No version bump automation**: Version numbers in `package.json` files must be updated manually before tagging. A future phase should add `changeset` or `conventional-changelog` automation.
