# Che thông tin vĩnh viễn: kế hoạch sửa (2026-12-12)

**Mục tiêu:** khi engine báo đã che, chữ bị che **không còn tồn tại ở bất kỳ đâu
trong file xuất ra**: không còn trong stream thô, không còn trong stream đã nén,
không còn trong object stream, Form XObject hay annotation. Đây là điều kiện để
quảng cáo dòng 2 trong
[mobile-vn-keyword-research-2026-12-11.md](mobile-vn-keyword-research-2026-12-11.md)
(R20).

**Phạm vi code:** `pdf-editor-rust-core/src/editor/redact*.rs` và một module mới
trong `src/editor/`. Không đụng tới `document_editor.rs`: file đó đã 952 dòng,
vượt giới hạn R4.

**Ngoài phạm vi (để lại làm sau, ghi vào known-limitations):**
- Metadata (XMP, `/Info`), bookmarks (`/Outlines`), file đính kèm, cây cấu trúc
  (`/ActualText`, `/Alt`) và JavaScript.
- Che từng glyph. Hiện engine bỏ cả lệnh `Tj`/`TJ` nếu chạm vùng che (che thừa,
  theo hướng an toàn).
- Che từng pixel trong ảnh. Hiện ảnh chạm vùng che bị bỏ cả ảnh.

## Lỗi đã kiểm chứng (2026-12-11)

Kiểm chứng bằng chương trình thử ngoài repo; cách tái hiện nằm trong từng task.

| ID | Lỗi | Vị trí |
|----|-----|--------|
| R-1 | `apply_redactions` gọi `save_new`, mà `save_new` ghi **mọi** object trong xref + writer pool. Vì vậy content stream gốc (chứa chữ bị che) vẫn được ghi ra file, dù trang không còn tham chiếu tới nó. Object `/Redact` annotation cũng còn lại. | [redact.rs:116](../pdf-editor-rust-core/src/editor/redact.rs), [document_editor.rs:478](../pdf-editor-rust-core/src/editor/document_editor.rs) |
| R-2 | Lệnh `Do` chỉ xét ô đơn vị 1×1 dưới CTM. Form XObject vẽ bằng CTM đơn vị nằm ở (0,0)-(1,1), nên chữ bên trong **không bị xoá**, chỉ bị ô đen phủ lên. | [redact.rs:339](../pdf-editor-rust-core/src/editor/redact.rs) |
| R-3 | Text matrix không tiến sau `Tj`/`TJ`; `'` và `"` không chạy `T*`; không dùng `Tc`, `Tw`, `Tz`, `TJ` kerning hay độ rộng glyph thật của font. Ô bao chữ có thể sai chỗ, dẫn tới **che thiếu**. | [redact.rs:323](../pdf-editor-rust-core/src/editor/redact.rs), [redact_bbox.rs](../pdf-editor-rust-core/src/editor/redact_bbox.rs) |
| R-4 | Engine chỉ bỏ `/Redact` annotation. Các annotation khác nằm trong vùng che (FreeText, ghi chú, widget form chứa số CCCD) vẫn còn trong file. Giao diện editor có tự xoá markup annotation, nhưng người dùng SDK và REST thì không được bảo vệ. | [redact.rs:370](../pdf-editor-rust-core/src/editor/redact.rs), [packages/editor/src/redact/controller.ts:264](../packages/editor/src/redact/controller.ts) |

Test hiện có không bắt được các lỗi trên:
- `tests/merge_redact.rs` chỉ kiểm tra file parse được và số trang.
- `e2e/tests/redact.spec.ts` chỉ kiểm tra qua ô tìm kiếm.

## Quy tắc chung (mọi task)

- **R23:** viết test tái hiện → thấy test fail → sửa → thấy test pass. Test và bản
  sửa vào cùng một commit; tên test hoặc comment trỏ về ID lỗi (R-1…R-4) trong
  file này.
- **Test tại tầng engine** (lỗi nằm ở engine): dùng byte tự dựng, và ít nhất một
  test với fixture thật có sẵn trong `tests/fixtures/` (R6, R21).
- **Helper dùng chung cho test**, nằm ở `tests/common/` hoặc trong module test:
  `assert_absent(bytes, needle)` — kiểm tra file gốc **và** mọi stream sau khi
  giải nén Flate (kể cả `/ObjStm`) đều không chứa `needle`.
