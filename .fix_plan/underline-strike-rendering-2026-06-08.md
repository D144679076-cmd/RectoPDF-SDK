# Fix: Underline / Strikethrough Rendering After Commit — Detailed Implementation Plan

**Date:** 2026-06-08
**Target implementer:** Sonnet (mechanical edits — every anchor below is exact)
**Crate:** `pdf-core` (`pdf-editor-rust-core/`)

---

## 0. Problem Statement

Applying underline (or strikethrough) to text and committing produces three failures:

1. **(commit render)** Decoration is cached incorrectly after commit — `cache_committed_streams` bails when `/Contents` is an array, so neither the text stream nor the decoration stream lands in `committed_bytes`.
2. **(live tile on reopen)** After closing and reopening the block in the same edit-mode session, the live editor tile shows no decoration.
3. **(strikethrough)** Same as (2) for `strike`.

### Why it happens (verified against source)

**Commit flow:**
- `text_edit_commit` (line ~527) → `commit_block_runs_impl` (line ~799) computes `pending_decorations` and patches `model.session` ops **in place** (text only, no decoration ops).
- `flush_and_cache` (line ~1336):
  1. `commit_edit_session` → `/Contents` collapses to a single `Reference(text_id)`.
  2. `pending_decorations` non-empty → `begin_edit_page` + `layer.commit` appends a decoration stream → `/Contents` becomes `Array[text_id, deco_id]`.
  3. `cache_committed_streams(page_index)` runs **last**, sees the array (line ~1452 branch), logs `"CANNOT preload patched concat…"`, and `continue`s — so `committed_bytes` is **never** updated with `text_id` or `deco_id`.

**Reopen flow:**
- `text_edit_open` (line ~182) seeds the engine with `CharStyle::from_block_styled(fs, bold, italic)` — `underline` is always `false` (line ~213).
- `preview_run_plan` (line ~2068) computes `plain = true` because the single run matches the seed style (line ~2089), and returns `None`.
- `text_edit_render_block` (line ~1710) then falls into the plain path, rendering `stream0.ops` — which carries the patched **text** but **not** the decoration `re/f` ops (those live in the separate appended stream, not in `model.session`). → no decoration in the live tile.

> Note: after a `text_edit_enter` FULL-REBUILD the decoration **does** show, because the rebuilt session's `stream0.ops` is the decoded concatenation of the whole `/Contents` array (text + deco). The bug is specific to **reopen within the same session** (no rebuild between commit and reopen).

---

## 1. Files To Change

| # | File | Change |
|---|------|--------|
| A | `src/editor/text_edit_engine.rs` | Add `apply_style_runs` method + unit test |
| B | `src/wasm/editor.rs` | Add `committed_style_runs` field + initializer |
| C | `src/wasm/text_edit.rs` | Fix `flush_and_cache`; add `cache_deco_stream`; capture runs in `commit_block_runs_impl`; restore runs in `text_edit_open`; refresh doc after is_formatted commit; clear cache in `text_edit_enter` (rebuild) + `text_edit_exit` |

---

## 2. Edit A — `src/editor/text_edit_engine.rs`

### A1. Add `apply_style_runs` method

Insert immediately **after** the `style_runs` method (which ends around line 326, just before the `/// Resolved style of the current selection…` doc comment for `active_style`).

Anchor — find:
```rust
            runs.push(StyleRun {
                start,
                end: i,
                style: self.styles[start].clone(),
            });
        }
        runs
    }

    /// Resolved style of the current selection (or the pending typing style when
```

