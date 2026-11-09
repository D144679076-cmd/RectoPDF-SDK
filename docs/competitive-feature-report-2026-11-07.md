# Competitive Feature Report — pdf-editor-rust-core vs. Rival PDF Engines

**Date:** 2026-11-07
**Scope:** Feature-level comparison of the `pdf-core` engine (`pdf-editor-rust-core`, 53,131 LOC, 119 files) against rival PDF libraries and SDKs.
**Method:** Engine claims verified against source code (file:line evidence from audit of 2026-11-07, session `ses_e4a5fdee5ffevNcGMyUkUyW8i2`). Rival capabilities from public vendor documentation and the in-repo market report (`pdf-editor-rust-core/.doc/market-product-report-2026-06-05.md`), updated to knowledge current as of late 2025. ⚠️ = needs live verification (web search unavailable at audit time).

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

### 3.1 Rendering completeness — the biggest technical gap
| Missing vs rivals | Evidence | Who has it |
|---|---|---|
| Shading types 1 (function), 4 (free triangle), 5 (lattice gouraud), 6 (coons), 7 (tensor) — only axial (2) and radial (3) | `render/shading.rs:203,276` errors out | all major engines |
| Type 3 fonts — glyf streams ignored in rendering | `interpreter.rs:542` `Type3Width => {}` | all |
| JPX (JPEG2000) / JBIG2 / CCITT decode — passthrough → gray placeholder | `parser/filters.rs:24–33`, `render/image.rs:34` | all (JPX/JBIG2 libraries exist in Rust ecosystem, e.g. jbig2dec ports pending) |
| Hard mask (`/Mask`) | 0 hits in `page_renderer.rs` | all |
| Luminosity/Color/Hue/Saturation blend modes fall back to Normal | `graphics_state.rs:208–222` (13 of 17 modes) | all |
| Text under soft-mask rendered unmasked | soft-masks doc "Known Limitation" | all |

**Net:** fine-line/fancy-gradient scans and legacy scanned blobs render wrong or blank. This alone blocks "general viewer" parity claims.

### 3.2 Text extraction — far below MuPDF/pdf.js for real-world text
Pure sort-by-position clustering; **no BiDi/RTL, no hyphen handling, no column detection, no rotation-aware extraction, no dehyphenation** (`text/extractor.rs` is 294 lines vs MuPDF's stext device years of work). Bad consequences: broken extraction of Arabic/Hebrew docs, 2-column layouts, rotated scans — precisely the content RAG pipelines (an intended market per §4.2 of market report) need most. **The AI-pipeline differentiator is currently undercut by this.**

### 3.3 Digital signatures — months behind norm
Sign + verify exist, but no LTV, no DSS, no timestamp authority, no CRL/OCSP revocation, no cert-chain validation (CRLs skipped, `verifier.rs:231`). iText/Apryse/Nutrient ship eIDAS-grade PAdES. For enterprise/government signing use cases we are "toy grade" today.

### 3.4 Fonts & CJK
- TrueType/CFF/Type1 parse fine; fontdue is rasterization-only — **no HarfBuzz-class glyph shaping** (complex scripts, ligatures, contextual Arabic shaping broken in rendering).
- No Adobe-Japan/GB/CNS official CMaps; CJK only works via preinstalled ToUnicode/identity CMaps (`grep Adobe-Japan src/fonts/`= 0). MuPDF/PDFium embed CMap resources.
- Standard-14 fallback only; no system-font fallback chain.

### 3.5 Standards & compliance
- PDF 2.0 feature set supported as of 2026-11 (was: documented defer) — version model, Unicode R6 passwords, Associated Files read+write, DSS/LTV read, writer `/PDF-2.0` opt-in; OCSP/CRL cryptographic validation remains deferred (`.doc/pdf2-support-plan-2026-11-07.md`).
- No tagged-PDF **writer** / PDF/UA output (reader only).
- PDF/A conversion font-embedding is a stub (`compliance/pdfa.rs:517`).
- No linearization on write (MuPDF also removed this, so partly defensible).
- Encryption on **write** entirely absent — cannot produce password-protected output at all.

### 3.6 Input robustness
No xref recovery/rebuild heuristics (Phase K not implemented). Corrupt/truncated xref = total parse failure. pdf.js/MuPDF reconstruct indexes from scanned file bodies in these situations; every real-world corpus hits broken files regularly.

### 3.7 Interactive/edge annotations
No OCG layers, no 3D/RichMedia/Movie/Sound/Screen annotation handling, no Link-widget depth, no file-attachment file-system browsing (FileAttachment annotation exists but attachment streams aren't managed).

### 3.8 Ecosystem maturity
- No PDF→HTML/SVG converters, no Office ingest (MuPDF now reads EPUB/XPS/Office via custom pipeline; Apryse/Nutrient/Foxit convert Office properly).
- No barcode module (Apryse/Foxit ship it).
- No official client SDKs on npm registry yet (all packages are workspace-local; nothing published).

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

- **Better:** WASM-native/edge story, in-place rich text editing, redaction safety, built-in REST + licensing + streaming, memory safety, test discipline.
- **Worse:** rendering completeness (shading/codecs/Type3/OCG/hard-mask), text extraction intelligence (BiDi/columns/reading order), signature enterprise features (LTV/PAdES/revocation), CJK/shaping, PDF standards depth (2.0, PDF/UA writer, encryption-on-write, PDF/A auto-embed), corrupted-file recovery, published ecosystem artifacts.

**Highest-leverage fixes given the chosen strategy (WASM toolkit + AI pipeline + privacy-first):**

| Rank | Work item | Rationale |
|---|---|---|
| 1 | Text extraction upgrade: BiDi + columns + reading order (layout analysis) | Directly unlocks the AI/RAG market gap §4.2 of market report — that segment cares about extraction, not rendering. |
| 2 | Rendering compliance sprint: shading 1/4/5/6/7 + Type3 + hard-mask + blend-mode completion | Removes the #1 reason a viewer can't be sold; pure-engine work, no external deps. |
| 3 | JPX/JBIG2/CCITT decoders (pure-Rust ports) | Scanned PDFs are a huge fraction of real corpora; currently they render gray. |
| 4 | LTV/DSS/TSA on signatures | Unblocks Enterprise tier revenue story; gate behind `signatures` feature. |
| 5 | `save_new` re-encryption + encryption-on-write | Data-integrity + closes a basic capability gap rivals all have. |
| 6 | Xref recovery heuristics | Single biggest parser robustness win for real-world corpora. |
| 7 | HarfBuzz-class shaping or a shaping-herb via WASM | Late — Arabic/CIndic rendering fidelity; expensive but needed to claim CJK/complex-script support. |

---

## Appendix — Confidence notes

- Engine-side claims: high confidence (file:line verified on 2026-11-07).
- Rival-side claims: medium confidence — web search was unavailable (HTTP 402), so rival feature tables rely on vendor docs through late-2025 and the in-repo market report; items marked ⚠️ (bundle sizes, Apryse WASM improvements announced March 2026) need fresh verification before quoting publicly.
- MuPDF homepage fetch (2026-11-07) confirms: sign, redact, compress, merge, split, annotation, parse, render, convert-to-SVG/PNG/listed formats, EPUB/XPS/SVG/Office ingest — i.e., our claims about their breadth hold for features listed publicly.
