# Chữ ký số — kết quả kiểm tra và kế hoạch sửa (2026-12-11)

**Mục tiêu:** tính năng "Kiểm tra chữ ký số trong PDF" (dòng 3 trong
[mobile-vn-keyword-research-2026-12-11.md](mobile-vn-keyword-research-2026-12-11.md))
đủ đúng để quảng cáo cho người dùng Việt Nam (R20).

**Trạng thái:** đã nghiên cứu xong, **chưa sửa gì trong repo**. Mỗi task bên dưới
là một task nhỏ, độc lập, chạy tuần tự (R15). Mỗi lỗi phải có test tái hiện
trước, sau đó mới sửa (R23).

**Phạm vi code:** `pdf-editor-rust-core/src/signatures/*`,
`pdf-editor-rust-core/src/wasm/{editor,signing}.rs`,
`packages/sdk/src/signing.ts`, `packages/editor/src/view/panel.ts`.

Tính năng che thông tin (redaction) cũng đang có lỗi rò dữ liệu, nhưng nằm ngoài
file này; xem mục [Ghi chú về che thông tin](#ghi-chú-về-che-thông-tin).

---

## 1. Những gì đang đúng

- Băm SHA-256/384/512 trên hai vùng `/ByteRange`; đối chiếu với thuộc tính
  `messageDigest`.
- Kiểm chữ ký RSA PKCS#1 v1.5 trên `signedAttrs` (đã đổi tag `[0]` thành SET
  theo RFC 5652 §5.4).
- Từ chối SHA-1 và sha1WithRSA.
- Phát hiện được việc sửa nội dung **bên trong** vùng đã ký.
- Test hiện có đều qua: `cargo test --features
  writer,crypto,forms,search,signatures,trust-roots -- sign` → 115 passed,
  2 ignored.

## 2. Lỗi đã kiểm chứng

Mỗi lỗi đều đã chạy thử bằng một chương trình riêng, dùng crate qua `path`
dependency. Đoạn tái hiện tối thiểu nằm ở mục 5.

### A. Xác minh cho kết quả sai

| ID | Lỗi | Vị trí | Bằng chứng |
|----|-----|--------|------------|
| A1 | **Panic** khi `/ByteRange` có số âm. `extract_u64` ép `i64 → u64`; `r1s + r1l` bị tràn số. Bản debug panic do tràn; bản release panic khi cắt mảng. Vi phạm R1. Editor gọi verify mỗi khi mở file ([session.ts:178](../packages/editor/src/session.ts)). | [verifier.rs:218](../pdf-editor-rust-core/src/signatures/verifier.rs), [:267](../pdf-editor-rust-core/src/signatures/verifier.rs), [:602](../pdf-editor-rust-core/src/signatures/verifier.rs) | `/ByteRange [10 -1 0 0]` → panic ở cả debug lẫn release |
| A2 | **Chữ ký do chính app tạo bị báo "không hợp lệ" khoảng 0,4–0,5% số lần.** Verifier cắt mọi byte `00` ở cuối `/Contents`. Nếu DER kết thúc bằng `00` (byte cuối chữ ký RSA, xác suất 1/256), cấu trúc DER bị cụt và báo lỗi `DER: value exceeds buffer`. | [verifier.rs:242](../pdf-editor-rust-core/src/signatures/verifier.rs) | Ký rồi tự kiểm 1500 lần → 8 lần báo sai (lần đầu ở i=678) |
| A3 | **Chữ ký hợp lệ bị báo sai** khi chứng thư người ký không đứng đầu tập `certificates`. Engine lấy `certificates.first()` mà không đối chiếu `sid` của SignerInfo. Cũng lỗi tương tự ở `chain_check` và `revocation_check`. | [verifier.rs:761](../pdf-editor-rust-core/src/signatures/verifier.rs), [:672], [:346](../pdf-editor-rust-core/src/signatures/verifier.rs), [:375](../pdf-editor-rust-core/src/signatures/verifier.rs) | Cùng một file, chỉ đảo thứ tự leaf và intermediate → `RSA verify failed` |
| A4 | **Khi dựng chuỗi chứng thư, engine không tra kho root.** Nó chỉ tìm issuer trong các chứng thư nhúng trong PDF. Nếu root không được nhúng (trường hợp phổ biến), kết quả là `chain_complete=false`, `trust=Unknown`, dù root đã có trong `TrustStore`. | [chain.rs:263](../pdf-editor-rust-core/src/signatures/chain.rs) | leaf→inter nhúng, root chỉ nằm trong store → `Unknown`; nhúng thêm root → `Trusted` |
| A5 | **Kho root mặc định không có root Việt Nam.** `cacert.pem` gồm 118 root Mozilla, bản 2026-11-05 (đã grep, không có root nào). Bộ này còn là danh sách cho chứng chỉ **website (TLS)**, không phải danh sách cho ký tài liệu. | [trust.rs:121](../pdf-editor-rust-core/src/signatures/trust.rs) | Mọi chữ ký VNPT, Viettel, MISA, Ban Cơ yếu… sẽ không bao giờ được báo `Trusted` |