Replace with (insert the new method between `runs` and the `active_style` doc comment):
```rust
            runs.push(StyleRun {
                start,
                end: i,
                style: self.styles[start].clone(),
            });
        }
        runs
    }

    /// Overwrite the per-character styles from a run sequence, then resync the
    /// typing style from the caret. Used to restore a block's committed
    /// formatting (e.g. underline/strike) when it is reopened within the same
    /// edit session — the seed style alone carries only intrinsic bold/italic,
    /// so without this a committed decoration would not preview live on reopen.
    ///
    /// Runs are clamped to the current buffer length; runs past the end are
    /// ignored (the buffer is authoritative for length).
    pub fn apply_style_runs(&mut self, runs: &[StyleRun]) {
        for run in runs {
            let end = run.end.min(self.styles.len());
            for i in run.start..end {
                self.styles[i] = run.style.clone();
            }
        }
        self.refresh_typing_style();
        self.debug_assert_lens();
    }

    /// Resolved style of the current selection (or the pending typing style when
```

> `refresh_typing_style` (line ~418) and `debug_assert_lens` (line ~431) are existing private methods — no new helpers needed. `StyleRun` and `CharStyle` are already in scope in this file.

### A2. Add a unit test

In the `#[cfg(test)] mod tests` block (starts line ~443), append a test at the end of the module (before its closing `}`):
```rust
    #[test]
    fn apply_style_runs_restores_underline() {
        let mut e = TextEditEngine::new_styled("abc", CharStyle::from_block(12.0));
        // No underline initially.
        assert!(e.style_runs().iter().all(|r| !r.style.underline));
        // Build a run sequence with underline=true across the whole buffer.
        let mut style = CharStyle::from_block(12.0);
        style.underline = true;
        let runs = vec![StyleRun { start: 0, end: 3, style }];
        e.apply_style_runs(&runs);
        assert!(e.style_runs().iter().all(|r| r.style.underline));
    }
```

---

## 3. Edit B — `src/wasm/editor.rs`

### B1. Add the field to `WasmEditor`

Anchor — the struct ends with `pending_decorations` (line ~67). Find:
```rust
    /// Underline/strikethrough rects queued by `commit_block_runs_impl` and drawn
    /// in `flush_and_cache` AFTER `commit_edit_session` rewrites `/Contents` to a
    /// single reference. Drawing them before would leave them in a separate layer
    /// that the single-ref rewrite silently clobbers.
    pub(crate) pending_decorations: Vec<crate::editor::DecoRect>,
}
```

Replace with:
```rust
    /// Underline/strikethrough rects queued by `commit_block_runs_impl` and drawn
    /// in `flush_and_cache` AFTER `commit_edit_session` rewrites `/Contents` to a
    /// single reference. Drawing them before would leave them in a separate layer
    /// that the single-ref rewrite silently clobbers.
    pub(crate) pending_decorations: Vec<crate::editor::DecoRect>,
    /// Committed per-char style runs, keyed by block id. Captured by
    /// `commit_block_runs_impl` so `text_edit_open` can restore decoration state
    /// (underline/strike) when a block is reopened **within the same session**
    /// (before any FULL-REBUILD merges the decoration stream into the model).
    /// Cleared on FULL-REBUILD (block ids renumber + deco is then in the model)
    /// and on `text_edit_exit`.
    pub(crate) committed_style_runs:
        std::collections::HashMap<usize, Vec<crate::editor::StyleRun>>,
}
```

### B2. Initialize the field in `WasmEditor::open`

Anchor — find (line ~92):
```rust
            watermarked: false,
            pending_decorations: Vec::new(),
        })
    }
```

Replace with:
```rust
            watermarked: false,
            pending_decorations: Vec::new(),
            committed_style_runs: std::collections::HashMap::new(),
        })
    }
```

> ⚠️ There is a **second** constructor: `WasmEditor::open_with_password` (line ~101, behind `#[cfg(feature = "crypto")]`). It must also initialize the field. Locate its `Ok(WasmEditor { … })` literal and add `committed_style_runs: std::collections::HashMap::new(),` alongside `pending_decorations: Vec::new(),`. Search the file for **every** `pending_decorations: Vec::new(),` and add the new field next to each occurrence (`rg "pending_decorations: Vec::new" src/wasm/editor.rs`).

