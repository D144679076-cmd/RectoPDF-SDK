# Rank-Improvement Plan — Closing Gaps to Rival Engines

**Date:** 2026-11-09
**Scope:** Remediation of §3 gaps (§3.1–§3.8) from `docs/competitive-feature-report-2026-11-07.md`
**Goal:** Move pdf-core from "naive/🟡/❌" per-column standing to ✅/🟡 on the capabilities buyers compare first, without breaking WASM target (R2) or other repo rules.

## Ranking principle

Order by (buyer-visible impact × effort). A gap blocks *parity claims* when rivals have it in every cell. Priority order:

| Rank | Gap | Why first | Effort |
|---|---|---|---|
| P0 | Render completeness (§3.1) | Blocks "general viewer" parity; every rival full ✅ | 8–11 wk |
| P1 | Xref recovery (§3.6) | Tiny effort, unblocks every real corpus; failure is binary | 1–2 wk |
| P2 | Text extraction (§3.2) | Undercuts RAG/AI market diff using our best-in-class editor story | 4–6 wk |
| P3 | Encrypt on write | Single `grep = 0` column cell; likely the cheapest full ✅ | 2–3 wk |
| P4 | PAdES LTV/DSS revocation (§3.4 signatures) | Enterprise/gov signing is the paid tier | 6–9 wk |
| P5 | Fonts & shaping (§3.4) | rustybuzz lands big win cheap; CMaps are data problem | 4–6 wk |
| P6 | Interactive annotations + OCG (§3.7) | Visibility features, low parity pain (some rivals 🟡 too) | 3–4 wk |
| P7 | Ecosystem (§3.8) — converters, barcodes, npm publish | Product surface, not engine core; publish unlocks ranking | 4–8 wk parallel |

## Phase 0 — Groundwork (start immediately, 0.5 wk)

- Build `tests/fixtures/` regression corpus: shaded gradients (types 1/4/5/6/7), Type3 glyph sheets, JPX/JBIG2/CCITT scans, hard/soft-mask pages, blend proofs, Arabic/Hebrew RTB docs, 2-column layouts, rotated text, corrupt-xref PDFs (truncated tail, wrong /Prev, missing objstm). One fixture per planned feature.
- Goldennapshot harness in `e2e/` for render output (pixel-diff vs MuPDF reference where licensing allows — Artifex AGPL only if we stay AGPL-compliant; else hand-crafted expected images). Decision needed before Phase 1 starts.
- Add priority matrix to `docs/status-report-*.md` so progress is visible per phase.

**Exit:** fixtures committed, harness green on today's passing set.

## Phase 1 — Render completeness (P0, 8–11 wk)

Sub-steps in dependency order. All behind `render` feature (R3). Each sub-item = one `.doc/` report + tests per R5.

### 1.1 Shading types 1/4/5/6/7 (3–4 wk)
- **STATUS (2026-11-11): DONE** — types 1/4/5 report `.doc/render-mesh-shading-2026-11-09.md` (in `pdf-editor-rust-core/`); types 6/7 + mesh `/Function` override report `.doc/shading-patch-2026-11-11.md`. Types 6 (Coons) / 7 (tensor) via `shading/patch.rs` (pdf.js v3.11.174 port: flag machine 0–3, Coons interior formulas, Bernstein lattice + bilinear corner-colour blend, density clamp 3–20; deliberate divergence: byte-aligned patch records per §8.7.4.6/MuPDF where pdf.js omits align). `/Function` override (1-component t records → function expansion) wired for all mesh types 4–7 via `MeshDecode` + `ShadingFunction::eval1` (new 1-input PostScript path in `ps.rs`). Fixture `tests/fixtures/mesh_patches.pdf` with MuPDF snapshot parity. 460 lib tests green, wasm32 green, clippy clean.
- **Files:** `src/render/shading.rs`, `src/render/shading/{ps,mesh,function_shaded}.rs`, `src/render/tile.rs`.
- Types 1 (function) requires sh function evaluation already in place for axial — extend to 2-D sampling grid. ✅ done via PostScript calculator.
- Types 4/5 (free/lattice Gouraud): parse vertex streams, rasterize triangles with barycentric interpolation of colors. ✅ done (pdf.js-mirrored flag machine).
- Types 6/7 (Coons/Tensor): degree-6 Bézier patch surface, bilinear→bicubic interpolation. hardest single item — do last, isolate as `shading/patch.rs`.
- Tests: crafted binary streams per type (R5) ✅ for 1/4/5; snapshot render ✅ — `tests/snapshot.rs` MuPDF golden-master harness landed (60 ref pages green, thresholds calibrated; run `tests/gen_snapshot_refs.sh` to (re)generate refs).

