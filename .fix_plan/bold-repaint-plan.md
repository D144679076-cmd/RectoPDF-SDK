# Fix Plan — Bold Detection + On-Screen Repaint

**Date:** 2026-06-07
**Ref analysis:** `.fix_plan/text-edit-revert-analysis.md`

---

## Context

Two user-reported bugs in the edit-text feature, observed on a zoomed page-1 title block that
uses the embedded CID font `CIDFont+F2`:

1. **Bold mismatch / breaks on apply.** The title renders visually **bold**, but the editor's
   Bold (**B**) toggle shows **inactive**. Clicking **B** substitutes a bundled font that loses the
   original serif glyphs. Root cause: `resolve_font_style` only detects bold from `/Flags`
   FORCE_BOLD, `/FontWeight >= 700`, or `"bold"` in the name — none present for `CIDFont+F2`, so
   `orig_bold=false`. The button reflects that false value, and toggling bold ON makes
   `style.bold != orig_bold`, which `run_needs_substitute` treats as "needs a substitute font."

2. **Committed text doesn't repaint (but persists).** Appending text + clicking out commits
   successfully (re-entering edit shows the text), yet the visible page canvas reverts to the
   original after a delay. Root cause: `commitRenderPage`'s doc comment promises an authoritative
   background re-render via `invalidatePageDirect`, but the function **never calls it**
   (`invalidatePageDirect` is dead code in `useRenderQueue.ts:297`). The fast tile-composite
   depends on a cached full bitmap at the exact zoom scale-key; on a miss the `commitPaintTick`
   watch silently returns without bumping `renderTick`, so the preview overlay is only cleared by
   the 8 s fallback timer — revealing the unchanged page canvas underneath.

**Outcome:** B button reflects the font's true weight and keeps original glyphs; committed edits
paint immediately on-screen and never revert.

Chosen scope (confirmed): **Bug 1 = StemV heuristic + embedded OS/2 parse**;
**Bug 2 = authoritative re-render + robust preview-clear**.

---

## Bug 1 — Bold/italic detection (Rust)

### Files
- `pdf-editor-rust-core/src/content/interpreter.rs` — `resolve_font_style` (~lines 1300–1337) + tests (~2005–2086)
- `pdf-editor-rust-core/src/fonts/truetype.rs` — `TrueTypeFont::parse` (~56–88), reuse `parse_table_directory` / `read_u16`

### Step 1 — StemV heuristic (primary)

In `resolve_font_style`, read the descriptor's `/StemV` and extend the bold condition.
Define a named threshold constant near the function:

```rust
const STEM_V_BOLD_THRESHOLD: f64 = 120.0; // normal Latin ≈ 70–90; bold ≈ 120–160

// inside resolve_font_style, after reading flags/weight:
let stem_v = d.get("StemV").and_then(obj_f64).unwrap_or(0.0);
let bold = (flags & FontFlags::FORCE_BOLD) != 0
    || weight >= 700.0
    || stem_v >= STEM_V_BOLD_THRESHOLD
    || lower.contains("bold");
```

Add `stem_v` to the existing `log::debug!` for observability.

### Step 2 — Embedded OS/2 / macStyle parse (robustness)

When bold is still false after Step 1 **and** the font is composite (Type0), attempt to read
the bold bit from the embedded TrueType program.

**In `fonts/truetype.rs`**, extend `TrueTypeFont` with two new fields:
```rust
pub mac_style_bold: bool,
pub os2_weight_class: Option<u16>,
```

Populate them in `parse()` using the existing table-directory infra:
- `head.macStyle`: `read_u16(data, head.offset + 44)`, bit 0 = bold.
- `OS/2` (optional, mirror the optional-`cmap` pattern): if the table exists,
  `usWeightClass = read_u16(data, os2.offset + 4)`.

Add:
```rust
pub fn is_bold(&self) -> bool {
    self.mac_style_bold || self.os2_weight_class.map_or(false, |w| w >= 600)
}
pub fn is_italic(&self) -> bool {
    // macStyle bit 1 = italic; OS/2 fsSelection bit 0 = italic
    (self.mac_style_bold_raw >> 1) & 1 == 1
    // or read fsSelection from OS/2 offset+62
}
```

**In `resolve_font_style`** (interpreter.rs), when composite and bold still false:
- Navigate: `descriptor → FontFile2 → doc.get_stream_data(id) → TrueTypeFont::parse → .is_bold()`
- Reuse the `descriptor_host` / `descriptor` navigation already in `resolve_font_style`
  and the pattern in `embedded_truetype_program` (`src/editor/text_encode.rs:155`).
- Parse once, swallow errors with `.ok()`.
- CFF / FontFile3 has no cheap weight parse — StemV is the fallback for those.

### Step 3 — No change to `run_needs_substitute`