- **Trong code thư viện:** không `unwrap`/`expect` (R1); dùng `log::debug!`, không
  `println!` (R9); hàm public có `///` (R11); không file nào quá 800 dòng, tách
  file từ 600 dòng (R4). Riêng `redact.rs` đã 779 dòng, **tách file trước khi
  thêm code**.
- **Cổng kiểm tra** (chạy trong `pdf-editor-rust-core/`):
  ```bash
  cargo fmt --check
  cargo clippy --all-targets -- -D warnings
  cargo clippy --all-targets --features writer,crypto,forms,search,signatures,trust-roots -- -D warnings
  cargo test
  cargo test --features writer,crypto,forms,search,signatures,trust-roots
  cargo build --target wasm32-unknown-unknown
  ```
- **Không build vào `/tmp`.** Đó là tmpfs 3.9 GB và đã đầy một lần. Dùng
  `target/` mặc định của crate.
- **Commit:** commit trong submodule `pdf-editor-rust-core` trước, kiểu
  `fix(redact): …`, chỉ stage đúng file mình sửa (R16). Sau đó ở repo cha commit
  bump con trỏ submodule cùng file này (nếu có cập nhật trạng thái). Không push
  (R13). Không `cargo fmt` nếu thiếu `--check`. Không đụng file người khác chưa
  commit (R18).
- **Báo cáo:** mỗi task thêm một mục vào
  `pdf-editor-rust-core/.doc/redact-fix-2026-12-12.md` theo mẫu R12, và đánh dấu
  task trong bảng dưới là Done kèm hash commit.
- **Nếu dừng giữa chừng:** viết `HANDOFF-redact.md` ở thư mục gốc repo (R17).

## Các task (chạy tuần tự, mỗi task một agent)

| Task | Lỗi | Trạng thái |
|------|-----|-----------|
| T1 | R-1 | Done: submodule `335367f` |
| T2 | R-2 | Done: submodule `79995b6` (refactor tách module: `6b1a34c`) |
| T3 | R-3 | Done: submodule `9612692` |
| T4 | R-4 | Done: submodule `3e3a6f7` |
| T4b | R-5 | Dừng giữa chừng 2026-12-13: WIP chưa review trên nhánh submodule `wip/redact-t4b` (`dde97ed`); xem `HANDOFF-redact.md` |
| T5 | Tổng kết | Chưa làm |

### Mức test bắt buộc cho mọi task (maintainer yêu cầu 2026-12-12)

T1 là mẫu: 20 test tích hợp + 10 unit test. Báo cáo ghi rõ test nào fail trước
khi sửa (chạy lại bản cũ với `--no-fail-fast`). Mỗi task T2–T4 phải có:

1. **Hai cách kiểm** chữ bị che: `tests/common::assert_absent` (byte gốc và mọi
   stream đã giải nén) **và** trích xuất chữ của trang không còn chứa nó. Kiểm cả
   dạng ASCII lẫn dạng hex `<…>`.
2. **Kiểm phần được giữ:** chữ, ảnh và annotation ngoài vùng che vẫn còn nguyên
   (so sánh text trích xuất trước/sau); các trang khác không đổi; số trang không
   đổi; file mở lại được.
3. **Ít nhất một fixture thật** trong `tests/fixtures/` (ghi `ATTRIBUTION.md`
   nếu thêm file mới).
4. **Đường lỗi:** dữ liệu độc hoặc hỏng (tham chiếu treo, vòng lặp, lồng quá sâu,
   toán hạng sai kiểu) → trả `Err` hoặc bỏ qua có `log::warn!`, không panic, không
   treo.
5. **Không hồi quy:** toàn bộ test T1 và `tests/text_edit_coords.rs` vẫn xanh.
6. **Test đột biến (mutation):** tắt thử phần sửa chính một lần, xác nhận ít nhất
   một test fail; ghi kết quả vào báo cáo.

### T1 — Chỉ ghi object còn được tham chiếu (R-1)

- Thêm module mới (ví dụ `src/editor/reachable.rs`) với hàm tính tập object id
  đi tới được từ trailer: `/Root`, `/Info` và mọi tham chiếu lồng nhau trong
  dict, array và stream dict. Dùng hàng đợi lặp, **không đệ quy** (file độc có
  thể lồng rất sâu hoặc có vòng lặp).
- Redaction chỉ ghi các object đi tới được. Cách thực hiện tuỳ agent, ví dụ thêm
  biến thể `save_new` có lọc. Nhưng hành vi `save_new` cũ cho các tính năng khác
  **không được đổi** (giảm rủi ro).
