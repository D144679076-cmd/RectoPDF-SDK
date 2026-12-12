# Kế hoạch SEO + GEO kiểu iLovePDF: kéo traffic vào editor web (`/app`)

**Ngày:** 2026-12-12 · **Trạng thái:** kế hoạch, **chưa sửa gì trong repo**
**"Open editor"** ở đây hiểu là trang `/app` (Recto Free editor) trên recto.lynx-lab.org. Nếu ý khác thì sửa lại.
Liên quan: [mobile-vn-keyword-research-2026-12-11.md](mobile-vn-keyword-research-2026-12-11.md) (từ khoá, GEO, đối thủ).

---

## 1. iLovePDF làm gì (quan sát từ kết quả tìm kiếm)

- **Mỗi việc một trang riêng**, mỗi trang là công cụ chạy được ngay (ghép, tách, ký, che, sửa…), URL theo từng ngôn ngữ (vd. `ilovepdf.com/vi/them-chu-ky-va`).
- **Bài hướng dẫn** bám theo công cụ (vd. "How to redact a PDF on mobile", "How to merge PDF files on iOS or Android") dẫn người đọc vào đúng công cụ.
- Miễn phí có giới hạn, trả tiền để bỏ giới hạn; có app điện thoại.
- Họ có tên miền lâu năm và hàng chục ngôn ngữ. **Mình không thể thắng ở "merge pdf", "compress pdf" bằng tiếng Anh.** Chỉ chép *cấu trúc*, và đánh ở chỗ mình khác biệt.

## 2. Hiện trạng site (đã kiểm tra trong repo)

| Mục | Hiện có | Khoảng cách |
|---|---|---|
| Nền tảng | VitePress, 56 trang `.md`, EN + VI | — |
| SEO kỹ thuật | canonical, OG, hreflang, JSON-LD (SoftwareApplication, FAQ, TechArticle, HowTo, Breadcrumb), sitemap, robots cho phép bot AI, `llms.txt` | Tốt, dùng lại được |
| Trang công cụ | **Chỉ một trang `/app` chung chung** | Cần mỗi việc một trang |
| Tiếng Việt | 10 trang (trang sản phẩm + 3 hướng dẫn) | Gần như chưa có nội dung cho người dùng cuối |
| Đo lường | **Không có analytics nào** (đã grep) | Không biết ai vào, ai mở file, ai lưu |
| `/app` | `tools="view"` khi chưa có khoá; sửa cần khoá Pro khoá theo tên miền + hạn mức 3 file/ngày | **Cần xác nhận trên site thật** khách mới vào dùng được gì, bản lưu có watermark không (tài liệu nói bản Free có watermark thử nghiệm) |

## 3. Editor làm được gì (quyết định mình bán được trang nào)

| Việc | Có trong editor? | Trang công cụ |
|---|---|---|
| Sửa chữ có sẵn tại chỗ | **Có** (điểm khác biệt: không chỉ chèn ô chữ đè lên, không tải file lên) | Làm được ngay |
| Xem, tìm kiếm | Có | Làm được ngay |
| Đánh dấu (highlight, gạch, vẽ, hình) | Có (Pro) | Làm được ngay |
| Điền form AcroForm | Có (Pro) | Làm được ngay |
| Xoay, xoá, sắp xếp, trích trang | Có, ở thanh ảnh thu nhỏ (Pro) | Làm được ngay |
| Ghép, tách PDF | **Chỉ trong code**, chưa có giao diện | Cần làm giao diện |
| Ký tên bằng hình vẽ tay | **Chưa có** (công cụ Sign là PAdES cho Enterprise) | Cần làm công cụ mới |
| Che thông tin | Có nhưng **đang rò dữ liệu** | Chờ sửa lỗi |
| Kiểm tra chữ ký số | Có nhưng **đang báo sai** | Chờ sửa lỗi |
| Sửa lỗi font tiếng Việt | **Chưa có** | Chờ làm tính năng |
| Nén PDF, chuyển PDF ↔ Word/Excel/ảnh | **Không có engine** | **Không làm** (đây là phần lượng tìm kiếm lớn nhất của iLovePDF; không có thì đừng tạo trang) |

## 4. Kiến trúc: trang công cụ theo dữ liệu

- Một layout `tool` + một file dữ liệu (VitePress dynamic routes) sinh trang cho từng ngôn ngữ. **Không** nhân bản thủ công.
- Mỗi trang gồm: H1 đúng việc cần làm → vùng thả file (editor đã bật sẵn công cụ phù hợp, ví dụ `tools="text"`) → 3–5 bước có ảnh → ghi chú riêng tư ("file không rời máy bạn") → **giới hạn thật của công cụ** → FAQ riêng của trang → "công cụ khác" → liên kết sang hướng dẫn.
- **Không tải WASM cho đến khi người dùng bấm** (đã có trong checklist hiệu năng) để điểm Core Web Vitals tốt.
- Dữ liệu có cấu trúc theo trang: HowTo + FAQPage + SoftwareApplication + Breadcrumb (đã có khuôn).
- Chống nội dung mỏng: mỗi trang phải có nội dung riêng và đúng sự thật; **không** sinh hàng trăm trang gần giống nhau (chính sách nội dung hàng loạt của Google).

