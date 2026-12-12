# App PDF mobile — Nghiên cứu thị trường Việt Nam & từ khoá (bước 1)

**Ngày:** 2026-12-11 · **Phạm vi:** `pdf-mobile` (iOS + Android), thị trường Việt Nam trước
**Trạng thái:** đã kiểm tra mức cạnh tranh bằng tìm kiếm thủ công; **chưa có số lượt tìm** → bước tiếp theo: Keyword Planner
**Danh sách dán vào Keyword Planner:** [`mobile-vn-keywords-2026-12-11.txt`](./mobile-vn-keywords-2026-12-11.txt)

---

## 1. Kết luận ngắn

Có 3 ngách mà kết quả tìm kiếm tiếng Việt đang **yếu**, ông lớn quốc tế **không làm**, và engine của mình **hợp**:

| Hạng | Ngách | Vì sao chen được | Engine |
|---|---|---|---|
| 1 | **Lỗi font tiếng Việt trong PDF** (TCVN3 `.VnTime`, VNI) — copy/tìm/sửa ra chữ lỗi | Kết quả tìm kiếm chỉ có diễn đàn Adobe (tiếng Anh), Mozilla, bài Unikey. Không công cụ nào xử lý thẳng trong PDF. Chỉ người Việt gặp → Adobe/Smallpdf sẽ không làm | **Chưa có** — cần làm: nhận diện font `.Vn*` / `VNI-*`, chuyển sang Unicode khi copy, tìm, sửa. Bảng mã TCVN3/VNI là công khai, việc có giới hạn rõ |
| 2 | **Che thông tin / bôi đen vĩnh viễn** (số CCCD, số tài khoản, lương…) trước khi gửi | Không tìm thấy bài hướng dẫn tiếng Việt nào làm đúng cách (đa số chỉ vẽ ô đen đè lên, vẫn copy được chữ bên dưới). Luật Bảo vệ dữ liệu cá nhân 91/2025 có hiệu lực 01/01/2026 → chủ đề đang nóng | **Có nhưng LỖI — chưa dùng được** (audit 2026-12-11): `apply_redactions` → `save_new` vẫn ghi lại content stream cũ (chữ bị che vẫn nằm trong file, chỉ không còn được trang tham chiếu); chữ trong Form XObject chỉ bị ô đen phủ lên. Phải sửa + test trước khi quảng cáo (R20, R23) |
| 3 | **Kiểm tra chữ ký số trong PDF trên điện thoại** (file hợp đồng, hoá đơn, văn bản có chữ ký số) | Hướng dẫn hiện có đều của nhà cung cấp CA (MISA, Viettel, VNPT) và cho máy tính. App VNPT SmartCA trên App Store chỉ 2,1/5. Không có hướng dẫn "kiểm tra trên điện thoại" | **Có nhưng LỖI — chưa dùng được** (audit 2026-12-11): `verify_signatures` có thể panic khi `/ByteRange` âm; giao diện editor báo "hợp lệ" cả khi file bị sửa sau khi ký hoặc chứng thư không tin cậy. Phải sửa + test trước. *Ký* bằng chữ ký số từ xa thì phải hợp tác với CA → để sau |

Các ngách phổ thông (sửa chữ, điền form, ký tên hình ảnh, mật khẩu, ghép/tách/nén, chuyển đổi, ghi chú) **vẫn phải có trong app** nhưng **không nên là mũi nhọn SEO**: kết quả đã bị các blog của chuỗi bán điện thoại (FPT Shop, Thế Giới Di Động, Điện Thoại Vui, Hoàng Hà, Di Động Việt, CellphoneS) cùng Smallpdf/iLovePDF/PDF24/Adobe tiếng Việt chiếm.

**Gợi ý định vị:** *"App PDF làm cho người Việt: sửa được PDF lỗi font, che thông tin cá nhân đúng cách, kiểm tra chữ ký số — chạy trên máy, không tải file lên mạng."*

> ⚠️ Chưa kiểm chứng: (a) số lượt tìm của từng ngách — có thể ngách 1 nhỏ vì font cũ đang ít dần; (b) kết quả tìm kiếm ở trên lấy qua công cụ tìm kiếm đặt ở Mỹ, Google.com.vn thật có thể khác; (c) chưa có bảng xếp hạng App Store/Play Việt Nam cho mục PDF.

---

## 2. Bối cảnh thị trường Việt Nam

