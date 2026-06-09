# Text-Edit Revert Bug — Implementation Plan

**Date:** 2026-06-07  
**Ref analysis:** `.fix_plan/text-edit-revert-analysis.md`

---

## Overview

Four targeted fixes across Rust (WASM) and Vue. Apply in order — each fix is independent but
Fix 1 + 2 together close the primary revert path.

---

## Fix 1 — Don't clear `active_text_edit` on FAST-PATH (Rust)

**File:** `pdf-editor-rust-core/src/wasm/text_edit.rs`  
**Location:** `text_edit_enter`, FAST-PATH branch (~line 99)

**Why:** Every call to `text_edit_enter` (including harmless FAST-PATH re-entries on the same
page/gen) currently resets `active_text_edit = None`. This destroys any in-flight edit session.
The JS side always calls `text_edit_open` immediately after `text_edit_enter`, so the session is
re-established — but there is a race window (Bug B) where the commit fires before `text_edit_open`
runs. Removing the reset from the FAST-PATH closes that window.

**Change:**
```rust
// BEFORE — FAST-PATH (~line 98-113)
if page_index == self.text_edit_page
    && self.text_edit_model_generation == generation
    && self.text_edit_model.is_some()
{
    self.active_text_edit = None;   // ← DELETE THIS LINE
    log::warn!("[text_edit_enter] FAST-PATH ...");
    return Ok(blocks_to_json(&self.text_edit_blocks));
}

// AFTER — keep active session alive on FAST-PATH
// (FULL-REBUILD path already resets it at line 162, so that case is unaffected)
if page_index == self.text_edit_page
    && self.text_edit_model_generation == generation
    && self.text_edit_model.is_some()
{
    // Do NOT clear active_text_edit — text_edit_open will reset it when the host
    // opens a specific block; clearing here creates a race with fire-and-forget commits.
    log::warn!("[text_edit_enter] FAST-PATH ...");
    return Ok(blocks_to_json(&self.text_edit_blocks));
}
```

**Tests to add** (`pdf-editor-rust-core/tests/`):
- `text_edit_enter_fast_path_preserves_active_session`: open a block, call `text_edit_enter` again
  on the same page/gen, assert `active_text_edit` is still `Some` with the same `block_id`.

---

## Fix 2 — Await `commitBlockEdit` in `onOverlayClick` (Vue)

**File:** `web-editor/src/components/AnnotationOverlay.vue`  
**Location:** `onOverlayClick`, line 1201

**Why:** `void commitBlockEdit()` fires the async commit without awaiting it. Any concurrent
async event handler (a block click, double-click) can interleave and call `reenterForPage()`,
which (before Fix 1) clears the WASM session before the commit reaches it.

**Change:**
```typescript
// BEFORE
function onOverlayClick(e: MouseEvent) {
  if (store.tool === 'edit-text') {
    if (editingBlock.value) {
      void commitBlockEdit()        // ← fire-and-forget
    } else {
      cancelBlockEdit()
    }
    return
  }
  // ...
}

// AFTER — make the handler async and await the commit
async function onOverlayClick(e: MouseEvent) {
  if (store.tool === 'edit-text') {
    if (editingBlock.value) {
      await commitBlockEdit()       // ← awaited, no race window
    } else {
      cancelBlockEdit()
    }
    return
  }
  // ...
}
```

---

## Fix 3 — Show diagnostic on any `committed:false` (Vue)

**File:** `web-editor/src/components/AnnotationOverlay.vue`  
**Location:** `commitBlockEdit` failure branch (~line 1088)

**Why:** When `committed:false` and `missing: ""`, no feedback is shown. The user sees a silent
revert with no explanation. Add a fallback notification.

**Change:**
```typescript
// BEFORE
cancelBlockEdit()
if (missing) {
  $q.notify({ type: 'warning', message: `Can't save — some characters aren't supported` })
}
if (missing && newText.trim()) {
  // replaceText fallback ...
}

// AFTER
cancelBlockEdit()
if (missing) {
  $q.notify({ type: 'warning', message: `Can't save — some characters aren't supported` })
  if (newText.trim()) {
    // replaceText fallback ...
  }
} else {
  // committed:false with no missing chars = session/encoding failure
  $q.notify({ type: 'warning', message: 'Edit could not be saved — please try again' })
}
```

---

## Fix 4 — Diagnose and fix the gen jump (Rust investigation)

**File:** `pdf-editor-rust-core/src/wasm/text_edit.rs` `flush_and_cache` + `keep_model_current`  
**File:** `pdf-editor-rust-core/src/wasm/editor.rs` `render_committed_block_tile` / `render_page`

**Why:** The writer pool gen jumps from 40 → 46 (+6) after two block deletions. This causes an
unexpected FULL-REBUILD that renumbers block IDs. `keep_model_current` was designed to prevent
this but only tracks +1 increments.

**Investigation steps:**

1. Add gen logging inside `flush_and_cache`:
```rust
fn flush_and_cache(&mut self, page_index: usize) -> Result<(), JsError> {
    let gen_before = self.editor.writer.generation();
    // ... existing flush ...
    let gen_after = self.editor.writer.generation();
    log::warn!("[flush_and_cache] gen {} → {}", gen_before, gen_after);
    // ...
}
```

2. Add gen logging in `commitRenderPage`-adjacent WASM paths (`render_committed_block_tile`,
   `cache_committed_streams`, `rebuild_edit_model_doc`) to isolate which call increments gen.

3. Once identified — if a render path is writing to the pool as a side effect, guard it so it
   only reads. If the pool write is necessary, call `keep_model_current` after it.

**This fix is exploratory** — exact change depends on what the logging reveals.

---

## Implementation Order

| Step | Fix | Effort | Risk |
|------|-----|--------|------|
| 1 | Fix 2 (await in onOverlayClick) | 1 line | Very low |
| 2 | Fix 3 (show warning on committed:false) | 5 lines | Very low |
| 3 | Fix 1 (don't clear active_text_edit on FAST-PATH) | 1 line + 1 test | Low |
| 4 | Fix 4 (gen jump investigation + fix) | Investigation | Medium |

Start with Steps 1–3 (all Vue/trivial Rust); they eliminate the race and the silent-failure UX.
Step 4 is the deeper Rust investigation — do it last after the first three are verified working.

---

## Verification Checklist

After each fix, run through this sequence:

- [ ] Delete 2 blocks → confirm FULL-REBUILD fires in console
- [ ] Edit a remaining block → type new text → click outside
- [ ] Console shows `[text_edit_commit] Tier-1 OK` (not `committed:false`)
- [ ] Canvas shows new text immediately
- [ ] Download/save PDF → reopen → new text persists
- [ ] Undo (Ctrl+Z) → text reverts to original → redo restores edit
- [ ] Edit same block twice in a row → both commits succeed
- [ ] `cargo fmt --check && cargo clippy -- -D warnings && cargo test`
- [ ] `cargo build --target wasm32-unknown-unknown`
