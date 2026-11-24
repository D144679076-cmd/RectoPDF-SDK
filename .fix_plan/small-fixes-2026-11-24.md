# Plan — 4 lỗi nhỏ sau WS2/E1

**Ngày:** 2026-11-24 · **Nguồn:** `.fix_plan/known-limitations-2026-11-24.md` (E1-1, E1-7, R4, R7)
**Thực hiện:** 1 agent Sonnet, **sau khi agent E2 (search Free + text edit) xong**, vì F1 đụng `src/text/search.rs` mà Part A của E2 cũng sửa phần chặn license cho search. F2–F4 độc lập, làm trước F1 trong cùng agent.
**Luật:** commit sau mỗi mục; không push, không tag; không đụng `src/parser/jbig2/*`; không chạy `cargo fmt` không có `--check`.

---

## F1 — Search trả sai vị trí highlight (E1-1) · ~1–2 ngày

**Hiện trạng:** với `Unit_1.pdf`, một số kết quả search trả về hình chữ nhật cao bất thường, nên highlight lệch. `multipage.pdf` thì đúng.

**Hướng làm:**
1. **Tái hiện bằng test trước khi sửa:**
   - Viết integration test Rust (`tests/search_bounds.rs`) mở `Unit_1.pdf`, search các từ bị lệch, rồi so bbox với kết quả extract text theo từng glyph (`text/` module).
   - Làm thêm một bản trên MuPDF bằng `mutool draw -F stext` nếu có sẵn.
   - Mức chấp nhận: lệch ≤ 1 pt.
2. **Nghi vấn nguyên nhân** (kiểm tra lần lượt trong `src/text/search.rs` và chỗ tính bbox glyph):
   - Chiều cao glyph lấy từ font BBox hoặc ascent/descent sai, hoặc thiếu (Type3, hoặc font không có `/FontDescriptor`), nên rơi về giá trị mặc định quá lớn.
   - Không nhân với text matrix hoặc CTM khi chữ được scale hay xoay, hoặc khi `Tz`/`Ts` khác mặc định.
   - Gộp nhiều glyph thành một rect qua nhiều dòng (match vắt qua xuống dòng phải tách thành nhiều rect).
3. **Sửa:** dùng ascent/descent đã chuẩn hoá theo cỡ chữ cho chiều cao. Mỗi dòng trả một rect, giữ đúng thứ tự.
4. **Phía editor:** thêm một test Playwright search trên `Unit_1.pdf`, so ảnh chụp highlight với ảnh chuẩn, chỉ thao tác qua giao diện.
5. Viết report R12 `.doc/search-bounds-2026-11-xx.md`.

**Xong khi:** test Rust mới pass, toàn bộ test search cũ không đổi, Playwright pass trên 3 trình duyệt, gate Rust xanh.

## F2 — Job e2e trong CI sai đường dẫn (E1-7) · ~0,5 giờ

**Nguyên nhân đã xác nhận:**
- `.github/workflows/ci.yml` chạy bước build WASM với `working-directory: pdf-editor-rust-core` nhưng truyền `BINDGEN_EXTRA_CLANG_ARGS="-I e2e/toolchain/bindgen-include …"`.
- Thư mục đó thực ra nằm ở gốc repo (`./e2e/toolchain/bindgen-include`), nên từ trong submodule đường dẫn tương đối trỏ sai.

**Sửa:**
- Dùng đường dẫn tuyệt đối `-I $GITHUB_WORKSPACE/e2e/toolchain/bindgen-include`, giống bước publish mà E1 đã sửa.
- Rà các chỗ khác dùng `e2e/toolchain` trong cả 2 workflow và `e2e/run.sh`.
- Nếu `ci.yml` và `publish.yml` có lặp lại bước cài wasi-sdk thì tách thành composite action `.github/actions/setup-wasi/action.yml`, để sau này chỉ sửa một chỗ.

**Kiểm tra:**
- Chạy lại đúng lệnh build của job ở máy với biến môi trường giống CI (`make wasm-render-no-js` và `make wasm-sdk`).
- YAML parse được.
- Nếu có `act` thì chạy thử job.

## F3 — Một tag dùng chung cho crate 0.3.0 và npm 0.2.0 (R4) · ~1 giờ

**Hiện trạng:**
- `publish.yml` chạy khi có tag `v*`.
- Job npm kiểm tra tag khớp version của 6 package npm, còn job crate thì publish version nào đang ghi trong `Cargo.toml`.
- Hai bên đang lệch version, nên một tag không thể đúng cho cả hai.

**Sửa (khuyến nghị: tag riêng):**
- `crate-v0.3.0` chỉ chạy job `cargo publish`, và kiểm tra tag khớp `version` trong `pdf-editor-rust-core/Cargo.toml`.
- `npm-v0.2.0` chỉ chạy các job npm, và kiểm tra tag khớp cả 6 `package.json` (sdk, viewer, pdf-ui-core, editor, pdf-react, pdf-vue).
- Bỏ trigger `v*` chung để tránh publish nhầm.
- Mỗi job có `if: startsWith(github.ref_name, 'crate-v')` hoặc `'npm-v'`.
- Ghi quy trình release vào `docs/guide/releasing.md` và `CONTRIBUTING`/README của repo: bump version, cập nhật CHANGELOG, tạo tag.
- Tuỳ chọn thêm script `scripts/check-versions.mjs` để CI thường cũng kiểm tra 6 package npm cùng version.

**Kiểm tra:** YAML parse được; chạy giả lập logic so tag bằng bash với `GITHUB_REF_NAME` giả (đúng và sai version).

## F4 — Dependency `spin 0.9.8` bị yank (R7) · ~0,5 giờ

**Hiện trạng:**
- `spin 0.9.8` bị kéo vào qua chuỗi `rsa 0.9.10` → `num-bigint-dig` → `lazy_static`, và chỉ nằm trong **dev-dependencies** (dùng cho test).
- Không ảnh hưởng người dùng crate, nhưng `cargo audit`/crates.io sẽ cảnh báo.

**Sửa:**
1. Chạy `cargo update -p spin` (lên bản 0.9.x chưa bị yank, nếu `lazy_static` cho phép).
2. Nếu vẫn kẹt, chạy `cargo update -p lazy_static -p num-bigint-dig -p rsa` trong phạm vi semver hiện tại.
3. Nếu vẫn không được, ghi rõ là chỉ ảnh hưởng dev-dependency và thêm `cargo audit` vào CI với ignore có lý do (ghi ID advisory).

Thêm job `cargo audit` (hoặc `cargo deny check advisories`) vào `ci.yml` để bắt các lần sau.

**Kiểm tra:** chạy lại toàn bộ gate Rust (fmt check, clippy không feature và full combo, test không feature và full combo, build wasm32); `cargo publish --dry-run --allow-dirty`.

---

## Thứ tự & commit

1. F2 → `ci: absolute bindgen include path for wasi builds`
2. F3 → `ci: separate crate-v*/npm-v* release tags`
3. F4 → `chore(deps): drop yanked spin; add cargo audit to CI` (submodule `Cargo.lock` + bump ở repo cha)
4. F1 → `fix(search): per-line glyph-accurate match bounds` (submodule) + `test(editor): search highlight placement` (repo cha)

Sau khi xong, cập nhật trạng thái các mục E1-1, E1-7, R4, R7 trong `known-limitations-2026-11-24.md`.
