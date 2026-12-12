# Brief cho Claude in Chrome: tạo bài và đăng Facebook để tìm khách đầu tiên cho Recto

**Ngày soạn:** 2026-12-12
**Người giao việc:** chủ dự án Recto (tài khoản Facebook đang đăng nhập trong trình duyệt là của họ).
**Người thực hiện:** Claude in Chrome.

Đọc hết file này trước khi làm gì. Mọi chỗ có dạng `[[...]]` là giá trị chủ dự án chưa điền. **Nếu còn bất kỳ `[[...]]` nào trong bài định đăng, dừng lại và hỏi chủ dự án. Không tự bịa giá trị.**

---

## 0. Luật cứng (không có ngoại lệ)

1. **Không đăng gì khi chưa có "OK" rõ ràng của chủ dự án** trong cuộc trò chuyện này, cho **từng** bài và **từng** nhóm. Trước mỗi lần đăng, hiện cho họ: nội dung đầy đủ, tên nhóm, tóm tắt luật nhóm, rồi chờ.
2. **Không nhập mật khẩu, mã 2FA, thông tin thanh toán.** Nếu Facebook hiện đăng nhập lại, checkpoint, captcha, xác minh danh tính hoặc cảnh báo hoạt động bất thường: **dừng ngay và báo chủ dự án.** Không tìm cách vượt qua.
3. **Chỉ dùng tài khoản đang đăng nhập.** Không tạo tài khoản, không dùng nhiều tài khoản, không nhờ ai bình luận/thích hộ để tạo tương tác giả.
4. **Không bịa**: không lời chứng thực, không số liệu "đã có X khách", không ảnh chụp màn hình tính năng chưa có. Chỉ dùng sự thật ở §2.
5. **Công khai mối quan hệ**: bài nào cũng phải nói rõ "mình là người làm ra sản phẩm này".
6. **Không nhắn riêng cho người lạ.** Chỉ trả lời bình luận, hoặc tin nhắn của người đã chủ động hỏi.
7. **Không đổi cài đặt tài khoản/trang/nhóm, không mua quảng cáo, không gắn thẻ người khác, không mời bạn bè hàng loạt.**
8. Nếu nhóm cấm quảng cáo/tự giới thiệu, hoặc cần phê duyệt mà chưa rõ luật: **bỏ nhóm đó**, ghi lại lý do.

## 1. Mục tiêu

Tìm **vài developer/đội phần mềm Việt Nam thật sự có nhu cầu** xem hoặc sửa PDF trong ứng dụng web, để họ dùng thử và cho phản hồi (khách đầu tiên). Không cần nhiều lượt thích; cần vài cuộc trao đổi thật. Thành công của tuần đầu là: 3–5 cuộc trò chuyện có chất lượng, vài người cài thử, vài phản hồi cụ thể.

## 2. Sản phẩm: sự thật được phép dùng

Recto là bộ công cụ PDF (SDK) viết bằng **Rust, biên dịch ra WebAssembly**. Chạy ngay trong trình duyệt của người dùng nên **file PDF không rời khỏi thiết bị** (cho `<pdf-editor>` và SDK trình duyệt).

- Cài: `npm install @rectopdf/editor @rectopdf/sdk` (cũng có `@rectopdf/react`, `@rectopdf/vue`; crate Rust `rectopdf`). Phiên bản hiện tại ghi trong README: npm 0.2.0, crate 0.3.0. **Kiểm tra lại trên npm trước khi đăng.**
- Thẻ HTML `<pdf-editor>` là Web Component, dùng được trong HTML thuần, React, Vue, Angular, Svelte. Giao diện có tiếng Việt (`lang="vi"`).
- Làm được (theo trang chủ và tài liệu): xem, hiển thị, tìm kiếm văn bản (có tìm không phân biệt dấu tiếng Việt), sửa chữ trực tiếp trên trang, điền form, ghi chú, ghép/tách file, xoay/xoá/sắp xếp/trích trang.
- Trạng thái: **bản 0.x, giai đoạn sớm.** Giới hạn công khai: https://recto.lynx-lab.org/docs/guide/pdf-editor#current-limitations
- Link: trang chủ https://recto.lynx-lab.org · tài liệu https://recto.lynx-lab.org/docs/ · giá https://recto.lynx-lab.org/pricing · bản miễn phí chạy thử https://recto.lynx-lab.org/app
- Mô hình giá: `[[MÔ TẢ GIÁ VÀ ĐIỀU KIỆN MIỄN PHÍ: ví dụ gói Dev X đô/tháng, miễn phí nếu doanh thu dưới Y]]` (chủ dự án điền sau khi giá chính thức lên site; bài phải khớp trang `/pricing`).
- Liên hệ nhận phản hồi: `[[EMAIL HOẶC LINK FORM]]`.

