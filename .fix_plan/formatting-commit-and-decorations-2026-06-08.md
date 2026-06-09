# Fix Plan — Formatting-only edits not saved + underline/strike never persist

**Date:** 2026-06-08
**For:** Claude Sonnet implementation pass
**Prereq:** The synthetic bold/italic engine work is already DONE & merged (see `pdf-editor-rust-core/.doc/synthetic-text-style-2026-06-08.md`). Preview of slanted/bold/underline already renders correctly in the editing tile. This plan fixes what happens **on click-out / save**.

---

## Problem statement (from the browser repro + console log)

User opens block id=6 `"Vietnam: Banking System"` (font `F2` = `CIDFont+F2`, intrinsically bold), applies **italic** (and/or bold/underline). The live tile shows it correctly (slanted+bold). On click-out it **reverts** — nothing is saved, nothing re-previews.

The console is conclusive:

```
AnnotationOverlay.vue:1016 [edit-text] commitBlockEdit called — selected: true editing: true engineReady: true
AnnotationOverlay.vue:1027 [edit-text] commit candidate — rustId: 6 newText: "Vietnam: Banking System" origText: "Vietnam: Banking System"
AnnotationOverlay.vue:1032 [edit-text] no-op (text unchanged) → cancel, no commit
```

### Root cause A (PRIMARY — explains "doesn't save / can't preview")
`commitBlockEdit` only commits when the **text** changed. A style-only change hits the `newText === group.text` branch → `cancelBlockEdit()` → **`textEditCommit` is never called**. So the formatting is dropped and the page re-renders from the pristine doc.

### Root cause B (explains "underline/strike never work, any font")
Even when commit *does* run, `commit_block_runs` draws underline/strike as a **separate `/Contents` layer** via `begin_edit_page` BEFORE `commit_edit_session` rewrites `/Contents` to a **single stream reference** — which clobbers the decoration layer. (Documented by the `#[ignore]`d test `commit_block_runs_underline_emits_filled_rect`.)

### Root cause C (minor, user asked to re-check — NOT the repro cause)
Panel U / strike buttons are `:disabled="!editing"` and `toggleUnderline/toggleStrike` lack the Add-Text fallback Bold/Italic have. Only affects "Add Text" mode (no block open), so it does not affect the reported flow. Fix for parity, low priority.

---

## Fix A — Commit when formatting changed, not only when text changed  *(do this first; it alone makes the user's case work because decorations also live-preview)*

**File:** `web-editor/src/components/AnnotationOverlay.vue`

The store already increments `store.textEditFormatTick` on **every** formatting op — `usePdfStore.ts:642-647` (`textEditToggleBold/Italic/Underline/Strike`) and `633-647` (`textEditApplyColor`, `textEditSetFont`, `textEditSetSize`, `textEditSetAlign`). A delta of that tick across the editing session == "the user changed formatting". No new Rust API needed.

### A1. Add a session baseline (module scope, near the other edit refs)
```js
let formatTickAtOpen = 0
```

### A2. Capture it when the editor opens
In `openEditor` (`AnnotationOverlay.vue:696`), right after `editingBlock.value = true` (line 697):
```js
editingBlock.value = true
formatTickAtOpen = store.textEditFormatTick   // baseline for "formatting changed?"
```

### A3. Widen the no-op gate in `commitBlockEdit`
Current (`AnnotationOverlay.vue:1030-1035`):
```js
// No-op: nothing changed → just tear down the session/UI, never touch the doc.
if (newText === group.text) {
  console.log('[edit-text] no-op (text unchanged) → cancel, no commit')
  cancelBlockEdit()
  return
}
```
Replace with:
```js
const formattingChanged = store.textEditFormatTick !== formatTickAtOpen
// No-op only when NEITHER text NOR formatting changed.
if (newText === group.text && !formattingChanged) {
  console.log('[edit-text] no-op (text + formatting unchanged) → cancel, no commit')
  cancelBlockEdit()
  return
}
```
Nothing else in `commitBlockEdit` changes — the existing `store.textEditCommit(rustId, props.pageIndex, svgBounds)` path (lines 1042-1086) already routes a formatted block through the Rust multi-run commit and repaints via `commitRenderPage`.

