# Codebase Status Report — RustPDF-SDK

**Date:** 2026-11-07
**Scope:** Full workspace audit — root repo (SDK, web-editor, clients, e2e, docs) + 4 submodules (pdf-editor-rust-core, pdf-app-core, pdf-desktop, pdf-mobile).
**Purpose:** Snapshot of what is done, what is broken, and what is left — for review and roadmap decision.

---

## 1. Executive Summary

| Area | State | Verdict |
|---|---|---|
| **pdf-editor-rust-core** (engine, Rust) | 53k LOC, 119 files, 828 tests passing | ✅ **Mature, late-stage (~Phase 4+)**. 3 named gaps + 1 broken test crate. |
| **packages/** (JS SDK, React/Vue) | ~4k LOC TS, code complete | ⚠️ **Code done, unstoppable** — wasm artifacts missing (gitignored, never built here). |
| **web-editor** (Quasar/Vue) | Phases 0–4 marked complete | ⚠️ Deps not installed, needs wasm build + fixture fix. |
| **clients/** (Python/.NET/Java) | Full server endpoint coverage, mock tests | ✅ Complete. |
| **e2e/** (Playwright) | 6 specs + perf | ⚠️ Broken fixtures, no visual baselines, weak asserts. |
| **pdf-app-core** (shared UI layer, Rust) | 6 solid modules + components | ❌ **Does not compile** — 4 dioxus 0.6 API drift errors. |
| **pdf-desktop** (Dioxus shell) | Viewer D0 (~60%) | ❌ Blocked by pdf-app-core errors + missing GTK toolchain. Edit/forms/sign/save/search absent. |
| **pdf-mobile** (Dioxus mobile) | Scaffold | ❌ **Will not compile** (declares lib crate-type, no src/lib.rs). ~5% vs SPEC. |

**Bottom line:** Engine is strong; native viewer/edit shells are early and broken at compile stage; JS ecosystem is code-complete but unbuildable without wasm artifacts; mobile is barely started.

---

## 2. What Is Done (per repo)

### 2.1 pdf-editor-rust-core (engine) — strongest asset

Verified in source, not just docs:

| Area | Location | Maturity |
|---|---|---|
| Parser (xref, streams, PDF 1.0–2.0) | `src/parser/*` | ✅ Complete |
| Filters | Flate/ASCII85/ASCIIHex/LZW/RunLength; DCT via zune-jpeg; JPX (reversible 5-3 + lossy 9-7), JBIG2, CCITT decoded | ✅ |
| Streaming/incremental load | `src/streaming/`, `wasm/streaming.rs` | ✅ Complete (2026-06-23) |
| Document structure, outline, metadata | `src/document/*` | ✅ Complete (incl. outline writer) |
| Text extraction + search (+regex) | `src/text/*` | ✅ Complete |
| Render (tiny-skia, shading, masks, font fallback) | `src/render/*` | ✅ Complete w/ placeholder fallbacks — + complex-script shaping (rustybuzz `8755443`) + bundled Adobe CMaps (`a1ded35`, 2026-11-15) |
| Text editing (ONLYOFFICE-style) | `src/editor/` 19 files | ✅ **Most mature** — styles, undo/redo, drag-select, WASM |
| Page ops, merge, extract | `editor/page_editor.rs`, `editor/merge.rs` | ✅ Complete |
| Redaction (forensic-safe) | `editor/redact.rs` | ✅ Complete (encrypted docs excepted — see P1) |
| Annotations add/delete/flatten | `editor/annotation.rs` | ✅ Mostly (StrikeOut/Underline AP deferred) |
| AcroForm + FDF/XFDF + XFA | `forms/*` | ✅ Complete (XFA flatten shells out to LibreOffice) |
| Crypto R2–R4, AES/RC4, encrypt+decrypt | `crypto/*` | ✅ Complete (`save_append` re-encrypts; `save_new` does not — P1) |
| Signatures sign + verify (CMS/PKCS#7) | `signatures/*` | ✅ Complete, tested with real cert fixtures |
| License system + watermark | `license/*` | ✅ Complete |
| Writer, subsetter, optimizer | `src/writer/*` | ✅ Complete |
| WASM bridge (~101 `#[wasm_bindgen]` fns) | `src/wasm/*` | ⚠️ Code complete, test crate broken (P2) |
| REST server (axum, 16+ endpoints) | `src/server/*` | ✅ Complete |
| JS actions (rquickjs) | `js/*` | ✅ Present |
| PDF/A validate + convert | `compliance/*` | ⚠️ Partial — font embedding is a stub (P3) |
| C FFI + UDL for mobile | `ffi/*` | ✅ Native complete |

**Test status:** default 324 pass; full native feature set **828 pass, 0 fail**. `--all-features` fails to compile (P2). wasm32 target not installed on this machine — WASM build unverified.

### 2.2 packages/ (JS SDK)

- `@pdf-core/sdk`: full editor/renderer/writer/license/remote-progressive-load API — **code complete, tested against wasm in CI-style setup, but unbuildable here** (missing `pkg/`).
- `pdf-ui-core`, `pdf-react` (vitest, mocked wasm), `pdf-vue`: complete.
- `@pdf-core/viewer`: **placeholder** — pkg/ contains only `.gitkeep`.

### 2.3 web-editor

Quasar/Vue 3 + Pinia; tabs, history/undo, version-control panel, license activation, progressive render queue, touch gestures, outline/search panels. Phase docs claim 0–4 complete. Deps not installed on this machine.

### 2.4 clients/

- Python (httpx + respx), .NET (xunit), Java (OkHttp + MockWebServer) — all cover server endpoints (render, text, merge, redact, watermark, form-fill). ✅
- No publish configs (pypi/nuget/maven) yet.

### 2.5 pdf-app-core

Solid, tested modules: `session.rs` (open/password/save, dirty tracking), `viewport.rs` (zoom/fit math, 4 tests), `render_service.rs` (`pdfpage://` → PNG, 5 tests), `tools.rs`, `commands.rs` (undo/redo stack — data only), `theme.rs` + 348 lines CSS.

### 2.6 pdf-desktop (viewer baseline)

- Window + `pdfpage://` protocol, open via dialog, encrypted-PDF password dialog with retry, error toasts, editor route with shared shell, multi-page lazy-render scroll canvas, zoom/page-nav code paths, native menubar structure, CSS token sync.

### 2.7 Mobile-specific

`pdfpage://` protocol handler, mobile router/entry/tested platform-less logging bridges, mobile CSS (toolbar/safe-area/44px targets). Everything else placeholder.

### 2.8 docs/

VitePress site: 6 guide pages, 5 API pages, 8 recipes, 5 framework guides, changelog. Matches shipped SDK API.

---

## 3. Problems (ranked)

### P0 — Compile blockers

| # | Where | Problem |
|---|---|---|
| 1 | `pdf-edge` none — **pdf-app-core/src/components/mod.rs:74** | `LeftRail` called with 3 props; defined with none → E0599 |
| 2 | **pdf-app-core/src/components/sub_bar.rs:52,73** | `eval` not in scope → page nav buttons broken (E0425) |
| 3 | **pdf-app-core/src/components/mod.rs:81** | `.y()` not on dioxus 0.6 `WheelDelta` → Ctrl-wheel zoom broken (E0599) |
| 4 | **pdf-mobile/Cargo.toml:7–9** | declares `staticlib/cdylib/rlib` but no `src/lib.rs` → cannot build at all |
| 5 | **pdf-mobile/src/views/editor.rs:24–28** | `EditorShell` called with 4/8 required props; hardcodes title/page_count |
| 6 | **pdf-editor-rust-core/tests/wasm_api.rs:12** | imports `pdf_core::wasm::{WasmDocument,...}` but `src/wasm/mod.rs` does not re-export → `--all-features` / wasm tests cannot compile |

### P1 — Correctness / integrity

| # | Where | Problem |
|---|---|---|
| 7 | **pdf-editor-rust-core/src/editor/document_editor.rs:446** | `save_new()` (redaction path) does **not** re-encrypt / carry `/Encrypt` → rewriting an encrypted doc yields de facto plaintext. `save_append` OK. TODO(crypto). |
| 8 | **pdf-app-core/src/components/tools_panel.rs:19–24** | Tools panel hardcoded — not driven by `ToolState`; no tool↔engine wiring anywhere in app-core. |
| 9 | **pdf-app-core/src/components/page_view.rs:88–93** | overlay layer is an empty placeholder — no selection/annotation/form interaction. |
| 10 | **pdf-desktop/src/views/welcome.rs:30–45** | doc re-parsed on commit; `set_active_document` never re-called after edit/save → **stale renders** after any future edit. |
| 11 | **e2e/fixtures/, web-editor/public/fixtures/** | symlinks point to `/home/duy/...` — dead. All e2e fixtures broken. |
| 12 | **e2e/tests/search.spec.ts:19,38** | `waitForTimeout` + accept-any-non-empty asserts — flaky, don't verify actual matches. |
| 13 | **e2e/snapshots/** | empty — "visual regression complete" in phase docs has **zero baselines**. |

### P2 — Environment / build hygiene

| # | Where | Problem |
|---|---|---|
| 14 | pdf-desktop & pdf-app-core | Linux build needs `pkg-config`, GTK3 + WebKitGTK dev pkgs (glib-sys/gio-sys fail first). `dx` CLI not installed. |
| 15 | packages/** | no node_modules; `file:../../pdf-editor-rust-core/pkg` dep dangling; `web-editor/src/pkg/` gitignored & never built → SDK, web-editor, e2e all unrunnable. |
| 16 | pdf-editor-rust-core | wasm32 target not installed → WASM compat (R2) unverified on this machine. |
| 17 | **web-editor/.env** | plaintext license key committed to repo — remove & rotate. |
| 18 | **docs/.vitepress/config.ts** | GitHub link = `https://github.com/YOUR_ORG/pdf-core` placeholder. |
| 19 | **Dioxus.toml (both shells)** | icon `assets/icons/icon.png` missing → `dx bundle` will fail. |

### P3 — Code-quality / rule violations (engine)

| # | Where | Problem |
|---|---|---|
| 20 | 10 files >800 lines (page_renderer 3027, wasm/text_edit 2605, interpreter 2227, wasm/editor 2093, objects 2003, …) | R4 split-at-600 violations. |
| 21 | ~17 `unwrap`/`expect` sites outside test cfg (crypto/aes256.rs:255, streaming/mod.rs:213, license/mod.rs:119, …) | R1 violations. |
| 22 | `compliance/pdfa.rs:517` `embed_missing_fonts()` no-op stub | PDF/A conversion incomplete. |
| 23 | pdf-app-core `mobile`/`desktop` Cargo feature flags declared but **zero cfg usages**; bottom-toolbar exists only in CSS, never rendered. |

---

## 4. Features Left (vs specs)

### Engine (pdf-editor-rust-core)
- [ ] Re-encrypt / carry `/Encrypt` in `save_new` (unblocks redaction of encrypted PDFs)
- [ ] PDF/A automatic font embedding
- [x] JPXDecode (JPEG2000, reversible + lossy 9-7) / JBIG2 / CCITTFax image decoding (2026-11-12→14)
- [ ] XRef recovery / rebuild heuristics (Phase K; broken/truncated xref currently = parse failure)
- [ ] StrikeOut / Underline annotation appearance streams
- [ ] Fix `tests/wasm_api.rs` re-exports; verify wasm32 build

### Shared app layer (pdf-app-core)
- [ ] Fix 4 compile errors (P0 #1–3)
- [ ] Thumbnail strip, search panel, bookmarks — left panel content (D1)
- [ ] Per-tool property panels (edit-text formatting, annotate opacity/stroke, forms field list + FDF/XFDF, sign draw/type/image, pages grid)
- [ ] Command → engine executor (undo/redo currently data-only)
- [ ] Page overlay interaction (selection rects, annotation drag, form widgets)
- [ ] Search/outline API exposure in `session.rs`; thumbnail cache
- [ ] Welcome state, dialogs, toasts; mobile reflow (bottom sheets) behind `mobile` feature

### Desktop (pdf-desktop) — phases D1–D5 untouched
- [ ] Text edit UI, annotations UI, page ops UI, undo/redo UI (D2)
- [ ] Forms fill/import/export/flatten UI (D3)
- [ ] Signing UI + verify (D3)
- [ ] Save/Save-As/print handlers + unsaved-changes prompt (menubar currently inert)
- [ ] Fit-mode resize tracking (replaces 800/1050px magic constants, hardcoded dpr: 2.0)
- [ ] Search (Ctrl+F), recent files, drag-drop (dropzone has no handlers), clipboard
- [ ] License tier UI, icon asset, installers/CI (D5)

### Mobile (pdf-mobile) — ~5% vs SPEC
- [ ] `src/lib.rs` + fix `EditorShell` wiring (unblock build)
- [ ] M0: cross-compile audit, `gen/` Xcode/Gradle shells, device boot
- [ ] M1: touch viewer (pinch-zoom, fling, thumbnails/search sheets)
- [ ] M2: real picker/share bridges (currently stub `None` returns), session→route wiring, password prompt, Info.plist/manifest "Open in…" declarations
- [ ] M3: touch editing (ink, highlight, sign draw, form fill, page ops)
- [ ] M4: `.ipa`/`.aab` packaging, CI

### JS ecosystem
- [ ] Build & commit (or CI-build) wasm artifacts: full `pkg/`, `viewer` `pkg/`
- [ ] Fix workspace install (packages/node_modules), fix vendor fixture symlinks
- [ ] e2e: real assertions (replace waitForTimeout), visual-regression baselines, encrypted-PDF suite, mobile viewport project
- [ ] Fix e2e webServer coupling (currently requires whole web-editor up)
- [ ] Remove/rotate committed license key; fill docs GitHub org placeholder
- [ ] Client SDK publish configs (pypi/nuget/maven/npm)

---

## 5. Suggested next steps (for review)

1. **Unblock native shells (cheapest win):** fix pdf-app-core's 4 compile errors → pdf-desktop and pdf-mobile compile again. Then install GTK/WebKitGTK dev packages to actually build desktop.
2. **Fix P1 #7** (`save_new` re-encryption) — data-integrity issue in the engine.
3. **imgs wasm pipeline:** decide whether `pkg/` artifacts get committed or CI-built; build once → SDK tests + web-editor + e2e all become runnable. Fix fixture symlinks to point at `pdf-editor-rust-core/tests/fixtures/`.
4. **Decide desktop vs web-editor priority** — web editor is far ahead of desktop/mobile; consider whether native shells should target D1–D2 parity or whether web-editor is the flagship.
5. **Mobile:** needs a Git branch of its own — either cut scope (viewer-only ReactNative/WebView reusing web-editor) or commit to full Dioxus-native M0–M4 with real platform bridge work.
6. Hygiene pass: license key removal, docs org link, icons, R4 file splits, R1 unwrap cleanup.

---

## Appendix — Audit method

- 5 parallel explore agents; one per area (engine, app-core, desktop, mobile, JS/SDK/e2e).
- All claims verified against source files (paths cited); tests/build attempted where toolchain allowed; missing toolchains reported instead of assumed.
- Subagent sessions: `ses_e4b01d7ffffexy2pSB2OPjCw3k` (engine), `ses_e4b01d7fbffeV5fDmasuMIfNZE` (app-core), `ses_e4b01d7daffeInEcLWqDOGW3Rv` (desktop), `ses_e4b01d7d4ffeHZ46qnEV3m1tEA` (mobile), `ses_e4b01d7ccffer1F2i1vJPld1Hh` (JS).
