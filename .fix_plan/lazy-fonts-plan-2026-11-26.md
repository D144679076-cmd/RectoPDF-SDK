# Lazy font loading — plan (G5 follow-up)

**Date:** 2026-11-26
**Decisions (maintainer):**
- A (done): bundled faces stay in the `.wasm`; all 12 Liberation faces are one brotli bundle
  (submodule `cd57b20`, parent `58e4f62`).
- B applies **only to fonts not bundled today** (CJK, Arabic, …). The 13 bundled faces
  (Liberation Sans/Serif/Mono + DejaVu Sans) stay in the `.wasm`; no public API changes for them.
- Font source: host callback first (B1–B3); an optional `@pdf-core/fonts` package (Noto, OFL)
  is a later, separate task (B4).

## Tasks (sequential, one agent each)

| Task | Scope | Done when |
|---|---|---|
| B1 engine | wasm-bindgen `registerFont(name, bytes)`; render records fonts that are neither embedded in the PDF nor bundled (fell back to DejaVu) and exposes them via `missingFonts()` (name + bold/italic, per page); Rust happy/error tests | gates green, `.doc/` report |
| B2 sdk/viewer | option `fontLoader(name, bold, italic) => Promise<Uint8Array \| null>`; after render read `missingFonts()`, load once per name (cache, also negative), `registerFont`, re-render affected pages; unit tests | vitest green, docs page |
| B3 editor | Playwright through the real UI: open a fixture PDF with a non-embedded CJK/Arabic font, screenshot before/after loader; exploratory pass per `manual-checklist.md` | e2e green (3 browsers) |
| B4 fonts package | `@pdf-core/fonts`: Noto subsets (OFL, license text, ATTRIBUTION), default loader, independent `npm-v*` release | separate approval |

## Open points
- Render is synchronous: a page renders with the fallback first and is re-rendered once the font
  arrives (B2 must avoid render loops: load each name at most once).
- Text-commit / PDF/A `resolve_strict` already consult runtime-registered fonts first; B1 must keep that.