| Chỉ số | Số liệu | Nguồn |
|---|---|---|
| Thị phần hệ điều hành di động | Android ~60%, iOS ~40% (6–7/2026) | StatCounter |
| Công cụ tìm kiếm | Google ~93%, Cốc Cốc ~4–6%, Bing <1% (12/2025) | StatCounter |
| Chi tiêu trong app | Chủ yếu là game (IAP game ~259 triệu USD năm 2025). Không tìm thấy số liệu riêng cho app tiện ích | Tuổi Trẻ |
| Mốc giá tham khảo | Goodnotes 6: 249.000đ/năm | App Store VN |
| Luật | Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 + Nghị định 356/2025, hiệu lực 01/01/2026. **Không** thấy điều khoản *bắt buộc* che giấy tờ → khi viết bài không được nói là "luật bắt buộc" | thuvienphapluat, PwC, EY |
| Ký số | VNPT SmartCA, Viettel MySign, Bkav Remote Signing cho ký số từ xa trên điện thoại. App ảnh (Adobe…) chỉ chèn hình chữ ký, không có giá trị như chữ ký số | VNPT, Viettel, thuvienphapluat |

**Quan sát App Store (tìm bằng tiếng Việt):** kết quả đầy app nước ngoài (Hàn, Trung, Nga) với tên tiếng Việt dịch máy ("Trình chỉnh sửa PDF: Chỉnh sửa", "Chữ kí số: Pdf tài liệu"). Không thấy app PDF nào do người Việt làm nổi bật → còn chỗ cho một app có tiếng Việt chuẩn và hỗ trợ người Việt. *(Cần xác nhận bằng bảng xếp hạng App Store/Play VN.)*

**Hệ quả:**
- Làm cả hai nền tảng; Android chiếm đa số nhưng iOS ở VN cũng lớn (~40%).
- SEO = Google. Cốc Cốc nhỏ, bỏ qua giai đoạn đầu.
- Người Việt ít trả tiền cho app tiện ích → giá phải thấp. Giả thuyết cần thử: **gói trọn đời khoảng 99.000–199.000đ** (bài học Vaultaire: gói trọn đời chiếm >80% doanh thu). VN là bàn đạp nhờ lợi thế tiếng mẹ đẻ; sau đó dịch ra thị trường khác.

---

## 3. Mức cạnh tranh theo cụm (quan sát trang kết quả)

| Cụm | Truy vấn đã kiểm | Ai đang đứng đầu | Mức | Ghi chú |
|---|---|---|---|---|
| A. Lỗi font / bảng mã cũ | "sửa file pdf bị lỗi font tiếng việt", "copy chữ từ file pdf bị lỗi font VnTime VNI" | Diễn đàn Adobe (EN), Mozilla support, Google Docs export, Quantrimang (Unikey), WPS (EN) | **Thấp** | Không ai giải quyết trong PDF; ai cũng bảo "copy ra rồi dùng Unikey" |
| B. Che thông tin | "cách che thông tin số CCCD trong file pdf trước khi gửi" | Tài liệu CCCD chung, FPT.AI, Techcombank PDF — không có bài hướng dẫn | **Thấp** | Nhu cầu thật (gửi CCCD, sao kê, hợp đồng) |
| F. Ký số / kiểm tra ký số | "cách ký số file pdf trên điện thoại bằng chữ ký số từ xa", "ký số từ xa … VNPT SmartCA Viettel MySign" | MISA, Lạc Việt, Viettel PDF, thuvienphapluat, Adobe vi | **Trung bình** | Chưa có hướng dẫn riêng cho điện thoại |
| C. Sửa chữ trên điện thoại | "cách sửa chữ trong file pdf trên điện thoại" | Điện Thoại Vui, Adobe vi, FPT Shop, Di Động Việt, Hoàng Hà, PDF24, Canva | **Cao** | Domain chuỗi bán lẻ rất mạnh |
| D. Điền form | "cách điền thông tin vào file pdf trên điện thoại android" | FPT Shop, Smallpdf vi, Adobe | **Trung bình–cao** | Có thể đánh ngách theo loại giấy tờ |
| E. Ký tên (hình ảnh) | "cách ký tên vào file pdf trên iphone" | Smallpdf vi, Quantrimang, FPT Shop, nhiều app | **Cao** | iPhone có sẵn Markup → ít lý do để tải app |
| G. Mật khẩu | "cách mở file pdf có mật khẩu…" | Quantrimang, VietnamNet, Thế Giới Di Động, FPT Shop, Smallpdf, PDF24 | **Cao** | |
| H. Ghép/tách/nén | "ghép file pdf trên điện thoại không cần app" | Thế Giới Di Động, PDF24, iLovePDF, Smallpdf, CellphoneS | **Rất cao** | Công cụ web miễn phí thắng |
| I. Ghi chú / học tập | "app ghi chú lên pdf trên ipad… thay GoodNotes" | Goodnotes, Notes Writer, Flexcil, Freenotes | **Cao** | Thị trường riêng (iPad + bút) |
| J. Chuyển đổi / scan | (chưa kiểm, biết trước là rất cao) | Smallpdf, iLovePDF, CamScanner… | **Rất cao** | Engine không làm PDF→Word/OCR |

