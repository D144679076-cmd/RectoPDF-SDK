# Kế hoạch: giấy phép, server cấp khoá, thu tiền và đợt ra mắt đầu tiên

**Ngày:** 2026-12-12
**Trạng thái:** kế hoạch + nghiên cứu. Chưa có code nào được viết, chưa deploy, chưa đăng gì.
**Liên quan:** `PLAN/90-day-gtm-pdf-core.md` (kế hoạch GTM cũ, giá $999/năm đã lỗi thời so với giá hiện tại $150/năm), `PLAN/signatures-vn-verify-plan-2026-12-11.md`, `PLAN/seo-geo-tool-pages-plan-2026-12-12.md`, `PLAN/facebook-launch-brief-2026-12-12.md`.

> Quy ước độ tin cậy: số liệu giá/phí lấy từ trang nhà cung cấp hoặc bài tổng hợp, **có thể đã đổi**. Mục nào ghi ⚠ là chưa kiểm chứng từ nguồn chính thức. Theo R20, không dùng bất kỳ số liệu đối thủ nào trong bản copy công khai khi chưa kiểm chứng.

---

## 1. Quyết định của chủ dự án (2026-12-12)

1. Gói **Dev: 5 đô/tháng**, thu theo tháng. Gói **150 đô** đổi tên thành **Enterprise**.
2. Khoá giấy phép theo tháng, có **một server chỉ quản lý khoá** (cấp, gia hạn, thu hồi), không làm việc gì khác.
3. **Pro và Enterprise đủ tính năng như nhau.** Khác nhau ở **giới hạn** (seat, domain, server), không khác ở tính năng.
4. **Không dùng watermark.** Giới hạn bằng **ngưỡng doanh thu**, hoặc cho miễn phí hết và xin donate.
5. Thứ tự làm: **server cấp khoá → dựng lại phần giấy phép → thêm thanh toán → đăng lên → viết brief để Claude in Chrome tạo và đăng bài Facebook tìm khách đầu tiên.**

Đã chốt thêm (cùng ngày, lượt sau):

6. **150 đô tính theo năm.**
7. **Ngưỡng doanh thu: 100.000 đô/năm.** Dưới ngưỡng: dùng miễn phí đủ tính năng. Từ ngưỡng trở lên: phải mua gói trả phí. (Cách hiểu của người soạn kế hoạch; chủ dự án sửa nếu sai.)
8. **Gói Dev: 2 seat, 3 domain, 3 server.**
9. **Không có khoá: giới hạn khoảng 50 file mỗi ngày**, không watermark, đủ tính năng (giả định, chủ dự án sửa nếu sai).

10. **Enterprise không giới hạn** seat, domain, server.
11. **Khoá Community = giới hạn của gói Dev** (2 seat, 3 domain, 3 server).
12. **Giới hạn 50 file đếm số tài liệu được sửa hoặc lưu mỗi ngày, trong phạm vi một domain.** Xem và tìm kiếm không giới hạn.