### B. Thiếu thông tin và hiển thị gây hiểu nhầm

| ID | Vấn đề | Vị trí |
|----|--------|--------|
| B1 | JSON trả cho JavaScript không có `trust` (Trusted/Untrusted/Unknown) và danh sách lỗi chuỗi (`errors`). Chỉ có `chain_valid`, `chain_complete`, `chain_len`. | [wasm/editor.rs:1536](../pdf-editor-rust-core/src/wasm/editor.rs), [sdk/src/signing.ts:50](../packages/sdk/src/signing.ts) |
| B2 | Giao diện báo xanh "hợp lệ" chỉ dựa vào `valid`, bỏ qua `covers_whole_file` và mức độ tin cậy. | [panel.ts:27](../packages/editor/src/view/panel.ts), [:114](../packages/editor/src/view/panel.ts) |
| B3 | **Không phân biệt được "sửa nội dung sau khi ký" với "ký thêm hoặc thêm LTV".** Cả hai ca đều cho `valid=true, covers_whole_file=false`. | thiết kế |

Kết quả thử B3:

```
T3 đổi nội dung trang sau khi ký → [Signature1] valid=true covers_whole_file=false
T4 thêm chữ ký thứ 2 (hợp lệ)  → [Signature1] valid=true covers_whole_file=false
                                  [Signature2] valid=true covers_whole_file=true
```

### C. Bộ ký tạo file chưa chuẩn

| ID | Vấn đề | Vị trí | Hậu quả |
|----|--------|--------|---------|
| C1 | `/Reason`, `/Location`, `/ContactInfo` và `/T` được ghi dưới dạng **UTF-8 thô**, không có BOM UTF-16BE. Theo chuẩn, text string phải là PDFDocEncoding hoặc UTF-16BE+BOM. | [signer.rs:512-530](../pdf-editor-rust-core/src/signatures/signer.rs), [:539] (`/T`)(../pdf-editor-rust-core/src/signatures/signer.rs) | "Đồng ý ký" hiện thành chữ lỗi trong Adobe và trình đọc khác. Đã thử: byte `C4 90 E1 BB 93…` |
| C2 | Widget dùng khoá `/Flags 4`; đúng chuẩn phải là `/F 4`. Sai ở cả field chữ ký lẫn field DocTimeStamp. | [signer.rs:548](../pdf-editor-rust-core/src/signatures/signer.rs), [:477](../pdf-editor-rust-core/src/signatures/signer.rs) | Chữ ký hiện trên trang có thể không được in |
| C3 | Không có thời điểm ký: thiếu `/M` trong sig dict và thiếu `signingTime` trong CMS. WASM không có đồng hồ. | [signer.rs:184](../pdf-editor-rust-core/src/signatures/signer.rs) | Trình đọc không hiện giờ ký, trừ khi dùng TSA |
| C4 | Hàm tìm placeholder `/ByteRange` và `/Contents` quét **từ đầu file**, không chỉ trong phần mới nối thêm. | [signer.rs:651-678](../pdf-editor-rust-core/src/signatures/signer.rs) | Nếu file gốc tình cờ chứa chuỗi placeholder, chữ ký tạo ra bị hỏng. Đã thử: `/ByteRange extends beyond file` |
| C5 | `format_byterange` dùng `assert!` ngoài test (vi phạm R1; thực tế khó xảy ra). | [signer.rs:684](../pdf-editor-rust-core/src/signatures/signer.rs) | — |

