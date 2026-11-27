---
title: Giấy phép
description: Giấy phép Recto cho khách hàng - gói Free, Pro và Enterprise gồm những gì, cách mua và kích hoạt khóa, khóa theo tên miền và khóa cho localhost, hạn dùng và gia hạn, bảng mã lỗi, và Elastic License 2.0 cho phép gì.
---

# Giấy phép

Recto có ba gói. Free giá $0, gồm xem, trích xuất văn bản và tìm kiếm, nhưng file lưu từ trình duyệt có dấu mờ dùng thử. Pro giá $150 mỗi năm, mở khóa toàn bộ tính năng chỉnh sửa, không dấu mờ, với khóa gắn theo tên miền của bạn. Enterprise thêm chữ ký PAdES, PDF/A, PDF/UA, mã hóa và REST API; hãy liên hệ để được báo giá.

Khóa được ký bằng Ed25519 và kiểm tra ngoại tuyến, ngay trong trình duyệt của người dùng hoặc trên máy chủ của bạn. Không có máy chủ cấp phép và không có lệnh gọi mạng, nên tài liệu của người dùng và khóa của bạn không bao giờ bị gửi đi đâu.

## Các gói

| Gói | Giá | Bạn nhận được |
|---|---|---|
| Free | $0 | Xem, hiển thị, trích xuất văn bản và tìm kiếm (văn bản thường và biểu thức chính quy). File lưu ra có dấu mờ. |
| Pro | $150 mỗi năm | Mọi thứ của Free, toàn bộ tính năng chỉnh sửa, không dấu mờ, khóa theo tên miền. |
| Enterprise | Liên hệ | Mọi thứ của Pro, thêm chữ ký số PAdES, chuyển đổi PDF/A, tạo PDF có thẻ PDF/UA, mã hóa mật khẩu khi lưu, máy chủ REST API và trích xuất dữ liệu XFA. |

### Từng gói mở khóa gì trong engine

Bảng này theo đúng các kiểm tra trong mã engine, không phải lời quảng cáo. "Pro" nghĩa là khóa Pro hoặc Enterprise.

| Khả năng | Free | Pro | Enterprise |
|---|---|---|---|
| Mở, hiển thị, trích xuất văn bản, tìm kiếm, mục lục, siêu dữ liệu | có | có | có |
| Mở PDF có mật khẩu (khi bạn biết mật khẩu) | có | có | có |
| Lưu từ trình duyệt (`save()`) | có dấu mờ dùng thử trên mọi trang | không dấu mờ | không dấu mờ |
| Sửa chữ tại chỗ, vẽ, chèn ảnh, thêm/xóa/di chuyển/xoay/cắt trang, siêu dữ liệu | dùng được, nhưng file lưu có dấu mờ | có | có |
| Chú thích (tô sáng, gạch chân, gạch ngang, vẽ tay, hộp chữ, ghi chú, liên kết) và làm phẳng chúng | không | có | có |
| Điền biểu mẫu, xuất FDF/XFDF, làm phẳng biểu mẫu | không | có | có |
| Che nội dung (redaction) | không | có | có |
| Dấu mờ chữ và ảnh | không | có | có |
| Gộp tài liệu, trích xuất trang | không | có | có |
| Tối ưu dung lượng file | không | có | có |
| Ký số PAdES | không | không | có |
| Chuyển đổi PDF/A | không | không | có |
| Tạo PDF có thẻ / PDF/UA | không | không | có |
| Mã hóa khi lưu | không | không | có |
| Máy chủ REST API (`pdf-server`), trích xuất dữ liệu XFA | không | không | có |

Lệnh gọi cần gói cao hơn sẽ lỗi với thông báo như `feature 'merge' requires a Pro license`; thông báo nêu gói thấp nhất mở được tính năng (`an Enterprise license` với tính năng chỉ dành cho Enterprise).

## Cách mua

1. Mở [trang bảng giá Recto](%%PRICING_URL%%) và chọn Pro (hoặc liên hệ để mua Enterprise).
2. Cho chúng tôi biết tên miền sẽ chạy Recto, ví dụ `app.example.com` và `*.example.com`. Khóa sẽ được gắn với các tên miền đó. Hãy yêu cầu thêm `localhost` nếu muốn có khóa chạy được khi phát triển.
3. Sau khi thanh toán, bạn nhận khóa qua email. Đó là một dòng chữ duy nhất bắt đầu bằng `PDL`.

Hãy giữ khóa trong cấu hình của bạn. Có thể đặt khóa trong mã front-end vì nó chỉ có tác dụng trên các tên miền được gắn, nhưng đừng đăng công khai.