**Nếu nhắc tới `/app`:** trang đó gửi một mã băm của file (không phải nội dung) để đếm số lần sửa miễn phí mỗi ngày. Phải nói đúng như vậy nếu được hỏi về riêng tư. Chỉ nhắc `/app` nếu chủ dự án xác nhận nó đang sửa được; nếu không, chỉ nói "xem và tìm kiếm".

### Cấm nói (trừ khi chủ dự án đổi lệnh bằng văn bản)

- **Che thông tin (redaction), ký số/xác thực chữ ký, PDF/A, PDF/UA, mã hoá, máy chủ REST.** Các tính năng này đang được hoàn thiện; không quảng cáo, không dùng ảnh minh hoạ. Nếu có người hỏi, trả lời: "phần này đang hoàn thiện, bạn xem mục giới hạn trong tài liệu, mình sẽ báo khi sẵn sàng".
- So sánh với Adobe, Apryse, Nutrient, Foxit, Syncfusion hay bất kỳ đối thủ nào về giá, tốc độ, kích thước, độ an toàn. Không dùng "rẻ hơn", "nhanh hơn", "tốt nhất", "số 1".
- Bất kỳ con số benchmark hay thống kê nào không có trong §2.
- "Không bao giờ gọi về máy chủ", "không cần server" (sẽ có công cụ lấy khoá cấp phép khi build; xem §6 để trả lời đúng).
- Hứa hẹn tính năng, thời gian, giá ưu đãi, hỗ trợ tích hợp, nếu không được chủ dự án ghi ở mục "Ưu đãi" bên dưới.

**Ưu đãi cho khách đầu tiên (chủ dự án quyết định):** `[[ĐIỀN HOẶC GHI "KHÔNG CÓ"]]`.

## 3. Đối tượng và nơi đăng

Người cần tìm:
- Developer web/full-stack, đội phần mềm outsource, startup làm sản phẩm có hợp đồng, hồ sơ, hoá đơn, biểu mẫu PDF.
- Người tự làm sản phẩm đơn lẻ (freelancer) cần xem/sửa PDF trong web mà không muốn upload file lên server.

Thứ tự đăng:
1. **Trang/profile của chủ dự án** (không phụ thuộc luật nhóm). Chủ dự án chỉ định đăng ở đâu: `[[PROFILE HAY TÊN TRANG]]`.
2. **Tối đa 8 nhóm** trong đợt đầu, chọn bằng cách tìm: "lập trình web Việt Nam", "ReactJS", "Vue.js", "Angular", "Node.js", "Rust Việt Nam", "freelancer IT", "startup Việt Nam", "cộng đồng developer". Chỉ chọn nhóm:
   - còn hoạt động (có bài trong 7 ngày gần đây),
   - có luật nhóm rõ ràng cho phép chia sẻ sản phẩm/dự án cá nhân (đọc mục "Giới thiệu" và bài ghim),
   - không yêu cầu trả lời câu hỏi gia nhập bằng thông tin sai.
3. Với mỗi nhóm, ghi lại: tên, số thành viên, luật tóm tắt, quyết định (đăng/bỏ) và lý do.

**Nhịp độ:** tối đa 2 nhóm mỗi ngày, mỗi nhóm 1 bài, cách nhau vài giờ. **Mỗi nhóm một phiên bản văn khác nhau** (đổi câu mở đầu, đổi ví dụ), không sao chép nguyên văn giữa các nhóm. Đăng giờ cao điểm của dev Việt Nam: tối 20:00–22:00 hoặc trưa 12:00–13:00.

## 4. Mẫu bài (tiếng Việt, chủ dự án sửa trước khi duyệt)

Giọng văn: thân thiện, ngắn, như người trong nghề chia sẻ với người trong nghề. Không viết hoa quảng cáo, không dùng quá 2 emoji. Chữ `[[...]]` phải được thay hết.

### Bài A: giới thiệu cho nhóm developer web

