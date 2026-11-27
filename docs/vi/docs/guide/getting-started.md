---
title: Bắt đầu trong 5 phút
description: Cài @rectopdf/editor, thêm phần tử <pdf-editor> vào trang, mở PDF, lưu file và thêm khóa giấy phép. Dùng được với HTML thuần và mọi bundler.
---

# Bắt đầu trong 5 phút

Chỉ cần một lệnh `npm install` và một thẻ HTML là trang web của bạn có trình chỉnh sửa PDF. Recto chạy hoàn toàn trong trình duyệt: file PDF được đọc, hiển thị, chỉnh sửa và lưu ngay trên máy người dùng, không bao giờ bị tải lên máy chủ.

::: tip Trang này chỉ có tiếng Việt cho phần hướng dẫn chính
Các trang khác (React, Vue, SDK, Rust, công thức mẫu) hiện chỉ có tiếng Anh. Mã nguồn ví dụ và tên thuộc tính giữ nguyên bằng tiếng Anh.
:::

## 1. Cài đặt

`@rectopdf/editor` là web component `<pdf-editor>`. Nó cần `@rectopdf/sdk` (engine và file WebAssembly) làm peer dependency, nên hãy cài cả hai:

::: code-group

```sh [npm]
npm install @rectopdf/editor @rectopdf/sdk
```

```sh [pnpm]
pnpm add @rectopdf/editor @rectopdf/sdk
```

```sh [yarn]
yarn add @rectopdf/editor @rectopdf/sdk
```

:::

## 2. Thêm phần tử vào trang

Import package một lần (việc này đăng ký thẻ `<pdf-editor>`), rồi dùng thẻ đó. Hãy đặt chiều cao cho nó; chiều rộng tự theo phần tử cha.

```html
<script type="module">
  import '@rectopdf/editor';
</script>

<pdf-editor src="/sample.pdf" lang="vi" style="height: 100vh"></pdf-editor>
```

Với bundler như Vite, đặt dòng `import '@rectopdf/editor';` trong file khởi động của ứng dụng. Không cần plugin WebAssembly: file `.wasm` của engine được tham chiếu bằng `new URL('rectopdf_bg.wasm', import.meta.url)`, và Vite, webpack 5, Next.js đều xử lý nó như một asset. Chi tiết và cách tự host file `.wasm` xem [Installation and bundlers](/docs/guide/installation) (tiếng Anh).

## 3. Mở một file PDF

Có bốn cách mở file. Cách nào cũng cho cùng một giao diện xem trang, ảnh thu nhỏ, tìm kiếm và thu phóng.

```ts
import '@rectopdf/editor';

const editor = document.querySelector('pdf-editor')!;

// a. từ một URL (giống thuộc tính `src`)
await editor.load('/sample.pdf');

// b. từ dữ liệu bạn đã có
const bytes = new Uint8Array(await (await fetch('/other.pdf')).arrayBuffer());
await editor.load(bytes, undefined, 'other.pdf');

// c. file đã mã hóa: truyền mật khẩu, hoặc bỏ qua để người dùng thấy hộp thoại nhập mật khẩu
await editor.load('/secret.pdf', 'correct horse');
```

d. Người dùng cũng có thể bấm **Mở** trên thanh công cụ hoặc kéo thả file PDF vào trình chỉnh sửa.

## 4. Lưu file

Nút **Lưu PDF** và phím tắt Ctrl+S / Cmd+S sẽ tải file đã chỉnh sửa xuống. Trong mã, gọi `save()` hoặc lắng nghe sự kiện `save`:

```ts
import '@rectopdf/editor';

const editor = document.querySelector('pdf-editor')!;

editor.addEventListener('save', (e) => {
  const { bytes } = (e as CustomEvent<{ bytes: Uint8Array }>).detail;
  console.log(`đã lưu ${bytes.length} byte`);
});

const bytes = await editor.save(); // cũng phát sự kiện `save`
```

`save()` trả về PDF dưới dạng `Uint8Array`. Nó không tải gì lên máy chủ: việc làm gì với dữ liệu (tải xuống, gửi tới backend của bạn) là do mã của bạn quyết định.

::: warning Gói Free đóng dấu mờ lên file đã lưu
Khi chưa có khóa giấy phép, mọi file được lưu đều có một dấu mờ chéo trên từng trang. Xem, tìm kiếm và trích xuất văn bản không bị ảnh hưởng. Thêm khóa (bước tiếp theo) để bỏ dấu mờ.
:::

## 5. Thêm khóa giấy phép

Mua khóa Pro tại [trang bảng giá Recto](%%PRICING_URL%%). Pro giá $150 mỗi năm và bỏ dấu mờ. Sau đó truyền khóa qua thuộc tính:

```html
<pdf-editor src="/sample.pdf" license-key="PDL..." style="height: 100vh"></pdf-editor>
```

Khóa được kiểm tra ngoại tuyến ngay trong trình duyệt (không có máy chủ cấp phép, không có lệnh gọi mạng). Khóa có thể bị khóa theo tên miền của bạn; xem [Giấy phép](./licensing) để biết về khóa theo tên miền, khóa cho `localhost`, hạn dùng và bảng mã lỗi. Nếu khóa bị từ chối, trình chỉnh sửa hiện một banner và phát sự kiện `error` với `code: "license"`.

## 6. Lắng nghe sự kiện

```ts
import '@rectopdf/editor';

const editor = document.querySelector('pdf-editor')!;

editor.addEventListener('ready', (e) => {
  const { pageCount } = (e as CustomEvent<{ pageCount: number }>).detail;
  console.log(`đã mở, ${pageCount} trang`);
});

editor.addEventListener('error', (e: Event) => {
  const { code, message } = (e as CustomEvent<{ code: string; message: string }>).detail;
  console.warn(code, message);
});
```

Danh sách đầy đủ sự kiện, thuộc tính và phương thức nằm trong [hướng dẫn `<pdf-editor>`](./pdf-editor).

## Hiện tại trình chỉnh sửa làm được gì và chưa làm được gì

Hiện nay `<pdf-editor>` là trình xem PDF có tìm kiếm, thu phóng, ảnh thu nhỏ, sửa chữ tại chỗ và lưu file. Định dạng chữ, công cụ chú thích, ký số và thao tác trang chưa có trên giao diện. Hãy đọc [Giới hạn hiện tại](./pdf-editor#gioi-han-hien-tai) trước khi lên kế hoạch dựa vào một tính năng. [SDK](/docs/api/editor) cấp thấp có nhiều thao tác hơn (chú thích, biểu mẫu, che nội dung, quản lý trang) mà bạn có thể gọi từ mã của mình.

## Bước tiếp theo

- [Hướng dẫn `<pdf-editor>`](./pdf-editor): thuộc tính, sự kiện, giao diện, phím tắt, khả năng truy cập.
- [Giấy phép](./licensing) và [Hỏi đáp](../faq).
- Tiếng Anh: [React](/docs/frameworks/react), [Vue](/docs/frameworks/vue), [Next.js](/docs/frameworks/nextjs), [SDK cấp thấp](/docs/api/document).