### 1.2 Type 3 fonts (1 wk)
- **STATUS (2026-11-09): DONE** — report `.doc/type3-fonts-2026-11-09.md`. Charproc-exec path via `show_text_type3` (glyph CTM = trm ∘ FontMatrix, FontBBox+d1 clips, /Widths advances, depth guard), `fonts/type3.rs` dict parser, `d1` pushes glyph clip, `TextSpan.is_type3` (extractor keeps spans, renderer skips double-draw), fixture `tests/fixtures/type3.pdf` + `gen_type3_fixture.py`. Snapshot parity: mean Δ 0.42 / 0.17% divergent vs MuPDF. 845 tests green. Follow-ups: charproc nested-text state subset, editing-model glyph mapping.
- **Files:** `src/content/interpreter.rs:542`, `src/render/page_renderer.rs`, `src/fonts/`.
- Implement `d0`/`d1` handling: push Type3 charproc content stream through the interpreter inside a `qs A`-acked sub-context using cached rendered-bitmap-then-composite path (simplest correct route in our current pipeline).
- Cache rendered glyph bitmaps in `glyph_cache.rs` keyed by `/Name`+font dict.

### 1.3 CCITT fax decode (0.5–1 wk) — pure Rust, do first of the codecs — ✅ DONE 2026-11-10
- **Files:** `src/parser/ccitt.rs` + `src/parser/ccitt_tables.rs` (new), `src/parser/objects.rs` decode/decode_with_doc wiring, `tests/ccitt-reference.js` + generator scripts.
- Port of pdf.js v3.11.174 `ccitt.js` (K=0 / K>0 / K<0, EOL, byte-align, BlackIs1, EOFB, RTC). Node-validated test vectors; report `.doc/ccitt-decode-2026-11-10.md`. Note: shared `bitreader` util deferred — folded into the decoder for now, extract when JBIG2 (1.4) needs it.

### 1.4 JBIG2 decode (2–3 wk)
- **STATUS (2026-11-11): DONE (full pdf.js port, exceeded plan scope)** — report `.doc/jbig2-decode-2026-11-11.md` (in `pdf-editor-rust-core/`). Ported pdf.js v3.11.174 `jbig2.js`: symbol dict (0), text regions (4/6/7), generic regions (36/38/39, MMR + arithmetic), refinement, pattern dict (16), halftone regions (20/22/23 incl. Annex C gray planes), custom Huffman tables (53), page info (48). `/JBIG2Globals` sharing wired in `PdfStream::decode_with_doc` (objects.rs). 7 node-validated parity fixtures (fixture generator `tests/gen_jbig2_fixtures.py` validates every stream against the real pdf.js decoder under node); 363 lib tests green, wasm32 green, clippy clean. Halftone skip / non-OR operator / refinement+Huffman / refinement LTP rejected as `PdfError`.
- /JBIG2Globals sharing across images: handle in image dict resolution (`render/image.rs:34`).

### 1.5 JPX / JPEG2000 — **DONE** (2026-11-11)
- Pure-Rust JPX decoders are immature; `openjpeg` bindings are C (breaks R2 for wasm). **Plan:** native feature `jpx-openjpeg` (cc crate, `cfg(not(target_arch = "wasm32"))`), wasm keeps gray-passthrough until a pure-Rust decoder (e.g. `jp2` style crate) reaches T.81+n baseline coverage — track candidates, revisit quarterly.
- Alternative accepted: implement narrow "wavelet-lite" JPX subset (tile parts, 5-3 wavelet, no ROI) — ~1.5 wk, covers most scan blobs; log warn for unsupported codestream features.
- **Implemented as wavelet-lite subset** (`src/parser/jpx/`, 8 files): 5-3 reversible only, no ROI/9-7/precincts; MQ arithmetic decoder ported from OpenJPEG 1.5.2 `mqc.c` (validated decision-exact vs compiled C harness), tag trees, T1, T2 packet parser, tile DWT. Pixel-exact vs OpenJPEG 2.5.4 (glymur) on 7 fixtures incl. RGB/MCT + multi-tile (`tests/jpx_parity.rs`). Wired into `render/image.rs` `JPXDecode` → RGBA. See `pdf-editor-rust-core/.doc/jpx-decode-2026-11-11.md`.