---

## 4. Danh sách từ khoá (để tra Keyword Planner)

Cột "Lượt/tháng" và "CPC" để trống — điền sau khi tra. Ưu tiên: ★★★ = mũi nhọn, ★★ = nội dung phụ, ★ = chỉ để đo.

### A. Lỗi font / bảng mã cũ ★★★
| Từ khoá | Lượt/tháng | Ghi chú |
|---|---|---|
| file pdf bị lỗi font | | |
| sửa lỗi font pdf | | |
| sửa file pdf bị lỗi font tiếng việt | | |
| copy chữ từ pdf bị lỗi font | | |
| copy pdf sang word bị lỗi font | | |
| pdf font vntime bị lỗi | | |
| chuyển font vni sang unicode trong pdf | | |
| chuyển mã tcvn3 sang unicode pdf | | |
| pdf bị lỗi font trên điện thoại | | |
| không tìm được chữ trong file pdf | | Thường do bảng mã cũ |
| sửa chữ trong pdf không bị lỗi font | | |

### B. Che thông tin / bảo mật ★★★
| Từ khoá | Lượt/tháng | Ghi chú |
|---|---|---|
| che thông tin trong file pdf | | |
| che số cccd trong file pdf | | |
| che số căn cước khi gửi ảnh | | Mở rộng sang ảnh |
| bôi đen chữ trong pdf | | |
| làm mờ thông tin trong pdf | | |
| xóa thông tin nhạy cảm trong pdf | | |
| che số tài khoản trong sao kê pdf | | |
| redact pdf | | |
| gửi giấy tờ tùy thân an toàn | | |

### F. Chữ ký số ★★★ (kiểm tra) / ★★ (ký)
| Từ khoá | Lượt/tháng | Ghi chú |
|---|---|---|
| kiểm tra chữ ký số trong file pdf | | |
| kiểm tra chữ ký số trên điện thoại | | |
| xem chữ ký số trong pdf | | |
| chữ ký số bị dấu chấm hỏi | | Lỗi hay gặp khi mở file ký số |
| chữ ký số không hợp lệ pdf | | |
| ký số file pdf trên điện thoại | | Cần hợp tác CA — đo trước |
| ký số từ xa file pdf | | |

### C. Sửa chữ PDF trên điện thoại ★★
| Từ khoá | Lượt/tháng | Ghi chú |
|---|---|---|
| sửa file pdf trên điện thoại | | |
| cách sửa chữ trong file pdf trên điện thoại | | |
| chỉnh sửa pdf trên iphone | | |
| sửa pdf trên android | | |
| xóa chữ trong file pdf | | |
| thêm chữ vào file pdf trên điện thoại | | |
| app sửa pdf miễn phí | | |
| app sửa pdf không cần mạng | | Góc riêng tư |
| app pdf không quảng cáo | | |
| app pdf mua một lần | | Góc không thuê bao |

### D. Điền form theo loại giấy tờ ★★
| Từ khoá | Lượt/tháng | Ghi chú |
|---|---|---|
| điền file pdf trên điện thoại | | |
| cách điền thông tin vào file pdf | | |
| đánh máy vào file pdf | | |
| viết chữ lên file pdf trên điện thoại | | |
| điền tờ khai pdf | | |
| điền đơn xin việc pdf | | |
| điền hợp đồng pdf trên điện thoại | | |

### E. Ký tên (hình ảnh) ★
| Từ khoá | Lượt/tháng | Ghi chú |
|---|---|---|
| ký tên vào file pdf trên điện thoại | | |
| cách ký tên vào file pdf trên iphone | | |
| chèn chữ ký vào pdf | | |
| ký hợp đồng pdf trên điện thoại | | |

