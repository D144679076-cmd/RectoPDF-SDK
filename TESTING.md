# Testing Guide — PDF Core & Web Editor

**Last updated:** 2026-06-16  
**Covers:** All completed phases + upcoming phases (Phase 1, Phase 2, SDK Phase 0, FE Phase 0)

---

## Quick Reference

```bash
# Run all Rust unit + integration tests
cargo test --all-features

# Run WASM build check
cargo build --target wasm32-unknown-unknown --features wasm

# Lint + format check
cargo fmt --check && cargo clippy -- -D warnings

# SDK tests
cd packages/sdk && npm test

# Web editor tests (Vitest)
cd web-editor && npm test

# ── UI E2E pipeline (Playwright + CDP, agent-friendly) ────────────────────
# One command: WASM build (if stale) → deps → Playwright → Markdown report
cd e2e && ./run.sh

# Variants
./run.sh tests/search.spec.ts        # single spec
E2E_BROWSER=firefox ./run.sh         # other browser
E2E_SKIP_WASM=1 ./run.sh             # skip WASM rebuild check
npx playwright test --ui             # interactive debugging
node scripts/make-report.mjs         # regenerate report from last JSON run
```

The pipeline writes `.doc/e2e-report-<date>.md` (pass/fail matrix + failure
details + artifact paths). Playwright drives Chromium over CDP; the web-editor
dev server is started automatically on port 9000.

**Toolchain notes (wasm32 build with rquickjs):** the `wasm` feature includes
`js-actions` → QuickJS C sources need a C sysroot. `e2e/run.sh` installs
wasi-sdk 34.0 to `~/.local/share/` if missing and exports the required
`CC`/`CFLAGS`/`BINDGEN_EXTRA_CLANG_ARGS` env. bindgen drops all function
declarations under `--target=wasm32-unknown-unknown`, so it runs with
`--target=i386-pc-linux-gnu` (same ILP32 layout) + a stub stdio.h in
`e2e/toolchain/bindgen-include/` — see comments in `run.sh` and `ci.yml`.

---

## Fixtures

All integration tests require fixture PDFs in `pdf-editor-rust-core/tests/fixtures/`.

| File | Purpose | How to create |
|------|---------|---------------|
| `minimal.pdf` | 1 page, no content | Manually crafted (checked in) |
| `multipage.pdf` | 3 pages with text streams | Manually crafted (checked in) |
| `with_stream.pdf` | 1 page, FlateDecode stream | Manually crafted (checked in) |
| `encrypted_aes256.pdf` | AES-256 encrypted, password=`test` | `qpdf --encrypt test test 256 -- minimal.pdf encrypted_aes256.pdf` |
| `form_fields.pdf` | AcroForm with text, checkbox, combo | `python3 -c "import fpdf; ..."` or use existing fixture |
| `multipage.pdf` | Used by search, page-split, bookmarks | Checked in |

---

## Phase 1 — Demo Sprint

### Phase 1-A: AES-256 Decryption

**Feature gate:** `--features crypto`

**Create fixture:**
```bash
cd pdf-editor-rust-core
qpdf --encrypt test test 256 -- tests/fixtures/minimal.pdf tests/fixtures/encrypted_aes256.pdf
```

**Run tests:**
```bash
cargo test --features crypto -- aes256
```

**Tests to verify:**

| Test | File | Checks |
|------|------|--------|
| `aes256_encrypted_pdf_opens_with_password` | `tests/real_pdf.rs` | Opens successfully, page count = 1 |
| `aes256_encrypted_pdf_wrong_password_fails` | `tests/real_pdf.rs` | Returns `Err` on wrong password |

**Manual check:**
1. Open `encrypted_aes256.pdf` in web editor
2. Password dialog appears
3. Enter `test` → document loads
4. Enter wrong password → error shown

---

### Phase 1-B: Full Text Search

**Feature gate:** none (built into default)

**Run tests:**
```bash
cargo test -- search
```

**Tests to verify:**