### 1.6 Hard mask `/Mask` + soft-mask-under-text — **DONE** (2026-11-11)
- **Files:** `src/render/image.rs`, `src/render/canvas.rs`, `src/render/page_renderer.rs` (grep `/Mask` = 0 today).
- Hard mask: 1-bit stencil composited during image draw (alpha = 1 - sample).
- Soft-mask: move mask computation ahead of text draw; when graphics state carries SMask and text operator runs, route through same masked-composite path.
- **Implemented:** stencil-stream + chroma-key-array hard masks (`decode_hard_mask`/`decode_chroma_key` in image.rs, wired into `draw_image_xobject` with encrypted-stream decrypt + dimension rescale); text spans now route through the soft-mask temp-canvas composite (Phase-3 gap closed). 11 new unit tests, 508 lib total; snapshot suite clean. See `pdf-editor-rust-core/.doc/hard-soft-masks-2026-11-11.md`.

### 1.7 Blend modes — **DONE** (2026-11-11)
- **Files:** `src/render/graphics_state.rs:208–222` — implement Luminosity/Color/Hue/Saturation (13 of 17 today are Normal fallback). All RGB<->HSL math per PDF spec Table 7.2.
- Hard part is not math: is per-op-group band compositing already structured right? Check `tile.rs` — if not, keep per-pixel fallback path and revisit.
- **Implemented:** all 17 modes — 4 non-separable variants added to enum+parser; 6 separable modes that silently fell back to Normal (ColorDodge/ColorBurn/HardLight/SoftLight/Difference/Exclusion) now implement spec §11.3.5 math. `tile.rs` has no band compositing (all blending funnels through `composite_over`) → per-pixel path kept, no restructure needed. 13 new tests, 521 lib total. See `pdf-editor-rust-core/.doc/blend-modes-2026-11-11.md`.

**Exit criterion for Phase 1:** every fixture in the Phase-0 render set renders pixel-close to reference; snapshot diffs green; wasm build still passes (`cargo build --target wasm32-unknown-unknown`).

## Phase 2 — Xref recovery (P1, 1–2 wk)

> **Status: COMPLETE — 2026-11-09.** Report: `pdf-editor-rust-core/.doc/xref-recovery-2026-11-09.md`

- **Files:** `src/parser/xref.rs` (no recovery paths today), `src/parser/lexer.rs`, `src/parser/objects.rs`.
- Algorithm standard across engines, implement scan-rebuild:
  1. Linear scan for `N 0 obj` markers with alternating greedy offsets (pdf.js style — marker scan at offset ≡ 0 mod some base + concat check).
  2. Track used/consumed objects, then `trailer` heuristic for /Root if startxref chain broken.
  3. Conservative: on clean xref, skip recovery entirely; on failure deriving offset map, emit `log::warn!("xref recovery engaged")`.
- Acceptance: `corrupt_xref_tail.pdf`, `corrupt_startxref.pdf`, `missing_objstm.pdf` fixtures all open and iter pages.
- Add top-level `PdfError` variant only if needed (R7 offsets already fine).

## Phase 3 — Text extraction (P2, 4–6 wk) — **DONE (core + acceptance + wiring) — 2026-11-11/12** (reports: `pdf-editor-rust-core/.doc/text-extraction-core-2026-11-11.md`, `text-extraction-acceptance-2026-11-12.md`)