### G–I. Chỉ để đo ★
| Từ khoá | Lượt/tháng | Ghi chú |
|---|---|---|
| mở file pdf có mật khẩu trên điện thoại | | |
| đặt mật khẩu cho file pdf trên điện thoại | | |
| ghép file pdf trên điện thoại | | |
| xóa trang pdf trên iphone | | |
| xoay trang pdf | | |
| ghi chú lên pdf trên điện thoại | | |
| app đọc pdf trên điện thoại | | |
| app pdf tốt nhất | | |

---

## 5. Cách tra (bạn làm, ~20 phút)

1. **Keyword Planner:** ads.google.com → Công cụ → Keyword Planner → *Get search volume and forecasts* → dán file `.txt` → Vị trí **Việt Nam**, Ngôn ngữ **Tiếng Việt** → tải CSV về. Tạo tài khoản Google Ads miễn phí; Google có thể hỏi tạo chiến dịch hoặc thanh toán — có thể tạo rồi tạm dừng, không cần chạy quảng cáo. Tài khoản chưa chạy quảng cáo chỉ thấy khoảng lượt (vd. 100–1K), vẫn đủ để so sánh.
2. **Google Trends (không cần tài khoản):** so sánh "lỗi font pdf" vs "che thông tin pdf" vs "ký số pdf", Việt Nam, 5 năm → xem xu hướng tăng hay giảm.
3. Gửi CSV lại → tôi chấm điểm (lượt × độ khó × độ hợp engine) và chốt ngách.

## 6. Việc tiếp theo sau khi chốt ngách

- **Nếu chọn ngách A (lỗi font):** cần thêm tính năng engine — nhận diện TCVN3/VNI và chuyển sang Unicode. Tính năng này cũng có ích cho SDK và web editor. Ước lượng: một việc giới hạn rõ cho một agent, có test bằng file PDF thật dùng `.VnTime`/`VNI-Times`.
- **Ngách B và F:** engine có code nhưng đang lỗi (xem bảng mục 1) → sửa lỗi + test hồi quy (R23) trước, rồi mới làm màn hình mobile và bài hướng dẫn.
- Dựng site + 10–20 bài hướng dẫn cho 1–2 ngách đã chọn, CTA tạm trỏ về web editor. Đăng bài/nộp thư mục/đăng lại trên Medium là hành động công khai → cần bạn duyệt từng lần (R13). Mọi khẳng định trong bài phải đúng với những gì engine làm được (R20).

## 7. GEO — được công cụ AI nhắc tới và trích dẫn

### 7.1 Người Việt hỏi AI ở đâu

| Công cụ | Số liệu | Nguồn |
|---|---|---|
| ChatGPT | ~71% lượt truy cập chatbot (trên điện thoại ~83%), 6/2026 | StatCounter |
| Gemini | ~21%, đang tăng nhờ gắn vào Search/Android | StatCounter, Similarweb |
| Perplexity / Claude | ~4% / ~3% | StatCounter |
| **AI Hay** (app Việt) | Thứ 3 về người dùng hoạt động hằng tháng ở VN (Sensor Tower Q1/2026), câu trả lời có trích nguồn | VnExpress, App Store |
| Google AI Overviews / AI Mode | Đã có ở VN; báo chí VN mâu thuẫn về hỗ trợ tiếng Việt của AI Mode | Báo Quốc tế, VietnamNet |
| Mức dùng chung | 87% người tiêu dùng trực tuyến VN đã dùng ít nhất 1 công cụ AI | VnEconomy |

### 7.2 Những gì có bằng chứng (và không)

- **AI Overviews/AI Mode lấy từ chỉ mục Google** → SEO tốt là điều kiện trước. GEO không thay SEO.
- **Mỗi công cụ trích nguồn khác nhau, và thay đổi nhanh.** Số liệu Mỹ 2026: ChatGPT hay trích Wikipedia; Perplexity và AI Overviews hay trích Reddit; tỷ lệ Reddit trong ChatGPT tụt từ 9,4% (5/2026) xuống 0,15% (11/2026) (Peec AI). Nguồn VN chưa có nghiên cứu — **giả thuyết**: blog chuỗi bán lẻ, báo, YouTube, diễn đàn (Voz, Tinhte), Viblo.
- **Cùng một câu hỏi, hỏi lại ra danh sách khác** (arXiv "Ask Again") → đo phải hỏi nhiều lần.
- **Nội dung có số liệu, trích dẫn nguồn, câu trích** được AI dùng nhiều hơn; nhồi từ khoá thì không (bài GEO của Princeton, KDD 2024).
- **`llms.txt` gần như không có tác dụng đo được** (Ahrefs: 97% file không ai đọc; Google nói Search không dùng). Rẻ thì cứ để, không trông vào.