Once `orig_bold=true`, leaving B ON gives `style.bold == orig_bold` + `FontChoice::Original`
→ `run_needs_substitute` returns **false** → original glyphs preserved, no substitution.
Only a genuine weight or family change substitutes. Document this in the implementation report.

### Tests (R5 — crafted bytes, happy + error path)

`interpreter.rs`:
- Add a `/StemV`-writing fixture builder variant.
- `resolve_font_style_high_stemv_is_bold`: StemV 140, no flags/name → `bold == true`.
- `resolve_font_style_low_stemv_not_bold`: StemV 90 → `bold == false`.
- Keep existing 4 style tests green.

`truetype.rs`:
- `parse_reads_macstyle_bold`: crafted bytes with macStyle bit 0 set → `is_bold() == true`.
- `parse_os2_weight_class_bold`: OS/2 table present with `usWeightClass = 700` → `is_bold() == true`.
- `parse_missing_os2_is_none`: no OS/2 table → `os2_weight_class == None`, `is_bold()` reads macStyle only.

---

## Bug 2 — Authoritative repaint after commit (Vue/TS)

No Rust changes — WASM persistence and `WasmEditor::render_page` (applies writer-pool overrides
+ preloads `committed_bytes`) are already correct. A full editor render IS authoritative.

### Files
- `web-editor/src/stores/usePdfStore.ts` — `commitRenderPage` (~723–791), `editorRenderPage` (~690)
- `web-editor/src/components/AnnotationOverlay.vue` — preview-clear watches (~1134–1156)
- `web-editor/src/composables/useLazyRender.ts` — `commitPaintTick` watch (~104–116)

### Step 1 — Wire the promised authoritative re-render (core fix)

In `commitRenderPage` (`usePdfStore.ts`), after the existing `if (bmp) { putPage … }` block,
invalidate the page epoch and repaint from the active editor:

```ts
// After the tile-composite putPage block — guarantee committed pixels on-screen.
renderQueue.invalidatePageDirect(pageIndex)
const dprNow = window.devicePixelRatio || 1
const fresh = await editorRenderPage(pageIndex, cssScale * dprNow)
if (fresh) {
  renderQueue.putPage(pageIndex, cssScale, fresh)
  commitPaintPage.value = pageIndex
  commitPaintTick.value++
}
```

The existing tile fast-path provides an instant preview; this step guarantees correctness
independent of cached-`oldBmp` availability or scale-key matches.

Update the doc comment at lines 717–721 to match the now-true behavior.

### Step 2 — Robust preview-clear (independent of `renderTick`)

In `AnnotationOverlay.vue`, add a watch on `store.commitPaintTick` alongside the existing
`renderTick` watch (~1151):

```ts
watch(() => store.commitPaintTick, () => {
  if (pendingPreviewClear && store.commitPaintPage === props.pageIndex) {
    clearEditorCanvas()
    dropPendingPreviewClear()
  }
})
```

`commitPaintTick`/`commitPaintPage` are set unconditionally once a commit paints, so the
preview overlay clears immediately rather than waiting on the 8 s fallback.

### Step 3 — Self-heal the `commitPaintTick` watch (secondary safety net)

In `useLazyRender.ts`, when `getCached(...)` misses (line ~112) for the committed visible page,
enqueue a fresh render rather than silently returning. Step 1 is the primary guarantee; this
prevents the watch from being a silent no-op if the cache miss persists.

---

## Implementation Order

| Step | Area   | Change                                         | Risk    |
|------|--------|------------------------------------------------|---------|
| 1    | Rust   | StemV heuristic in `resolve_font_style`        | Low     |
| 2    | Rust   | OS/2 / macStyle parse in `TrueTypeFont`        | Low     |
| 3    | Rust   | Tests for Steps 1 + 2                          | None    |
| 4    | Vue/TS | Wire `invalidatePageDirect` + authoritative    | Low     |
| 5    | Vue/TS | `commitPaintTick` preview-clear watch          | Low     |
| 6    | Vue/TS | `useLazyRender` cache-miss fallback            | Low     |

---

## Verification

After all changes:

```bash
# Rust
cargo fmt --check
cargo clippy -- -D warnings
cargo clippy --features wasm-render -- -D warnings
cargo test
cargo build --target wasm32-unknown-unknown
```

Rebuild the WASM pkg the frontend consumes (Bug 1 changed Rust).

Manual repro (the 18-page zoomed title PDF):
- [ ] Open page 1, edit the `CIDFont+F2` title → **B button shows ACTIVE** (Bug 1 pass)
- [ ] Append "asdasd", click out → new text **paints immediately and never reverts** (Bug 2 pass)
- [ ] Re-enter the block → text persists **and** original serif glyphs intact (no substitution)
- [ ] Toggle B off → substitutes (expected); toggle B on → original glyphs return
- [ ] Existing instrumentation: `[edit-text] textEditCommit result — committed: true` in console;
      canvas updates immediately, no 8 s revert
