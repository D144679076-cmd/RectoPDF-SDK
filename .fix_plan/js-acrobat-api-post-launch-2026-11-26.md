# API JavaScript kiểu Acrobat cho form — kế hoạch làm sau launch

**Ngày lập:** 2026-11-26
**Quyết định:** không làm trước launch; launch ghi rõ là giới hạn (xem `known-limitations-2026-11-24.md` mục JS1–JS8).
**Ước lượng:** 2–3 ngày, chia thành 4 task nhỏ chạy **nối tiếp** (cùng chạm `src/js/`, theo R15).
**Code nằm trong submodule** `pdf-editor-rust-core/` → commit trong submodule trước, rồi bump pointer ở repo cha (R16).

---

## 1. Hiện trạng (đã kiểm tra trên code ngày 2026-11-26)

Engine QuickJS chạy tốt cả native lẫn wasm (G4b, `f72ccdc`/`2a076a2`): số, `Date`, JSON, `app.alert` cho kết quả chính xác. Nhưng **lớp API PDF chỉ là stub**:

| Chỗ | Hiện trạng | Hậu quả với form thật |
|---|---|---|
| `src/js/pdf_api.rs` `BOOTSTRAP` | Không có hàm `AF*` nào (`AFNumber_Format`, `AFDate_FormatEx`, `AFSimple_Calculate`, …) | Script `AFNumber_Format(2,0,0,0,"",true);` ném `ReferenceError` → bị log warn và bỏ qua → ô không được định dạng |
| `util.printd` / `util.printx` | Trả về `""` | Script dùng chúng sẽ **xoá trắng** giá trị hiển thị |
| `util.printf`, `util.scand` | Không có | `ReferenceError` |
| `doc.getField(name)` | Trả object giả, `value` luôn `""`; chỉ ghi nhận `setValue()`, **không** ghi nhận `f.value = x` | Mọi script Calculate (cộng tổng các ô) đều ra sai/0 |
| `event.target` | Không có (chỉ có `event.target_name`) | Script viết kiểu Acrobat `event.target.name` lỗi |
| `event.willCommit`, `selStart`, `selEnd`, `changeEx`, `commitKey` | Không có | Keystroke script (`AFNumber_Keystroke`…) không chạy đúng |
| `collect_result` | Chỉ trả `value` khi **khác rỗng** | Script không thể xoá ô (đặt `event.value = ""`) |
| `build_event_js` / `js_str` | Chỉ escape `\` và `"` — **không** escape `\n`, `\r`, ký tự điều khiển | Giá trị ô nhiều dòng có xuống dòng → bootstrap `SyntaxError` → `run_action` trả lỗi (bug thật, thấy khi đọc code, chưa viết test tái hiện) |
| `src/js/actions.rs` | Không đọc `/Names /JavaScript` (script cấp document) | Form thật hay định nghĩa hàm helper ở đây → `ReferenceError` |
| Thứ tự tính `/AcroForm /CO` | Không có; `calculate` chỉ chạy khi host tự gọi cho từng ô | Không có dây chuyền tính lại khi một ô thay đổi |
| Kết quả `format` | Chỉ trả JSON cho host, **không** cập nhật appearance stream; không tách "giá trị hiển thị" với `/V` | Kể cả khi JS đúng, trang render vẫn hiện giá trị thô |
| `@pdf-core/sdk` (`packages/sdk/src`) và `pdf-ui-core` `FormLayer` | Không expose / không gọi `enable_javascript` / `run_field_action` | Người dùng npm chỉ dùng được qua wasm thô; UI không bao giờ chạy JS |

Test hiện có: 3 unit test trong `src/js/actions.rs`, `tests/js_actions_fixture.rs` (fixture `tests/fixtures/js_actions.pdf`, sinh bởi `scripts/gen_js_actions_fixture.py`), browser test `packages/sdk/e2e` (chromium/firefox/webkit). Không test nào chạm hàm `AF*`.

---

## 2. Các task (làm theo thứ tự)