### D. Giới hạn còn lại (chưa phải lỗi đã chứng minh)

- **D1:** Không kiểm tra khoảng trống giữa hai vùng ký có đúng bằng chuỗi hex
  `/Contents` hay không. Các nghiên cứu tấn công chữ ký PDF khuyến nghị kiểm tra
  này để chống kiểu tấn công "signature wrapping". Chưa chứng minh là khai thác
  được trong engine này.
- **D2:** Chỉ đọc các field ở cấp cao nhất của `/AcroForm /Fields`. Field chữ ký
  nằm trong `/Kids` (FT kế thừa từ cha) sẽ không được thấy.
- **D3:** Chỉ hỗ trợ RSA (không có ECDSA, không có RSA-PSS). Cần mẫu thật để biết
  các CA Việt Nam có dùng ECDSA không.
- **D4:** Hạn chứng thư được kiểm tra theo **thời điểm hiện tại**, không theo thời
  điểm ký. WASM không có đồng hồ nên không kiểm. Lỗi hết hạn được ghi vào `errors`
  nhưng không ảnh hưởng `trust`.
- **D5:** Tập `SET OF` trong CMS do bộ ký tạo không được sắp xếp theo DER (signer
  đứng đầu). Đa số trình đọc chấp nhận, nhưng chưa đúng DER chặt.

- **D6 (phát hiện 2026-12-13):** test `doc_timestamp_imprint_mismatch_fails_closed`
  ([tests/signatures.rs:1458](../pdf-editor-rust-core/tests/signatures.rs)) chập
  chờn: lỗi 1 lần trong khoảng 22 lần chạy, chỉ khi chạy song song cả bộ; chạy riêng
  thì luôn qua. Test sửa byte 20 với giả định đó là "dòng comment nhị phân", nhưng
  `minimal.pdf` không có dòng đó: byte 20 là dấu `/` của `/Type` trong Catalog
  (object 1). Nghi kết quả phụ thuộc thứ tự duyệt `HashMap` khi parser khôi phục
  object hỏng (chưa chứng minh). Sửa: chọn byte thật sự nằm trong vùng ký mà không
  làm hỏng cấu trúc (ví dụ một byte trong chuỗi `/Reason`), và kiểm tra xem parser
  có chọn object không tất định hay không.

## 3. Bối cảnh Việt Nam (từ tra cứu web, cần đối chiếu nguồn chính thức)

- **Hai hệ root riêng biệt:**
  - Root CA quốc gia của NEAC, dùng cho các nhà cung cấp chữ ký số công cộng
    (VNPT, Viettel, BKAV, FPT, MISA…). Công bố tại rootca.gov.vn
    (Thông tư 04/2019/TT-BTTTT).
  - Root chuyên dùng Chính phủ của Ban Cơ yếu, dùng cho văn bản của cơ quan nhà
    nước. Công bố tại ca.gov.vn.
- NEAC đã tạo **root mới** dưới tên Bộ KH&CN; root cũ vẫn còn hiệu lực đến khi
  hết hạn. Phải nhúng **cả hai**. Theo NĐ 23/2025, root quốc gia có hiệu lực 25 năm.
- **Nghị định 23/2025/NĐ-CP** (hiệu lực 10/04/2025, thay NĐ 130/2018):
  - **Điều 17** đặt yêu cầu cho phần mềm ký và kiểm tra chữ ký; ứng dụng có 2 năm
    để nâng cấp.
  - **Phải đọc nguyên văn Điều 17 trước khi quảng cáo** tính năng kiểm tra chữ ký.
