# Tagged-PDF Writer / PDF/UA Generation — Implementation Report

**Date:** 2026-11-15
**Scope:** `writer/tagged/` (build side) + `compliance/ua.rs` (validate side)

## What Was Implemented

### Feature flag
- `ua = ["writer"]` in `Cargo.toml` — tagged module is WASM-safe (pure object building, no new deps, R2 clean).

### Structure tree builder — `src/writer/tagged/tree.rs`
- `TagTree` arena: elements addressed by stable `ElemId(u32)`, so callers can append children incrementally while holding references.
- `StructElemData` (`/S`, `/T`, `/Lang`, `/Alt`, `/ActualText`, `/ID`, `/A`, `/K`) with `StructChild` variants: `Element` (nested), `Mcid` (marked-content ref), `ObjRef` (annotation/form-field ref → `/Type /OBJR`).
- `TagTree::write()` emits `StructTreeRoot` + all `StructElem`s + `ParentTree` number tree (§14.7.4.4 keying: page index → array of parent refs indexed by MCID; OBJR `/StructParent` value → single ref) + optional `/RoleMap`.
- Top-down ID allocation via `reserve_id` + `set_object` so `/P` is known to children.
- Strict error paths (R1/R7): dense-MCID enforcement (0..n-1 per page), duplicate-MCID detection, negative MCID, page-index OOB, duplicate `/StructParent`, empty structure elements.

### Attribute builders — `src/writer/tagged/attrs.rs`
- `layout_attrs` (Placement/BBox), `table_attrs` (Headers/Scope), `list_attrs` (ListNumber/Symbol).

### Marked content — `src/writer/content_builder.rs` (extended)
- `begin_marked_content` (`BMC`), `begin_marked_content_dict` (`BDC` with property dict), `begin_tagged(tag, mcid)` (`/Tag <</MCID n>> BDC`), `end_marked_content` (`EMC`), `marked_content_depth()`.
- Unbalanced `EMC` is suppressed with `log::warn!` instead of corrupting the stream (R9).

### Page tagging — `src/writer/page.rs` (extended)
- `set_struct_parents(idx)` writes `/StructParents` + `/Tabs /Structure`.

### High-level builder — `src/writer/tagged/document.rs`
- `TaggedDocument`: `new(lang)` (UA-1) / `new_ua2(lang)` (UA-2 → `EmitVersion::V2_0` + `pdfuaid:rev=2020`), `set_title`/`set_author`, `add_page`, `page_mut` (fonts/XObjects/raw drawing), `begin_tag`/`end_tag` (container `BMC`), `begin_content_item`/`end_content_item` (`BDC`+MCID binding), `tagged_text` convenience (leaf tag + content item + BT/Tf/Td/Tj/ET), `add_object_ref` (OBJR, returns the `/StructParent` value the caller must set), `tree()`/`tree_mut()` accessors, `add_role_mapping`.
- `finish()` fails closed on unbalanced tags/items, writes pages with `/StructParents = index`, the structure tree, PDF/UA XMP metadata stream, and catalog `/Lang`, `/MarkInfo /Marked true`, `/StructTreeRoot`, `/ViewerPreferences /DisplayDocTitle true`, `/Metadata`; Info dict carries `/Title`/`/Author`/`/Creator`.
- Enterprise license gate on construction (behind `crypto`, test builds bypassed — same pattern as PDF/A conversion).

### XMP — `src/compliance/xmp.rs` (extended)
- `build_pdfua_xmp(title, author, rev)`: `pdfuaid:part=1`, `rev` = 2014 (UA-1) or 2020 (UA-2), `dc:title` + `dc:creator`.

### Validation — `src/compliance/ua.rs`
- `validate_pdfua_1` / `validate_pdfua_2` → `Vec<PdfUaViolation>` (rule + description + obj_id, mirrors `PdfAViolation`).
- Checks: §4.1 PDF 2.0 header (UA-2 only), §5.1 `/Marked true`, §5.2 non-empty `/Lang`, §7.1 `/DisplayDocTitle true`, §7.3 non-empty XMP `dc:title`, §5.3 `/StructTreeRoot` present, §5.1 role-map targets standard roles, §7.4 `Figure` elements need `/Alt` or `/ActualText` (reuses the read-side `parse_struct_tree` walker — round-trip validated).