## Kích hoạt khóa

::: code-group

```html [Web component]
<pdf-editor src="/doc.pdf" license-key="PDL..." style="height: 100vh"></pdf-editor>
```

```ts [SDK]
import { initPdfSdk, activateLicense, currentLicenseInfo, PdfLicenseError } from '@rectopdf/sdk';

await initPdfSdk();
try {
  activateLicense(import.meta.env['VITE_RECTO_KEY'] as string);
  console.log(currentLicenseInfo()); // { tier: "Pro", licensee: "Acme Corp", expiry: 1798761600 }
} catch (e) {
  if (e instanceof PdfLicenseError) console.warn(e.code, e.message); // ví dụ "license_expired"
}
```

```rust [Rust]
use rectopdf::license::{activate, validate_license_key};

fn main() -> Result<(), rectopdf::PdfError> {
    let key = std::env::var("RECTO_KEY").unwrap_or_default();
    let license = validate_license_key(&key)?;
    activate(license)?;
    Ok(())
}
```

:::

Mỗi trang hoặc tiến trình chỉ kích hoạt được một khóa. Kích hoạt khóa thứ hai sẽ lỗi `already_activated`. Phần tử `<pdf-editor>` tự làm việc này từ thuộc tính `license-key` khi mở tài liệu đầu tiên, và hiện banner nếu khóa bị từ chối.

Crate Rust cần feature `crypto` để dùng module `license`; xem [Rust crate](/docs/guide/rust) (tiếng Anh). Máy chủ REST đọc khóa từ biến môi trường `RECTOPDF_LICENSE` (tên biến sẽ đổi theo tên sản phẩm mới) hoặc từ header `Authorization: Bearer` hay `X-API-Key` của mỗi request, và yêu cầu khóa Enterprise.

## Khóa theo tên miền

Khóa có thể liệt kê tên miền. Trong trình duyệt, engine đọc `location.hostname` (của window, hoặc `self.location` trong worker) và chỉ chấp nhận khóa nếu khớp một tên miền trong danh sách.

- `app.example.com` chỉ khớp đúng tên miền đó. Không phân biệt hoa thường và bỏ qua cổng, nên `App.Example.com:8443` cũng khớp.
- `*.example.com` khớp mọi tên miền con ở mọi cấp (`a.example.com`, `a.b.example.com`), nhưng **không** khớp `example.com` và không khớp tên giả như `evil-example.com`. Hãy yêu cầu cả `example.com` lẫn `*.example.com` để bao phủ cả hai.
- `localhost` **không** đặc biệt. Khóa chỉ chạy trên `localhost` nếu liệt kê `localhost`, và chỉ chạy trên địa chỉ mạng LAN nếu liệt kê địa chỉ đó. Hãy xin khóa phát triển có `localhost` và `127.0.0.1`, hoặc xin khóa riêng cho tên miền staging.
- Khóa không liệt kê tên miền nào thì chạy ở mọi nơi.
- Bản dựng cho máy chủ và native bỏ qua tên miền.
- Một khóa liệt kê tối đa 16 tên miền.

Nếu không đọc được tên miền của trang (ví dụ môi trường không có `location`), khóa gắn tên miền bị từ chối với `domain_unavailable`.

::: warning Đây không phải DRM
Việc kiểm tra tên miền chạy trong trình duyệt của khách truy cập và có thể bị vô hiệu hóa. Mục đích của nó là ngăn khóa bị sao chép sang trang khác một cách tùy tiện, không phải chống lại kẻ tấn công quyết tâm. Điều ràng buộc bạn là hợp đồng giấy phép.
:::

## Hạn dùng và gia hạn

Khóa có ngày hết hạn, hoặc không có. Trình duyệt so sánh ngày đó với đồng hồ của thiết bị khi kích hoạt khóa. Khi khóa hết hạn:

- việc kích hoạt lỗi `expired`;
- Recto tiếp tục chạy ở gói Free: xem và tìm kiếm vẫn hoạt động, còn file lưu lại có dấu mờ dùng thử.

Để gia hạn, hãy mua hoặc xin khóa mới rồi thay chuỗi cũ trong cấu hình. Đó là một khóa mới, không phải kéo dài khóa cũ. Khóa không bị thu hồi sớm vì việc xác minh là ngoại tuyến; để hạn chế rủi ro, chúng tôi cấp khóa có hạn dùng. Hãy đặt lời nhắc vài tuần trước ngày hết hạn để người dùng không bao giờ thấy dấu mờ.