- Gợi ý nội dung: Adobe hiện **dấu chấm hỏi vàng** với chữ ký Việt Nam vì root
  Việt Nam không nằm trong AATL. Đây là lỗi người dùng hay tìm ("chữ ký số bị dấu
  chấm hỏi", xem file keyword). Sau A4 + A5, app này có thể trả lời đúng câu hỏi đó.

Nguồn:
- [VietNamNet — chuyển đổi Root CA](https://vietnamnet.vn/chuyen-doi-ha-tang-root-ca-cung-co-nen-tang-niem-tin-cho-ha-tang-so-2466734.html)
- [Báo Pháp luật — Root CA quốc gia](https://baophapluat.vn/chinh-thuc-chuyen-doi-ha-tang-root-ca-quoc-gia-nang-tam-dich-vu-tin-cay-viet-nam.html)
- [TT 04/2019/TT-BTTTT](https://vbpl.vn/TW/Lists/vbpq/Attachments/148158/04_2019_TT-BTTTT_418372.doc)
- [Hướng dẫn cài RootCA Ban Cơ yếu](https://sotaichinh.daklak.gov.vn/documents/10181/150221/Huong+dan+cai+dat+RootCA+BCYCP+dung+Chrome.doc/7438a6c1-ea0a-43cb-ab59-4ff818d26e00)
- [NĐ 23/2025 (LuatVietnam, EN)](https://english.luatvietnam.vn/thue/decree-23-2025-nd-cp-defining-e-signatures-and-trust-services-390758-d1.html)
- [NĐ 23/2025 (caselaw.vn)](https://caselaw.vn/van-ban-phap-luat/411540-nghi-dinh-so-23-2025-nd-cp-ngay-21-02-2025-cua-chinh-phu-quy-dinh-ve-chu-ky-dien-tu-va-dich-vu-tin-cay?luocdo=true)

## 4. Kế hoạch sửa — task nhỏ, chạy tuần tự

Quy tắc chung cho mọi task:
- Viết test tái hiện → thấy test fail → sửa → thấy test pass. Test và bản sửa vào
  cùng một commit; tên test trỏ về ID lỗi trong file này (R23).
- Commit local sau mỗi phần đã xanh (R16), không push (R13).
- Code engine nằm trong submodule `pdf-editor-rust-core`: commit trong submodule
  trước, rồi commit bump con trỏ ở repo cha.
- Cổng kiểm tra trước khi báo xong:
  ```bash
  cd pdf-editor-rust-core
  cargo fmt --check
  cargo clippy --all-targets -- -D warnings
  cargo clippy --all-targets --features writer,crypto,forms,search,signatures,trust-roots -- -D warnings
  cargo test --features writer,crypto,forms,search,signatures,trust-roots
  cargo build --target wasm32-unknown-unknown
  ```
  Task nào chạm WASM, SDK hoặc editor thì chạy thêm: `make wasm-sdk-no-js
  LICENSE_TEST=1`, test unit của SDK và editor, và Playwright
  `packages/editor/e2e/tests/signing.spec.ts` + `sign-ui.spec.ts` (xem
  [TESTING.md](../TESTING.md)).
- Nếu dừng giữa chừng, viết `HANDOFF-signatures.md` (R17).

| Task | Nội dung | Lỗi | Ước lượng |
|------|----------|-----|-----------|
| **S0** | **Mẫu PDF ký thật** (maintainer cung cấp): VNPT, Viettel, MISA/BKAV, Ban Cơ yếu, và một file ký nhiều lần. Ghi nguồn và giấy phép vào `tests/fixtures/ATTRIBUTION.md` (R21). Loại bỏ dữ liệu cá nhân. Ứng viên công khai: [file đã ký trên dttm.hue.gov.vn](https://dttm.hue.gov.vn/Root/OldData/H57.07.20/UploadFiles/TinTuc/2014/10/29/Kiem%20tra%20chu%20ky%20so%20trong%20file%20PDF_signed.pdf) (giấy phép chưa rõ). | đầu vào cho A3, A5, D3 | maintainer |
| **S1** | Làm verifier chịu được input độc: đọc ByteRange dạng `i64`, từ chối số âm; dùng `checked_add`; kiểm tra `r1s + r1l <= r2s`; trả lỗi bằng `err_result`, không panic. Đọc **độ dài DER từ header** của `/Contents` thay vì cắt byte `00`. Thêm kiểm tra khoảng trống: đoạn `[r1s+r1l, r2s)` phải đúng là `<hex…>`; nếu sai thì `valid=false`. Thêm test fuzz nhỏ với ByteRange ngẫu nhiên. | A1, A2, D1 | ≤ ½ ngày |
| **S2** | Chọn chứng thư người ký theo `sid`: `issuerAndSerialNumber` hoặc `[0] subjectKeyIdentifier`. Cần mở rộng `cms_parse` để trả về `sid`. Dùng **cùng** chứng thư này cho verify, `chain_check` và `revocation_check`. Nếu không khớp `sid`, thử lần lượt từng chứng thư và ghi `log::warn!`. Test: đảo thứ tự chứng thư (cách làm ở mục 5, T6). | A3 | ½ ngày |
| **S3** | Khi dựng chuỗi, nếu không thấy issuer trong pool thì tra `TrustStore` theo subject DER bằng issuer DER, kiểm link bằng khoá của anchor, rồi kết thúc với `anchor_hit`. Cần thêm `TrustStore::find_by_subject`. Test: leaf+inter nhúng, root chỉ có trong store → `Trusted`. | A4 | ½ ngày |
| **S4** | Xuất `trust` (`"trusted" \| "untrusted" \| "unknown"`) và `chain_errors` trong `sigs_to_json`, kèm type SDK `SignatureVerification`. Chỉ thêm trường, không phá API (vẫn ghi CHANGELOG). | B1 | ≤ ½ ngày |
| **S5** | Bộ ký: dùng `writer::document::unicode_text_string` cho `/Reason`, `/Location`, `/ContactInfo`, `/T`. Đổi `/Flags` thành `/F` (2 chỗ). Thêm option `signing_time` (host truyền vào; JS lấy từ `Date`) để ghi `/M`, và cân nhắc thêm `signingTime` vào signedAttrs. Chỉ tìm placeholder trong phần nối thêm (`pdf[doc_bytes.len()..]`). Bỏ `assert!`. Test đọc lại `/Reason` tiếng Việt qua `forms::reader`. | C1–C5 | ½ ngày |
| **S6** | **Quyết định của maintainer trước** (mục 6). Nhúng root Việt Nam: NEAC cũ + mới, Ban Cơ yếu. Tải từ rootca.gov.vn và ca.gov.vn, ghi SHA-256 fingerprint, nguồn và giấy phép. Test bằng mẫu S0 → `Trusted`. | A5 | ½ ngày + tải root |
| **S7** | Phân tích revision sau chữ ký. Với mỗi chữ ký: lấy phiên bản đã ký = `bytes[..r2s+r2l]`, parse cả phiên bản đó và bản cuối, so object theo id. Phân loại thay đổi: `none` / `allowed` (thêm field `/Sig`, widget, `/DSS`, `/AcroForm /Fields` nối thêm, DocTimeStamp) / `content_changed` (đổi page `/Contents`, `/Resources`, xoá trang, đổi giá trị field ngoài phạm vi cho phép). Có đọc DocMDP `/P` nếu có. Xuất `modification` cùng danh sách ngắn trong JSON. Test: T3 → `content_changed`, T4 → `allowed`, LTV → `allowed`. Có thể tách S7a (engine) và S7b (JSON). | B3 | 1–2 ngày |
| **S8** | Giao diện editor: hiển thị 3 trạng thái cho từng chữ ký: ✅ hợp lệ, nguyên vẹn, tin cậy / ⚠️ hợp lệ nhưng có thay đổi được phép sau khi ký, hoặc chưa xác định được người cấp / ❌ bị sửa nội dung, chữ ký sai, hoặc không tin cậy. Hiện người ký, thời điểm, chuỗi CA. Có i18n en/vi. Playwright theo R19: mở fixture qua file picker rồi kiểm UI. Unit test cho `summariseSignatures`. Chạy kiểm tra thủ công theo `manual-checklist.md`. | B2 | 1 ngày |

Thứ tự đề xuất: S1 → S2 → S3 → S4 → S5 → (S0 + quyết định) S6 → S7 → S8.

Sau cả 8 task, mới cập nhật dòng 3 của file keyword research và
`.fix_plan/known-limitations-*.md`, và mới được viết bài hướng dẫn hoặc quảng cáo.

## 5. Tái hiện (để task sau không phải dò lại)

Chương trình thử nằm ở crate riêng trong scratchpad, có thể đã bị xoá. Cấu hình:

```toml
# Cargo.toml của crate thử, đặt NGOÀI repo
[dependencies]
rectopdf = { path = "<repo>/pdf-editor-rust-core", features = ["writer","crypto","signatures","license-test-key"] }
```

- Build bằng `CARGO_TARGET_DIR=<repo>/pdf-editor-rust-core/target/probe`.
  **Không build vào `/tmp`**: đó là tmpfs 3.9 GB và đã bị đầy một lần.
- Kích hoạt license trước khi ký:
  `activate(validate_license_key(&encode_license_key(Tier::Enterprise, 0, "probe"))?)`.

Fixture dùng: `minimal.pdf`, `test_key.der`, `test_cert.der` (tự ký),
`chain_inter_leaf_key.der`, `chain_inter_leaf.der`, `chain_inter.der`,
`chain_root.der`.

| Mã | Tái hiện | Kết quả hiện tại |
|----|----------|------------------|
| A1 | PDF có catalog `/AcroForm << /Fields [3 0 R] >>`, object 3 là `<< /FT /Sig /T (S) /V << /ByteRange [10 -1 0 0] /Contents <00> >> >>`, gọi `verify_signatures` | panic |
| A2 (T2) | Vòng lặp `i in 0..1500`: `sign_document(minimal, test_key, test_cert, reason=format!("r{i}"))`, rồi `verify_signatures` | 8 lần `valid=false` |
| B3 (T3) | Ký → `PdfEditor::open(signed)` → thay page `/Contents` bằng stream mới → `save_append(&signed)` → verify | `valid=true, covers_whole_file=false` |
| B3 (T4) | Ký lại file đã ký với field `Signature2` → verify | Signature1 cho cờ giống hệt T3 |
| A4 (T5) | Ký bằng leaf key với `chain_certs=[inter]`; `verify_signatures_with_store(&s, &TrustStore::from_cert_ders(&[root]), None)` | `trust=Unknown, chain_complete=false` (khi `chain_certs=[inter, root]` → `Trusted`) |
| A3 (T6) | Trong file của T5: tìm chuỗi hex `HEX(leaf)+HEX(inter)` và thay bằng `HEX(inter)+HEX(leaf)`. Độ dài không đổi; tập cert nằm ngoài signedAttrs nên chữ ký vẫn đúng về mật mã | `valid=false`, `RSA verify failed` |
| C1/C2 (T7) | Ký với reason `"Đồng ý ký"`, đọc lại sig dict và widget | `/Reason` là UTF-8 không có BOM; widget có `Flags`, không có `F`; sig dict không có `M` |
| C4 (T8) | PDF gốc có content stream chứa dòng `% [999999999999 999999999999 999999999999 999999999999]`, rồi ký | ký "thành công" nhưng verify báo `/ByteRange extends beyond file` |

## 6. Cần maintainer quyết định

1. **Kho root cho ký tài liệu.** Có 3 lựa chọn:
   - (a) Root Việt Nam + Mozilla như hiện tại.
   - (b) **Root Việt Nam riêng** cho ký tài liệu, Mozilla chỉ dùng phụ hoặc bỏ.
     Đây là lựa chọn tôi đề xuất, vì Mozilla là danh sách cho TLS.
   - (c) Thêm AATL/EUTL sau này.

   Ngoài ra cần chọn: đặt root Việt Nam sau feature mới `trust-roots-vn`, hay gộp
   vào `trust-roots`.
2. **Mẫu PDF ký thật cho S0.** Ai cung cấp, và giấy phép thế nào.
3. **Điều 17 NĐ 23/2025.** Có cần đáp ứng chính thức không, hay chỉ ghi rõ
   "kiểm tra kỹ thuật, không thay thế xác thực pháp lý".
4. **Mức độ của S7.** Làm đầy đủ DocMDP/FieldMDP như Adobe, hay chỉ phân loại thô
   3 mức trước.

## Ghi chú về che thông tin

Đã kiểm chứng trong cùng phiên, cần một file kế hoạch riêng:
- `apply_redactions` → `save_new` ghi lại **mọi** object cũ, nên content stream
  gốc chứa chữ bị che vẫn nằm trong file. Thử che "CCCD 001099012345", giải nén
  các stream vẫn tìm được chuỗi số đó.
- Chữ trong Form XObject không bị xoá, chỉ bị ô đen phủ lên.
- Vị trí chữ không được cập nhật sau mỗi `Tj`, nên ước lượng vị trí sai.

Vị trí: [redact.rs](../pdf-editor-rust-core/src/editor/redact.rs),
[document_editor.rs:467](../pdf-editor-rust-core/src/editor/document_editor.rs).
