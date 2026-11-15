# Font Shaping + Adobe Predefined CMaps — Implementation Report

**Date:** 2026-11-15
**Scope:** Phase 4 — complex-script text shaping (Part A) and bundled Adobe predefined CID CMaps (Part B)

## What Was Implemented

### Part A — HarfBuzz-class shaping (commit `8755443`)

- **`src/render/shaping.rs`** (new, feature-gated behind `render`):
  - `ShapedGlyph`/`ShapedRun` types; `needs_shaping()` codepoint ranges
    (Arabic incl. supplement/extended, Hebrew, Syriac, Thaana, N'Ko,
    Samaritan, Mandaic, all Indic blocks, SEA incl. Thai/Lao/Khmer/Mayan,
    Myanmar, Adlam). Presentation forms (U+FB50–U+FEFF) excluded.
  - `shape(face_bytes, text)` — rustybuzz 0.20 (HarfBuzz port, pure Rust,
    WASM-safe, pairs ttf-parser 0.25) with `Face::from_slice`,
    `shape(&face, &[], buf)`, `glyph_infos()` zipped with
    `glyph_positions()`; RTL runs shaped with `Direction::RightToLeft` so
    glyphs come back in visual order.
- **`Cargo.toml`**: `rustybuzz = { version = "0.20", optional = true }`,
  added to the `render` feature (R3).
- **`src/render/page_renderer.rs`**: `draw_text_span` hook — simple-font
  spans (`char_cids.is_empty()`) containing complex-script codepoints are
  shaped against the embedded font (Tier 1), then the bundled font
  (Tier 2); runs shaping everything to `.notdef` fall through. Glyphs
  drawn glyph-by-glyph via the shared `blit_glyph_common`; PDF `/W`
  advances win, summed per cluster (ligatures consume their characters'
  widths, marks reuse the shaped zero advance); `char_advances_y` folded
  into `advance_py`. CID (Type0) spans skip shaping (already
  producer-shaped GIDs). Latin-only spans keep the per-character path
  byte-for-byte.
- Per-glyph blit (embolden/rotate/shear/straight + advance) extracted
  into `blit_glyph_common` so all three draw paths stay pixel-identical.

### Part B — Adobe predefined CMaps (commit `a1ded35`)

- **`src/fonts/cmap.rs`** extension: `begincidchar` (`<code> cid`),
  `begincidrange` (`<lo> <hi> start`, expanded with the 0x10000 cap),
  `beginnotdefrange`, `/Name usecmap` directives, CIDSystemInfo
  `/Registry`/`/Ordering` literal strings; `CMap::cid(code)` (cid_map →
  notdef ranges → 0), `usecmap()`, `ordering()` accessors;
  `CodeSpaceRange` fields made public; `bytes_to_u32` pub(crate).
- **`resources/cmaps/*.gz`** — all 71 Adobe CMap files from the MuPDF
  mirror (`resources/cmaps`), gzip -9, 2.2 MB raw → 782 KB bundled.
  Adobe's BSD-style license permits redistribution.
- **`tests/gen_predefined_cmaps.py`** — regenerates the blobs +
  `src/fonts/predefined_registry.rs` (generated `include_bytes!` table,
  `#![allow]`-free, committed; only run when refreshing).