---

## 4. Edit C — `src/wasm/text_edit.rs`

### C1. Capture committed runs in `commit_block_runs_impl`

Anchor — the very end of the function (line ~1089). Find:
```rust
        commit_block_runs(&mut self.editor, model, page_index, block_id, &run_ops)
            .map_err(|e| JsError::new(&e.to_string()))?;
        // Stash decorations for flush_and_cache to draw AFTER commit_edit_session
        // rewrites /Contents to a single reference. Drawing them here would add
        // them to an appended layer that the single-ref rewrite then clobbers.
        self.pending_decorations = decorations;
        Ok(true)
    }
```

Replace with:
```rust
        commit_block_runs(&mut self.editor, model, page_index, block_id, &run_ops)
            .map_err(|e| JsError::new(&e.to_string()))?;
        // Stash decorations for flush_and_cache to draw AFTER commit_edit_session
        // rewrites /Contents to a single reference. Drawing them here would add
        // them to an appended layer that the single-ref rewrite then clobbers.
        self.pending_decorations = decorations;
        // Capture the committed run styles so a same-session reopen of this block
        // restores its decoration state (the deco stream isn't in the model until
        // a FULL-REBUILD). Collect into an owned Vec first to avoid holding an
        // immutable borrow of `active_text_edit` across the mutable map insert.
        let committed_runs = self
            .active_text_edit
            .as_ref()
            .filter(|a| a.block_id == block_id)
            .map(|a| a.engine.style_runs());
        if let Some(runs) = committed_runs {
            self.committed_style_runs.insert(block_id, runs);
        }
        Ok(true)
    }
```

### C2. Fix `flush_and_cache` — cache both streams in the right order

Anchor — find the decoration-drawing block + trailing cache call (lines ~1362–1387):
```rust
            if !self.pending_decorations.is_empty() {
                let decos = std::mem::take(&mut self.pending_decorations);
                let mut layer =
                    crate::editor::page_editor::begin_edit_page(&self.editor, page_index)
                        .map_err(|e| JsError::new(&e.to_string()))?;
                for d in &decos {
                    layer
                        .builder
                        .save()
                        .set_fill_rgb(d.color[0], d.color[1], d.color[2])
                        .rect(d.x, d.y, d.width, d.height)
                        .fill()
                        .restore();
                }
                layer
                    .commit(&mut self.editor)
                    .map_err(|e| JsError::new(&e.to_string()))?;
            }
        }
        // Now /Contents is a single reference → this caches the patched bytes.
        self.cache_committed_streams(page_index);
        Ok(())
    }
```

Replace with:
```rust
            // Cache the text stream NOW, while /Contents is still a single
            // reference (commit_edit_session just collapsed it). Drawing the
            // decoration layer below turns /Contents into an array, which
            // cache_committed_streams cannot preload at a single id.
            self.cache_committed_streams(page_index);

            if !self.pending_decorations.is_empty() {
                let decos = std::mem::take(&mut self.pending_decorations);
                let mut layer =
                    crate::editor::page_editor::begin_edit_page(&self.editor, page_index)
                        .map_err(|e| JsError::new(&e.to_string()))?;
                for d in &decos {
                    layer
                        .builder
                        .save()
                        .set_fill_rgb(d.color[0], d.color[1], d.color[2])
                        .rect(d.x, d.y, d.width, d.height)
                        .fill()
                        .restore();
                }
                layer
                    .commit(&mut self.editor)
                    .map_err(|e| JsError::new(&e.to_string()))?;
                // Cache the appended decoration stream too, so renders preload it
                // (instead of re-inflating) and the next rebuild sees it.
                self.cache_deco_stream(page_index, &decos);
            }
        } else {
            // Not dirty (no text change) but a render may still need the cache.
            self.cache_committed_streams(page_index);
        }
        Ok(())
    }
```