| Test | File | Checks |
|------|------|--------|
| `search_finds_text_on_correct_page` | `src/text/search.rs` (unit) | `search_document(&doc, "Page 2", true)` → result on page index 1 |
| `search_case_insensitive` | `src/text/search.rs` (unit) | `"page 2"` matches with `case_sensitive=false` |
| `search_no_match_returns_empty` | `src/text/search.rs` (unit) | `"xyznotfound"` → empty vec |
| `search_returns_bbox_coordinates` | `src/text/search.rs` (unit) | Each result has non-zero `rect` |

**WASM check:**
```bash
cargo build --target wasm32-unknown-unknown --features wasm
```

**Manual check (web editor):**
1. Open multipage PDF
2. Press Ctrl+F
3. Type word present in document → matches highlighted
4. Navigate with Enter/Shift+Enter

---

### Phase 1-C: Form Filling (Read + Write)

**Feature gate:** `--features forms`

**Run tests:**
```bash
cargo test --features forms -- form
```

**Tests to verify:**

| Test | File | Checks |
|------|------|--------|
| `read_form_fields_text_and_checkbox` | `tests/forms.rs` | Reads field names, types, values |
| `set_text_field_updates_value` | `tests/forms.rs` | Write → re-parse → value matches |
| `set_checkbox_updates_appearance` | `tests/forms.rs` | `/AS` name changes to `Yes` / `Off` |
| `set_combo_or_list_validates_options` | `tests/forms.rs` | Out-of-option value → `Err` |
| `read_form_empty_doc_returns_empty` | `tests/forms.rs` | No `/AcroForm` → empty `Vec` |

**WASM check:**
```bash
cargo build --target wasm32-unknown-unknown --features wasm,forms
```

**Manual check:**
1. Open PDF with form fields
2. Click text field → type → value updates
3. Click checkbox → toggles
4. Save → reopen → values preserved

---

### Phase 1-D: Annotation Flatten

**Feature gate:** `--features writer`

**Run tests:**
```bash
cargo test --features writer -- annotation_flatten
```

**Tests to verify:**

| Test | File | Checks |
|------|------|--------|
| `flatten_freetext_annotation` | `tests/write_edit.rs` | Content stream contains text op after flatten |
| `flatten_removes_annot_from_dict` | `tests/write_edit.rs` | `/Annots` array empty after flatten |
| `flatten_preserves_page_count` | `tests/write_edit.rs` | Page count unchanged |
| `flatten_all_types` | `tests/write_edit.rs` | Stamp, Ink, Highlight, Square, Circle each flatten |

**WASM check:**
```bash
cargo build --target wasm32-unknown-unknown --features wasm
```

---

### Phase 1-E: Page Split / Extract

**Feature gate:** `--features writer`

**Run tests:**
```bash
cargo test --features writer -- extract_pages
```

**Tests to verify:**

| Test | File | Checks |
|------|------|--------|
| `extract_single_page` | `tests/merge_redact.rs` | Result doc has 1 page |
| `extract_page_range` | `tests/merge_redact.rs` | `[1..=2]` from 3-page doc → 2 pages |
| `extract_invalid_range_fails` | `tests/merge_redact.rs` | Out-of-bounds index → `Err` |
| `extracted_pdf_valid_header` | `tests/merge_redact.rs` | Output starts with `%PDF-` |

**WASM check:**
```bash
cargo build --target wasm32-unknown-unknown --features wasm
```

---

### Phase 1-F: Licensing

**Feature gate:** `--features crypto`  
**Build setup:** none for `cargo test` (the self dev-dependency enables `license-test-key`, i.e. the TEST public key, and tests sign with the TEST private key in `pdf-editor-rust-core/tests/fixtures/license/`). Dev/e2e WASM needs `make wasm-sdk-no-js LICENSE_TEST=1`.
```bash
cargo test --features crypto -- license
node scripts/check-license-artifact.mjs pkg/pdf_core_bg.wasm --test-build --package-list   # after `make wasm-sdk-no-js LICENSE_TEST=1`; use --release for shipped builds
```

**Tests to verify:**

