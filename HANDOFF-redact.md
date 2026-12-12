# HANDOFF — redaction fix, T4b (R-5) dừng giữa chừng

**Ngày:** 2026-12-13
**Spec:** [PLAN/redaction-fix-plan-2026-12-12.md](PLAN/redaction-fix-plan-2026-12-12.md),
mục "T4b — Phần còn sót lại ở cấp trang (R-5)" và "Mức test bắt buộc".

## Đã xong (trên `main` của submodule, đã review và chạy lại cổng kiểm tra)

| Task | Lỗi | Commit submodule |
|------|-----|------------------|
| T1 | R-1: chỉ ghi object còn được tham chiếu | `335367f` |
| T2 | R-2: xoá nội dung trong Form XObject | `6b1a34c` (tách module), `79995b6` |
| T3 | R-3: vị trí chữ và độ rộng glyph thật | `9612692` |
| T4 | R-4: annotation, form field, `/OBJR` | `3e3a6f7`, báo cáo `0359398` |

Báo cáo chi tiết từng task: `pdf-editor-rust-core/.doc/redact-fix-2026-12-12.md`.

## Đang dở: T4b

- Agent bị dừng theo yêu cầu của maintainer. Phần việc dở được commit nguyên trạng
  lên nhánh **`wip/redact-t4b`** của submodule, commit `dde97ed`, tách từ `0359398`.
- Trạng thái: **chưa review, chưa chạy cổng kiểm tra, không rõ test có xanh
  không.** Không merge thẳng vào `main`.
- File trong commit WIP:
  - Sửa: `src/editor/{mod,redact,redact_filter,redact_form}.rs`,
    `tests/common/mod.rs`.
  - Mới: `src/editor/redact_image.rs`, `tests/common/images.rs`,
    `tests/redact_images{,_edge,_page,_real}.rs`.

## Cách làm tiếp

1. Trong `pdf-editor-rust-core`: `git checkout wip/redact-t4b`, rồi
   `git rebase main` nếu `main` đã đi tiếp.
2. Đọc diff `git show dde97ed` và đối chiếu với spec T4b: phần nào xong, phần nào
   còn thiếu.
3. Chạy cổng kiểm tra; xem mục "Lệnh kiểm tra" bên dưới.
4. Hoàn thiện. Khi xong, gộp các commit WIP thành commit
   `fix(redact): drop images, thumbnails and piece info under redaction zones (R-5)`
   trên `main`. Sau đó bump con trỏ submodule ở repo cha và đánh dấu T4b là Done
   trong plan.

## Lệnh kiểm tra (chạy trong `pdf-editor-rust-core/`)

```bash
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo clippy --all-targets --features writer,crypto,forms,search,signatures,trust-roots -- -D warnings
cargo test --no-fail-fast
cargo test --no-fail-fast --features writer,crypto,forms,search,signatures,trust-roots
cargo build --target wasm32-unknown-unknown
cargo build --target wasm32-unknown-unknown --features wasm-no-js
```

Mốc tham chiếu ở `3e3a6f7` (T4): `cargo test` 695 passed; bản có feature
1561 passed, 0 failed, 6 ignored.

**Lưu ý về môi trường:**
- **Không build vào `/tmp`:** tmpfs gần đầy do scratchpad của phiên khác. Ghi
  output lớn vào `target/`.
- **Test chập chờn đã biết:** `tests/signatures.rs`
  `doc_timestamp_imprint_mismatch_fails_closed` lỗi khoảng 1 lần mỗi 20 lần chạy;
  xem D6 trong `PLAN/signatures-vn-verify-plan-2026-12-11.md`.
- **Có phiên khác đang làm phần license** trong submodule và trong `apps/key-server/`
  của repo cha. Không đụng tới file của họ.

## Việc còn lại sau T4b

- **T5 (người review làm):**
  - Chạy Playwright `packages/editor/e2e/tests/redact.spec.ts`.
  - Cập nhật `.fix_plan/known-limitations-2026-11-24.md`: U7, G3-2.
  - Cập nhật `CHANGELOG.md`.
  - Cập nhật dòng 2 trong `PLAN/mobile-vn-keyword-research-2026-12-11.md`.
- **Danh sách tồn đọng để đưa vào known-limitations:**
  - Che từng pixel cho ảnh scan (CCCD, sao kê).
  - Metadata, XMP, `/Info`, outlines, file đính kèm, `/Alt`, `/ActualText`.
  - `/XFA` datasets.
  - `/QuadPoints` và `/InkList`: engine mới chỉ xét `/Rect`.
  - Bố cục: chữ phía sau trên cùng dòng bị dịch trái khi một `Tj` bị xoá.
  - Form XObject chưa kế thừa trạng thái chữ từ trang.
  - Chữ dọc được xử lý như chữ ngang.
  - XObject thiếu `/Subtype`.
  - Hai chỗ đệ quy có thể tràn stack khi gặp file độc:
    `forms::reader::collect_fields` và `document::structure::parse_k_dict`.
  - Ba chỗ bộ trích xuất chữ lệch chuẩn (agent T3 báo): `Q` không khôi phục `Tc`,
    `Tf`, `Tz`; chỉ đọc `/Font` dạng dict trực tiếp; áp `Tw` cho mã 0x20 của font
    composite.
  - `document_editor.rs` đang 965 dòng, vượt giới hạn R4.