> Behaviour note: the original code called `cache_committed_streams` unconditionally at the end. The new code calls it inside the `if dirty` branch (text stream, before deco) and once in the `else` branch — covering both paths. `std::mem::take` empties `pending_decorations` into `decos`; we pass `&decos` to `cache_deco_stream` before it is dropped.

### C3. Add `cache_deco_stream` method

Insert immediately **after** the closing `}` of `cache_committed_streams`. That method ends near line ~1505 with:
```rust
            self.committed_bytes.insert(stream_id, raw.clone());
```
…followed (a few lines later) by its closing `}`. Locate the **end** of `cache_committed_streams` (the `}` that closes the `pub(crate) fn cache_committed_streams`) and insert this new method right after it:
```rust
    /// Cache the just-appended decoration stream's uncompressed bytes.
    ///
    /// After `flush_and_cache` draws underline/strike rects, `/Contents` is an
    /// `Array[text_id, deco_id]`. `cache_committed_streams` skips arrays, so the
    /// decoration stream would otherwise never be preloaded. This reads the LAST
    /// reference in the array (the freshly appended deco stream) and caches the
    /// serialized decoration ops under its id, matching the bytes the renderer
    /// will decode.
    fn cache_deco_stream(&mut self, page_index: usize, decos: &[crate::editor::DecoRect]) {
        use crate::parser::objects::PdfObject;
        let Ok((page_id, _)) = self.editor.get_page_dict(page_index) else {
            log::warn!("[cache_deco_stream] get_page_dict failed page={}", page_index);
            return;
        };
        let deco_id = match self.editor.get_object(page_id) {
            Ok(PdfObject::Dictionary(dict)) => match dict.get("Contents") {
                Some(PdfObject::Array(items)) => match items.last() {
                    Some(PdfObject::Reference(id, _)) => *id,
                    other => {
                        log::warn!("[cache_deco_stream] last /Contents item not a ref: {other:?}");
                        return;
                    }
                },
                other => {
                    log::warn!("[cache_deco_stream] /Contents not an array: {other:?}");
                    return;
                }
            },
            other => {
                log::warn!("[cache_deco_stream] page object not a dict: {other:?}");
                return;
            }
        };
        let ops = crate::editor::build_decoration_ops(decos);
        let raw = crate::editor::text_editor::serialize_operations(&ops);
        log::warn!("[cache_deco_stream] cached deco id={} bytes={}", deco_id, raw.len());
        self.committed_bytes.insert(deco_id, raw);
    }
```

> Verify the exact method signatures used here against the file: `self.editor.get_page_dict(page_index) -> Result<(u32, _)>` and `self.editor.get_object(id) -> Result<PdfObject>` are already used inside `cache_committed_streams` (lines ~1432 and ~1440) — reuse the identical call shapes. `build_decoration_ops` is re-exported from `crate::editor` (used in `text_edit_render_block` line ~1838). `serialize_operations` lives at `crate::editor::text_editor::serialize_operations` (used in `cache_committed_streams`).

### C4. Restore committed runs in `text_edit_open`

Anchor — the end of the function (lines ~222–241). Find:
```rust
        self.active_text_edit = Some(ActiveTextEdit {
            block_id,
            engine: TextEditEngine::new_styled(&block.text, seed),
            metrics,
            render_metrics,
            x: block.x,
            y: block.y,
            font_size: block.font_size,
            scale_x: block.scale_x,
            frame_ids: block.frame_ids.clone(),
            preview_fonts: std::collections::HashMap::new(),
            block_font_name: block.font_name.clone(),
            display_font: block.display_font.clone(),
            orig_bold: block.bold,
            orig_italic: block.italic,
            preview_metrics: std::collections::HashMap::new(),
        });
        true
    }
```