> Mình là người làm ra Recto, nên nói trước là mình đăng bài này để xin phản hồi từ anh em.
>
> Mình hay gặp bài toán: web app cần cho người dùng xem hoặc sửa PDF (hợp đồng, biểu mẫu) mà không muốn upload file lên server. Mình làm Recto: bộ PDF viết bằng Rust, biên dịch ra WebAssembly, chạy ngay trên trình duyệt, file ở lại máy người dùng.
>
> Hiện làm được: xem và tìm kiếm (có tìm không dấu tiếng Việt), sửa chữ trực tiếp trên trang, điền form, ghi chú, ghép/tách file. Giao diện có tiếng Việt. Dùng được với HTML thuần, React, Vue.
>
> ```
> npm install @rectopdf/editor @rectopdf/sdk
> ```
> ```html
> <pdf-editor src="/file.pdf" lang="vi" style="height:100vh"></pdf-editor>
> ```
>
> Còn ở giai đoạn sớm (0.x), mục giới hạn nói thẳng ở đây: https://recto.lynx-lab.org/docs/guide/pdf-editor#current-limitations
> Giá: `[[GIÁ]]`. Tài liệu: https://recto.lynx-lab.org/docs/
>
> Ai đang làm tính năng PDF thì thử giúp mình, comment hoặc gửi `[[EMAIL]]` cái gì còn thiếu hoặc lỗi. Cảm ơn anh em.

### Bài B: nhờ thử bằng PDF tiếng Việt (tìm phản hồi thật)

> Nhờ anh em thử giúp: mở một file PDF tiếng Việt của mình trên https://recto.lynx-lab.org/app (xử lý ngay trên trình duyệt, nội dung file không rời máy; trang chỉ gửi mã băm để đếm số lần sửa miễn phí mỗi ngày) rồi tìm kiếm có dấu và không dấu, thử sửa một chữ.
>
> Mình đang cần biết: file nào hiển thị sai chữ, tìm kiếm trượt, hoặc sửa xong bị lệch dòng. Comment mô tả giúp mình (đừng gửi file có dữ liệu cá nhân). Mình là người làm ra, đang sửa liên tục theo phản hồi.

(Chỉ dùng bài B khi chủ dự án xác nhận `/app` đang sửa được.)

### Bài C: ngắn cho nhóm tập trung vào kỹ thuật (React/Vue)

> Chia sẻ cách nhúng trình xem/sửa PDF vào React trong vài dòng, chạy hoàn toàn ở client (WebAssembly, file không upload).
>
> ```tsx
> import { PdfEditor } from '@rectopdf/react';
> <PdfEditor src={url} lang="vi" onSave={(bytes) => send(bytes)} style={{height:'100vh'}} />
> ```
>
> Mình là tác giả (Recto, Rust → WASM). Còn giai đoạn sớm 0.x, giới hạn công khai ở tài liệu: https://recto.lynx-lab.org/docs/
> Muốn nghe góp ý từ ai đã tích hợp PDF vào web: thấy thiếu gì thì comment giúp mình.

### Bài D: giá minh bạch (cho nhóm freelancer/startup, chỉ dùng khi giá đã lên site)

> Mình làm một bộ PDF chạy trong trình duyệt và niêm yết giá công khai: `[[GIÁ DEV, ĐIỀU KIỆN MIỄN PHÍ, ENTERPRISE]]`. Chi tiết: https://recto.lynx-lab.org/pricing
> Mình là tác giả, đang tìm vài đội dùng thử và cho ý kiến về giá có hợp lý không.

## 5. Quy trình làm việc

1. **Kiểm trước:** mở https://recto.lynx-lab.org, `/pricing`, `/docs/`, `/app`. Ghi lại: trang có mở được không, giá trên site khớp với `[[GIÁ]]` chủ dự án đưa không, `/app` có sửa được không. Nếu khác, **dừng và báo**.
2. Tìm và đánh giá nhóm theo §3; gửi chủ dự án danh sách và đề xuất đăng/bỏ.
3. Với từng bài đã chọn: soạn bản riêng cho nhóm, **gửi bản nháp chờ OK**, rồi mới đăng.
4. Sau khi đăng: lưu **URL bài**, giờ đăng, nhóm.
5. **Sau 24 giờ và 72 giờ:** đọc bình luận, ghi số lượt phản ứng/bình luận, liệt kê câu hỏi và người tỏ ý quan tâm. Trả lời bình luận theo §6, **nhưng trước khi gửi, trình chủ dự án duyệt nội dung** với các câu trả lời ngoài bộ mẫu.
6. Nếu bài bị gỡ, nhóm cảnh báo, hoặc bị phản ứng tiêu cực: dừng đăng thêm, báo chủ dự án, không cãi lại.