13. **Bộ đếm 50 file: ở trình duyệt theo origin (A').**
14. **Email gửi token: Resend, gói miễn phí** (3.000 email/tháng, 100/ngày). Domain gửi trong Resend phải đúng là `recto.lynx-lab.org`, người gửi `keys@recto.lynx-lab.org`, vì DMARC của `lynx-lab.org` đang là `p=reject; sp=reject; adkim=s; aspf=s` (không khớp domain là bị từ chối). Email **không chứa token**, chỉ chứa link nhận token dùng một lần (hết hạn 24 giờ), vì Resend lưu nội dung email ở Mỹ. Gửi qua lớp `TokenDelivery` chung để sau này đổi sang Cloudflare Email Service (cần Workers Paid 5 đô/tháng, đang beta) chỉ bằng cấu hình. Chủ dự án tự tạo tài khoản, thêm DNS và nhập `RESEND_API_KEY` bằng `wrangler secret put`.

Chưa chốt (xem §7): gói Dev trả theo năm, pháp nhân và thuế.

Lưu ý giá: Enterprise 150 đô/năm không giới hạn seat nghĩa là một công ty lớn chỉ trả 150 đô cho cả tổ chức. Đó là lựa chọn "giá minh bạch và rẻ"; cần chắc là chủ ý.

---

## 2. Hiện trạng liên quan (đã đọc trong repo)

- Giấy phép: **Elastic License 2.0** ([LICENSE](../LICENSE), `Cargo.toml` `license = "Elastic-2.0"`, các `package.json`). ELv2 **không có ngưỡng doanh thu**; có điều khoản cấm vô hiệu hoá chức năng khoá.
- Khoá: Ed25519, định dạng v2 `PDL\x02 | tier | expiry u64 | licensee | domains (≤16) | chữ ký 64 byte`, kiểm **offline** (`pdf-editor-rust-core/src/license/`, báo cáo `.doc/license-ed25519-2026-11-26.md`). Hạn dùng so với đồng hồ máy khách; **không có thu hồi** (`.fix_plan/known-limitations-2026-11-24.md` LIC-3).
- Bậc hiện tại: Free (xem/tìm, watermark khi lưu), Pro (sửa text, che thông tin, form, ghi chú, ghép, không watermark), Enterprise (PAdES, PDF/A, PDF/UA, mã hoá).
- Trang giá hiện tại: Pro "$150 / developer / year", Enterprise "Talk to us" (`docs/.vitepress/theme/lib/i18n.ts` khối `pricing`). Câu "A key unlocks features offline; nothing phones home" nằm ở đó.
- Quy trình bán hiện tại là **thủ công** (liên hệ → hoá đơn → chuyển khoản → `keygen` → gửi email). `PAYMENT_URL` rỗng trong `docs/.vitepress/recto.ts`. Chưa chọn cổng thanh toán.
- Đã có một Cloudflare Worker (`apps/quota-worker`, KV, README ghi "chưa deploy") dùng làm mẫu cho server khoá. KV **không nhất quán tức thời, không có tăng nguyên tử**, nên đếm seat phải dùng D1 hoặc Durable Object.
- Có sẵn bộ ký khoá để port: `pdf-editor-rust-core/src/bin/keygen.rs` (179 dòng), `src/license/issue.rs`, `packages/editor/scripts/gen-test-license.mjs` (56 dòng, `node:crypto` Ed25519).

### Vấn đề trung thực phải xử lý TRƯỚC khi kéo khách về site (R20)

| # | Vấn đề | Bằng chứng | Việc cần làm |
|---|---|---|---|
| 1 | Che thông tin (redaction) **còn rò dữ liệu gốc** trong file xuất ra | `src/editor/redact.rs`, `save_new` ghi toàn bộ object, không dọn object mồ côi (audit 2026-12-11) | Sửa (test hồi quy trước, R23) hoặc gỡ mọi chỗ quảng cáo |
| 2 | Verifier chữ ký **panic** khi `/ByteRange` âm; UI có thể báo "valid" sai | `src/signatures/verifier.rs` ~L200–225; `PLAN/signatures-vn-verify-plan-2026-12-11.md` | Sửa theo kế hoạch đó, hoặc gỡ quảng cáo |
| 3 | Trang chủ đang quảng cáo "sign and redact", chip "1 redaction applied", "Signed · PAdES B-LT · integrity OK", bảng "Redaction… Pro", "Digital signatures… Enterprise" | `i18n.ts` L30, L35–36, L44, L46; README dòng 3 và 188 | Sửa copy EN+VI trong cùng đợt đổi giá |
| 4 | Báo cáo đối thủ ghi redaction "✅ forensic-safe" | `docs/competitive-feature-report-2026-11-07.md` dòng 35 | Đánh dấu lỗi thời; copy tiếp thị chỉ được dùng sự thật trong báo cáo này (R20), nên mục này **không được dùng** |
| 5 | "nothing phones home" / "Recto does not contact a Recto server" sẽ sai nếu có server khoá và trang `/app` đã gọi quota Worker (gửi hash file để đếm) | `i18n.ts` pricing.lead, faq, app.privacy | Viết lại cho khớp thiết kế cuối (xem §4) |

---

## 3. Nghiên cứu hai hướng

### Hướng A. Fair-source: miễn phí đủ tính năng dưới ngưỡng doanh thu

Tiền lệ:
- **Syncfusion Community License:** dưới 1 triệu đô doanh thu, tối đa 5 developer, tối đa 10 nhân viên; cơ quan nhà nước không đủ điều kiện; hồ sơ kiểm sau khi đăng ký. Nguồn tự mâu thuẫn về ứng dụng làm cho khách hàng có doanh thu cao hơn ngưỡng, nên điều khoản của ta phải **nêu rõ ngưỡng áp dụng cho công ty của developer**.
- **Duende Community Edition:** dưới 1 triệu đô doanh thu dự kiến và dưới 3 triệu đô vốn; non-profit ngân sách dưới 1 triệu đô; **đủ tính năng ngang bản trả phí** (từ 2022); khoá hạn 1 năm, gia hạn nếu còn đủ điều kiện; môi trường không phải production luôn miễn phí. Không áp dụng cho redistribution.
- **Cockroach Labs:** ngưỡng 10 triệu đô, tự khai, CEO nói thẳng là dựa vào sự trung thực.
- **PolyForm Small Business 1.0.0:** mẫu giấy phép có sẵn; dưới 100 người (nhân viên và contractor) **và** dưới 1 triệu đô doanh thu năm trước (đô 2019, điều chỉnh theo CPI-U). Không phải ngưỡng doanh thu "thuần".

Ghi chú:
- Cả Syncfusion và Duende **vẫn cấp một khoá** cho bản miễn phí: khoá dùng để đăng ký, gia hạn hằng năm và tạo danh sách khách. Nên có "khoá Community" của ta cũng hợp lý.
- Thực thi chủ yếu bằng điều khoản và sự tự giác. Không tìm thấy bằng chứng ai kiểm tra công ty nhỏ.
- Không cần sửa engine nếu phát **khoá Community** ký offline (bậc Pro, hạn 1 năm, gắn domain, tự khai doanh thu khi đăng ký).
- Phải đổi giấy phép (ELv2 không có ngưỡng). Bản đã publish (npm 0.2.0, crate 0.3.0) **giữ giấy phép cũ**; điều khoản mới chỉ cho bản sau. Cần luật sư xem trước khi dùng.

### Hướng B. Server thực thi: thu theo tháng, khoá ngắn hạn

Thiết kế khuyến nghị (giữ lời hứa "chạy trên trình duyệt thì kiểm offline"):
- Developer chạy một lệnh CLI **lúc build/CI** đổi token lấy **khoá 35 ngày**. Lúc chạy, engine vẫn kiểm Ed25519 offline.
- Server chỉ làm: nhận webhook từ nhà thu tiền → cập nhật trạng thái gói → ký khoá khi gói còn hiệu lực → đếm seat/domain → thu hồi khi huỷ.
- "Giới hạn máy" tính theo **seat (developer), domain, server `pdf-server`/crate**. **Không đếm máy người xem** (phải gọi server từ trình duyệt người xem, phá lời hứa riêng tư và kéo theo vấn đề dữ liệu cá nhân).
- Số domain nằm sẵn trong khoá (tối đa 16); số seat đếm ở server lúc đổi khoá.

Rủi ro chính: khoá ký riêng nằm trên Worker. Nếu lộ, ai đó tạo được khoá vô hạn. Giảm bằng **khoá phụ**: gốc (offline, ở máy bạn) ký chứng chỉ cho khoá phụ có giới hạn bậc và hạn dùng; engine tin gốc và kiểm chuỗi. Đây là **thay đổi engine duy nhất** của cả kế hoạch.

### Mua hay tự dựng

| Phần | Quyết định | Lý do |
|---|---|---|
| Server cấp/quản lý khoá | **Tự dựng** (Cloudflare Worker + D1) | Nhỏ, gần như miễn phí ở quy mô này (Workers free 100k request/ngày, D1 free 500 MB, ⚠ xem lại trang giá), không bị khoá vào một nhà thu tiền, giữ kiểm khoá offline |
| Thu tiền định kỳ, thuế, hoá đơn, hoàn tiền, tranh chấp | **Mua** (nhà bán hộ - merchant of record) | Người bán ngoài EU không có ngưỡng miễn 10.000 euro, phải tính VAT từ giao dịch đầu tiên (Non-Union OSS) và lưu hồ sơ 10 năm (⚠ bài tư vấn thuế, nên hỏi kế toán). Stripe trực tiếp chưa mở tài khoản được ở Vietnam (⚠ nguồn thứ cấp có lợi ích thương mại) |

### So sánh nhà thu tiền (⚠ tất cả cần đối chiếu trang chính thức trước khi chọn)

Phí mỗi giao dịch (không có phí tháng):

| Bên | Mức phí được ghi | 5 đô/tháng | 150 đô/năm | Vietnam |
|---|---|---|---|---|
| Polar | 4% + 0,40 đô, thẻ quốc tế +1,5% (docs có chỗ ghi 5% + 0,50 đô) | khoảng 12–15% | khoảng 4–6% | Docs liệt kê Vietnam nhận payout qua Stripe Connect Express |
| Dodo Payments | 4% + 0,40 đô, quốc tế +1,5%, thuê bao +0,5% | khoảng 14% | khoảng 6% | Có trang Vietnam, tự nói lo thuế Vietnam (tự quảng cáo) |
| Creem | 3,9% + 0,40 đô (nguồn thứ cấp) | khoảng 12% | khoảng 4% | Chưa xác nhận |
| Paddle | 5% + 0,50 đô | khoảng 15% | khoảng 5% | Chưa xác nhận chuyển tiền về Vietnam |
| Lemon Squeezy | 5% + 0,50 đô, có nguồn nói +1,5% quốc tế | khoảng 15–16% | khoảng 5–6% | Có trong danh sách chuyển khoản |

Phí rút về ngân hàng (mỗi lần rút):

| Bên | Phí rút | Tối thiểu | Ghi chú |
|---|---|---|---|
| Polar | 0,25% + 0,25 đô, thêm 1% khi đổi tiền ngoài EU | khoảng 10 đô | Stripe Connect; tài khoản ngân hàng phải ở Vietnam, dùng VND; về sau 4–7 ngày làm việc |
| Dodo | 5 đô + 2,5% | 50 đô | Chưa thấy tài liệu cách trả cho Vietnam |
| Lemon Squeezy | 1% (ngân hàng ngoài Mỹ); PayPal ngoài Mỹ 3% tối đa 30 đô | 50 đô | Hai lần mỗi tháng |
| Paddle | miễn phí nếu cùng nội tệ, nếu không phí SWIFT 15 đô | 100 đô | Trả theo tháng; chưa xác nhận trả được VND |
| Creem | 7 đô hoặc 1% | 50 đô | Không có PayPal; chưa xác nhận Vietnam |

Rút 100 đô: Polar khoảng 1,5 đô; Lemon Squeezy khoảng 1 đô; Creem 7 đô; Dodo 7,5 đô; Paddle có thể 15 đô. Phí cố định lớn ở khoản nhỏ, nên **gom rút theo quý**.

MB Bank: tìm được biểu phí "nhận tiền quốc tế chiều về cá nhân" **0,05% số tiền, tối thiểu 2 đô, tối đa 200 đô**, nhưng file nằm trên `mbv.com.vn` (có thể là ngân hàng MBV, không phải MB Bank), chưa thấy trên trang chính thức của MB. Phí này chỉ áp dụng nếu tiền về dạng SWIFT. Polar trả vào tài khoản VND qua Stripe Connect, có thể không bị tính (chưa xác nhận Stripe dùng đường nào cho Vietnam). Chưa tra tỷ giá MB mua USD. **Cách chắc chắn nhất: rút thử khoản nhỏ rồi đọc sao kê.**

Với gói 5 đô/tháng, phí cố định chiếm phần lớn. Hai cách giảm: khuyến khích trả theo năm (ví dụ 50 đô/năm, chỉ là con số minh hoạ), hoặc nâng giá gói tháng.

### Việc chưa kiểm chứng (để người ra quyết định tự kiểm)

- Phí chính thức hiện hành của từng nhà thu tiền, và việc Polar/Dodo duyệt người bán cá nhân ở Vietnam.
- Đường chuyển tiền thực tế của Polar vào MB, tỷ giá đổi, chứng từ ngân hàng có thể yêu cầu cho tiền quốc tế về.
- Thuế thu nhập từ nước ngoài và nghĩa vụ đăng ký ở Vietnam (hỏi kế toán).
- Văn bản giấy phép (PolyForm hay tự soạn): luật sư xem.
- Workers có ký Ed25519 bằng WebCrypto trực tiếp được không, hay phải port thư viện JS.

---

## 4. Kiến trúc đề xuất

```
Người mua ──checkout──> Nhà thu tiền (Polar/…) ──webhook──> Key server (Worker + D1)
                                                              │ lưu: khách, gói, seat, domain, trạng thái
Developer ── CLI/CI: đổi token lấy khoá 35 ngày ───────────────┘
   │  khoá = Ed25519 do KHOÁ PHỤ ký (có chứng chỉ từ KHOÁ GỐC)
   ▼
Trình duyệt/Server của khách: engine kiểm khoá OFFLINE (chuỗi gốc→phụ→khoá)
```

- Khoá Community (miễn phí dưới ngưỡng): phát qua biểu mẫu đăng ký, ký bằng cùng đường (hạn 1 năm).
- Không có tính năng bị khoá theo bậc: Dev và Enterprise đủ tính năng, khác giới hạn seat/domain/server (số cụ thể: §7).
- Copy trung thực sau khi có server: "Lúc chạy, khoá được kiểm offline và trình duyệt không gọi về Recto. Công cụ CLI của developer gọi server cấp khoá khi build để lấy khoá mới." Và nêu rõ trang `/app` gửi hash file để đếm lượt sửa miễn phí (nếu giữ).

---

## 4b. Đặc tả nháp (kết quả giai đoạn 0, theo các quyết định ở §1)

| Cấp | Giá | Seat | Domain | Server | Ai dùng |
|---|---|---|---|---|---|
| Không khoá | 0 | không đếm | không đếm | không đếm | Chạy thử/đánh giá. Giới hạn 50 tài liệu sửa/lưu mỗi ngày trên mỗi domain, không watermark |
| Community | 0 | 2 | 3 | 3 | Công ty có doanh thu dưới 100.000 đô/năm (tự khai khi đăng ký). Khoá 1 năm, bỏ giới hạn 50 file/ngày |
| Dev | 5 đô/tháng (`[[tuỳ chọn: ~50 đô/năm]]`) | 2 | 3 | 3 | Công ty từ ngưỡng doanh thu trở lên |
| Enterprise | 150 đô/năm | không giới hạn | không giới hạn | không giới hạn | Cần giới hạn lớn hơn, hoá đơn, liên hệ riêng |

Ghi chú thiết kế:
- **Tính năng:** mọi khoá hợp lệ mở **toàn bộ** tính năng; engine gộp Pro và Enterprise thành một bậc "Full". Hệ quả: các hàm đang khoá Enterprise (chữ ký, mã hoá, PDF/A, PDF/UA, XFA) cũng mở cho gói Dev. Vì chữ ký số còn lỗi (§2), chưa được quảng cáo.
- **Thực thi từng giới hạn:**
  - *Domain:* nằm trong khoá (tối đa 16 theo định dạng), kiểm ở máy khách, có thể bị gỡ. Là rào cản mềm, không phải DRM (đúng với LIC-3).
  - *Seat:* server khoá đếm số thiết bị/token đã đổi khoá. Chỉ chặn được lúc đổi khoá.
  - *Server:* số máy chủ đăng ký khi chạy CLI đổi khoá. Máy chủ không đăng ký thì chỉ dựa vào điều khoản.
- **Không khoá, giới hạn 50 file/ngày: ba cách đếm** (cần chốt, §7):
  - **A (khuyến nghị): đếm ở trình duyệt** (bộ nhớ cục bộ, ngày UTC). Chạy offline, không gọi về máy chủ, giữ lời hứa riêng tư. Xoá dữ liệu trình duyệt là qua mặt được, nên chỉ chặn người dùng thường.
  - B: đếm theo domain ở server. Có răng thật nhưng mọi site của khách chưa có khoá phải gọi về Recto (gửi domain, có thể cả mã băm file), phá lời hứa "file không rời thiết bị", tạo phụ thuộc và rủi ro riêng tư. Không khuyến nghị.
  - C: chỉ trang chạy thử `/app` đếm qua `quota-worker` (hiện 3 file/ngày/khách), SDK không giới hạn. Đơn giản nhất, nhưng bỏ giới hạn cho người nhúng SDK.
  - **Lưu ý trung thực:** 50 file/ngày theo từng trình duyệt gần như không ép ai trả tiền (đội 100 người, mỗi người dưới 50 file/ngày thì không bao giờ chạm trần). Động lực trả tiền thực sự là điều khoản doanh thu 100.000 đô, dựa vào sự tự giác (như Cockroach Labs/Syncfusion). Giới hạn 50 file chỉ có tác dụng nhắc nhở.
  - **Đã chốt:** đếm số tài liệu được sửa/lưu mỗi ngày, xem và tìm kiếm không giới hạn, phạm vi **mỗi domain**.
  - **Còn mở: "mỗi domain" hiểu thế nào.**
    - **A' (ĐÃ CHỌN 2026-12-12):** bộ đếm ở trình duyệt, tách theo origin (domain). Mỗi người xem một bộ đếm riêng, chạy offline, không gọi về máy chủ. Một site có nhiều người dùng thì tổng số file thực tế vượt xa 50.
    - **B':** bộ đếm chung ở server theo domain, đúng nghĩa "50 file/domain/ngày". Cần mọi site chưa có khoá gọi về server khoá, chỉ gửi domain và số đếm (không gửi nội dung hay mã băm file). Nên **fail-open** (server lỗi thì vẫn cho sửa, tránh làm hỏng app của khách), phải ghi rõ trên site và sửa câu "không gọi về máy chủ". Cần endpoint `POST /v1/usage` và D1 hoặc Durable Object (KV không đếm chính xác được). Mở rộng vai trò server vượt mức "chỉ quản lý khoá".
- **Giấy phép:** ngưỡng 100.000 đô **không khớp** mẫu PolyForm Small Business (1 triệu đô, tính theo đô 2019, kèm giới hạn dưới 100 người). Cần văn bản tuỳ chỉnh, luật sư xem. Nên định nghĩa rõ: doanh thu của công ty người dùng và các công ty liên quan, năm tài chính trước, và áp dụng cho công ty của developer chứ không cho khách hàng cuối.
- **Dữ liệu server khoá (D1):** `customers`, `subscriptions` (plan, status, provider_ref, period_end), `seats` (subscription, device_hash, first_seen, last_seen), `servers` (subscription, instance_id), `domains`, `tokens` (chỉ lưu băm, cờ revoked), `audit`. Chỉ lưu email, tên tổ chức, domain.
- **API nháp:** `POST /webhook/:provider` (kiểm chữ ký, xử lý trùng lặp), `POST /v1/refresh` (Bearer token + định danh thiết bị/server → khoá 35 ngày), `POST /v1/community` (đăng ký khoá Community), `GET /v1/status`, `DELETE /v1/seats/:id`.

---

## 5. Thứ tự thực hiện (theo yêu cầu: server khoá → giấy phép → thanh toán → đăng)

Mỗi task là một agent Sonnet nhỏ, chạy tuần tự (R15), test hồi quy trước (R23), commit cục bộ khi xanh (R16), báo cáo triển khai `.doc/` (R12). Không push/tag/publish/deploy/đổi cài đặt khi chưa có đồng ý (R13).

**Giai đoạn 0. Chốt đặc tả (không code, một buổi)**
- Trả lời các quyết định ở §7. Viết đặc tả: nội dung khoá (bậc, seat, domain, hạn), chính sách khoá phụ, API của server, trạng thái gói. Lưu vào `PLAN/` hoặc `.doc/`.

**Giai đoạn 1. Server cấp khoá (`apps/key-server/`)**
- K1. Khung Worker + D1, bảng khách/gói/seat/domain, endpoint cấp khoá bằng **khoá phụ test** (không đụng engine thật). Test bằng `@cloudflare/vitest-pool-workers` như quota-worker.
- K2. Lớp webhook trừu tượng theo nhà cung cấp + adapter Polar (sandbox), kiểm chữ ký webhook, xử lý trùng lặp.
- K3. Gửi email qua Resend (link nhận token dùng một lần, `Idempotency-Key`, xác minh email ở form Community), lấy lại token khi mất. Endpoint đổi token lấy khoá 35 ngày; giới hạn seat/domain; thu hồi khi huỷ; giới hạn tần suất; log tối thiểu dữ liệu cá nhân (email, domain); có chính sách riêng tư (Luật BVDLCN 91/2025).
- K4. CLI `refresh` cho CI (và tài liệu cho developer).

**Giai đoạn 2. Dựng lại phần giấy phép**
- L1. Engine tin khoá gốc + chứng chỉ khoá phụ (`src/license/`, `keygen`, kiểm tra artifact không chứa khoá riêng, CHANGELOG, R10). Đây là thay đổi engine duy nhất.
- L2. Văn bản giấy phép mới (ngưỡng 100.000 đô là tuỳ chỉnh, không dùng nguyên mẫu PolyForm; luật sư xem), đổi `LICENSE` ở ba chỗ, trường `license` trong `Cargo.toml`/`package.json`. Chỉ áp dụng cho bản phát hành sau.
- L3. Luồng khoá Community (biểu mẫu → khoá 1 năm), gộp bậc Pro/Enterprise thành "Full" trong engine, thay watermark bằng bộ đếm 50 file/ngày theo cách đã chọn ở §4b (gỡ module watermark nếu không còn dùng).
- L4. Sửa copy EN+VI: trang giá, FAQ, hero, hướng dẫn giấy phép, README, `llms.txt`, JSON-LD; **cùng lúc gỡ/sửa các tuyên bố trong bảng §2**.

**Giai đoạn 3. Thanh toán**
- P1. Người dùng tự tạo tài khoản nhà thu tiền (không nhập mật khẩu/thanh toán qua AI); tạo sản phẩm (Dev tháng, Dev năm, Enterprise), điền `PAYMENT_URL`, nối webhook sandbox với server khoá, chạy thử đầu-cuối.
- P2. Điều khoản dịch vụ, chính sách hoàn tiền, trang riêng tư.
- P3. **Rút thử khoản nhỏ về MB**, ghi lại phí thực tế để cập nhật bảng §3.

**Giai đoạn 4. Lên sóng** (cần đồng ý của chủ dự án cho từng bước ra ngoài)
- Deploy Worker, đặt secret (người dùng nhập), publish bản npm/crate mới theo R22 (bump phiên bản, CHANGELOG, dry-run), deploy site.

**Giai đoạn 5. Tìm khách đầu tiên**
- Dùng `PLAN/facebook-launch-brief-2026-12-12.md` với Claude in Chrome, **chỉ sau khi** các chốt kiểm ở file đó đều xanh.

---

## 6. Cổng kiểm trước khi đăng bài (tóm tắt)

1. Redaction và verifier đã sửa **hoặc** mọi chỗ quảng cáo đã gỡ.
2. Giá, giấy phép, ngưỡng, giới hạn trên site khớp với bài đăng.
3. Thanh toán thử đầu-cuối chạy, khoá về được, CLI đổi khoá chạy.
4. `/app` (nếu nhắc tới) thật sự sửa được; nếu không, bài đăng chỉ nói xem và tìm kiếm.
5. Có chính sách riêng tư và hoàn tiền.

---

## 7. Quyết định

| # | Câu hỏi | Trạng thái |
|---|---|---|
| 1 | Hướng A hay B? | **Đã chốt:** A làm nền (ngưỡng doanh thu), B (server khoá, thu theo tháng) cho gói trả phí |
| 2 | Ngưỡng doanh thu | **Đã chốt:** 100.000 đô/năm. Mở: có thêm giới hạn nhân sự không (đề xuất không) |
| 3 | 150 đô theo năm hay tháng | **Đã chốt:** năm |
| 4 | Giới hạn các gói | **Đã chốt:** Dev và Community 2 seat, 3 domain, 3 server; Enterprise không giới hạn |
| 5 | Bản không khoá | **Đã chốt:** 50 tài liệu sửa/lưu mỗi ngày mỗi domain, xem/tìm không giới hạn, không watermark. **Đã chốt A':** bộ đếm ở trình duyệt theo origin (domain) |
| 6 | Nhà thu tiền đầu tiên | Mở, quyết ở giai đoạn 3 (thử đăng ký Polar và Dodo) |
| 7 | Gói Dev có thêm lựa chọn trả theo năm không | Mở (đề xuất có, để giảm tỷ lệ phí) |
| 8 | Pháp nhân/đối tượng nộp thuế để nhận tiền | Mở, hỏi kế toán trước giai đoạn 3 |

---

## 8. Kỳ vọng

- Gói 5 đô cần số lượng lớn mới có ý nghĩa; đối thủ thực sự là mã nguồn mở miễn phí. Đây là lý do bản Community nên rộng rãi và lỗi tính đúng đắn (redaction, verifier) phải sửa trước khi ra mắt, vì một lỗi dữ liệu lộ là hỏng uy tín.
- Đặt mốc kiểm tra 90 ngày sau khi lên sóng: số lượt cài, số khoá Community, số người trả tiền, số cuộc trao đổi với khách tiềm năng.
- Doanh thu 1–3 tháng đầu nên dự tính rất khiêm tốn; mục tiêu thực tế của đợt ra mắt là có vài người dùng thật và phản hồi.

---

## Nguồn (đã truy cập 2026-12-12; ⚠ có thể đã đổi)

- PolyForm Small Business: https://spdx.org/licenses/PolyForm-Small-Business-1.0.0.html
- Syncfusion Community License: https://www.syncfusion.com/products/communitylicense
- Duende Community Edition: https://duendesoftware.com/products/communityedition
- Cockroach Labs đổi giấy phép: https://techcrunch.com/2024/08/15/cockroach-labs-shakes-up-its-licensing-to-force-bigger-companies-to-pay
- Polar: https://polar.sh/docs/features/benefits/license-keys · https://docs.polar.sh/documentation/polar-as-merchant-of-record/fees · https://polar.sh/docs/features/finance/payouts · https://polar.sh/docs/merchant-of-record/supported-countries
- Dodo Payments: https://dodopayments.com/pricing · https://docs.dodopayments.com/features/payouts/payout-structure
- Creem: https://docs.creem.io/finance/payouts
- Paddle: https://www.paddle.com/pricing · https://www.paddle.com/help/manage/get-paid/when-and-how-do-i-get-paid
- Lemon Squeezy: https://lemonsqueezy.com/pricing · https://docs.lemonsqueezy.com/help/getting-started/fees · https://docs.lemonsqueezy.com/api/license-api
- Keygen: https://keygen.sh/docs/
- GitHub Sponsors: https://docs.github.com/en/sponsors/getting-started-with-github-sponsors/about-github-sponsors
- Stripe payout sang Vietnam (bản thử nghiệm): https://docs.stripe.com/changelog/clover/2026-01-28/cross-border-payouts-new-countries
- PayPal Vietnam: https://www.paypal.com/vn/webapps/mpp/merchant-fees
- Cloudflare: https://developers.cloudflare.com/workers/platform/pricing/ · https://developers.cloudflare.com/d1/platform/pricing/
- VAT EU (OSS): https://vat-one-stop-shop.ec.europa.eu/one-stop-shop_en
- MB (⚠ file có thể của MBV): https://storage.mbv.com.vn/website/2025/04/04/b05c4b79de_BIEU_PHI_DICH_VU_KHACH_HANG_CA_NHAN.pdf