Replace with:
```rust
        self.active_text_edit = Some(ActiveTextEdit {
            block_id,
            engine: TextEditEngine::new_styled(&block.text, seed),
            metrics,
            render_metrics,
            x: block.x,
            y: block.y,
            font_size: block.font_size,
            scale_x: block.scale_x,
            frame_ids: block.frame_ids.clone(),
            preview_fonts: std::collections::HashMap::new(),
            block_font_name: block.font_name.clone(),
            display_font: block.display_font.clone(),
            orig_bold: block.bold,
            orig_italic: block.italic,
            preview_metrics: std::collections::HashMap::new(),
        });
        // Restore committed formatting (underline/strike) captured at the last
        // commit of this block, so a same-session reopen previews the decoration
        // live. Only applies when char count matches (the runs were captured for
        // the committed text); a mismatch means the text changed underneath, so
        // we fall back to the seed style rather than misapply runs.
        if let Some(runs) = self.committed_style_runs.get(&block_id).cloned() {
            if let Some(a) = self.active_text_edit.as_mut() {
                let buf_len = a.engine.text().chars().count();
                let runs_cover = runs.last().map(|r| r.end).unwrap_or(0);
                if runs_cover == buf_len {
                    a.engine.apply_style_runs(&runs);
                } else {
                    log::warn!(
                        "[text_edit_open] skip style restore block_id={} runs_cover={} buf_len={}",
                        block_id, runs_cover, buf_len
                    );
                }
            }
        }
        true
    }
```

### C5. Refresh the edit-model doc after an is_formatted commit

Anchor — in `text_edit_commit`, the `is_formatted` success branch (lines ~607–618). Find:
```rust
        if is_formatted {
            match self.commit_block_runs_impl(page_index, block_id, font_size) {
                Ok(true) => {
                    self.flush_and_cache(page_index)?;
                    if let Some(b) = self.text_edit_blocks.iter_mut().find(|b| b.id == block_id) {
                        b.text = text.clone();
                    }
                    log::warn!(
                        "[text_edit_commit] multi-run OK block_id={} text={:?}",
                        block_id,
                        text
                    );
                    return Ok(r#"{"committed":true,"missing":""}"#.to_owned());
                }
```

Replace with:
```rust
        if is_formatted {
            match self.commit_block_runs_impl(page_index, block_id, font_size) {
                Ok(true) => {
                    self.flush_and_cache(page_index)?;
                    // Refresh the preview doc so immediate renders read the
                    // committed text + decoration (with the now-cached deco bytes
                    // preloaded). Do NOT advance text_edit_model_generation: a
                    // multi-run commit changes op counts, so the next
                    // text_edit_enter must FULL-REBUILD (renumber blocks).
                    self.rebuild_edit_model_doc()?;
                    if let Some(b) = self.text_edit_blocks.iter_mut().find(|b| b.id == block_id) {
                        b.text = text.clone();
                    }
                    log::warn!(
                        "[text_edit_commit] multi-run OK block_id={} text={:?}",
                        block_id,
                        text
                    );
                    return Ok(r#"{"committed":true,"missing":""}"#.to_owned());
                }
```

### C6. Clear `committed_style_runs` on FULL-REBUILD

Anchor — in `text_edit_enter`, the FULL-REBUILD tail (line ~161). Find:
```rust
        let model = build_text_model(self.text_edit_doc(), page_index)
            .map_err(|e| JsError::new(&e.to_string()))?;
        let json = blocks_to_json(&model.blocks);
        self.text_edit_blocks = model.blocks.clone();
```

Replace with:
```rust
        let model = build_text_model(self.text_edit_doc(), page_index)
            .map_err(|e| JsError::new(&e.to_string()))?;
        let json = blocks_to_json(&model.blocks);
        self.text_edit_blocks = model.blocks.clone();
        // Block ids are renumbered by the rebuild and the decoration stream is now
        // merged into the model's stream0, so the per-block style cache (keyed by
        // the OLD ids) is both stale and unnecessary — drop it.
        self.committed_style_runs.clear();
```