| Test | File | Checks |
|------|------|--------|
| `sign_verify_round_trip` | `src/license/tests.rs` | Ed25519-signed key decodes to the issued tier/licensee |
| `flipping_any_single_bit_in_any_byte_is_rejected` | `src/license/tests.rs` | Any header/payload/signature bit flip is rejected |
| `v1_key_gets_clear_error_and_is_never_accepted` | `src/license/tests.rs` | Old 105-byte key: "v1 ... request a new key" |
| `expired_key_is_rejected_and_future_key_accepted` | `src/license/tests.rs` | Expiry semantics |
| `domain_locked_key_accepts_listed_hosts_only` | `src/license/tests.rs` | Exact/wildcard host matching |
| `parse_payload_*` | `src/license/format.rs` | Error paths of the payload parser |
| `license.spec.ts` | `packages/editor/e2e/tests` | Real-UI: valid key works; wrong-domain/expired/v1/bad-signature banners |

**WASM check:**
```bash
cargo build --target wasm32-unknown-unknown --features wasm,crypto
```

---

## Phase 2 — Production v1

### Phase 2-A: Missing Annotation Types

**Feature gate:** `--features writer`

**Run tests:**
```bash
cargo test --features writer -- annotation
```

**Tests to verify:**

| Test | File | Checks |
|------|------|--------|
| `stamp_annotation_roundtrip` | `tests/write_edit.rs` | Add stamp → save → re-parse → stamp present |
| `polygon_annotation_has_vertices` | `tests/write_edit.rs` | `/Vertices` array length correct |
| `polyline_annotation_roundtrip` | `tests/write_edit.rs` | Open/closed polyline |
| `file_attachment_annotation` | `tests/write_edit.rs` | `/FS` entry present |
| `caret_annotation_roundtrip` | `tests/write_edit.rs` | Caret with `/Sy` key |
| `all_annotation_types_have_ap` | `tests/write_edit.rs` | `/AP /N` stream present on each type |

---

### Phase 2-B: Digital Signatures

**Feature gate:** `--features signatures`

**Setup (generate test keys):**
```bash
openssl genrsa -out tests/fixtures/test_key.pem 2048
openssl req -new -x509 -key tests/fixtures/test_key.pem \
  -out tests/fixtures/test_cert.pem -days 365 -subj "/CN=Test"
openssl pkcs8 -topk8 -nocrypt -in tests/fixtures/test_key.pem \
  -outform DER -out tests/fixtures/test_key.der
openssl x509 -in tests/fixtures/test_cert.pem -outform DER \
  -out tests/fixtures/test_cert.der
```

**Run tests:**
```bash
cargo test --features signatures -- sign
```

**Tests to verify:**

| Test | File | Checks |
|------|------|--------|
| `sign_and_verify_round_trip` | `tests/signatures.rs` | Sign → verify → `SignatureStatus::Valid` |
| `tampered_signature_invalid` | `tests/signatures.rs` | Flip one byte in content → `Invalid` |
| `verify_no_signature_returns_empty` | `tests/signatures.rs` | Unsigned PDF → empty `Vec` |
| `sign_creates_sig_field` | `tests/signatures.rs` | `/Sig` field in `/AcroForm` |
| `sign_byterange_covers_all_content` | `tests/signatures.rs` | `/ByteRange` surrounds `/Contents` |
| `verify_certificate_issuer_extracted` | `tests/signatures.rs` | `cert_subject` == `"Test"` |

**WASM check:**
```bash
cargo build --target wasm32-unknown-unknown --features wasm,signatures
```

**Manual check (web editor):**
1. Open unsigned PDF → signature panel shows "Not signed"
2. Click "Sign" → provide key → save
3. Reopen → signature shows "Valid"
4. Modify signed PDF in hex editor → reopen → "Invalid"

---

### Phase 2-C: FDF/XFDF Import + Export

**Feature gate:** `--features forms`

**Run tests:**
```bash
cargo test --features forms -- fdf
```

**Tests to verify:**

| Test | File | Checks |
|------|------|--------|
| `export_fdf_contains_header` | `tests/forms.rs` | Output starts with `%FDF-1.2` |
| `export_xfdf_well_formed` | `tests/forms.rs` | Contains `<xfdf` and `</xfdf>` |
| `import_fdf_fills_fields` | `tests/forms.rs` | Import FDF → `read_form_fields` returns correct values |
| `import_xfdf_fills_fields` | `tests/forms.rs` | Same for XFDF |
| `round_trip_fdf` | `tests/forms.rs` | Export → import → values identical |

---

### Phase 2-D: Bookmarks Write

**Feature gate:** `--features writer`