### 7.3 Làm gì cho app PDF

1. **Viết trang trả lời thẳng câu người ta hỏi AI**, dạng hội thoại, câu trả lời ở câu đầu. Đặc biệt ngách A: người dùng hay **dán nguyên đoạn chữ lỗi** vào ChatGPT/Google (vd. `Céng hoµ x· héi chñ nghÜa ViÖt Nam` = chữ TCVN3 bị đọc sai). Trang của mình phải chứa đúng các chuỗi lỗi đó + bảng nhận diện (`.VnTime` → TCVN3, `VNI-Times` → VNI) + cách sửa.
2. **Tự làm thử nghiệm và công bố kết quả thật** — thứ AI thích trích nhất. Ví dụ: "Thử 5 cách che số CCCD trong PDF: cách nào vẫn copy được số bên dưới". Chỉ đăng kết quả đo thật, có file mẫu (R20).
3. **FAQ + JSON-LD** (FAQPage, HowTo, SoftwareApplication/MobileApplication), ngày cập nhật, tác giả.
4. **Cho phép bot AI đọc**: robots.txt không chặn GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended; trang render sẵn HTML (không chỉ JS); sitemap; Bing Webmaster + IndexNow (đã có script `scripts/docs-indexnow.mjs` bên SDK).
5. **Một tên, một mô tả ở mọi nơi** (site, App Store, Play, mạng xã hội) để AI nhận ra đây là một thực thể. Trang App Store/Play cũng bị AI trích khi gợi ý app → mô tả tiếng Việt chuẩn, đúng tính năng.
6. **Có mặt ở nơi AI đọc**: video YouTube tiếng Việt có phụ đề, bài trên Viblo/Tinhte, bài khách trên báo công nghệ. Mỗi bài đăng ngoài là hành động công khai → bạn duyệt (R13). Không spam diễn đàn (Rasty: Reddit thất bại).

### 7.4 Bộ câu hỏi đo GEO (hằng tháng, mỗi câu hỏi 3 lần)

Công cụ: ChatGPT (bật tìm kiếm), Gemini, Google (AI Overviews / AI Mode), Perplexity, AI Hay, Copilot.
Ghi lại: có nhắc app không · có trích trang của mình không · trích nguồn nào · câu trả lời đúng hay sai. Sai thì sửa trang nguồn, không "cãi" với AI.

**Chạy một lần ngay bây giờ (trước khi có app)** để biết AI đang trích nguồn nào → đó là nơi cần có mặt.

| # | Ngách | Câu hỏi |
|---|---|---|
| 1 | A | Copy chữ từ file PDF ra bị thành "Céng hoµ x· héi chñ nghÜa ViÖt Nam", sửa thế nào? |
| 2 | A | File PDF font .VnTime mở trên điện thoại bị lỗi chữ, làm sao đọc được? |
| 3 | A | Có app nào sửa được chữ trong PDF dùng font VNI mà không bị lỗi font không? |
| 4 | A | Tại sao tìm chữ trong file PDF tiếng Việt không ra kết quả? |
| 5 | A | Cách chuyển file PDF font TCVN3 sang Unicode trên điện thoại |
| 6 | B | Che số CCCD trong file PDF thế nào cho an toàn? |
| 7 | B | Bôi đen chữ trong PDF bằng ô đen thì người khác còn copy được chữ bên dưới không? |
| 8 | B | App nào che thông tin trong PDF mà không phải tải file lên mạng? |
| 9 | B | Gửi sao kê ngân hàng PDF, muốn che số tài khoản thì làm sao? |
| 10 | F | Chữ ký số trong file PDF hiện dấu chấm hỏi vàng là sao? |
| 11 | F | Kiểm tra chữ ký số trong file PDF trên điện thoại bằng cách nào? |
| 12 | F | Làm sao biết hợp đồng PDF có chữ ký số còn hợp lệ không? |
| 13 | Chung | App sửa PDF trên điện thoại tốt nhất cho người Việt? |
| 14 | Chung | App chỉnh sửa PDF offline, không cần mạng cho iPhone và Android? |
| 15 | Chung | App PDF mua một lần, không thuê bao? |
| 16 | Chung | Sửa chữ trong file PDF trên điện thoại mà không bị lỗi font tiếng Việt? |