### T1 — Sửa nền engine (≈0,5 ngày)

File: `src/js/pdf_api.rs`, `src/js/engine.rs`, `src/js/actions.rs`.

1. `js_str`: escape đầy đủ (`\n`, `\r`, `\t`, `\u0000–\u001f`, ` `, ` `, `</script>` không cần). Cách gọn: tự viết escape theo chuẩn JSON (không thêm dependency).
2. Nạp **giá trị thật** của các field vào context: trước khi chạy script, serialize snapshot `{name: value}` của AcroForm (đã có code đọc field trong module `forms`) thành một biến `__pdf_values`. `doc.getField(name)` trả object có getter/setter `value` (setter đẩy vào `__pdf_fields`), `valueAsString`, `name`, `type`, `display`, `readonly`, `required`. `getField` trả `null` khi không có field (giống Acrobat).
3. `event.target` = object của `doc.getField(target_name)`; thêm `willCommit`, `selStart`, `selEnd`, `changeEx`, `commitKey`, `fieldFull`. Mở rộng `JsEvent::FieldKeystroke` với `will_commit: bool`, `sel_start`, `sel_end` (**breaking** cho API Rust công khai → bump minor + `CHANGELOG.md`, R10).
4. `JsActionResult.value`: phân biệt "không đổi" và "đặt thành rỗng" (so sánh với giá trị ban đầu thay vì `!is_empty()`).
5. Script cấp document: đọc `/Root /Names /JavaScript` (name tree, có thể có `/Kids`) và eval chúng **trước** action script, mỗi lần tạo context.
6. Giới hạn chạy: đặt `Runtime::set_memory_limit` và interrupt handler (ví dụ dừng sau N ms / N lần kiểm tra), vì giờ ta chạy script từ file lạ thường xuyên hơn.

Test (R5, có cả happy-path và error-path):
- giá trị có `\n` / `"` / ` ` chạy không lỗi và trả đúng;
- `getField("a").value` đọc đúng giá trị thật; `getField("x")` → `null`;
- `f.value = 5` được ghi vào `modified_fields`;
- `event.value = ""` xoá được ô;
- hàm helper định nghĩa trong `/Names /JavaScript` gọi được từ field action;
- vòng lặp vô hạn bị ngắt, trả `Ok` kèm log warn, không treo.

### T2 — Thư viện `AF*` + `util.*` (≈1–1,5 ngày)

File mới: `src/js/aform.js` (nạp bằng `include_str!` vào `pdf_api.rs`). **Viết bằng JS thuần** để code chạy giống hệt nhau trên native và wasm và tránh phải viết binding Rust. Nếu file vượt 600 dòng thì tách ra `aform_number.js`, `aform_date.js`, `util.js` (R4).

Hàm cần có (theo Acrobat JavaScript API Reference, phần "AForm"):

