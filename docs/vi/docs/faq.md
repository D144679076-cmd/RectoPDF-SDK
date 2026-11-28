---
title: Câu hỏi thường gặp
description: Trả lời ngắn về Recto - Recto là gì, file có bị tải lên không, dung lượng, trình duyệt hỗ trợ, giấy phép và giá, crate Rust và máy chủ REST, tiếng Việt và CJK.
---

# Câu hỏi thường gặp

## Recto là gì?

Recto là SDK PDF của LynxLabVN chạy ngay trong trình duyệt. Nó có web component `<pdf-editor>` dùng ngay, SDK TypeScript (`@rectopdf/sdk`) và crate Rust (`rectopdf`). Engine viết bằng Rust và biên dịch sang WebAssembly, nên việc đọc, hiển thị, trích xuất văn bản, tìm kiếm và chỉnh sửa diễn ra ngay trên thiết bị của người dùng. Xem [trang sản phẩm](%%HUB_URL%%).

## File PDF của tôi có bị tải lên máy chủ không?

Không. Engine chạy trong trình duyệt của người dùng và dữ liệu PDF ở lại đó. Recto không liên lạc với máy chủ Recto nào: khóa giấy phép được xác minh ngoại tuyến và trình chỉnh sửa không gửi analytics hay telemetry. Vẫn có hai việc có thể phát sinh lưu lượng mạng, và cả hai nằm trong tầm kiểm soát của bạn: mã của bạn tải PDF từ máy chủ của bạn (thuộc tính `src` thực hiện một `fetch` thông thường), và việc đóng dấu thời gian hoặc kiểm tra thu hồi PAdES, tức là liên lạc với máy chủ dấu thời gian và chứng thư mà bạn cấu hình.

## Dung lượng là bao nhiêu?

Engine là một file `.wasm`. Đo ngày 2026-11-28 với brotli mức 11: bản trình xem chỉ đọc là 3,2 MB, bản SDK đầy đủ là 4,2 MB. Riêng JavaScript của `<pdf-editor>` (không tính `.wasm`) là 36 KB brotli. Phần lớn dung lượng là phông chữ và bảng ký tự đi kèm. File được tải một lần và trình duyệt lưu cache. Chi tiết và phương pháp đo nằm ở trang [WASM bundle size](/docs/guide/wasm-bundle-size) (tiếng Anh).

## Trình duyệt nào được hỗ trợ?

Chạy trên Chrome, Edge, Firefox và Safari bản hiện hành. Bộ kiểm thử tự động của trình chỉnh sửa chạy trên Chromium, Firefox và WebKit. Chúng tôi chưa thử các trình duyệt cũ hơn nên không đưa ra cam kết nào về chúng. Trang cần hỗ trợ WebAssembly; Content-Security-Policy chặt phải cho phép `'wasm-unsafe-eval'`.

## Có miễn phí không? Giá bao nhiêu?

Gói Free giá $0, gồm xem, trích xuất văn bản và tìm kiếm, nhưng file bạn lưu có dấu mờ. Pro giá $150 mỗi năm, gồm toàn bộ tính năng chỉnh sửa, bỏ dấu mờ và dùng khóa gắn tên miền. Enterprise thêm chữ ký PAdES, PDF/A, PDF/UA, mã hóa và REST API; hãy liên hệ. Mua ở [trang bảng giá](%%PRICING_URL%%) và đọc [Giấy phép](./guide/licensing) để biết từng gói mở khóa gì.

## Mã nguồn theo giấy phép nào?