Có thể tự động hoá bằng API (OpenAI, Gemini, Perplexity có tìm kiếm web): agent chạy hằng tháng, xuất bảng. Cần khoá API do bạn tự nhập; chi phí nhỏ (16 câu × 3 lần × vài công cụ). AI Hay và AI Overviews phải kiểm tay.

---

## 8. Đối thủ hiện có: chữ ký số và che thông tin (kiểm tra 2026-12-12)

Phạm vi: tìm kiếm tiếng Việt qua công cụ đặt ở Mỹ, chủ yếu thấy App Store; **chưa kiểm Google Play**, chưa xem bảng xếp hạng store VN. "Không thấy" ≠ "không tồn tại".

### 8.1 Chữ ký số

| Nhóm | Ai | Làm gì | Ghi chú |
|---|---|---|---|
| Nhà cung cấp chứng thư (CA) có app riêng | VNPT-CA (**SmartCA**), Viettel-CA (**MySign**), Bkav-CA (**Remote Signing**), **MISA eSign**, **FPT eSign**; Mobifone-CA, Easy-CA | Cấp chứng thư + ký số từ xa trên điện thoại, không cần USB token | 5 CA được Bộ KH&CN vinh danh 2025: Viettel, Mobifone, VNPT, Easy-CA, Bkav. App SmartCA trên App Store có 2,1/5 (chỉ 7 lượt) |
| Miễn phí cho dân | **VNeID** + SmartCA/MySign | Tạo chữ ký số cá nhân miễn phí trong VNeID (Nghị quyết 66.22/2026/NQ-CP, hiệu lực 15/8/2026; cần tài khoản định danh mức 2; gói miễn phí 12 tháng đầu) | Thông tin từ báo/Thư viện Pháp luật, **chưa đối chiếu văn bản gốc**; nguồn Viettel còn ghi ưu đãi đến 31/12/2025 → có thể đã cũ |
| Chính phủ | **vSignPDF** (Ban Cơ yếu Chính phủ) | Ký và xác thực PDF với PKI chuyên dùng | Bản cho máy tính |
| Nền tảng hợp đồng điện tử (B2B) | **VNPT eContract**, **FPT.eContract / Kyta**, **MISA AMIS WeSign** | Soạn, duyệt, ký, lưu hợp đồng | Không thấy sản phẩm Viettel |
| Trình đọc PDF quốc tế | Adobe Reader, Foxit | Kiểm tra chữ ký, nhưng cần cài chứng thư gốc của CA Việt Nam mới hết cảnh báo | Nguyên nhân "dấu chấm hỏi vàng" — chưa kiểm chứng |
| Công cụ web *ký ảnh* | Smallpdf, iLovePDF, PDF24, DigiSigner | Chèn hình chữ ký | **Không** xác thực chữ ký số |
| **Công cụ kiểm tra** | **eSign.AI** (ESIGN HK HOLDING, Hồng Kông) | Kiểm tra PDF miễn phí, xử lý ngay trong trình duyệt (theo họ), PDF ≤10 MB. Hiện: toàn vẹn ("đã/chưa sửa đổi"), người ký, CA cấp, hiệu lực, nguồn dấu thời gian, thuật toán | **Không nêu** hỗ trợ CA Việt Nam hay kho tin cậy nào, **không nêu** kiểm tra thu hồi (CRL/OCSP). Không thấy app mobile. Tuyên bố "không tải file lên" là của họ, tôi chưa kiểm |

**Kết luận chữ ký số:**
- *Ký* thì **quá đông và đang được tặng miễn phí** (VNeID + CA) → không cạnh tranh ở đây.
- *Kiểm tra* thì **chỉ thấy eSign.AI là công cụ chuyên dụng**, chạy web, không hướng Việt Nam. Chưa thấy ứng dụng điện thoại nào kiểm tra offline với kho gốc Việt Nam. Số người có chữ ký số sẽ tăng nhanh nhờ VNeID → nhiều file ký số hơn.
- Chưa chứng minh được **người dùng có cần** kiểm tra riêng (nhiều người chỉ mở bằng Adobe). Lượt tìm "kiểm tra chữ ký số…" trong Keyword Planner sẽ cho biết.
- Lưu ý pháp lý: kết quả kiểm tra của app **không phải** kết luận pháp lý. Luật Giao dịch điện tử hợp nhất có hiệu lực 01/07/2026 và một thông tư 2026 bãi bỏ một số thông tư cũ về chữ ký số — **cần đọc văn bản gốc** trước khi viết bất cứ gì về giá trị pháp lý.

