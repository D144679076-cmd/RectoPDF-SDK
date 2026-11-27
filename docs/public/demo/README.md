# Recto demo and Free-app assets

Copied unmodified. Source repo: `RustPDF-SDK` (product), engine submodule `pdf-editor-rust-core` at `4691ce9` (2026-11-27).

| Path | Source | Notes |
|---|---|---|
| `demo/rectopdf_viewer.js`, `demo/rectopdf_viewer_bg.wasm`, `demo/LICENSE` | `packages/viewer/pkg/` (wasm-pack output of `make wasm-viewer`, `@rectopdf/viewer` 0.3.0, working tree at product commit `72ba71f`) | Read-only viewer: render, extract text, search. 4,879,171 B raw / 3.21 MB brotli. Not tracked in the product repo (built output). |
| `demo/sample.pdf` | `pdf-editor-rust-core/tests/fixtures/vi/tieng-viet.pdf` | 17 pages. PDF rendering of the Vietnamese Wikipedia article "Tiếng Việt" (https://vi.wikipedia.org/wiki/Tiếng_Việt), fetched 2026-11-24. Text (c) Wikipedia contributors, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Redistributed unmodified; the attribution is also shown under the demo. |
| `../editor/pdf-editor.js`, `rectopdf.js`, `rectopdf_bg.wasm`, `LICENSE` | `packages/editor` `npm run build:webapp` at product commit `a106210`, engine `8ba3910`, release-style build (no `LICENSE_TEST`) | Self-contained `<pdf-editor>`; same files the Free app `/app` uses. Taken from the BrandingPage copy of that build. This build predates `c611b49` (search `ignoreDiacritics`): rebuild from a clean worktree of HEAD before launch (see HANDOFF-product-site.md). |