Nếu bạn đổi tên miền, hãy xin khóa mới có tên miền đó.

## Mã lỗi

Khi khóa bị từ chối, `activateLicense` ném `PdfLicenseError` có `kind` và `code` (`license_` cộng với kind). `<pdf-editor>` báo cùng lý do trong `detail.licenseKind` của sự kiện `error` (với `code: "license"`) và hiện banner.

| `kind` | `code` | Ý nghĩa | Cách xử lý |
|---|---|---|---|
| `expired` | `license_expired` | Khóa đã quá hạn. | Gia hạn. |
| `wrong_domain` | `license_wrong_domain` | Khóa gắn với tên miền khác. | Dùng khóa cấp cho tên miền này, hoặc nhờ chúng tôi thêm tên miền. |
| `domain_unavailable` | `license_domain_unavailable` | Khóa gắn tên miền nhưng không đọc được tên miền của trang. | Tải SDK trên trang hoặc worker có `location`. |
| `bad_signature` | `license_bad_signature` | Khóa bị sửa, cắt bớt hoặc do bên khác cấp. | Chép lại toàn bộ khóa, không thêm ký tự thừa. |
| `malformed` | `license_malformed` | Chuỗi không phải khóa hợp lệ. | Kiểm tra thiếu hoặc thừa ký tự. |
| `v1_format` | `license_v1_format` | Định dạng khóa cũ không còn được chấp nhận. | Xin khóa mới. |
| `already_activated` | `license_already_activated` | Đã có một khóa đang hoạt động trong trang hoặc tiến trình này. | Chỉ kích hoạt một lần, hoặc tải lại trang để dùng khóa khác. |
| `no_release_key` | `license_no_release_key` | Bản dựng này không chứa khóa xác minh phát hành nên không chấp nhận khóa nào. | Dùng bản dựng chính thức của package. |
| `unknown` | `license_unknown` | Lỗi không kèm lý do đã biết (chỉ có ở SDK). | Liên hệ hỗ trợ kèm nội dung thông báo. |

Lỗi tính năng khác với lỗi khóa: thiếu gói khi gọi hàm sinh ra lỗi SDK thông thường có thông báo nêu tên tính năng (ví dụ `feature 'encryption' requires an Enterprise license`). Kiểm tra gói hiện tại bằng `currentLicenseTier()`.

## Giấy phép mã nguồn: Elastic License 2.0

Các package Recto và crate Rust là mã nguồn mở theo kiểu "source-available" theo Elastic License 2.0 (ELv2). Đây không phải giấy phép mã nguồn mở. Nói đơn giản:

**Bạn được phép**

- dùng Recto trong sản phẩm và trang web của chính bạn, kể cả thương mại;
- sao chép, sửa đổi và phân phối, miễn là giữ các điều khoản bên dưới;
- nhận giấy phép bằng sáng chế cho những gì phần mềm thực hiện.

**Bạn không được phép**

1. Cung cấp Recto cho người khác dưới dạng dịch vụ lưu trữ hoặc dịch vụ được quản lý mà dịch vụ đó cho người dùng truy cập một phần đáng kể các tính năng của Recto. Xây sản phẩm riêng có dùng Recto thì được; bán lại chính Recto như một API chỉnh sửa PDF thì không.
2. Di chuyển, thay đổi, vô hiệu hóa hoặc né tránh cơ chế khóa giấy phép, hoặc gỡ bỏ/che giấu các tính năng mà khóa giấy phép bảo vệ. Bao gồm cả việc vá để bỏ dấu mờ hoặc các kiểm tra gói.
3. Gỡ bỏ hoặc che giấu thông báo giấy phép, bản quyền hoặc các thông báo khác của bên cấp phép.

**Bạn phải**

- chuyển bản sao điều khoản giấy phép cho bất kỳ ai bạn đưa phần mềm;
- ghi rõ trên bản sao mà bạn đã sửa đổi.

Nếu bạn vi phạm các điều khoản, giấy phép của bạn chấm dứt. Nếu chúng tôi thông báo vi phạm và bạn ngừng trong vòng 30 ngày, giấy phép được khôi phục. ELv2 không làm cho khóa Pro hay Enterprise trở thành miễn phí: khóa mở tính năng và bỏ dấu mờ, và các điều khoản trên giữ cho cơ chế đó có hiệu lực.

Phần tóm tắt này chỉ để định hướng, không phải tư vấn pháp lý. Văn bản giấy phép, đi kèm trong file `LICENSE` của mỗi package, mới là tài liệu có giá trị ràng buộc.
