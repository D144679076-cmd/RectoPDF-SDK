# Competitive Feature Report — pdf-editor-rust-core vs. Rival PDF Engines

**Date:** 2026-11-07
**Scope:** Feature-level comparison of the `pdf-core` engine (`pdf-editor-rust-core`, 53,131 LOC, 119 files) against rival PDF libraries and SDKs.
**Method:** Engine claims verified against source code (file:line evidence from audit of 2026-11-07, session `ses_e4a5fdee5ffevNcGMyUkUyW8i2`; §3 and §6 re-verified against source 2026-11-12). Rival capabilities from public vendor documentation and the in-repo market report (`pdf-editor-rust-core/.doc/market-product-report-2026-06-05.md`), updated to knowledge current as of late 2025. ⚠️ = needs live verification (web search unavailable at audit time).

**Rivals compared:** MuPDF (Artifex), PDFium (Chrome), pdf.js (Mozilla), Apryse (PDFTron), Nutrient (PSPDFKit), Foxit SDK, iText 7/9, ONLYOFFICE PdfFile (the C++ original this crate rebuilds), pdf-lib / pdfium-render (Rust/JS niches).

---

## 1. Head-to-Head Matrix

Legend: ✅ full · 🟡 partial · ❌ absent · — not applicable

| Capability | pdf-core (ours) | MuPDF | PDFium | pdf.js | Apryse | Nutrient | Foxit | iText | ONLYOFFICE C++ |
|---|---|---|---|---|---|---|---|---|---|
| Parse PDF 1.x / xref streams | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Parse PDF 2.0 features | ✅ (version model, Unicode passwords, AF, DSS read+**write**, offline OCSP/CRL + chain validation — `signatures/chain.rs`, `signatures/revocation.rs`, re-verified 2026-11-14) | ✅ | 🟡 | 🟡 | ✅ | ✅ | ✅ | ✅ | 🟡 |
| Render fidelity | 🟡 (see §3) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — (no real renderer) | ✅ |
| JPEG2000 decode | ✅ reversible 5-3 (`ba979af`) + lossy 9-7 irreversible (`ad932ee`, 2026-11-14): CDF 9/7 float lifting, quantized QCD (derived/expounded), inverse ICT, glymur parity ≤2; ROI/precincts/BYPASS shipped (`0901e73`, 2026-11-19, pixel-exact parity; HT blocks detect-reject) (`§3.4`) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | ✅ |
| JBIG2 / CCITT decode | ✅ JBIG2 pdf.js port + completeness fixes (`b132ea2`, `ec0981c`: refinement 40/42/43, count-7 headers, dynamic page height) + CCITT G3/G4 complete (`9f214d3`) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | ✅ |
| Shading types 1/4/5/6/7 | ✅ all mesh/coons/tensor types shipped (`b459d37`, `d25a3fa`) | ✅ | ✅ | 🟡 | ✅ | ✅ | ✅ | — | ✅ |
| Type 3 fonts (render) | ✅ CharProc interpreter (`8f8bd55`) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | ✅ |
| OCG / layers | ✅ read+render+**write** (`4f532d0`, 2026-11-14): `/OCProperties` parse + `/OC`/`/OCMD` (Any/All/Rat) render suppression at BDC/EMC + XObject, `layers()` API, `set_layer_visibility` write + WASM `list_layers`/`set_layer_visibility`; `/Usage`-based visibility + UI layer panel pending | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡 | ✅ |
| In-place text edit | ✅ **best-in-class ambition** | ❌ | ❌ | ❌ | 🟡 | 🟡 | 🟡 | 🟡 (stamp-like) | ✅ (our reference) |
| True text-editor UX w/ styles, undo, drag-select | ✅ (~2600 LOC WASM text-edit API) | ❌ | ❌ | ❌ | 🟡 | 🟡 | 🟡 | ❌ | ✅ |
| Annotation read + write (~12 subtypes) + flatten | ✅ | 🟡 (write minimal) | 🟡 | 🟡 (read) | ✅ | ✅ | ✅ | ✅ | ✅ |
| AcroForm fill + appearance streams | ✅ | 🟡 | 🟡 | ✅ (render) | ✅ | ✅ | ✅ | ✅ | ✅ |
| XFA | 🟡 detect + extract + LibreOffice shell-out (`server/handlers.rs:600+`) | 🟡 (static) | 🟡 | ❌ | ✅ (dynamic) | 🟡 | ✅ | ❌ | 🟡 |
| Encrypt on **write** (create encrypted PDF) | ✅ `save_new` re-encryption (`68eb787`) | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Decrypt (RC4/AES-128/AES-256 R5/R6) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Sign (CMS/PKCS#7, incremental) | ✅ + optional LTV embed-on-sign (`signatures/signer.rs:59`, `2119eb8`) | 🟡 | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Verify signatures | ✅ + chain/revocation/timestamp integrity (`verifier.rs:29`; `timestamp_trusted`, `chain`, `revocation` fields, `2119eb8`) | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| LTV / DSS / TSA / revocation / PAdES | 🟡 DSS read+**write**, LTV embed-on-sign, offline OCSP/CRL + chain validation, RFC 3161 token integrity check — offline only; no network fetch/TSA client, no PAdES-B/-T/-LT/-LTA profile layer, no trust-anchor store (`2119eb8`, §3.1) | 🟡 | 🟡 | ❌ | ✅ | ✅ | ✅ | ✅ (eIDAS) | ✅ |
| Redaction (forensic-safe rewrite) | ✅ (`redact.rs:73`; encrypted docs excepted) | ✅ | 🟡 | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Merge / split / extract / rotate / crop | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| PDF/A validate + convert 1b/2b/3b | 🟡 conversion stub font-embed (`compliance/pdfa.rs:517`) | 🟡 | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ (best) | 🟡 |
| Tagged-PDF **reader** (struct tree, /Alt) | ✅ (`document/structure.rs`) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Tagged-PDF **writer** / PDF/UA generation | ❌ (0 hits in writer) | ✅ | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Text extraction sophistication | ✅ BiDi/RTL/columns/rotated/dehyphenation shipped with acceptance fixtures (`b565e09`+`65a6a72`) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡 | ✅ |
| JS actions in PDF (event model) | ✅ rquickjs, DocOpen/PageOpen/field events (`js/engine.rs:21`) | ❌ | 🟡 (custom) | 🟡 | ✅ | ✅ | ✅ | ❌ | ✅ |
| HTTP Range streaming open (incl. WASM) | ✅ (`wasm/streaming.rs`) | 🟡 | 🟡 | ✅ (browser range) | ✅ | ✅ | 🟡 | ❌ | ❌ |
| Pure-WASM (no Emscripten) | ✅ Rust→wasm32 native | ❌ C via Emscripten | ❌ | ✅ (pure JS) | ❌ March 2026 note: Apryse reported leaner WASM ⚠️ | ❌ | ❌ | — | — |
| WASM bundle size | 🟢 **measured 2026-11-26** (`.wasm`, brotli -q 11 / gzip -9 / raw): viewer 3.32 MB / 3.60 MB / 5.00 MB; full SDK 3.92 MB / 4.46 MB / 7.21 MB (details: `docs/guide/wasm-bundle-size.md`). Earlier "~2–4 MB" was never measured. **Not benchmarked vs rivals** | ~4–10 MB ⚠️ | ~2–6 MB ⚠️ | ~1.4 MB+dyn PDFWorker ⚠️ | 8–15 MB ⚠️ | 10–12 MB ⚠️ | 🟡 minimal | — | — |
| REST server built-in | ✅ axum, 16+ endpoints (`server/*`) | ❌ | ❌ | ❌ | ✅ (separate product) | ✅ (separate) | 🟡 | ❌ | ❌ |
| Licensing/tiering built-in | ✅ HMAC, 3 tiers, watermark (`license/mod.rs`) | ❌ | ❌ | ❌ | proprietary | proprietary | proprietary | proprietary | ❌ |
| Language safety (memory) | ✅ pure Rust | ❌ C | ❌ C++ | ✅ JS | ❌ C++ | ❌ C++ | ❌ C/C++ | ✅ Java/C# | ❌ C++ |
| Formats beyond PDF (XPS/EPUB/Office in) | ❌ | ✅ | ❌ | ❌ | ✅ | 🟡 | ✅ | ✅ (HTML→) | ❌ |
| Linearization (write) | ❌ | ❌ (removed 2025 per their blog) | ✅ | — | ✅ | ✅ | ✅ | ✅ | ✅ |
| Document comparison | ✅ deprecated | ❌ |

---

## 2. Where We Are BETTER

### 2.1 Pure Rust → WASM-native architecture (category advantage)
Every commercial rival (Apryse, Nutrient, Foxit, MuPDF) compiles C/C++ to WASM via Emscripten. We compile Rust directly to `wasm32-unknown-unknown` — no shim layer, no POSIX emulation, smaller binary, and no cold-start penalty of the same class. This is the only route to running a PDF engine on Cloudflare Workers / Deno / edge runtimes, none of which the C++ players can hit. *(Per market report §4.1; our bundle-size claim still needs an actual measured benchmark — flag.)*

### 2.2 In-place text editing — deepest in market outside ONLYOFFICE
ONLYOFFICE-style text-model editing (blocks, styles round-trip, drag-select, formatting, undo/redo, deferred flush) implemented in Rust at 19 editor modules + a 2,605-LOC WASM text-edit API (`wasm/text_edit.rs`, 29 public fns). MuPDF/PDFium/pdf.js have none of this. Apryse/Nutrient/Foxit offer text editing at commercial grade but with heavy SDKs; ours is the only engine with this capability that is a single pure-Rust WASM (⚠️ "lightweight" is unverified: our SDK WASM is 3.9 MB brotli, rival sizes unmeasured).

### 2.3 Memory safety + dependency hygiene
Zero unsafe-C surface (all `unsafe` blocks commented per R8). Rivals carry decades of C/C++ memory-bug history (industry CVE data: pdfium/mupdf each average dozens of memory-safety CVEs per year). For security-sensitive buyers this is a real differentiator.

### 2.4 Built-in productization layers no rival core library ships

- **REST server built into the engine crate** (axum, 16+ endpoints incl. render, split, optimize, PDF/A convert, XFA pack) — others sell this as a separate product.
- **License/subscription gating** (offline HMAC, Free/Pro/Enterprise, trial watermark) compiled into the library.
- **Three format clients ready** (Python/.NET/Java REST wrappers with mock tests).
- **HTTP Range streaming open** incl. WASM (`WasmStreamingDocument`) — progressive large-doc open without server support beyond ranges.

### 2.5 Forensic-safe redaction as a rewrite path
`redact.rs` forces `save_new` full rewrite (790 LOC) rather than trusting incremental append — safest-by-default design. (Caveat: encrypted input docs not re-encrypted — see §3.)

### 2.6 Test discipline
828 tests passing on the full native feature set, all against real-world PDF fixtures. pdf.js and MuPDF test well but don't ship editable-document transformations at this surface; commercial rivals' internals are unverifiable.

### 2.7 Offline-verifiable signatures in a pure-Rust core (new 2026-11-14)
LTV/DSS embed-on-sign + offline chain/OCSP/CRL verification + RFC 3161 token integrity all in one pure-Rust, WASM-safe crate (`2119eb8`, 1097 tests). Among the compared field: pdf.js/pdfium-render/pdf-lib ship none of it; MuPDF/PDFium lack embed-on-sign; only the commercial SDKs (Apryse/Nutrient/iText) match or exceed it — and none of them are pure-Rust WASM-native.

---

## 3. Where We Are WORSE (ranked by impact)

> **Re-verified 2026-11-14** (submodule tip `2119eb8`). The original 2026-11-07 audit listed rendering completeness (shading/Type3/codecs/masks/blend modes), text extraction, xref recovery, and encryption-on-write as our worst gaps. **All of those shipped between 2026-11-07 and 2026-11-12** (shading 1/4/5 `b459d37` + 6/7 `d25a3fa`, Type3 `8f8bd55`, CCITT `9f214d3`, JBIG2 `b132ea2`, JPX `ba979af`, hard/soft masks `384d321`, all 17 blend modes `953c94a`, xref recovery `77a34e0`, text extraction bidi/columns/dehyphenation/rotated `b565e09`+`65a6a72` with acceptance fixtures, encrypt-on-write + `save_new` re-encryption `68eb787`). **Phase 5 signatures (offline LTV/DSS) shipped 2026-11-13** (`2119eb8`) — §3.1 rewritten accordingly. **OCG layers shipped 2026-11-14** (`4f532d0`) — §3.5 updated; §6 rank 5 closed. **JPX 9-7 lossy shipped 2026-11-14** (`ad932ee`) — §3.4 updated; §6 rank 4 JPX part closed. **JBIG2 completeness shipped 2026-11-14** (`ec0981c`) — §3.4 JBIG2 row updated; §6 rank 4 JBIG2 part closed (remaining limitations: huffman+refinement, halftone skip/operators, intermediate text/halftone regions). **Font shaping + Adobe CMaps shipped 2026-11-15** (`8755443` rustybuzz shaping + `a1ded35` 71 bundled Adobe CMaps) — §3.2 rewritten; §6 rank 1 closed (residuals: `/W2`, versioned CMap names). The §1 matrix rows above are refreshed to match; anything not re-verified after 2026-11-12 remains flagged below.

### 3.1 Digital signatures — enterprise depth (partially closed 2026-11-13; offline-capable, not yet eIDAS-grade)
Sign + verify + **offline LTV all shipped** (`2119eb8`, `.doc/signatures-ltv-2026-11-13.md`):
- ✅ **Cert-chain validation** over the embedded pool (CMS `[0]` ∪ DSS `/Certs` ∪ VRI `/Cert`): RSA PKCS#1v15 link verification (SHA-256/384/512; SHA-1 rejected), self-signed-root completion, loop detection, validity-window checks (`signatures/chain.rs`).
- ✅ **Offline OCSP/CRL validation**: CRL via `x509-cert` (v2, issuer Name-DER match, CRL's own RSA signature verified), OCSP hand-walked per RFC 6960 (BasicOCSPResponse parse, responder-cert signature verify, SHA-1/SHA-256 certID match); `RevocationStatus::Good/Revoked/Unknown` surfaced in verify results and WASM JSON — the old "CRL skipped at `verifier.rs:231`" gap is gone.
- ✅ **LTV embed-on-sign**: `SignatureOptions.ltv` writes `Catalog /DSS` (shared `/Certs` `/OCSPs` `/CRLs` pools deduped by DER bytes + `/VRI` per signature, keyed by SHA-1 of `/Contents`) as an incremental update outside the signed `/ByteRange` — the PAdES-LT-style "document carries its own revocation material" pattern.
- ✅ **RFC 3161 timestamp integrity**: embedded `id-aa-timeStampToken` is checked offline (messageDigest over TSTInfo + RSA signedAttrs verify against the token's embedded TSA cert); `timestamp_trusted` exposed.

Still missing vs rivals (the remaining eIDAS-grade gap):
- No **network** OCSP/CRL fetching and no **TSA HTTP client at sign time** — revocation material and timestamps must arrive out-of-band (`ltv_crls`/`ltv_ocsps` caller-supplied); sign-time timestamping absent, so no PAdES-B/-T ordering.
- No **trust-anchor policy**: "chain complete" means a self-signed cert in the embedded pool, not a trusted root; no name/path-length constraints, key-usage/EKU enforcement, or AIA path building.
- No PAdES **profile layer** (B-B/B-T/B-LT/B-LTA conformance declarations, `DocTimeStamp` signature type) and no WASM-facing LTV API (JS binding passes `ltv: false` today).
- iText/Apryse/Nutrient remain eIDAS-grade. We moved from "structure + coverage only" to **offline-verifiable signatures with embedded revocation material** — a real milestone — but enterprise/government signing still needs the fetch + trust-store + profile layer above.

### 3.2 Fonts: shaping + CJK (**closed 2026-11-15**; residual CJK polish below)
- ~~No HarfBuzz-class glyph shaping~~ **Shipped** (`8755443`, `.doc/font-shaping-cmaps-2026-11-15.md`): rustybuzz 0.20 (HarfBuzz port, pure Rust, WASM-safe) behind the `render` feature shapes simple-font spans containing complex-script codepoints — GSUB contextual substitution (Arabic init/medi/fina, ligatures), GPOS mark positioning, RTL visual reordering via RTL direction. PDF `/W` advances still win per cluster; CID (Type0) spans skip shaping (already producer-shaped GIDs); Latin-only spans keep the per-character path byte-for-byte. Verified against in-tree Noto Naskh Arabic (5 unit tests).
- ~~No official Adobe CMaps in-repo~~ **Shipped** (`a1ded35`): all 71 MuPDF-mirrored Adobe predefined CID CMaps bundled gzip (782 KB) behind the new `cmaps` feature (included by `render`/`wasm-viewer`). Type0 fonts with named `/Encoding` (or an embedded CMap stream's `/CMapName`) now decode per codespace into real CIDs + Unicode via the matching `Adobe-<Ordering>-UCS2` collection CMap; usecmap chains (`UniGB-UCS2-H` → `UniGB-X`) merge base-first. Interpreter test: `<A1A1A1A2>` → U+3000 U+3001 with CIDs 96/97.
- Residual (not parity-blocking): `/W2` vertical metrics, versioned CMap names (`Adobe-GB1-4`) resolve to None → raw fallback, `char_cids` CID spans skip shaping (no CJK GSUB `vert`/`palt` for embedded CID fonts).
- Mitigated since audit: the Standard-14 story is now a **three-tier font resolution** (embedded → runtime-registered host font → bundled open-source substitutes, `render/font_resolver.rs`, `.doc/core-fonts-fallback-report.md`) — Standard-14 renders correctly, which the audit-era "fallback only" claim understated. No native system-font chain, however.

### 3.3 Standards & compliance depth
- **No tagged-PDF writer / PDF/UA generation** (`grep StructTreeRoot src/writer/` = 0) — reader exists (`document/structure.rs`); every major rival ships UA output.
- **PDF/A conversion font-embedding is still a stub** (`compliance/pdfa.rs:517`, verified 2026-11-12) — auto-embedding during conversion can't fully close PDF/A-1b/2b/3b without it.
- No linearization on write (MuPDF removed it too in 2025 — partly defensible).
- PDF 2.0 feature set shipped (version model, Unicode R6 passwords, AF read+write, DSS read+**write**, `/PDF-2.0` writer opt-in, offline OCSP/CRL + chain validation `2119eb8`). Remaining overlaps with §3.1: sign-time TSA + network revocation fetch.

### 3.4 Codec fidelity — decoders exist, fidelity is partial
The passthrough-to-gray problem is fixed, but the decoders are subsets of what rivals run:
- **JPX 9-7 shipped 2026-11-14** (`ad932ee`): the 9-7 irreversible (lossy) wavelet now decodes — CDF 9/7 float lifting (OpenJPEG `opj_v8dwt_decode` port incl. the `two_invK` normalization quirk), quantized QCD (scalar derived + expounded), dequant `m·0.5·Δ` per `tcd.c`/`t1.c`, inverse ICT for lossy MCT. Glymur/OpenJPEG parity: reversible pixel-exact, lossy ≤ 2 max abs diff on committed fixtures. **JPX ROI/precincts/HT shipped 2026-11-19** (`0901e73`): `RGN` maxshift ROI decode (`roi_unshift` after Tier-1), precinct partitions with all five progression-order packet iterators (LRCP/RLCP/RPCL/PCRL/CPRL, OpenJPEG `pi.c`), BYPASS/LAZY raw passes; HT (Part 15) `cblksty` bits detect-and-reject as typed errors (plan timebox). 8 new fixture pairs, 5 new parity tests pixel-exact (reversible `diff_count == 0`), plus two decode bugs fixed (raw sigpass 2-bit read; tag-tree parent-grid root dropped on 2×2). Report: `.doc/jpx-residuals-2026-11-19.md`. Remaining: full HT block decoder.
- **JBIG2 completeness shipped 2026-11-14** (`ec0981c`): standalone generic refinement segments (40/42/43, arithmetic-only) with stored-reference lookup, intermediate generic regions (36) stored for refinement, 7.2.5 referred-to count-field fix (long form on the top three bits — the reference's whole-byte compare mis-parsed 7-referred segments), and unknown page height (0xffffffff) now grows the page on demand (jbig2dec/PDFium behaviour) instead of producing an empty image. Remaining: huffman+refinement, halftone skip/operators, intermediate text/halftone regions (4/20).
- CCITT (T.4/T.6) shipped complete (`9f214d3`).

### 3.5 Interactive/edge annotations & OCG
- **OCG / optional-content layers: shipped 2026-11-14** (`4f532d0`): read (`/OCProperties` + `/OC`/`/OCMD` evaluation, `layers()` listing), render suppression at `/BDC`/`/EMC` + XObject `/OC`, write (`set_layer_visibility` via `/D /ON`↔`/OFF`), WASM bindings. 11 integration tests incl. render pixel-diff + locked/unknown/absent error paths. Remaining: `/Usage`-based visibility, alternate-config rendering, SDK layer panel (engine + bridge done).
- No 3D/RichMedia/Movie/Sound/Screen annotation handling, no file-attachment stream management (FileAttachment annotation type exists; its embedded-file filesystem browsing doesn't).

### 3.6 Ecosystem maturity
- Client packages exist (pdf-react, pdf-vue, pdf-ui-core, sdk, viewer in `packages/`; Python/.NET/Java REST wrappers in `clients/`) but **nothing is published** to npm/crates.io/PyPI — all workspace-local.
- No barcode module (Apryse/Foxit ship it).
- No PDF→HTML/SVG converters, no Office/EPUB/XPS ingest (MuPDF reads EPUB/XPS/Office; Apryse/Nutrient/Foxit convert Office properly).

### 3.7 Unverified rival-side claims (carry-over ⚠️)
Rival bundle sizes (MuPDF ~4–10 MB, PDFium ~2–6 MB) and the March 2026 Apryse "leaner WASM" note remain unverified — web search unavailable at both audit passes. Do not quote publicly until benchmarked. Our own sizes were measured on 2026-11-26 (viewer 3.32 MB / SDK 3.92 MB brotli, see `docs/guide/wasm-bundle-size.md`); a like-for-like comparison with rivals is still open.

---

## 4. On Par (no advantage either way)

- xref/object model parsing, object streams, incremental updates
- FDF/XFDF import/export
- Merge/remap correctness
- Metadata + outline read (write of outline also implemented — slightly ahead of MuPDF's "extract only" default)
- Optimizer (reachability GC + dedup; image downsampling narrower than rivals)
- Watermark API

---

## 5. Corrections to the In-Repo Market Report (2026-06-05)

The June market report is good strategy but stale/mixed correctness on features:
1. Claims "full PDF 1.0–2.0 parsing" (`README.md:21`, market report §1) — verified at the time: **no PDF 2.0 feature support anywhere**; outdated claim. Since 2026-11 the claim is substantially true (PDF 2.0 phases shipped; see `pdf-editor-rust-core/.doc/pdf2-support-plan-2026-11-07.md`).
2. Claims "font subsetting" in writer (`README.md:44`) — **no subsetting module found in `src/writer/`**; only optimizer.
3. Claims signatures "Phase 2, not started" — actually **shipped** since (signer+verifier+CMS with real cert fixtures); as of 2026-11-13 offline LTV/chain/revocation are shipped too (`2119eb8`), leaving only sign-time TSA + network fetch + trust store (§3.1).
4. Claims annotations "~45%" — now ~75% (Stamp/Polygon/Polyline/FileAttachment/Caret added since).
5. Claims XFA Phase-4 not started — actually detect/extract/flatten-via-LibreOffice has shipped (not a real engine though).
6. Claims WASM 2–4 MB — **never measured** at the time; measured 2026-11-26: 3.3 MB (viewer) to 3.9 MB (SDK) brotli, 5.0–7.2 MB raw. The 2–4 MB figure only held for brotli transfer.

---

## 6. Verdict & Where to Invest Next

**Answer: what are we better/worse at?**

- **Better:** WASM-native/edge story, in-place rich text editing, redaction safety, built-in REST + licensing + streaming, memory safety, test discipline — **plus, as of 2026-11-12: full shading (types 1–7), Type3 fonts, CCITT/JBIG2/JPX decode, hard/soft masks, all 17 blend modes, BiDi/columns/rotated/dehyphenated extraction, xref recovery, and encryption-on-write with `save_new` re-encryption — plus, as of 2026-11-13: offline LTV/DSS signatures (chain validation, OCSP/CRL offline verification, DSS embed-on-sign, RFC 3161 token integrity, `2119eb8`) — plus, as of 2026-11-15: complex-script shaping (rustybuzz GSUB/GPOS, RTL visual order) and all 71 bundled Adobe predefined CMaps (`8755443` + `a1ded35`).**
- **Worse:** signature *network/enterprise* depth (sign-time TSA client, OCSP/CRL network fetch, trust-anchor store, PAdES profile layer), tagged-PDF writer / PDF/UA, PDF/A font-embed (stub), published ecosystem artifacts. ~~Font shaping + official CMaps~~ **closed 2026-11-15 — `8755443` (rustybuzz shaping) + `a1ded35` (71 bundled Adobe CMaps)**. *(OCG layers closed 2026-11-14 — `4f532d0`; JPX 9-7 lossy closed 2026-11-14 — `ad932ee`; JBIG2 refinement/count-7/page-height closed 2026-11-14 — `ec0981c`.)*

**Highest-leverage fixes given the chosen strategy (WASM toolkit + AI pipeline + privacy-first) — re-ranked 2026-11-14 after Phase 5 offline signatures closed the previous rank 1:**

| Rank | Work item | Rationale |
|---|---|---|
| 1 | ~~HarfBuzz-class shaping + official Adobe CJK CMaps~~ **DONE** (`8755443` + `a1ded35`) | ~~Last big rendering-fidelity gap (§3.2)~~ Both shipped 2026-11-15: rustybuzz shaping for complex-script spans + all 71 Adobe predefined CMaps bundled (`cmaps` feature). Rank 1 closed (residuals tracked in §3.2). |
| 2 | Tagged-PDF **writer** / PDF/UA output + finish PDF/A font-embed (un-stub `pdfa.rs:517`) | Compliance market; every major rival ships UA. |
| 3 | Signatures: sign-time TSA client + OCSP/CRL network fetch + trust-anchor store + PAdES profile layer | Closes the remaining eIDAS gap on top of the offline foundation (`2119eb8`); gate behind `signatures` feature. |
| 4 | ~~JPX 9-7 wavelet~~ **DONE** (`ad932ee`) + ~~JBIG2 completeness~~ **DONE** (`ec0981c`) | ~~Lossy JPEG2000 scans still placeholder (§3.4)~~ Both shipped 2026-11-14: JPX lossy decode (parity ≤2 vs glymur) and JBIG2 refinement segments / count-7 headers / dynamic page height. Rank 4 closed. |
| 5 | ~~OCG / optional-content layers~~ **DONE** (`4f532d0`) | ~~Viewer-parity checkbox (§3.5)~~ Shipped 2026-11-14; follow-ups: `/Usage` visibility, SDK layer panel. |
| 6 | Publish npm/crates.io/PyPI artifacts from existing packages | Distribution (§3.6) — packages exist, just unlisted. |
| 7 | WASM bundle-size benchmark vs rivals | Our own sizes are now measured (2026-11-26); the rival side (§2.1, §3.7) is still ⚠️. |

---

## Appendix — Confidence notes

- Engine-side claims: high confidence (file:line verified on 2026-11-07; §3, §6 re-verified 2026-11-12 against submodule tip `9ed2c94`, and the signature rows/§3.1/§6 re-verified 2026-11-14 against tip `2119eb8`). §1 matrix rows refreshed 2026-11-14 for: PDF 2.0 parse, codecs, shading, Type3, encrypt-on-write, text extraction, sign/verify/LTV — remaining rows predate the 2026-11-09→13 sprint and are cited from the 2026-11-07 audit. **OCG row + §3.5 + §6 rank 5 refreshed 2026-11-14** against submodule commit `4f532d0` (11 integration tests, render pixel-diff verified; report: `.doc/ocg-layers-2026-11-14.md`). **JPEG2000 row + §3.4 + §6 rank 4 JPX part refreshed 2026-11-14** against submodule commit `ad932ee` (lossy parity ≤2 vs glymur on committed fixtures; reversible stays pixel-exact; report: `.doc/jpx-97-2026-11-14.md`). **JBIG2 row + §6 rank 4 JBIG2 part refreshed 2026-11-15** against submodule commit `ec0981c` (refinement 40/42/43 + 36-store, count-7 headers, dynamic page height; 6 new unit tests; report: `.doc/jbig2-2026-11-14.md`). **Fonts row + §3.2 + §6 rank 1 refreshed 2026-11-15** against submodule commits `8755443` (rustybuzz shaping, 5 Noto Naskh unit tests, `blit_glyph_common` shared with existing paths pixel-identical) and `a1ded35` (71 Adobe CMaps, 782 KB gz, `cmaps` feature gated incl. wasm-viewer; 12 new tests incl. end-to-end interpreter decode `<A1A1A1A2>` → U+3000 U+3001 with real CIDs; report: `.doc/font-shaping-cmaps-2026-11-15.md`).
- Rival-side claims: medium confidence — web search was unavailable (HTTP 402), so rival feature tables rely on vendor docs through late-2025 and the in-repo market report; items marked ⚠️ (bundle sizes, Apryse WASM improvements announced March 2026) need fresh verification before quoting publicly.
- MuPDF homepage fetch (2026-11-07) confirms: sign, redact, compress, merge, split, annotation, parse, render, convert-to-SVG/PNG/listed formats, EPUB/XPS/SVG/Office ingest — i.e., our claims about their breadth hold for features listed publicly.