- **Files:** `src/text/extractor.rs` (294 LOC baseline), new submodules to respect R4:
  - `src/text/bidi.rs` (Unicode UAX#9 via `unicode-bidi` crate, WASM-safe); ✅ DONE
  - `src/text/columns.rs` (gap-driven column split on words, outlier-wide exclusion); ✅ DONE
  - `src/text/dehyphenate.rs` (soft-hyphen join + EOL hyphen heuristics); ✅ DONE
  - `src/text/rotated.rs` (run-matrix-grouping for 90/180/270 + skew → OTHER). ✅ DONE
- Acceptance: ✅ **DONE** — `tests/text_rtl.pdf` extracts "שלום" from visual-order stream; `tests/text_columns.pdf` preserves column boundaries via `plain_text_columns`; `tests/text_rotated.pdf` groups 90°/180°/270° runs (`tests/text_extraction.rs`, fixtures from `tests/gen_text_fixtures.py`).
- Wiring: ✅ **DONE** — wasm `extract_text_columns`/`extract_text_dehyphenated`; REST `/api/v1/extract-text?mode=columns|dehyphenated&min_gap=`; python/java/dotnet clients gained mode params. `rotated_lines()` not yet exposed over the API boundary (follow-up).

## Phase 4 — Encrypt on write (P3, 2–3 wk) ✅ DONE (2026-11-12)

- **Files:** new `src/writer/encrypt.rs` (crypto feature already supports RC4/AES decrypt — reuse primitives; new path only).
- RC4 (legacy), AES-128, AES-256 R6 (already have KDF from decrypt side — reuse from crypto).
- /Encrypt dict + incremental append support.
- Salvage existing decrypt plumbing: signer already appends; save_new already rewrites — plumb bytes-through-crypt.
- Acceptance: fixture round-trip (write encrypted → decrypt with our own reader) + non-Rust sanity (pdf.js or qpdf).
- **Status:** DONE — `.doc/encrypt-on-write-2026-11-12.md`. Compute KDF (R2–R4 legacy, R5/R6 AES-256) + `writer/encrypt.rs` (3 suites, `EncryptOptions`, pool crypt) + two-pass `save_new` (fresh encryption + re-encrypt fix for the old TODO(crypto) plaintext-leak bug) + `PdfEditor::set_encryption`. Wired through WASM (`set_encryption`/`save_encrypted`), REST (`POST /api/v1/encrypt`), python/java/dotnet clients. Acceptance: 8/8 incl. MuPDF external sanity (correct+wrong pw ×3 suites, owner pw). Known follow-up: reader-side owner-password opening (Algorithm 7 / R6 /OE path) deferred.

## Phase 5 — PAdES LTV/DSS (P4, 6–9 wk)

- **Files:** extend `src/signatures/{dss.rs, verifier.rs, signer.rs}`; **Files narrow dependency graph:**
- New deps (all RustCrypto, pure Rust, WASM-safe — R2 green):
  - `x509-cert`, `der`, `spki` for cert chain parsing;
  - `x509-ocsp` for OCSP responses;
  - custom minimal CRL parser (ASN.1 DER already via `der`).
- Chain validation: path building (cross-cert aware) + key-usage/EKU/hn sane defaults.
- Revocation: CRL check (remove `verifier.rs:231 skip` line) + OCSP fetch (native http via feature; wasm via fetch binding).
- DSS writer: write /DSS into catalogue with embedded CRLs/OCSPs, convert signature to LTV-complete.
- TSA timestamping: RFC 3161 signingTime token on sign side; verify side validates nonce+integrity.
- PAdES B-LT / B-LTA level target documented; eIDAS mention should wait until chain validation passes an actual trusted-chain test.
- Acceptance: fixture chain test (sign with intermediate → trust DSS → re-verify revocation still OK after removing cert from trust store).

## Phase 6 — Fonts & shaping (P5, 4–6 wk)

### 6.1 Shaping via rustybuzz (1 wk) — biggest win, cheapest
- Add `rustybuzz` (pure Rust HarfBuzz port, WASM-safe). Replace direct cmap→glyph per-char pipeline in `render/glyph_cache.rs` / `font_resolver.rs` shaping path for complex scripts.
- Keep fast-path (simple Latin) unchanged for perf.
- **Files:** `src/render/glyph_cache.rs`, `src/render/font_resolver.rs`.
- Corrects Arabic contextual forms, ligatures (fi/fl), bypasses our broken complex-script path.

### 6.2 System-font fallback chain (1 wk)
- Extend `font_resolver.rs`: on unmatched embedded/standard-14, walk family match → CJK fallback via system font dirs (`#[cfg(not(wasm))]`; wasm uses bundled fonts subset).
- Add `font-kit`-like discovery (pure Rust) behind native feature.

### 6.3 CJK CMap resources (2–3 wk)
- Vend minimal Adobe-Japan1/GB1/CNS1/Korea1 `Unicode` CMaps as data assets (check licensing — Adobe CMaps are distributable free; verify terms before commit).
- Serve from `src/fonts/cmap.rs` loader keyed by CMap name (Δ fonts under `commercial-fonts/` already exist, pattern established).
- Compress with `.br` embed or split, watch wasm size — gate bundles with `cjk` feature (R3).

## Phase 7 — Interactive annotations + OCG (P6, 3–4 wk)

- OCG: parse `/OCProperties`, filter content streams at interpreter level (`content/interpreter.rs` iterator pre-check), add get/set API + WASM exports.
- RichMedia/3D/Movie/Sound/Screen: bullet layers — read-only presence + placeholder poster until real 3D/renderable stack chosen (defer to separate plan; partners use this).
- FileAttachment `files/` browsing: implement `embedded_file_stream` registry + list API (moderate).
- Link-widget depth: ensure /A GoTo R etc. resolution (already partial).

## Phase 8 — Ecosystem (P7, parallel track, 4–8 wk)

- **npm publish:** publish existing workspace packages (`web-editor/`, `wasm/`) with proper SDK structure + versioning per R10. Unblocks "OSS adoption" rank metric.
- **Barcode module:** feature-gated `barcode` (pure-Rust crates exist: `rxing` port or `barcodes`; check maintenance + WASM). Scope: Codabar/QR/Code128 render + PDF417 read first.
- **PDF→HTML/SVG:** build on existing text/geometry primitives; separate plan, post-Phase-3 dependency.
- **Office ingest:** defer indefinitely — huge, disjoint from core value prop; document as honest ❌.

## Cross-cutting rules (apply to every phase)

- Every phase = multiple `.doc/<scope>-<date>.md` reports (R12) + `cargo fmt --check`, `rtk cargo clippy -- -D warnings`, `rtk cargo test`, `rtk cargo build --target wasm32-unknown-unknown` green.
- No new dep without WASM-compat check + `Cargo.toml` change triggering full wasm build (R2).
- Feature flags for every big surface: `jpx`, `jbig2`, `ccitt` (cheap, on by default later), `cjk`, `barcode`, `pades` (R3).
- Semver: pre-1.0 breaking changes bump minor + CHANGELOG (R10). None of this is breaking — additive types/enums.

## Milestone/ranking checkpoints

| Milestone | Cumulative weeks | Rank improvement delivered |
|---|---|---|
| M1 = P1 (xref recovery) | ~2 | open-corpus robustness parity |
| M2 = P0.1–P0.3 + CCITT (shading 1/4/5 + Type3 + CCITT) | ~6 | render ✅-ish on subset; parity no longer binary-fail |
| M3 = P3 (encrypt-on-write) | ~9 | one more full ✅ column |
| M4 = P2 (text extraction) | ~15 | RAG story unblocked; partner-usable |
| M5 = P0 finished (all render) | ~17 | full "general viewer" parity claim |
| M6 = P4 (LTV) | ~26 | enterprise signing tier |
| M7 = P5/P6/P8 rolling | ongoing | font parity, OCG, ecosystem rank signals |

## Open questions (block before starting)

1. **Snapshot harness reference engine** — ✅ DECIDED (2026-11-09): MuPDF golden-master (Option A), user sign-off; harness live in `tests/snapshot.rs`. Only rendered images consumed at test time, none committed.
2. **JPX route** — narrow pure-Rust subsetport vs native-only openjpeg vs wait-for-crate. Recommendation documented in 1.5, needs sign-off.
3. **Commercial CMap licensing** — verify Adobe CMap redistribution terms before vendoring (Phase 6.3).
4. **crypto deps** — confirm `x509-ocsp`/`rustybuzz` latest versions resolve on our MSRV.