| Nhóm | Hàm |
|---|---|
| Số | `AFNumber_Format(nDec, sepStyle, negStyle, currStyle, strCurrency, bCurrencyPrepend)`, `AFNumber_Keystroke(...)`; `sepStyle` 0–4 (`1,234.56` / `1234.56` / `1.234,56` / `1234,56` / `1'234.56`), `negStyle` 0–3 (dấu trừ / đỏ / ngoặc / đỏ+ngoặc: màu đỏ thì trả ra `event.target.textColor`, tạm ghi nhận rồi bỏ qua nếu chưa render được) |
| Phần trăm | `AFPercent_Format(nDec, sepStyle, bPercentPrepend)`, `AFPercent_Keystroke` |
| Ngày/giờ | `AFDate_FormatEx(cFormat)`, `AFDate_KeystrokeEx(cFormat)`, `AFDate_Format(idx)`, `AFDate_Keystroke(idx)` (bảng index cố định), `AFTime_Format(idx)`, `AFTime_Keystroke`, `AFTime_FormatEx`, `AFTime_KeystrokeEx` |
| Đặc biệt | `AFSpecial_Format(0–3)` (zip, zip+4, phone, SSN), `AFSpecial_Keystroke`, `AFSpecial_KeystrokeEx(mask)` |
| Tính toán / kiểm tra | `AFSimple_Calculate("SUM"/"AVG"/"PRD"/"MIN"/"MAX", fields)` (nhận mảng tên hoặc chuỗi phân cách bằng dấu phẩy, tên có thể là prefix của cây field), `AFRange_Validate(bGreaterThan, nGreaterThan, bLessThan, nLessThan)` |
| Helper | `AFMakeNumber`, `AFParseDateEx`, `AFMergeChange`, `AFExactMatch` |
| `util` | `printd(cFormat, oDate)` (`yyyy yy mmmm mmm mm m dddd ddd dd d HH H hh h MM M ss s tt t`, chuỗi trong `\`…), `printf(cFormat, …)` (`%d %f %s %x`, cờ `,0`–`,4`, `+`, ` `, `#`, độ rộng, độ chính xác), `printx(mask, value)` (`9 A X ? *`), `scand(cFormat, cDate)` |

Lưu ý:
- Keystroke khi `willCommit=false` chỉ kiểm tra ký tự hợp lệ; khi `willCommit=true` kiểm tra cả chuỗi. Khi từ chối thì đặt `event.rc=false`; `app.alert` thông báo lỗi giống Acrobat.
- `AFDate_*` dùng giờ địa phương. Trên wasm, `localtime_r` không có cờ DST (xem `.doc/wasm-js-actions-link-2026-11-26.md`), nên test ngày phải tránh mốc chuyển DST hoặc dùng UTC.
- **Tham khảo:** pdf.js `src/scripting_api/aform.js` + `util.js` (Apache-2.0). Nếu **port code** thì phải giữ notice Apache và thêm vào `ATTRIBUTION`/NOTICE. Crate đang dùng license Elastic-2.0: **hỏi maintainer trước khi port**. Nếu không port thì tự viết lại theo spec Acrobat và chỉ dùng pdf.js để đối chiếu kết quả.

Test: bảng test trong Rust (`tests/js_aform.rs`, `#![cfg(feature = "js-actions")]`). Mỗi hàm có ít nhất một ca đúng và một ca từ chối/sai, ví dụ:
- `AFNumber_Format(2,0,0,0,"$",true)` với `1234.5` → `$1,234.50`; với `-3` và `negStyle=2` → `($3.00)`; với `"abc"` → giữ nguyên/rỗng như Acrobat;
- `AFNumber_Keystroke` từ chối `"12a"` khi commit;
- `AFDate_FormatEx("dd/mm/yyyy")` với `"2024-02-29"` → `29/02/2024`; ngày `31/02/2024` → bị từ chối;
- `AFSimple_Calculate("SUM", ["a","b"])` với a=1,5, b=2 → `3.5`;
- `util.printd("mmmm d, yyyy", new Date(2024,0,5))` → `January 5, 2024`;
- `util.printf("%,0.2f", 1234567.891)` → `1,234,567.89`.

### T3 — Nối vào editor, SDK và UI (≈0,5–1 ngày)

1. **Thứ tự tính** (`src/js/actions.rs` hoặc file mới `src/js/calc.rs`): sau khi set value hoặc commit keystroke, chạy Calculate cho các field theo `/AcroForm /CO`, rồi Format cho các ô vừa đổi. Chống vòng lặp: mỗi field chỉ tính một lần trong một lượt.
2. **Giá trị hiển thị và `/V`:** Format **không** ghi đè `/V`. Thêm một đường tạo appearance stream (module `forms`) nhận chuỗi hiển thị riêng, để trang render ra `$1,234.50` trong khi `/V` vẫn là `1234.5`.
3. `WasmEditor`: thêm hàm commit tiện dụng (ví dụ `commit_field_value(name, value)` chạy Keystroke(willCommit) → Validate → set → Calculate → Format, trả JSON gồm alerts, rc và danh sách ô đã đổi). Giữ `run_field_action` để tương thích.
4. `packages/sdk/src`: expose `enableJavaScript()`, `commitFieldValue()`, `runFieldAction()` kèm type. Ở bản `sdk-no-js` thì ném lỗi rõ ràng.
5. `pdf-ui-core` `FormLayer` (+ React/Vue nếu dùng chung): có tuỳ chọn `javascript: true`. Khi blur/Enter thì gọi commit, hiện alerts, render lại các ô đã đổi.

### T4 — Fixture thật + e2e (≈0,5 ngày)

- Fixture thật: chọn 1–2 form chính phủ Mỹ (IRS/USCIS là public domain) có dùng `AFNumber_Format` / `AFDate_FormatEx` / `AFSimple_Calculate`. Đặt ở `tests/fixtures/forms-js/` kèm `ATTRIBUTION.md` (nguồn, URL, ngày tải, license) theo R21, và loại khỏi crate publish nếu file lớn.
- Fixture tự tạo: mở rộng `scripts/gen_js_actions_fixture.py` với form nhỏ gồm các ô qty, price, total (`AFSimple_Calculate`), ngày (`AFDate_FormatEx`), phần trăm, và một script trong `/Names /JavaScript`.
- Playwright (`packages/sdk/e2e` và/hoặc e2e của editor, R19, chỉ thao tác như người dùng): mở file bằng file picker, gõ `1234.5` vào ô số, nhấn Tab, kiểm tra ô hiện `$1,234.50` và ô tổng đổi theo. Sau đó lưu, mở lại file đã lưu, kiểm tra `/V` vẫn còn qua UI. Chạy trên cả 3 trình duyệt. Làm thêm một lượt khám phá thủ công theo `manual-checklist.md`; bug nào tìm được thì viết test tự động trước khi sửa.

---

## 3. Lệnh kiểm tra (chạy trong `pdf-editor-rust-core/`)

```bash
cargo fmt --check
cargo clippy -- -D warnings
cargo clippy --features render,ua,forms,signatures,search,crypto,trust-roots,js-actions -- -D warnings
cargo test
cargo test --features render,ua,forms,signatures,search,crypto,trust-roots,js-actions
cargo build --target wasm32-unknown-unknown
# wasm có JS: cần wasi sysroot (WASI_SYSROOT hoặc WASI_SDK, hoặc --sysroot= trong CFLAGS) — xem .doc/wasm-js-actions-link-2026-11-26.md
make wasm-sdk && make wasm-sdk-no-js && make check-size
# browser
cd ../packages/sdk/e2e && npx playwright test
```

`make check-size` có biên +5%: `aform.js` chỉ vài chục KB nên chắc vừa, nhưng vẫn phải đo lại và cập nhật `docs/guide/wasm-bundle-size.md` bằng số thật (R20).

## 4. Định nghĩa "xong"

- [ ] T1–T4 đã commit riêng từng phần, mỗi phần đều xanh (R16)
- [ ] Toàn bộ lệnh ở mục 3 xanh; reviewer tự chạy lại (R14)
- [ ] Fixture form thật hiển thị đúng số/ngày trên cả 3 trình duyệt
- [ ] Mục JS1–JS8 trong `known-limitations-2026-11-24.md` được đánh dấu đã xong (kèm commit hash), hoặc ghi rõ phần còn lại
- [ ] `CHANGELOG.md`: đổi kiểu `JsEvent`/`JsActionResult` là breaking → bump minor (R10, R22)
- [ ] Báo cáo `.doc/js-acrobat-api-<YYYY-MM-DD>.md` (R12)
- [ ] Docs: thay dòng giới hạn bằng hướng dẫn `enableJavaScript()` và danh sách hàm `AF*` đã hỗ trợ

## 5. Ngoài phạm vi (ghi lại để không bị lan rộng)

`app.response` hoặc dialog thật, `this.print`, `submitForm` qua mạng, `app.setTimeOut`/`setInterval` thật, Page open/close actions, XFA. Những phần này để lại thành giới hạn.