- **`src/fonts/predefined.rs`** (new, gated behind new `cmaps` feature):
  - `resolve(name) -> Option<Arc<PredefinedCMap>>` with a process-wide
    `OnceLock<Mutex<HashMap>>` cache; `Identity-H`/`Identity-V` and
    versioned names (`Adobe-GB1-4`) → `None` → existing raw fallback.
  - usecmap chains walked (depth cap 4), merged base-first so the
    requested file's entries override its bases; code spaces taken from
    the requested file (base's only if it has none).
  - `PredefinedCMap::cid(code)` for the glyph-lookup path;
    `code_length(first_byte)`; `unicode_of_code(code)`;
    `decode_text(bytes)` — codespace-aware decode, unmapped codes
    skipped.
  - code→Unicode strategy: `Uni*-UCS2`/`Uni*-UTF16` files (codes are
    Unicode) use their own merged CID map directly; `Adobe-*-UCS2`
    collection files (codes are CIDs) use their char map as-is; encoding
    files (`GB-EUC-H`, RKSJ, …) chain code → CID → the collection's
    `Adobe-<Ordering>-UCS2` Unicode table.
  - Feature off: `resolve` stub returns `None`; the registry blob module
    is `#[cfg(feature = "cmaps")]` so nothing embeds without it.
- **`Cargo.toml`**: `cmaps = []` feature, included by `render` and thus
  `wasm-viewer`; NOT in `wasm-core`/`wasm-no-js` (binary size).
- **`src/content/interpreter.rs`**:
  - `resolve_predefined_cmap()` — Type0 `/Encoding` as Name or as an
    embedded CMap stream (its `/CMapName` names the bundled equivalent);
    `extract_cmap_name()` scans the stream text.
  - `show_text`: predefined resolved only for composite fonts with no
    ToUnicode (ToUnicode stays authoritative); text via
    `pcm.decode_text(bytes)`; advance loop over a codespace-aware code
    iterator with `cid = pcm.cid(code)` (real CIDs flow into
    `char_cids` for GID lookup); `n_chars` from `pcm.unicode_of_code`;
    `compute_text_width` gained the `predefined` parameter so /W widths
    key per decoded code, not raw 2-byte pairs.

## Design Decisions

- **rustybuzz, not swash/harfbuzz-sys**: pure Rust atop ttf-parser,
  WASM-safe (R2); pinned ttf-parser 0.25 coexists with fontdue's 0.21.
- **Shaping only simple-font spans**: CID streams carry producer-shaped
  GIDs; re-shaping them would double-map. Latin spans untouched to keep
  existing rendering pixel-identical.
- **`/W` advances win over shaped advances**: PDF semantics put glyph
  positioning in the document, not the font; shaped advances only fill
  gaps when `/W` data is absent.
- **MuPDF mirror as CMap source of record**: Adobe no longer serves these
  files publicly; MuPDF's mirror is canonical, license permits it.
- **Blobs gzip'd, not reparsed**: files are Adobe PostScript *text*
  format (not PDF streams); extending the existing CMap parser with the
  CID operators was ~150 lines vs. writing a binary encoder. gzip keeps
  the bundle at 782 KB.
- **Three-way code→Unicode strategy**: `Uni*-UCS2` files map Unicode→CID
  (so they can be inverted); `Adobe-*-UCS2` collections map CID→Unicode
  directly; encoding files need the collection join. Verified against
  actual file contents (`UniGB-X` `<0391> <03a1> 525` = Greek; `Adobe-GB1-UCS2`
  `bfrange <0001> <005f> <0020>`).
- **`Identity-H/V` excluded**: the interpreter handles identity codes
  natively; MuPDF bundles stub files that would decode to empty strings.
- **ToUnicode remains authoritative** when both exist (per-document
  mapping beats the predefined default).
- **Process-wide cache**: parsing/inverting `UniGB-X` (~200 KB, 3063
  ranges) per `show_text` call would dominate; one `Arc` clone per hit.

## Test Coverage

- `shaping.rs` (5): complex-script detection, Arabic contextual-form
  substitution ≠ isolated cmap forms (in-tree Noto Naskh), RTL cluster
  order reversal, Latin passthrough, invalid-face error path.
- `cmap.rs` (+5, 20 total): cidchar+cidrange expansion (UniGB-UCS2-H
  shape), notdefrange vs cidrange precedence + codespace lengths
  (GB-EUC-H shape), usecmap chain, unterminated section error path,
  bad-number error path.
- `predefined.rs` (6): encoding-file CID lookup, `UniGB-UCS2-H`
  inversion + base merge (`<0391>` → 525), collection decode (CID 1 →
  U+0020), GBK2K-V depth-2 chain, versioned names → None, Identity-H →
  None.
- `interpreter.rs` (+1): end-to-end — hand-built PDF with a Type0 font
  `/Encoding /GB-EUC-H`, `<A1A1A1A2> Tj` → text U+3000 U+3001,
  `char_cids = [96, 97]` (happy path); resolver assertions inline.

## Known Limitations / Follow-up

- Versioned predefined names (`Adobe-GB1-4`, `Adobe-Japan1-6`) are not
  bundled → `None` → raw-code fallback (same as before; the base files
  encode the full supplement data, so ordering-level coverage is intact).
- Vertical writing `/W2` metrics not handled (pre-existing gap).
- `/Encoding` stream CMaps are resolved via their `/CMapName` only —
  fully custom embedded CMaps keep the raw fallback.
- Shaping is per-span, not per-line: mixed-script spans with embedded
  direction changes rely on HarfBuzz's own run splitting only.
- `char_cids`-carrying shaped CID spans skip shaping; CJK GSUB features
  (e.g. vert/palt) for embedded CID fonts remain unapplied.