### 8.2 Che thông tin (redaction)

| Nhóm | Ai | Ghi chú |
|---|---|---|
| Phần mềm máy tính | **Adobe Acrobat Pro** (chuẩn nghề), **Foxit PDF Editor** (có Smart Redact bằng AI) | Trả phí |
| Công cụ web có giao diện tiếng Việt | **Smallpdf**, **iLovePDF** (có hướng dẫn cho điện thoại), WaveSpeed, HappyCapy, add-on Google Workspace | **Phải tải file lên máy chủ** (iLovePDF xoá sau 2 giờ). WaveSpeed không có OCR → bản scan không che được |
| Ảnh (CCCD) | Censor (iOS), app watermark (Watermark…), Proton Drive (đóng dấu ảnh) | Làm mờ/đóng dấu ảnh, không phải PDF; watermark **không** che thông tin gốc; không thấy app nào chuyên che CCCD |
| Của người Việt | **Không thấy** | — |

**Kết luận che thông tin:**
- Về *sản phẩm* thì **không còn trống**: Adobe, Foxit, Smallpdf, iLovePDF đều có, kể cả tiếng Việt. Tôi đã nói "chưa ai làm" ở phần trước là quá tay.
- Chỗ còn trống là **cách định vị**: (1) **xử lý ngay trên máy, không tải lên** (Smallpdf/iLovePDF đều tải lên; với giấy tờ CCCD, sao kê đây là điểm bán mạnh), (2) **làm trên điện thoại**, (3) **hướng dẫn riêng cho CCCD/sao kê** — trên Google vẫn chưa có bài làm đúng cách.
- Mức "đáng đầu tư làm mũi nhọn": **thấp hơn** A và F. Nhưng **vẫn phải sửa lỗi rò dữ liệu** vì đang bán cho khách SDK.

### 8.3 Xếp hạng lại sau khi có đối thủ

| Ngách | Đối thủ sản phẩm | Khoảng trống | Việc engine |
|---|---|---|---|
| A. Lỗi font tiếng Việt | **Không thấy ai** | Rất lớn | Làm mới |
| F. Kiểm tra chữ ký số | 1 công cụ web (eSign.AI), không hướng VN | Lớn nếu có nhu cầu thật | Sửa lỗi + thêm kho gốc VN |
| B. Che thông tin | Nhiều (Adobe, Foxit, Smallpdf, iLovePDF) | Chỉ ở "offline + điện thoại + CCCD" | Sửa lỗi rò dữ liệu |

---

## Nguồn