### Fixtures + integration tests
- `examples/generate_tagged_fixtures.rs` (required-features = ua) → `tests/fixtures/tagged_minimal.pdf`, `tagged_figure_alt.pdf`, `tagged_ua2.pdf` — each self-validates clean at generation time.
- `tests/tagged_ua.rs`: UA-1/UA-2 validation, structure-tree round trip via the reader parser, `/StructParents`/`/Tabs` on pages, marked-content operator counts in the decoded content stream, `/Alt` round trip.

## Design Decisions
- **Arena over owned tree**: owned-nesting would invalidate `ElemId` handles on every insert; the arena lets `TaggedDocument` patch elements (e.g. attach `/Alt` after tagging) without borrows escaping.
- **Dense-MCID enforcement at `TagTree::write`**: the `ParentTree` array is MCID-indexed, so gaps would produce null entries; fail closed instead (matches the Matterhorn "every MCID must be mapped" expectation).
- **BMC container + BDC content-item model**: `begin_tag` emits `BMC` (no MCID) and `begin_content_item` emits the MCID-carrying `BDC`, mirroring Acrobat's output and keeping container elements (Sect/Div) and leaf elements uniform. Nested content items are rejected.
- **OBJR `/StructParent` = pages.count + counter**: guarantees no collision with page indices; enforced by rejecting `add_page` after the first object reference.
- **No retro-tagging**: existing PDFs are not re-tagged via incremental update (content-stream rewriting) — deferred, per plan decision.
- **Validation is ungated** (parser-only deps, like PDF/A validators); only generation sits behind the `ua`/Enterprise gate.

## Test Coverage
- Unit (tree): root default, child allocation, missing-parent error, MCR dict contents, page-count/MCID/duplicate/dense errors, empty-element error, RoleMap emission, OBJR ParentTree keying.
- Unit (attrs): minimal/full forms of all three builders.
- Unit (content builder): BMC/EMC pairing, BDC MCID emission, suppressed orphan EMC, depth tracking, parse-back via the content interpreter.
- Unit (page): `/StructParents` + `/Tabs` present when tagged, absent otherwise.
- Unit (document): empty `/Lang` rejected, page OOB, content item without tag, nested item rejected, `end_tag` without open tag / wrong page, `finish` with open tag / zero pages, `add_page` after object ref, full UA-1 + UA-2 round trips (validate clean), catalog entries, multi-page page-local MCIDs, Figure without/with `/Alt` → §7.4 fires/passes.
- Unit (validator): clean structural fixture (built via `PdfWriter` for valid xref offsets) passes all checks except §7.3 (no metadata), unmarked document fails 5.1/5.2/5.3/7.1/7.3, UA-2 rejects PDF 1.7.
- Integration (`tests/tagged_ua.rs`): 6 tests over the three committed fixtures.

## Known Limitations / Follow-up
- No retro-tagging of untagged PDFs (planned later phase; needs content-stream re-writing).
- Full PDF/UA conformance includes items a structural checker cannot verify (alt-text quality, logical reading order, tag-tree completeness vs. real content, artifact marking) — validator covers the machine-checkable subset.
- Table model (`TR/TH/TD` + `/Attributes` Headers/Scope) is supported at the attribute level but has no table-specific convenience API yet (M6).
- `xref` streams (PDF 2.0 cross-reference streams) — writer still emits classic tables; acceptable for UA-2 conformance scope but noted for a future Phase E follow-up.
- Pre-existing, unrelated: 4 `fonts::predefined` cmap tests fail on the clean baseline too; default-feature `cargo test` fails to compile ungated examples (`generate_pdf2_fixtures`) — also pre-existing.