### Danh sách trang

| Giai đoạn | Trang (VI / EN) | Điều kiện |
|---|---|---|
| 1 (làm ngay) | `/vi/sua-pdf` · `/edit-pdf`, `/vi/xem-pdf` · `/view-pdf`, `/vi/danh-dau-pdf` · `/highlight-pdf`, `/vi/dien-form-pdf` · `/fill-pdf-form`, `/vi/xoay-pdf`, `/vi/xoa-trang-pdf`, `/vi/sap-xep-trang-pdf`, `/vi/tach-pdf` (trích trang), kèm trang tổng hợp `/tools` | Chỉ cần xác nhận hạn mức và watermark trên `/app` |
| 2 | `/vi/ghep-pdf` · `/merge-pdf`, `/vi/ky-pdf` · `/sign-pdf` (vẽ tay) | Làm giao diện ghép/tách và công cụ ký hình |
| 3 | `/vi/sua-loi-font-pdf`, `/vi/che-thong-tin-pdf`, `/vi/kiem-tra-chu-ky-so-pdf` | Sau các bước engine 1–3 |

## 5. GEO (công cụ trả lời AI)

- Mỗi trang mở đầu bằng **câu trả lời thẳng** cho câu hỏi người dùng hay hỏi AI; có đoạn "Cách làm" dạng đánh số và "Khi nào không dùng được".
- Câu trả lời ghi **chính xác những gì đã kiểm chứng** (R20). Không so sánh với iLovePDF/Smallpdf nếu chưa có báo cáo so sánh đã kiểm chứng trong repo (`docs/competitive-feature-report-2026-11-07.md` đã có sẵn; chỉ dùng điều có trong đó).
- Đo hằng tháng bằng bộ câu hỏi trong mục 7 của file nghiên cứu từ khoá; câu nào AI trả lời sai hoặc trích nguồn yếu thì viết/sửa trang tương ứng.
- Đăng lại bài lên Viblo, YouTube, diễn đàn: mỗi bài cần bạn duyệt (R13).

## 6. Đo lường (hiện đang trống)

- Search Console + Bing Webmaster (đã có trong checklist hàng tháng).
- **Analytics không cookie** (ví dụ Cloudflare Web Analytics, miễn phí). Chỉ đếm: vào trang, mở file, bắt đầu sửa, lưu, bấm mua. **Không bao giờ đo nội dung file.** Phải ghi rõ trên trang quyền riêng tư vì thương hiệu là "không tải file lên".
- Phễu chính: vào trang công cụ → mở file → có chỉnh sửa → lưu → bấm xem gói Pro.

## 7. Rủi ro và kỳ vọng

- Tên miền mới (subdomain), cạnh tranh với iLovePDF/Smallpdf/Adobe. Vaultaire mất 2 tháng mới có 26 lượt click từ Google. **Chưa thể hứa lượng traffic.** Mốc đo đầu tiên: 6–8 tuần sau khi trang lên.
- Nếu bản lưu từ `/app` có watermark hoặc hạn mức 3 file/ngày quá chặt, traffic về sẽ bỏ đi và để lại đánh giá xấu. Cần cân nhắc **giới hạn theo lượt dùng thay vì watermark**, như iLovePDF.
- Giá Pro hiện là cho dev (150 đô/năm). Khách cá nhân cần mức giá và cách thanh toán khác (chưa có cổng thanh toán).
- Lỗi rò dữ liệu khi che thông tin: không được tạo trang "che thông tin" cho đến khi sửa xong.

## 8. Thứ tự việc (mỗi việc một agent Sonnet, tuần tự — R15; test UI thật bằng Playwright — R19)

1. **T1:** layout `tool` + dữ liệu + trang tổng hợp `/tools` + 1 trang mẫu (`/edit-pdf`, `/vi/sua-pdf`) + e2e + kiểm tra sitemap/hreflang/JSON-LD.
2. **T2:** analytics không cookie + trang quyền riêng tư (cần bạn quyết).
3. **T3:** các trang giai đoạn 1 còn lại, nội dung tiếng Việt thật, ảnh minh hoạ.
4. **T4:** bài hướng dẫn trả lời thẳng, gắn với từng công cụ.
5. **T5:** giao diện ghép/tách + công cụ ký hình (giai đoạn 2).
6. Trang giai đoạn 3 sau các bước engine đã bàn.

Deploy lên site và mọi bài đăng ra ngoài chỉ làm khi bạn đồng ý (R13).

## 9. Cần bạn quyết

1. Cho phép gắn analytics không cookie (Cloudflare Web Analytics)?
2. Mở rộng cho khách cá nhân: giữ "3 file/ngày + trả tiền", hay đổi thành giới hạn khác?
3. Bắt đầu T1 ngay (chỉ commit ở máy, không deploy)?