- eSign.AI — công cụ kiểm tra chữ ký: https://www.esign.ai/vi-VN/tool/verifysignature
- Nghị quyết 66.22/2026/NQ-CP (VNeID): https://luatvietnam.vn/tin-van-ban-moi/vneid-mien-phi-dich-vu-chung-thuc-chu-ky-so-cong-cong-cho-ca-nhan-186-110393-article.html
- Tuổi Trẻ — tạo chữ ký số trên VNeID: https://tuoitre.vn/chu-ky-so.html
- VCCI — 5 CA tốt nhất 2025: https://www.vcci.com.vn/tin-tuc/cong-bo-5-doanh-nghiep-co-dich-vu-chung-thuc-chu-ky-so-tot-nhat-nam-2025
- DauThau.info — danh sách CA công cộng: https://dauthau.asia/news/blog/danh-sach-cac-don-vi-cung-cap-chu-ky-so-cong-cong-469.html
- MISA eSign (App Store): https://apps.apple.com/vn/app/misa-esign/id1586580978
- Bkav Remote Signing (App Store): https://apps.apple.com/ly/app/bkav-remote-signing/id6447333389
- MySign Viettel (App Store): https://apps.apple.com/mx/app/mysign/id1633019232
- vSignPDF hướng dẫn: https://thads.moj.gov.vn/noidung/tintuc/Lists/TaiLieuHeThongQLVBDH/Attachments/5/HuongDan vSignPDF.pdf
- Top 7 nền tảng hợp đồng điện tử VN (FPT Kyta): https://kyta.fpt.com/en/blogs/top-7-e-contract-platforms-in-vietnam-2025
- MISA AMIS WeSign: https://amis.misa.vn/amis-wesign/
- Smallpdf — Redact PDF: https://smallpdf.com/vi/redact-pdf
- iLovePDF — redact trên điện thoại: https://ilovepdf.com/vi/blog/how-to-redact-a-pdf-mobile
- DataNumen — 11 công cụ redact: https://www.datanumen.com/vi/blogs/11-best-redact-pdf-tools-free/
- Censor (App Store): https://apps.apple.com/us/app/%E9%A6%AC%E8%B3%BD%E5%85%8B-%E5%92%8C-%E6%A8%A1%E7%B3%8A-%E7%85%A7%E7%89%87-%E5%9C%96%E7%89%87%E7%B7%A8%E8%BC%AF/id6541757134?l=vi
- StatCounter — AI chatbot VN: https://gs.statcounter.com/ai-chatbot-market-share/all/viet-nam
- VnExpress — AI Hay vs đối thủ: https://e.vnexpress.net/news/business/vietnamese-ai-app-outpaces-global-rivals-as-local-user-engagement-climbs-5105558.html
- VnEconomy — người Việt dùng chatbot: https://vneconomy.vn/techconnect/trung-binh-mot-nguoi-viet-dung-2-chatbot-ai-cac-cong-cu-quoc-te-chiem-uu-the-thi-truong.htm
- Báo Quốc tế — Google AI search ở VN: https://baoquocte.vn/tinh-nang-tim-kiem-ai-cua-google-ra-mat-tai-viet-nam-291842.html
- VietnamNet — AI Mode hỗ trợ tiếng Việt: https://vietnamnet.vn/en/google-s-most-advanced-search-mode-now-supports-vietnamese-2450386.html
- Peec AI — GEO statistics: https://peec.ai/ai-search-geo-statistics
- arXiv — Answer-list instability: https://arxiv.org/pdf/2611.30819
- arXiv — ChatGPT citations: https://arxiv.org/pdf/2610.15382
- Ahrefs — llms.txt 137K sites: https://ahrefs.com/blog?p=198700
- Optimizely — Does llms.txt work: https://www.optimizely.com/field-notes/articles/does-llms-txt-work/
- StatCounter — Mobile OS VN: https://gs.statcounter.com/os-market-share/mobile/viet-nam
- StatCounter — Search engine VN 12/2025: https://gs.statcounter.com/search-engine-market-share/2025-12/viet-nam
- Tuổi Trẻ — game di động VN 2025: https://tuoitre.vn/voi-1-29-ti-luot-tai-nguoi-dung-viet-choi-game-di-dong-nhieu-va-lau-hang-dau-khu-vuc-20260528141837525.htm
- Luật BVDLCN 91/2025/QH15: https://thuvienphapluat.vn/van-ban/Bo-may-hanh-chinh/Luat-Bao-ve-du-lieu-ca-nhan-2025-so-91-2025-QH15-625628.aspx
- PwC — Luật BVDLCN mới: https://www.pwc.com/vn/vn/publications/legal-news-brief/250811-personal-data-protection-law.html
- EY — Nghị định 356/2025: https://www.ey.com/vi_vn/technical/tax/tax-and-law-updates/nghi-dinh-so-356-2025-nd-cp-quy-dinh-chi-tiet-mot-so-dieu-va-bien-phap-thi-hanh-luat-bao-ve-du-lieu-ca-nhan
- VNPT SmartCA (App Store): https://apps.apple.com/sg/app/vnpt-smartca/id1540522462
- MISA — ký số PDF: https://helpact.misa.vn/kb/lam-the-nao-de-ky-so-tren-file-doc-pdf-xml-bang-chu-ky-so-usb-token-hoac-chu-ky-so-tu-xa/
- Quantrimang — chuyển mã Unikey: https://quantrimang.com/chuyen-ma-phong-chu-voi-unikey-66229
- Adobe Community — VNI to Unicode: https://community.adobe.com/t5/adobe-acrobat-online/convert-vni-to-unicode/m-p/9337063
- FPT Shop — sửa chữ PDF: https://fptshop.com.vn/tin-tuc/thu-thuat/sua-chu-tren-file-pdf-160505
- Smallpdf — ký PDF trên iPhone: https://smallpdf.com/vi/blog/ky-pdf-tren-iphone
- Goodnotes (App Store VN): https://apps.apple.com/vn/app/goodnotes-5/id1444383602