**Run tests:**
```bash
cargo test --features writer -- outline
```

**Tests to verify:**

| Test | File | Checks |
|------|------|--------|
| `set_outline_creates_bookmarks` | `tests/write_edit.rs` | 2 chapters → `/Outlines` present |
| `nested_outline_entries` | `tests/write_edit.rs` | Section 2.1 nested under Chapter 2 |
| `outline_roundtrip` | `tests/write_edit.rs` | Write → re-parse → same titles and page refs |
| `clear_outline` | `tests/write_edit.rs` | Empty `vec![]` → no `/Outlines` entry |

---

## SDK Phase 0 — JS/TS Wrapper

**Location:** `packages/sdk/`

**Run tests:**
```bash
cd packages/sdk
npm test
# or
npx vitest run
```

**Tests to verify:**

| Test | File | Checks |
|------|------|--------|
| `PdfDocument.open returns document` | `src/__tests__/document.test.ts` | Opens minimal.pdf → page count correct |
| `PdfDocument.getMetadata returns typed object` | `src/__tests__/document.test.ts` | No manual JSON.parse needed |
| `PdfDocument.getOutline returns nested items` | `src/__tests__/document.test.ts` | Array of `OutlineItem` |
| `PdfEditor wraps editor lifecycle` | `src/__tests__/editor.test.ts` | `commitEdit` → `getBytes()` non-empty |
| `PdfRenderer renders page to canvas` | `src/__tests__/renderer.test.ts` | Canvas pixel data non-zero |
| `DisposableDocument frees WASM memory` | `src/__tests__/memory.test.ts` | `using` block → `.free()` called |
| `TypedPdfError has errorCode` | `src/__tests__/errors.test.ts` | Wrong password → `WrongPasswordError` |

**Type-check:**
```bash
cd packages/sdk
npx tsc --noEmit
```

---

## FE Phase 0 — Component Library

**Locations:** `packages/pdf-react/`, `packages/pdf-vue/`, `packages/pdf-ui-core/`

**Run tests:**
```bash
cd packages/pdf-ui-core && npm test
cd packages/pdf-react && npm test
cd packages/pdf-vue && npm test
```

**Tests to verify:**

### pdf-ui-core

| Test | File | Checks |
|------|------|--------|
| `ptToPx converts correctly at 96dpi` | `src/__tests__/coords.test.ts` | 72pt → 96px |
| `fitToContainer returns scale` | `src/__tests__/layout.test.ts` | Scale ≤ 1 for large page |
| `renderToCanvas does not throw` | `src/__tests__/canvas.test.ts` | No exception on mock doc |

### pdf-react

| Test | File | Checks |
|------|------|--------|
| `PdfPage renders canvas` | `src/__tests__/PdfPage.test.tsx` | `<canvas>` in DOM |
| `PdfViewer renders pages` | `src/__tests__/PdfViewer.test.tsx` | Correct page count rendered |
| `usePdfDocument returns doc` | `src/__tests__/usePdfDocument.test.ts` | Hook resolves with page count |
| `PdfSearchPanel shows results` | `src/__tests__/PdfSearchPanel.test.tsx` | Result list visible on query |

### pdf-vue

Same coverage as React, in Vue composable / SFC format.

**Manual check (Storybook or demo app):**
```bash
cd packages/pdf-react
npm run storybook
```
1. `PdfViewer` renders pages with zoom
2. `PdfThumbnails` sidebar shows page previews
3. `PdfSearchPanel` find bar highlights matches
4. `AnnotationLayer` overlays annotations
5. `FormLayer` shows fillable inputs

---

## Phase 3 — Competitive v2

### Phase 3-A: Regex Search

**Feature gate:** `--features search`  
**Tier gate:** Pro  
**Prerequisite:** Phase 1-B (full-text search) complete

**Run tests:**
```bash
cargo test --features search -- regex
```

**Tests to verify:**

| Test | File | Checks |
|------|------|--------|
| `regex_finds_pattern` | `src/text/search.rs` (unit) | `r"Page\s+\d+"` matches 3 times in multipage.pdf |
| `invalid_regex_returns_error` | `src/text/search.rs` (unit) | `r"[invalid"` → `Err` |
| `regex_case_insensitive` | `src/text/search.rs` (unit) | `r"page"` with `case_sensitive=false` matches |
| `regex_returns_bounding_boxes` | `src/text/search.rs` (unit) | Each result has non-zero `bounds` |
| `regex_no_match_returns_empty` | `src/text/search.rs` (unit) | `r"xyznotfound"` → empty vec |