Elastic License 2.0, giấy phép source-available. Bạn được dùng Recto trong sản phẩm thương mại của mình, nhưng không được cung cấp nó cho người khác như một dịch vụ PDF lưu trữ, không được né cơ chế khóa giấy phép và không được gỡ thông báo của nó. Trang [Giấy phép](./guide/licensing#giay-phep-ma-nguon-elastic-license-2-0) giải thích bằng lời đơn giản.

## Có dùng được với React, Vue và Next.js không?

Có. `@rectopdf/react` và `@rectopdf/vue` cung cấp component `PdfEditor` bọc quanh `<pdf-editor>`, và bản thân web component chạy được trong mọi framework. Với Next.js, hãy tải nó trong client component. Xem [React](/docs/frameworks/react), [Vue](/docs/frameworks/vue) và [Next.js](/docs/frameworks/nextjs) (tiếng Anh).

## Trình chỉnh sửa hiện làm được gì?

Hiện nay nó mở, hiển thị, tìm kiếm và lưu PDF, xử lý file có mật khẩu và sửa chữ có sẵn tại chỗ với bảng định dạng (font, cỡ chữ, màu, đậm, nghiêng, gạch chân, gạch ngang, căn lề) và undo/redo. Với khóa Pro, thanh thumbnail xoay, xóa, sắp xếp lại và tách trang được; với khóa Enterprise, công cụ Ký ký tài liệu (PAdES B-B, offline). Cũng với khóa Pro: Chú thích (tô sáng, gạch chân, gạch ngang, ghi chú, vẽ tay, hình chữ nhật, elip), Form (ô chữ, checkbox, radio, danh sách) và Che giấu (xóa thật nội dung sau một bước xác nhận). JavaScript của form chưa chạy trong editor. [Hướng dẫn `<pdf-editor>`](./guide/pdf-editor#gioi-han-hien-tai) liệt kê các giới hạn.

## Mở được PDF có mật khẩu không?

Được, trong SDK và trình chỉnh sửa, khi người dùng biết mật khẩu. Trình chỉnh sửa hiện hộp thoại nhập mật khẩu. Package `@rectopdf/viewer` chỉ đọc thì không mở được file mã hóa.

## Có ký được PDF không?

Có, với khóa Enterprise. Ký hoạt động trong Rust (feature `signatures`) và, từ 2026-11-27, trong các bản WebAssembly của SDK cho trình duyệt, vốn đã gồm `signatures` và `trust-roots` (bản viewer chỉ-đọc thì không). `<pdf-editor>` có công cụ Ký cho khóa Enterprise: nhận khóa riêng PKCS#8 DER và chứng thư DER (chưa nhận file PKCS#12 `.p12`) và tạo chữ ký PAdES B-B offline; cần dấu thời gian (B-T trở lên) thì ký qua SDK bằng `signPdfWithTransport`. Engine hỗ trợ các mức PAdES B-B, B-T, B-LT và B-LTA; xem [PAdES signatures](/docs/recipes/sign-pades) (tiếng Anh).

## Dùng trên máy chủ hoặc bằng Rust được không?

Được. Crate Rust `rectopdf` chạy native và cũng biên dịch sang WebAssembly. Máy chủ REST `pdf-server` chỉ dành cho Enterprise cung cấp các endpoint render, trích xuất, tìm kiếm, gộp, tách, che nội dung, dấu mờ, mã hóa, tối ưu và PDF/A qua HTTP. Xem [Rust crate](/docs/guide/rust) (tiếng Anh).

## Hỗ trợ tiếng Việt và CJK không?

Tiếng Việt được hỗ trợ: giao diện trình chỉnh sửa có bản tiếng Việt (`lang="vi"`), và văn bản tiếng Việt tìm kiếm được (truy vấn đúng dấu như `Việt` khớp; `Viet` thì không) và sửa được, miễn là PDF nhúng phông chữ có các ký tự đó. Chữ Trung, Nhật, Hàn hiển thị được khi PDF nhúng phông chữ của nó. Khi PDF tham chiếu phông CJK mà không nhúng, Recto quay về phông đi kèm (Liberation và DejaVu), vốn không có glyph CJK, nên chữ đó có thể hiển thị sai. Chữ viết từ phải sang trái và chữ phức tạp được xử lý bằng bộ định hình tương thích HarfBuzz.

## So với các thư viện PDF khác thì sao?

Chúng tôi chưa đo so sánh Recto với thư viện khác và không công bố so sánh mà chúng tôi không kiểm chứng được. Các con số dung lượng chúng tôi nêu đều đo được và lặp lại được, còn các khoảng trống đã biết được ghi ở mục [giới hạn](./guide/pdf-editor#gioi-han-hien-tai).

## Tôi nhờ hỗ trợ ở đâu?

Dùng các cách liên hệ trên [trang Recto](%%HUB_URL%%). Hãy kèm phiên bản package, trình duyệt và `code` hoặc nội dung lỗi.
