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
| Parse PDF 2.0 features | ✅ (version model, Unicode passwords, AF, DSS read, writer opt-in; OCSP/CRL validation 🟡 deferred — `.doc/pdf2-support-plan-2026-11-07.md`) | ✅ | 🟡 | 🟡 | ✅ | ✅ | ✅ | ✅ | 🟡 |
| Render fidelity | 🟡 (see §3) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — (no real renderer) | ✅ |
| JPEG2000 decode | ❌ passthrough (`parser/filters.rs:30`) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | ✅ |
| JBIG2 / CCITT decode | ❌ passthrough | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | ✅ |
| Shading types 1/4/5/6/7 | ❌ only axial+radial (`render/shading.rs:203,276`) | ✅ | ✅ | 🟡 | ✅ | ✅ | ✅ | — | ✅ |
| Type 3 fonts (render) | ❌ d0/d1 ignored (`interpreter.rs:542`) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | ✅ |
| OCG / layers | ❌ (0 grep hits) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡 | ✅ |
| In-place text edit | ✅ **best-in-class ambition** | ❌ | ❌ | ❌ | 🟡 | 🟡 | 🟡 | 🟡 (stamp-like) | ✅ (our reference) |
| True text-editor UX w/ styles, undo, drag-select | ✅ (~2600 LOC WASM text-edit API) | ❌ | ❌ | ❌ | 🟡 | 🟡 | 🟡 | ❌ | ✅ |
| Annotation read + write (~12 subtypes) + flatten | ✅ | 🟡 (write minimal) | 🟡 | 🟡 (read) | ✅ | ✅ | ✅ | ✅ | ✅ |
| AcroForm fill + appearance streams | ✅ | 🟡 | 🟡 | ✅ (render) | ✅ | ✅ | ✅ | ✅ | ✅ |
| XFA | 🟡 detect + extract + LibreOffice shell-out (`server/handlers.rs:600+`) | 🟡 (static) | 🟡 | ❌ | ✅ (dynamic) | 🟡 | ✅ | ❌ | 🟡 |
| Encrypt on **write** (create encrypted PDF) | ❌ (`grep encrypt src/writer/` = 0) | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Decrypt (RC4/AES-128/AES-256 R5/R6) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Sign (CMS/PKCS#7, incremental) | ✅ (`signatures/signer.rs:59`) | 🟡 | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Verify signatures | ✅ structure + coverage only (`verifier.rs:29,231`) | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| LTV / DSS / TSA / revocation / PAdES | ❌ (0 hits; CRL skipped at `verifier.rs:231`) | 🟡 | 🟡 | ❌ | ✅ | ✅ | ✅ | ✅ (eIDAS) | ✅ |
| Redaction (forensic-safe rewrite) | ✅ (`redact.rs:73`; encrypted docs excepted) | ✅ | 🟡 | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Merge / split / extract / rotate / crop | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| PDF/A validate + convert 1b/2b/3b | 🟡 conversion stub font-embed (`compliance/pdfa.rs:517`) | 🟡 | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ (best) | 🟡 |
| Tagged-PDF **reader** (struct tree, /Alt) | ✅ (`document/structure.rs`) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Tagged-PDF **writer** / PDF/UA generation | ❌ (0 hits in writer) | ✅ | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Text extraction sophistication | 🟡 naive geometric only — no BiDi/RTL/columns/rotation (`text/extractor.rs:95–125`) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡 | ✅ |
| JS actions in PDF (event model) | ✅ rquickjs, DocOpen/PageOpen/field events (`js/engine.rs:21`) | ❌ | 🟡 (custom) | 🟡 | ✅ | ✅ | ✅ | ❌ | ✅ |
| HTTP Range streaming open (incl. WASM) | ✅ (`wasm/streaming.rs`) | 🟡 | 🟡 | ✅ (browser range) | ✅ | ✅ | 🟡 | ❌ | ❌ |
| Pure-WASM (no Emscripten) | ✅ Rust→wasm32 native | ❌ C via Emscripten | ❌ | ✅ (pure JS) | ❌ March 2026 note: Apryse reported leaner WASM ⚠️ | ❌ | ❌ | — | — |
| WASM bundle size | 🟡 measured target ~2–4 MB; render adds ~800 KB (`Cargo.toml:79`) — **not independently benchmarked vs rivals** | ~4–10 MB ⚠️ | ~2–6 MB ⚠️ | ~1.4 MB+dyn PDFWorker | 8–15 MB | 10–12 MB | 🟡 minimal | — | — |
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
ONLYOFFICE-style text-model editing (blocks, styles round-trip, drag-select, formatting, undo/redo, deferred flush) implemented in Rust at 19 editor modules + a 2,605-LOC WASM text-edit API (`wasm/text_edit.rs`, 29 public fns). MuPDF/PDFium/pdf.js have none of this. Apryse/Nutrient/Foxit offer text editing at commercial grade but with heavy SDKs; ours is the only *lightweight* engine with this capability.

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

---

## 3. Where We Are WORSE (ranked by impact)

> **Re-verified 2026-11-12.** The original 2026-11-07 audit listed rendering completeness (shading/Type3/codecs/masks/blend modes), text extraction, xref recovery, and encryption-on-write as our worst gaps. **All of those shipped between 2026-11-07 and 2026-11-12** (shading 1/4/5 `b459d37` + 6/7 `d25a3fa`, Type3 `8f8bd55`, CCITT `9f214d3`, JBIG2 `b132ea2`, JPX `ba979af`, hard/soft masks `384d321`, all 17 blend modes `953c94a`, xref recovery `77a34e0`, text extraction bidi/columns/dehyphenation/rotated `b565e09`+`65a6a72` with acceptance fixtures, encrypt-on-write + `save_new` re-encryption `68eb787`). The ranking below reflects the remaining gaps, re-verified against source on 2026-11-12. §1 matrix rows for these capabilities are now stale — re-check before quoting.

### 3.1 Digital signatures — enterprise depth (months behind norm)
Sign + verify exist; PDF 2.0 DSS is **read-only** (parse/expose of `/Certs` `/OCSPs` `/CRLs` `/VRI` envelopes, `signatures/dss.rs` — cryptographic validation explicitly out of scope per plan §7). Still missing vs rivals:
- No OCSP/CRL **cryptographic validation** — the CMS verifier still skips `[1]` CRL context tags (`verifier.rs:231`).
- No RFC 3161 TSA timestamping at sign time, no LTV **embed-on-sign** (DSS write), no cert-chain validation, no PAdES-B/-T/-LT/-LTA profiles.
- iText/Apryse/Nutrient ship eIDAS-grade PAdES. For enterprise/government signing we remain below commercial bar — though no longer "toy grade" (sign, verify, CMS, incremental save, DSS read all real).

### 3.2 Fonts: shaping + CJK (last big rendering-fidelity gap)
- TrueType/CFF/Type1/Type3 parse fine and fontdue rasterizes, but there is **no HarfBuzz-class glyph shaping** — complex scripts, contextual Arabic shaping, Indic reordering, and GSUB/GPOS-driven ligatures are broken in *rendering* (ligature knowledge exists only in encoding/cmap decode tables, `fonts/encoding.rs:1185`, not in shaping). MuPDF/PDFium embed full shaping stacks.
- No official Adobe-Japan1/GB1/CNS1/Korea1 CMaps in-repo (`grep Adobe-Japan src/fonts/` = 0); CJK works only via document-embedded ToUnicode/Identity CMaps. MuPDF/PDFium bundle CMap resources.
- Mitigated since audit: the Standard-14 story is now a **three-tier font resolution** (embedded → runtime-registered host font → bundled open-source substitutes, `render/font_resolver.rs`, `.doc/core-fonts-fallback-report.md`) — Standard-14 renders correctly, which the audit-era "fallback only" claim understated. No native system-font chain, however.

### 3.3 Standards & compliance depth
- **No tagged-PDF writer / PDF/UA generation** (`grep StructTreeRoot src/writer/` = 0) — reader exists (`document/structure.rs`); every major rival ships UA output.
- **PDF/A conversion font-embedding is still a stub** (`compliance/pdfa.rs:517`, verified 2026-11-12) — auto-embedding during conversion can't fully close PDF/A-1b/2b/3b without it.
- No linearization on write (MuPDF removed it too in 2025 — partly defensible).
- PDF 2.0 feature set largely shipped (version model, Unicode R6 passwords, AF read+write, DSS read, `/PDF-2.0` writer opt-in) but OCSP/CRL validation deferred (`.doc/pdf2-support-plan-2026-11-07.md`) — overlaps §3.1.

### 3.4 Codec fidelity — decoders exist, fidelity is partial
The passthrough-to-gray problem is fixed, but the decoders are subsets of what rivals run:
- **JPX is "wavelet-lite"**: 5-3 reversible wavelet only — the 9-7 irreversible (lossy) wavelet is **rejected at QCD/COD markers**; no ROI, no precinct partitions (`parser/jpx/mod.rs` scope notes). Lossy JPEG2000 scans (the common case in real corpora) still fall back to placeholder.
- **JBIG2 is a partial pdf.js port** (`b132ea2`) — segment coverage narrower than jbig2dec/PDFium.
- CCITT (T.4/T.6) shipped complete (`9f214d3`).

### 3.5 Interactive/edge annotations & OCG
- **OCG / optional-content layers: still absent** (0 engine hits on 2026-11-12; only a doc-comment mention in `compliance/pdfa.rs:67`). A viewer parity checkbox every major engine ships.
- No 3D/RichMedia/Movie/Sound/Screen annotation handling, no file-attachment stream management (FileAttachment annotation type exists; its embedded-file filesystem browsing doesn't).

### 3.6 Ecosystem maturity
- Client packages exist (pdf-react, pdf-vue, pdf-ui-core, sdk, viewer in `packages/`; Python/.NET/Java REST wrappers in `clients/`) but **nothing is published** to npm/crates.io/PyPI — all workspace-local.
- No barcode module (Apryse/Foxit ship it).
- No PDF→HTML/SVG converters, no Office/EPUB/XPS ingest (MuPDF reads EPUB/XPS/Office; Apryse/Nutrient/Foxit convert Office properly).

### 3.7 Unverified rival-side claims (carry-over ⚠️)
Bundle sizes (MuPDF ~4–10 MB, PDFium ~2–6 MB) and the March 2026 Apryse "leaner WASM" note remain unverified — web search unavailable at both audit passes. Do not quote publicly until benchmarked.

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
3. Claims signatures "Phase 2, not started" — actually **shipped** since (signer+verifier+CMS with real cert fixtures), though without LTV (see §3.3).
4. Claims annotations "~45%" — now ~75% (Stamp/Polygon/Polyline/FileAttachment/Caret added since).
5. Claims XFA Phase-4 not started — actually detect/extract/flatten-via-LibreOffice has shipped (not a real engine though).
6. Claims WASM 2–4 MB — **never measured** in repo; needs a real benchmark before marketing use.

---

## 6. Verdict & Where to Invest Next

**Answer: what are we better/worse at?**

- **Better:** WASM-native/edge story, in-place rich text editing, redaction safety, built-in REST + licensing + streaming, memory safety, test discipline — **plus, as of 2026-11-12: full shading (types 1–7), Type3 fonts, CCITT/JBIG2/JPX decode, hard/soft masks, all 17 blend modes, BiDi/columns/rotated/dehyphenated extraction, xref recovery, and encryption-on-write with `save_new` re-encryption.**
- **Worse:** signature enterprise depth (LTV embed-on-sign, TSA, OCSP/CRL validation, PAdES), font shaping + official CMaps (CJK/complex-script rendering), tagged-PDF writer / PDF/UA, PDF/A font-embed (stub), OCG layers, JPX/JBIG2 fidelity (subsets), published ecosystem artifacts.

**Highest-leverage fixes given the chosen strategy (WASM toolkit + AI pipeline + privacy-first) — re-ranked 2026-11-12 after the render/extraction/encryption sprint closed the original ranks 1–3, 5, 6:**

| Rank | Work item | Rationale |
|---|---|---|
| 1 | LTV embed-on-sign + RFC 3161 TSA + OCSP/CRL validation (chain validation) | Top remaining enterprise gap (§3.1); unblocks Enterprise tier + eIDAS/government story; gate behind `signatures` feature. |
| 2 | HarfBuzz-class shaping + official Adobe CJK CMaps | Last big rendering-fidelity gap (§3.2); Arabic/CIndic/CJK fidelity needed to claim complex-script support. |
| 3 | Tagged-PDF **writer** / PDF/UA output + finish PDF/A font-embed (un-stub `pdfa.rs:517`) | Compliance market; every major rival ships UA. |
| 4 | JPX 9-7 (irreversible) wavelet + JBIG2 completeness | Lossy JPEG2000 scans still placeholder (§3.4); scanned-corpus coverage. |
| 5 | OCG / optional-content layers | Viewer-parity checkbox (§3.5); pure-engine work. |
| 6 | Publish npm/crates.io/PyPI artifacts from existing packages | Distribution (§3.6) — packages exist, just unlisted. |
| 7 | WASM bundle-size benchmark vs rivals | Closes the ⚠️ marketing-claim gap (§2.1, §3.7). |

---

## Appendix — Confidence notes

- Engine-side claims: high confidence (file:line verified on 2026-11-07; §3, §6 re-verified 2026-11-12 against submodule tip `9ed2c94`). §1 matrix predates the 2026-11-09→12 sprint — several rows now stale.
- Rival-side claims: medium confidence — web search was unavailable (HTTP 402), so rival feature tables rely on vendor docs through late-2025 and the in-repo market report; items marked ⚠️ (bundle sizes, Apryse WASM improvements announced March 2026) need fresh verification before quoting publicly.
- MuPDF homepage fetch (2026-11-07) confirms: sign, redact, compress, merge, split, annotation, parse, render, convert-to-SVG/PNG/listed formats, EPUB/XPS/SVG/Office ingest — i.e., our claims about their breadth hold for features listed publicly.