**WASM check:**
```bash
cargo build --target wasm32-unknown-unknown --features wasm,search
```

**Manual check (web editor):**
1. Open Ctrl+F → toggle "Regex" mode
2. Type `\d{4}-\d{2}-\d{2}` → date pattern matches highlighted
3. Invalid pattern → error shown in UI, no crash

---

### Phase 3-B: Watermark API

**Feature gate:** `--features writer`  
**Tier gate:** Pro

**Run tests:**
```bash
cargo test --features writer -- watermark
```

**Tests to verify:**

| Test | File | Checks |
|------|------|--------|
| `add_text_watermark_produces_parseable_pdf` | `tests/write_edit.rs` | Save → `PdfDocument::parse` succeeds |
| `add_watermark_all_pages_applies_to_each_page` | `tests/write_edit.rs` | 3-page doc → page count still 3 after watermark |
| `add_image_watermark_parseable` | `tests/write_edit.rs` | Image watermark → save → re-parse ok |
| `watermark_repeat_tile` | `tests/write_edit.rs` | `repeat=true` → content stream longer than single |
| `watermark_default_options_work` | `tests/write_edit.rs` | `TextWatermark::default()` → no panic |

**WASM check:**
```bash
cargo build --target wasm32-unknown-unknown --features wasm
```

**Manual check:**
1. Open PDF → click "Watermark" toolbar button
2. Enter text "CONFIDENTIAL" → preview shows diagonal text
3. Toggle repeat → tiles across all pages
4. Save → reopen in external viewer → watermark visible

---

### Phase 3-C: Form Flatten

**Feature gate:** `--features forms`  
**Tier gate:** Pro  
**Prerequisite:** Phase 1-C (form filling) + Phase 1-D (annotation flatten) complete

**Fixture needed:** `tests/fixtures/form.pdf` — PDF with AcroForm fields

**Run tests:**
```bash
cargo test --features forms -- flatten_form
```

**Tests to verify:**

| Test | File | Checks |
|------|------|--------|
| `flatten_form_removes_widget_annotations` | `tests/forms.rs` | No `Subtype=Widget` in `/Annots` after flatten |
| `flattened_form_is_parseable` | `tests/forms.rs` | `PdfDocument::parse(saved)` succeeds |
| `flatten_text_field_value_visible` | `tests/forms.rs` | Content stream contains field value text |
| `flatten_checkbox_checked_shows_mark` | `tests/forms.rs` | Checked checkbox → path drawing ops in content |
| `flatten_removes_fields_from_acroform` | `tests/forms.rs` | `/AcroForm /Fields` empty after flatten all |

**WASM check:**
```bash
cargo build --target wasm32-unknown-unknown --features wasm,forms
```

**Manual check:**
1. Open PDF with form fields → fill text field → flatten
2. Resulting PDF shows values as static text (not editable)
3. Adobe Reader / browser shows same static content

---

### Phase 3-D: JavaScript Actions Engine

**Feature gate:** `--features js-actions`  
**Tier gate:** Enterprise  
**Note:** ~4–6 month effort; QuickJS adds ~0.79 MB raw to the WASM (7.21 MB vs 6.42 MB, measured 2026-11-26)

**Run tests:**
```bash
cargo test --features js-actions -- js_engine
```

**Tests to verify:**

| Test | File | Checks |
|------|------|--------|
| `js_engine_evaluates_simple_script` | `src/js/engine.rs` (unit) | `event.rc = true` → `result.rc == true` |
| `js_keystroke_can_reject_value` | `src/js/engine.rs` (unit) | Non-numeric input → script sets `event.rc = false` |
| `js_alert_captured_in_result` | `src/js/engine.rs` (unit) | `app.alert("msg")` → `result.alerts == ["msg"]` |
| `js_field_modify_propagates` | `src/js/engine.rs` (unit) | Script sets `doc.getField("x").value = "y"` → in `result.modified_fields` |
| `js_doc_open_action_runs` | `tests/js_integration.rs` | PDF with `/OpenAction /JS` → scripts execute on `enable_javascript()` |