## 6. Bộ trả lời mẫu (dùng đúng ý, đừng thêm tuyên bố mới)

- **File có bị upload không?** "Không. Engine chạy trong trình duyệt và nội dung file ở lại máy người dùng. Code của bạn vẫn có thể tự tải PDF từ server của bạn. Trang chạy thử `/app` chỉ gửi mã băm của file để đếm số lần sửa miễn phí." (Nếu hỏi sâu về khoá giấy phép: khoá được kiểm offline lúc chạy; có công cụ lấy khoá mới khi build. Chi tiết ghi ở tài liệu giấy phép. `[[CẬP NHẬT SAU KHI SERVER KHOÁ LÊN]]`)
- **Hỗ trợ tiếng Việt không?** "Có. Giao diện có tiếng Việt, tìm kiếm không phân biệt dấu, sửa chữ có dấu chạy đúng khi PDF nhúng sẵn font. Một số PDF dùng font cũ (như `.VnTime`, VNI) chưa được hỗ trợ riêng; nếu bạn gặp, gửi mô tả giúp mình."
- **Giá bao nhiêu / miễn phí không?** Trích đúng từ trang `/pricing`, kèm link. Không so sánh với hãng khác.
- **Giấy phép là gì?** Trích đúng từ trang giấy phép trên site. Khuyên người hỏi đọc văn bản gốc. Không diễn giải pháp lý.
- **Có hỗ trợ che thông tin/ký số/PDF-A không?** "Đang hoàn thiện, bạn xem mục giới hạn trong tài liệu, mình sẽ báo khi sẵn sàng."
- **Khác gì pdf.js?** "pdf.js là trình xem mã nguồn mở rất tốt. Recto cho phép sửa chữ trực tiếp trên trang. Hai thứ giải quyết bài toán khác nhau." (Chỉ nói đến mức này.)
- **Báo lỗi:** cảm ơn, hỏi các bước tái hiện (không xin file có dữ liệu cá nhân), ghi lại cho chủ dự án. Không hứa thời gian sửa.
- **Câu hỏi về hợp đồng doanh nghiệp, bảo mật, thanh toán, hoàn tiền, pháp lý:** "Bạn gửi qua `[[EMAIL]]` nhé, mình trả lời kỹ ở đó." Rồi báo chủ dự án.

## 7. Báo cáo sau mỗi bài

Ghi vào bảng (gửi chủ dự án):

| Ngày giờ | Nơi đăng | URL bài | Thành viên | Phản ứng 24h | Bình luận 24h | Người quan tâm / câu hỏi | Ghi chú |
|---|---|---|---|---|---|---|---|

Ngoài bảng, nêu **ba điều đáng chú ý nhất** (câu hỏi lặp lại, lời chê, nhu cầu chưa có trong sản phẩm) và **đề xuất bước kế tiếp**. Không thêm số liệu không đo được.

## 8. Việc chủ dự án làm trước khi giao brief này (danh sách kiểm)

- [ ] Redaction và xác thực chữ ký đã sửa **hoặc** mọi quảng cáo tính năng đó trên site/README đã gỡ (hiện còn trên trang chủ).
- [ ] Giá, giấy phép, ngưỡng miễn phí và giới hạn đã lên site; điền hết các `[[...]]` ở §2, §4, §6.
- [ ] Thanh toán chạy thử đầu-cuối; có chính sách hoàn tiền và riêng tư.
- [ ] `/app` đã sửa được (hoặc bỏ bài B).
- [ ] Chuẩn bị 1–2 ảnh/GIF minh hoạ làm từ file mẫu không có dữ liệu cá nhân; đưa cho Claude in Chrome, không để nó tự chụp từ dữ liệu thật.
- [ ] Có sẵn `[[EMAIL HOẶC FORM]]` nhận phản hồi và người đọc email đó.
- [ ] Quyết định mục "Ưu đãi" ở §2 và nơi đăng đầu tiên ở §3.
