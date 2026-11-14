# OCG / Optional-Content Layers — Implementation Report

**Date:** 2026-11-14
**Scope:** Optional content (layers) — read + render + write (viewer parity)

## What Was Implemented

- `src/document/ocg.rs` (new):
  - `OcgFilter::from_document` — parses `/OCProperties` (`OCGs`, default
    config `/D`: `BaseState`, `ON`, `OFF`; `/Locked`), builds a
    per-group visibility map keyed by object number.
  - `OcgFilter::oc_visibility` — evaluates `/OC` values: direct `/OCG`
    references and `/OCMD` membership dicts (`Operation /Any` (default),
    `/All`, `/Rat` with `/P [numerator denominator]`).
  - `layers(doc)` — full listing: `{id, gen, name, visible, locked, intents}`
    for layer panels/UI.
  - `annotation_visible(filter, doc, annot)` — `/OC` evaluation for
    annotation dictionaries (annotations render client-side; the UI/SDK
    consults this).
- `src/document/ocg_write.rs` (new, `writer` feature):
  - `set_layer_visibility(editor, layer_id, visible)` — toggles a group in
    the default config (`/ON` ↔ `/OFF`), handles indirect `/OCProperties`
    and `/D` objects, rejects unknown ids and `/Locked` layers,
    preserves generation numbers from `/OCGs`.
  - `set_layer_visibility_bytes` — bytes-in/bytes-out convenience.
- `src/content/interpreter.rs`:
  - Auto-builds `OcgFilter` from the document in `interpret_iter` (zero
    overhead for documents without `/OCProperties` — no other call sites
    changed; all render/extract paths benefit).
  - `BDC` property dicts (`/OC` key) push a hidden-state frame;
    `EMC` pops it. While hidden: path paint, text, inline images, `sh`,
    XObjects are suppressed; `q/Q` state ops still execute so the
    graphics-state stack stays balanced.
  - XObject-level `/OC` checked in `handle_do`.
  - `BDC` property operand resolution: direct dict or `/Resources
    /Properties` name lookup.
- `src/wasm/document.rs`: `list_layers()` → JSON
  `[{id,name,visible,locked,intents}]`.
- `src/wasm/editor.rs`: `set_layer_visibility(layer_id, visible)`.
- `examples/generate_ocg_fixtures.rs` (new): generates committed fixtures
  `tests/fixtures/ocg-layers.pdf`, `ocg-layers-locked.pdf`, `ocg-ocmd.pdf`
  (marked-content rectangles gated by `/OC` OCG refs / `/OCMD`).
- `tests/ocg.rs` (new): 11 integration tests.

## Design Decisions

- **Filter built once per interpret pass, not per call site.** The
  interpreter already receives the document in every path (page render,
  tiles, soft-mask forms, text extraction), so auto-building avoids
  touching ~10 call sites. Cost: one catalog dict lookup per pass for
  documents without layers.
- **State ops still run inside hidden sequences.** Skipping `q/Q` would
  unbalance the graphics-state stack (spec allows hidden content to
  maintain its own state); only painting is suppressed.
- **Malformed optional content = visible.** Malformed `/OC`, unknown
  `/Type`, dangling refs, missing `/OCGs` in `/OCMD` all evaluate visible —
  matches common viewer behaviour (fail-open) and keeps R1 (no panic).
- **`/Rat` numerator/denominator from `/P`.** Per ISO 32000-1 Table 154;
  ratio comparison is integer-only (`visible_count × den ≥ num × total`).
- **Locked enforced at write time only.** `/Locked` is a UI-switching
  constraint; the filter ignores it for evaluation.
- **v1 scope exclusions:** `/Usage`-based visibility (OCG usage dictionary)
  not evaluated; alternate configurations (`/Configs`) parsed for listing
  but rendering uses the default config; MCID-based (`/OM`) optional
  content grouping not implemented. Note these in follow-up.
- **Annotation `/OC` evaluated at API level, not in the renderer** — the
  rasterizer does not draw annotations; `annotation_visible` is exposed for
  SDK/UI consumers.

## Test Coverage

`tests/ocg.rs` (integration, `writer`+`render` features; 11 tests):
- Happy: layers listing (names/visibility/locked), render suppression of
  hidden marked content, write toggle round-trip (hide Red → render diff;
  show Blue → render diff), toggle survives `save_new` full rewrite,
  OCMD `Any` membership (both members on/off paths).
- Error: unknown layer id, locked layer rejection, no `/OCProperties`
  rejection, malformed `/OC` (null/int/unknown type) fail-open.
- Annotation without `/OC` → visible.

Full suite: `cargo test --features writer,render` — 901 passed, 6 ignored.
WASM build (`wasm32-unknown-unknown`, `wasm-no-js`) green; `wasm` feature
compiles the new bindings.

## Known Limitations / Follow-up

- SDK wrapper methods (`packages/sdk`) and the layer-panel UI component in
  `packages/pdf-ui-core` not yet wired — engine + WASM bridge only.
- REST endpoint not added (server feature).
- `/Usage`-based visibility, alternate configs for rendering, and `/OM`
  marked-content groups are future work.
- Annotation rendering in the rasterizer would need `annotation_visible`
  wired into annotation drawing (currently client-side concern).
- Pre-existing on `main` (not from this change): `cargo clippy
  --all-features` fails at `src/wasm/editor.rs:2077` (borrowed-expr) and
  `src/lib.rs:50` (fn-pointer compare) — writer+render feature set is
  clean. Also fixed a pre-existing writer-only build break:
  `save_new` used `trailer_encrypt` unguarded outside `crypto`
  (`document_editor.rs:582`) — writer-only builds failed since `68eb787`.