**WASM check:**
```bash
cargo build --target wasm32-unknown-unknown --features wasm,js-actions
```

---

### Phase 3-E: REST Server API

**Feature gate:** `--features server` (native only — no WASM)  
**Tier gate:** Enterprise (Bearer token)  
**Requires:** `axum-test` crate for integration tests

**Build server:**
```bash
cargo build --features server --bin pdf-server
```

**Run tests:**
```bash
cargo test --features server -- server_
```

**Tests to verify:**

| Test | File | Checks |
|------|------|--------|
| `server_health_check` | `tests/server.rs` | `GET /api/v1/health` → 200 `{status:"ok"}` |
| `server_extract_text_from_multipage` | `tests/server.rs` | POST multipage.pdf → 3 pages in response |
| `server_merge_two_pdfs` | `tests/server.rs` | POST 2 PDFs → merged PDF page count = sum |
| `server_split_returns_subset` | `tests/server.rs` | POST 3-page, `?start=0&end=1` → 2-page PDF |
| `server_missing_auth_returns_401` | `tests/server.rs` | No `Authorization` header → 401 |
| `server_invalid_license_returns_401` | `tests/server.rs` | Bad key → 401 |
| `server_invalid_pdf_returns_422` | `tests/server.rs` | Garbage bytes → 422 |
| `server_watermark_endpoint` | `tests/server.rs` | POST PDF + JSON wm → valid PDF response |
| `server_flatten_annotations_endpoint` | `tests/server.rs` | POST PDF → annotations removed |
| `server_export_fdf_endpoint` | `tests/server.rs` | POST form PDF → FDF starts with `%FDF-1.2` |

**Manual curl test:**
```bash
# Start server
PDF_CORE_LICENSE=<enterprise_key> cargo run --features server --bin pdf-server

# Health check
curl http://localhost:3000/api/v1/health

# Extract text
curl -X POST http://localhost:3000/api/v1/extract-text \
  -H "X-API-Key: $LICENSE_KEY" \
  --data-binary @tests/fixtures/multipage.pdf

# Merge
curl -X POST http://localhost:3000/api/v1/merge \
  -H "X-API-Key: $LICENSE_KEY" \
  -F "files=@tests/fixtures/minimal.pdf" \
  -F "files=@tests/fixtures/multipage.pdf" \
  -o merged.pdf
```

---

## Full Verification Matrix

Run this before every release:

```bash
cd pdf-editor-rust-core

# 1. Format
cargo fmt --check

# 2. Lint
cargo clippy -- -D warnings

# 3. All tests, all features
cargo test --all-features

# 4. WASM build
cargo build --target wasm32-unknown-unknown --features wasm

# 5. WASM build with signatures
cargo build --target wasm32-unknown-unknown --features wasm,signatures

# 6. SDK tests
cd ../packages/sdk && npm test && npx tsc --noEmit

# 7. Component library tests
cd ../packages/pdf-ui-core && npm test
cd ../packages/pdf-react && npm test
cd ../packages/pdf-vue && npm test

# 8. Web editor tests
cd ../../web-editor && npm test
```

---

## Adding New Test Fixtures

1. Drop `.pdf` into `pdf-editor-rust-core/tests/fixtures/`
2. Run `cargo test --test real_pdf` — auto-discovery picks it up
3. For assertions, add a named test in `tests/real_pdf.rs`:

```rust
#[test]
fn my_pdf_has_three_pages() {
    let doc = load_fixture("my.pdf");
    assert_eq!(doc.page_count().unwrap(), 3);
}
```

---

## CI Commands (GitHub Actions / CI pipeline)

```yaml
- name: Rust checks
  run: |
    cargo fmt --check
    cargo clippy -- -D warnings
    cargo test --all-features
    cargo build --target wasm32-unknown-unknown --features wasm

- name: SDK checks
  run: |
    cd packages/sdk && npm ci && npm test && npx tsc --noEmit

- name: Component library
  run: |
    cd packages/pdf-ui-core && npm ci && npm test
    cd packages/pdf-react && npm ci && npm test
    cd packages/pdf-vue && npm ci && npm test
```