- Object trong writer pool (bản thay thế) phải được ưu tiên hơn bản gốc khi duyệt.
- `/Encrypt` được xử lý riêng như hiện nay; không được làm hỏng nhánh mã hoá lại
  (re-encrypt).
- Bỏ được container `/ObjStm` và `/XRef` cũ: writer tự viết lại xref.
- **Test:**
  - (a) Byte tự dựng `BT /F1 12 Tf 72 700 Td (CCCD 001099012345) Tj ET`, che cả
    dòng → `assert_absent(out, b"001099012345")`. Test này fail trước khi sửa.
  - (b) Một fixture thật có object stream hoặc xref stream (tìm trong
    `tests/fixtures/`): che một từ trên trang 1 → từ đó vắng mặt, file mở lại
    được, số trang không đổi.
  - (c) File đã mã hoá (`encrypted_aes256.pdf`, mật khẩu `test`) vẫn che và mở
    lại được.
  - (d) Dict có vòng tham chiếu không làm treo.
- Ghi vào báo cáo: số object bị bỏ (đo bằng `log::debug!`).

### T2 — Che bên trong Form XObject (R-2)

- Khi gặp `Do` trỏ tới XObject `/Subtype /Form`, tính ô bao trong không gian
  trang = `/BBox` × `/Matrix` × CTM. Nếu ô này không chạm vùng che thì giữ
  nguyên. Nếu chạm, viết lại content của form bằng cùng bộ lọc: CTM ban đầu
  = `/Matrix` × CTM hiện tại, so với vùng che trong không gian trang.
- Form XObject có thể dùng chung cho nhiều trang hoặc nhiều chỗ, nên **tạo bản
  sao mới** (object id mới) cho chỗ bị che. Cập nhật `/Resources /XObject` của
  trang (hoặc của form cha) trỏ sang bản sao. Không sửa form gốc dùng chung.
  `/Resources` có thể là tham chiếu, hoặc kế thừa từ node `/Pages`: phải giải
  ra và ghi bản riêng vào trang.
- Form lồng nhau: đệ quy có giới hạn độ sâu (ví dụ 16); nhận diện vòng lặp.
- `/Subtype /Image` giữ cách cũ (ô đơn vị dưới CTM; chạm thì bỏ cả ảnh).
- **Test:**
  - Form chứa `(001099012345) Tj` vẽ bằng `/Fm0 Do` với CTM đơn vị → vắng mặt
    (`assert_absent`). Fail trước khi sửa.
  - Form dùng chung cho 2 trang, chỉ che trang 1 → trang 2 vẫn còn chữ.
  - Form lồng 2 cấp.
  - Form không chạm vùng che giữ nguyên byte.

### T3 — Vị trí chữ chính xác (R-3)

- Tiến text matrix sau mỗi lệnh hiển thị chữ, theo ISO 32000-1 §9.4.4:
  `tx = ((w0 − Tj/1000) × Tfs + Tc + Tw) × Th`. Bao gồm kerning trong `TJ`; `'`
  bằng `T*` rồi `Tj`; `"` đặt `Tw`, `Tc` rồi `'`. Theo dõi `Tc`, `Tw`, `Tz`, `TL`,
  `Ts`; lưu và khôi phục trạng thái text với `q`/`Q`.
- Dùng **độ rộng glyph thật** của font từ `/Resources /Font` của trang: `/Widths`
  cho font đơn byte, `/W` + `/DW` cho CID font 2 byte. Ưu tiên tái sử dụng code
  độ rộng đã có trong engine (tìm trong `src/fonts/` và `src/content/`). Chỉ khi
  không có thông tin mới dùng ước lượng 0,6 em. Việc này cũng xử lý G3-2 trong
  `.fix_plan/known-limitations-2026-11-24.md`.
- Ô bao của một lệnh chữ tính từ vị trí bắt đầu thật tới vị trí sau khi tiến.
- **Test:**
  - `BT /F1 12 Tf 72 700 Td (Ho ten: Nguyen Van A, so CCCD: ) Tj (001099012345) Tj ET`
    với vùng che chỉ phủ dãy số (đặt theo độ rộng Helvetica thật): dãy số vắng
    mặt, còn phần "Ho ten" **được giữ lại**. Trước khi sửa, phép thử này phải cho
    thấy che thiếu hoặc che sai.
  - `TJ` có kerning lớn.
  - `'` và `"`.
  - Font CID 2 byte, nếu có fixture (ví dụ trong `tests/fixtures/vi/`).