### A4. Reset the baseline on teardown (avoid stale carry-over to the next block)
In `cancelBlockEdit` (`AnnotationOverlay.vue:1192`), add near the other resets (after line 1206):
```js
formatTickAtOpen = store.textEditFormatTick
```
(`cancelBlockEdit` runs at the end of every commit path too, so this keeps the next session's baseline correct.)

### A5. Edge cases / notes
- Toggling a style on then off nets the same style; commit still fires and re-writes the identical style — harmless/idempotent.
- A block that is *intrinsically* bold (seed bold=true) but untouched has `formatTickAtOpen` unchanged → **no** spurious commit on plain click-out. Good (we don't want to rewrite every bold block on every click).
- After a successful style-only commit, `newText === group.text`, so the existing width-update branch (`AnnotationOverlay.vue:1076-1085`) leaves text as-is — fine.

---

## Fix B — Make underline/strike survive the commit flush

**Files:** `pdf-editor-rust-core/src/editor/text_commit_runs.rs`, `pdf-editor-rust-core/src/wasm/text_edit.rs`

**Strategy:** keep the *working* separate-layer geometry (the decoration stream is identity-CTM page user-space, matching `DecoRect`), but **draw it AFTER `commit_edit_session` has rewritten `/Contents`**, so `begin_edit_page` reads the new single ref and appends → `/Contents = [stream0, decorations]`. Only the ORDER changes; no coordinate math.

### B1. Stop drawing decorations inside `commit_block_runs`
`commit_block_runs` (`text_commit_runs.rs:282`) currently both patches stream-0 ops (deferred) and draws the decoration layer immediately (the `if !decorations.is_empty() { let mut layer = begin_edit_page(...) ... }` block ~lines 213-225 in the current file). Remove the immediate-draw block from this function; keep only the stream-0 op patch + `model.session.dirty = true`. Drop the `decorations` parameter here (or leave it unused) — caller now owns decoration drawing.

### B2. Stash decorations on the editor in `commit_block_runs_impl`
**File:** `wasm/text_edit.rs`.
- Add a field to the WasmEditor struct (wherever `active_text_edit` etc. live): `pending_decorations: Vec<crate::editor::DecoRect>` (default empty).
- In `commit_block_runs_impl` (`wasm/text_edit.rs:799`), after computing `decorations` (the existing loop ~lines 1045-1070) and calling `commit_block_runs(...)`, store them instead of passing for immediate draw:
  ```rust
  self.pending_decorations = decorations;
  ```
  (Pass `&[]` to `commit_block_runs` if you keep its signature, or drop the param per B1.)

### B3. Draw the stashed decorations right after the flush
In `flush_and_cache` (`wasm/text_edit.rs:1339`), between `commit_edit_session(...)` (line 1348-1354) and `cache_committed_streams` (line 1361):
```rust
// Decoration layer must be appended AFTER the stream-0 flush rewrote /Contents
// to a single ref — otherwise commit_edit_session clobbers it. Now begin_edit_page
// reads that ref and appends → /Contents = [stream0, decorations].
if !self.pending_decorations.is_empty() {
    let decos = std::mem::take(&mut self.pending_decorations);
    let mut layer = crate::editor::page_editor::begin_edit_page(&self.editor, page_index)
        .map_err(|e| JsError::new(&e.to_string()))?;
    for d in &decos {
        layer.builder
            .save()
            .set_fill_rgb(d.color[0], d.color[1], d.color[2])
            .rect(d.x, d.y, d.width, d.height)
            .fill()
            .restore();
    }
    layer.commit(&mut self.editor).map_err(|e| JsError::new(&e.to_string()))?;
}
```
(This is exactly the loop currently in `commit_block_runs` lines ~213-224 — move it here verbatim. `build_decoration_ops` in `text_commit_runs.rs:235` is the op-level equivalent if you prefer building Operations.)

Place this **before** `cache_committed_streams(page_index)` so the doc `/Contents` array is in place when later renders decode it.

### B4. Caveat — array `/Contents` and the no-reparse cache
After B3, `/Contents` is an array. `cache_committed_streams` (`wasm/text_edit.rs:1422-1453`) logs "ARRAY … CANNOT cache" and skips the fast byte cache — acceptable. Verify:
- `WasmEditor::render_page` / `render_page_rgba` decodes the page `/Contents` **array** (concatenates streams) so the immediate `commitRenderPage` paint includes the decoration stream. (It decodes page contents normally, so this should already work — confirm by eye in the browser.)
- If the immediate paint somehow misses it, the already-wired debounced `refreshPage` reparse reconciles within 400 ms.

### B5. Re-enable the ignored test
`text_commit_runs.rs` has `#[ignore = "decoration layer dropped by single-stream commit_edit_session flush — see TODO"]` on `commit_block_runs_underline_emits_filled_rect`. Since `commit_block_runs` no longer draws decorations, that test must move to the WASM commit path. Add/adapt a test (feature `wasm,render`, fixture `Group-3.pdf`) that:
1. opens block 6, `select_all`, `text_edit_toggle_underline`, `text_edit_commit`,
2. `save_bytes` → reparse → assert page-0 `/Contents` is an **array** and the appended stream's decoded ops contain `re` + `f` (underline rect survived the flush).
Model it on the existing `commit_italic_underline_keeps_original_font_and_commits` test in `wasm/text_edit.rs`.

---

## Fix C — (optional, low priority) Add-Text-mode U/strike parity

**File:** `web-editor/src/layouts/MainLayout.vue`
- Lines 500 & 503: remove `:disabled="!editing"` from the U and A (strike) buttons.
- Lines 954-955: give them the Bold/Italic fallback:
  ```js
  function toggleUnderline() { if (editing.value) store.textEditToggleUnderline(); else store.textStyle.underline = !store.textStyle.underline }
  function toggleStrike()    { if (editing.value) store.textEditToggleStrike();    else store.textStyle.strike    = !store.textStyle.strike }
  ```
- Lines 943-944: make active-state fall back to `store.textStyle` when not editing (match Bold/Italic computed at 941-942).
Skip if out of scope for this pass — it does not affect the reported bug.

---

## Critical files & anchors
| File | Anchor |
|------|--------|
| `web-editor/src/components/AnnotationOverlay.vue` | `openEditor` 696 (set baseline at 697); `commitBlockEdit` 1015 (gate 1030-1035); `cancelBlockEdit` 1192 (reset ~1206) |
| `web-editor/src/stores/usePdfStore.ts` | `textEditFormatTick` decl 614, bumped 633-647; `textEditCommit` 809 |
| `pdf-editor-rust-core/src/editor/text_commit_runs.rs` | `commit_block_runs` 282 (remove immediate decoration draw ~213-225); `build_decoration_ops` 235; ignored test |
| `pdf-editor-rust-core/src/wasm/text_edit.rs` | `commit_block_runs_impl` 799 (stash decorations); `flush_and_cache` 1339 (draw after commit_edit_session line 1348, before cache 1361); add `pending_decorations` field |
| `pdf-editor-rust-core/src/editor/edit_session.rs` | `commit_edit_session` 380, `/Contents` single-ref rewrite 410 |
| `pdf-editor-rust-core/src/editor/page_editor.rs` | `begin_edit_page` 170; `ContentLayer::commit` |

## Verification
Rust (run in `pdf-editor-rust-core/`):
```bash
cargo fmt --check
cargo clippy --features writer,render,wasm -- -D warnings
cargo test --lib --features writer,render,wasm        # incl. the new underline-persist test
cargo build --target wasm32-unknown-unknown
make wasm                                              # rebuild pkg for web-editor (default `init` export)
```
Browser E2E (18-page doc, block "Vietnam: Banking System"):
1. **Italic only** → click out → stays slanted; save → reopen → still italic. Console no longer logs "no-op … cancel" when only formatting changed.
2. **Underline / strike** (this CID font *and* a bundled family) → click out → line visible; save → reopen → line persists.
3. **Bold off** → click out → regular weight, original glyphs (no DejaVu), persists.
4. **Color / size / align only** → click out → persists (same gate).

## Risks
- `textEditFormatTick` is global; the per-session baseline delta is the correct scoping (captured at `openEditor`, reset at `cancelBlockEdit`). One editor is active at a time (`registerActiveEdit`/`commitOtherActiveEdit`), so no cross-block contamination.
- Array `/Contents` disables the fast byte cache for that page (slower next render, not incorrect). If this proves visible, follow-up: teach `cache_committed_streams` to cache an array by concatenating its streams.
- Do NOT fold decorations into stream 0 — stream 0 has a leading `cm` (scale 0.75 in this doc) that would double-transform raw page-space `re` rects. The separate identity-CTM layer is correct; only its ordering was wrong.