> This sits **after** the FAST-PATH early `return` (line ~114), so it only runs on FULL-REBUILD. Do not add a clear in the fast path — same ids, model unchanged, cache still valid.

### C7. Clear `committed_style_runs` on `text_edit_exit`

Anchor — find (lines ~1310–1314):
```rust
        self.text_edit_model = None;
        self.text_edit_blocks = Vec::new();
        self.text_edit_model_generation = 0;
        self.edit_model_doc = None;
```

Replace with:
```rust
        self.text_edit_model = None;
        self.text_edit_blocks = Vec::new();
        self.text_edit_model_generation = 0;
        self.edit_model_doc = None;
        self.committed_style_runs.clear();
```

---

## 5. Why This Fixes All Three Issues

| Issue | Mechanism |
|-------|-----------|
| (1) commit-render caching | `flush_and_cache` now caches the **text** stream while `/Contents` is a single ref (C2), then `cache_deco_stream` caches the **decoration** stream after the array forms (C2+C3). `render_committed_block_tile` / `rebuild_edit_model_doc` preload both → correct, fast render. |
| (2) live tile on reopen | `text_edit_open` restores committed runs (C4) → engine has `underline=true` → `preview_run_plan` is no longer "plain" → returns a plan with `decorations` → `text_edit_render_block` appends `build_decoration_ops` → decoration previews live. |
| (3) strikethrough | Identical path — `StyleRun.style.strike` is carried by the same run restore + the same `decorations` logic in `preview_run_plan` (line ~2199). |
| (toolbar state) | Restored runs also fix `text_edit_state` / `active_style` reporting `underline=true` on reopen. |

---

## 6. Risk / Edge Cases

- **Text changed before reopen:** C4 guards with `runs_cover == buf_len`; on mismatch it skips restore (falls back to seed). Prevents misapplying stale runs.
- **`mem::take` on `pending_decorations`:** unchanged semantics; `decos` is consumed by both the draw loop and `cache_deco_stream` before being dropped (passed by `&`).
- **Generation not advanced after is_formatted commit (C5):** intentional — forces FULL-REBUILD next `text_edit_enter`, which is required because op counts changed. Matches existing behavior (the is_formatted path already did not call `keep_model_current`).
- **`get_object`/`get_page_dict` signatures:** mirror the exact calls already in `cache_committed_streams`; if either returns a different shape than assumed, copy the pattern from that function verbatim.
- **WASM build:** no new deps; all APIs already used elsewhere in these files.

---

## 7. Verification (run from `pdf-editor-rust-core/`)

```bash
rtk cargo fmt --check
rtk cargo clippy -- -D warnings
rtk cargo test
rtk cargo build --target wasm32-unknown-unknown
```

New unit test to confirm green: `apply_style_runs_restores_underline` (Edit A2).

### Manual smoke test (web-editor)
1. Open a PDF, click text block "Vietnam: Banking System".
2. Select all → Underline → live tile shows underline.
3. Commit → page tile shows underline immediately.
4. Click away → page shows underline (overlay gone).
5. Reopen the block → **live tile shows underline; toolbar shows underline ON** (this is the regression being fixed).
6. Toggle underline off → commit → underline removed.
7. Repeat 2–6 for Strikethrough.
8. Change page and back (FULL-REBUILD) → underline still visible.

---

## 8. Implementation Report (R12)

After implementing, write `.doc/fix-underline-rendering-2026-06-08.md` using the project's report format (What Was Implemented / Design Decisions / Test Coverage / Known Limitations).

### Known limitation to record
The committed-style-run restore (C4) only covers **same-session reopen before a FULL-REBUILD**. After a rebuild, decoration correctness relies on the decoration stream being concatenated into `stream0.ops` (existing behavior). If a future change stops concatenating array `/Contents` in `build_edit_session`, the rebuild path would need its own decoration-restore.