- Không làm hỏng `tests/text_edit_coords.rs` (`redact_box_nested_cm`).

### T4 — Annotation và form field trong vùng che (R-4)

- Trong engine: xoá **mọi** annotation có `/Rect` chạm vùng che trên trang đó, bao
  gồm `/Popup` con và annotation `/IRT` trỏ tới annotation bị xoá. Trường hợp
  `/Link`: tuỳ agent đề xuất, ghi lý do.
- Widget của form field: xoá widget khỏi `/Annots`. Đồng thời xoá field khỏi
  `/AcroForm /Fields` (hoặc khỏi `/Kids` của field cha) nếu nó không còn widget
  nào; nếu không thì xoá `/V` của field. Khi đó T1 sẽ tự bỏ object mồ côi.
- Giữ code xoá annotation của giao diện editor (`redactBytes`). Engine làm đúng
  là đủ; không cần sửa phía TS trong task này.
- **Test:**
  - FreeText `/Contents (001099012345)` nằm trong vùng che → vắng mặt.
  - Text field có giá trị nằm trong vùng che → vắng mặt, và `/AcroForm` vẫn hợp lệ
    (dùng `forms::reader` đọc lại không lỗi).
  - Annotation ngoài vùng che được giữ.

**Phát hiện khi làm T1, chuyển sang T4:**
- `strip_redact_annots` chỉ xử lý `/Annots` là array trực tiếp; phải xử lý cả
  trường hợp `/Annots` là tham chiếu gián tiếp.
- `/OBJR` trong cây cấu trúc có thể giữ một annotation đã xoá vẫn còn được tham
  chiếu → gỡ các `/OBJR` trỏ tới annotation bị xoá.

### T4b — Phần còn sót lại ở cấp trang (R-5)

Phát hiện trong T1 và T2 (2026-12-12). Phần lớn mục dưới đây là rò dữ liệu thật,
không phải chuyện thẩm mỹ.

- **Ảnh:** khi lệnh `Do` của một ảnh bị bỏ (ảnh chạm vùng che), tên ảnh vẫn còn
  trong `/Resources /XObject`, nên **object ảnh vẫn bị ghi vào file**. Với ảnh
  chụp CCCD, như vậy là lộ nguyên ảnh. Agent T2 đã kiểm chứng trên file tự dựng.
  Cần áp dụng cho ảnh cùng cách T2 làm với form: gỡ tên khỏi bản `/Resources`
  riêng của trang nếu không còn `Do` nào dùng tới. Cách này cũng phải chạy cho
  ảnh bị bỏ bên trong form đã được viết lại.
- **Inline image (`BI … ID … EI`)** bị bỏ: kiểm tra byte ảnh không còn trong
  content mới.
- **`/Thumb`** (ảnh thu nhỏ của trang) và **`/PieceInfo`** của trang bị che: bỏ đi,
  vì ảnh thu nhỏ có thể hiện chữ bị che.
- **Test:** theo "Mức test bắt buộc". Thêm phép kiểm byte ảnh: nhúng một ảnh có
  chuỗi byte đánh dấu dễ nhận ra (ví dụ ảnh xám 8×8 với dữ liệu
  `b"SECRETIMG..."`), che vùng chứa ảnh, rồi dùng `assert_absent` cho chuỗi đánh
  dấu. Ảnh nằm ngoài vùng che, hoặc ảnh dùng chung với trang khác, phải được giữ.
- **Ngoài phạm vi:** che từng pixel. Ảnh chạm vùng che bị bỏ cả ảnh, kể cả trang
  scan nguyên trang. Ghi vào known-limitations; đây là việc lớn tiếp theo cho
  trường hợp CCCD hoặc sao kê dạng ảnh scan.

### T5 — Tổng kết (người review chạy, không phải agent viết code)

- Chạy lại toàn bộ cổng kiểm tra và Playwright `redact.spec.ts`; rà diff (R14).
- Cập nhật:
  - `.fix_plan/known-limitations-2026-11-24.md`, mục U7: những gì đã sửa, những
    gì còn ngoài phạm vi.
  - Doc comment của `apply_redactions`: hiện ghi "no byte of the original file
    survives", điều này chỉ đúng sau T1.
  - Trạng thái dòng 2 trong file keyword research.
- Cân nhắc bump crate và thêm `CHANGELOG.md` (R10), nếu API có đổi.
