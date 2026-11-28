---
title: Web component <pdf-editor>
description: Tài liệu đầy đủ về phần tử <pdf-editor> của Recto - thuộc tính, phương thức, sự kiện và detail của chúng, công cụ, phím tắt, giao diện, ngôn ngữ, khả năng truy cập, trạng thái lỗi và danh sách giới hạn hiện tại.
---

# Web component `<pdf-editor>`

`<pdf-editor>` là một custom element không phụ thuộc framework, dùng để mở, hiển thị, tìm kiếm, sửa và lưu PDF ngay trong trình duyệt. Nó dùng Shadow DOM, chạy được trong HTML thuần, React, Vue, Angular và Svelte, và đổi giao diện bằng biến CSS. File PDF không bao giờ rời khỏi máy người dùng.

```html
<script type="module">
  import '@rectopdf/editor';
</script>

<pdf-editor src="/file.pdf" tools="view,text" lang="vi" theme="light" zoom="fit-width" style="height: 100vh"></pdf-editor>
```

Import `@rectopdf/editor` sẽ định nghĩa thẻ `<pdf-editor>`. Nếu cần tên thẻ khác, import `defineEditor` và gọi `defineEditor('my-pdf')`.

Phần tử có `display: block`, `height: 100%` và cao tối thiểu 400 px. Hãy đặt chiều cao cho phần tử cha hoặc tự đặt `style="height: ..."`.

::: tip Các trang tiếng Anh liên quan
Tham chiếu chi tiết về SDK, React, Vue và công thức mẫu hiện chỉ có tiếng Anh. Tên thuộc tính, sự kiện và mã lỗi luôn giữ nguyên bằng tiếng Anh.
:::

## Thuộc tính

Mọi thuộc tính đều tùy chọn. Chúng được đọc khi phần tử được gắn vào trang và hầu hết được theo dõi sau đó.

| Thuộc tính | Giá trị | Mặc định | Hành vi |
|---|---|---|---|
| `src` | URL | không | File PDF cần mở. Đặt hoặc đổi giá trị sẽ tải file mới. |
| `tools` | Danh sách nhóm công cụ hoặc id công cụ, cách nhau bằng dấu phẩy | mọi công cụ đã đăng ký | `view` chỉ hiện công cụ Chọn; `view,text` thêm công cụ Sửa chữ. Xem [Công cụ](#cong-cu). Đổi giá trị sẽ dựng lại thanh công cụ. |
| `lang` | `en`, `vi` | `en` | Ngôn ngữ giao diện; chấp nhận hậu tố vùng như `vi-VN`. Giá trị lạ quay về tiếng Anh. Xem [Ngôn ngữ](#ngon-ngu). |
| `theme` | `light`, `dark` | `light` | Bảng màu. Giá trị khác `dark` hiển thị sáng. |
| `zoom` | một số (`1` = 100 %), `fit-width` hoặc `fit` | `1` | Mức thu phóng ban đầu. Số được giới hạn trong khoảng 0,1 đến 6. Với `fit-width`, chiều rộng trang theo chiều rộng phần tử. |
| `license-key` | chuỗi khóa | không | Khóa giấy phép Recto. Được đọc khi mở tài liệu. Xem [Giấy phép](./licensing). |
| `wasm-url` | URL | file nằm cạnh SDK | Vị trí file `.wasm` của engine khi bạn tự host. Chỉ đọc một lần, lúc engine tải lần đầu. |

::: tip Chỉ khóa đầu tiên có hiệu lực
Một trang chỉ kích hoạt được một khóa giấy phép. Khóa được kích hoạt khi tài liệu đầu tiên được mở. Nếu đổi `license-key` rồi mở file khác sẽ gặp lỗi `already_activated`. Hãy tải lại trang để đổi khóa.
:::

## Thuộc tính và phương thức của phần tử

```ts
import '@rectopdf/editor';

const el = document.querySelector('pdf-editor')!;

await el.load('/file.pdf');            // URL, ArrayBuffer hoặc Uint8Array
await el.load(new Uint8Array(0), 'password'); // dữ liệu bạn đã có, kèm mật khẩu tùy chọn
const saved = await el.save();         // Uint8Array; phát sự kiện `save`
el.setTool('text');
el.undo();
el.redo();
el.goToPage(3);                        // đánh số từ 1
el.setZoom(1.5);                       // 1 = 100 %
el.zoomIn();
el.zoomOut();
el.fitWidth();
console.log(el.state.pageCount, el.state.dirty);
el.strings = { save: 'Tải xuống' };    // ghi đè chữ trên giao diện
const sdkEditor = el.editor;           // PdfEditor của @rectopdf/sdk, hoặc null khi chưa mở file
```

| Thành viên | Mô tả |
|---|---|
| `load(source, password?, fileName?)` | Mở PDF từ chuỗi URL, `ArrayBuffer` hoặc `Uint8Array`. Với file mã hóa mà chưa có mật khẩu, người dùng thấy hộp thoại nhập mật khẩu. Hoàn tất khi tài liệu đã hiển thị; bị từ chối và phát `error` khi thất bại. `fileName` dùng làm tên file khi tải xuống. |
| `save()` | Ghi nốt đoạn chữ đang sửa, tuần tự hóa tài liệu, phát `save`, xóa cờ chưa lưu và trả về dữ liệu. Bị từ chối (kèm `error` với `code: "save"`) nếu chưa có tài liệu hoặc việc tuần tự hóa lỗi. |
| `setTool(id)` | Chọn công cụ. Id lạ hoặc đã tắt bị bỏ qua. |
| `undo()` / `redo()` | Hoàn tác / làm lại các chỉnh sửa đã xác nhận. |
| `goToPage(page)` | Cuộn tới một trang. Trang đánh số từ 1 và được giới hạn trong tài liệu. |
| `setZoom(scale)`, `zoomIn()`, `zoomOut()`, `fitWidth()` | Điều khiển thu phóng. `setZoom` giới hạn trong 0,1 đến 6; các nút thu phóng nhảy qua 25, 50, 75, 100, 125, 150, 200, 300 và 400 %. |
| `markDirty()` | Đánh dấu tài liệu có thay đổi chưa lưu. |
| `state` | Ảnh chụp trạng thái chỉ đọc: `loading`, `hasDoc`, `fileName`, `pageCount`, `currentPage` (đánh số từ 0), `zoom`, `fitWidth`, `tool`, `dirty`, `canUndo`, `canRedo`, `savedAt`, `query`, `matchIndex`, `matchCount`, `searchFailed`. |
| `strings` | Lấy hoặc đặt một phần bảng chữ trên giao diện. Khóa thiếu sẽ lấy từ ngôn ngữ đang chọn, rồi đến tiếng Anh. |
| `editor` | `PdfEditor` bên dưới của `@rectopdf/sdk`, hoặc `null` khi chưa mở tài liệu. Dùng cho thao tác mà giao diện chưa có. Phần tử sở hữu nó: đừng gọi `free()`, vì phần tử tự giải phóng khi thay tài liệu hoặc khi bị gỡ khỏi trang. |

## Sự kiện

Mọi sự kiện đều là `CustomEvent` có bubbles và composed, nên bạn lắng nghe được trên phần tử hoặc bất kỳ phần tử tổ tiên nào, xuyên qua ranh giới Shadow DOM.

| Sự kiện | `detail` | Phát khi |
|---|---|---|
| `ready` | `{ pageCount: number }` | Tài liệu đã mở và hiển thị. |
| `change` | `{ dirty: boolean, canUndo: boolean, canRedo: boolean }` | Cờ chưa lưu hoặc khả năng hoàn tác/làm lại thay đổi. |
| `save` | `{ bytes: Uint8Array }` | Sau `save()`, nút Lưu PDF hoặc Ctrl/Cmd+S. |
| `error` | `{ error: unknown, code: string, message: string, licenseKind?: string }` | Có sự cố. Xem bảng bên dưới. |
| `pagechange` | `{ page: number, pageCount: number }` | Trang gần đầu vùng nhìn thay đổi. `page` đánh số từ 1. |
| `edit-blocked` | `{ reason: 'denied' \| 'error', docHash: string, fileName?: string, error?: unknown }` | Hook `beforeEdit` từ chối (hoặc lỗi) và việc sửa bị chặn. Xem bên dưới. |

### Mã lỗi

Sự kiện `error` tự nó không ném lỗi; nó báo sự cố để bạn hiện giao diện riêng. Với sự cố nghiêm trọng, phần tử cũng tự hiện thông báo.

| `code` | Ý nghĩa | Hiện trên giao diện |
|---|---|---|
| `fetch` | Không tải được file (lỗi mạng hoặc mã HTTP không phải 2xx). | "The file could not be downloaded." (hoặc bản dịch) |
| `parse` | Không tải được engine, hoặc file hỏng/không phải PDF. | "The file is damaged or is not a valid PDF." (hoặc bản dịch) |
| `password` | Hộp thoại mật khẩu được gửi với mật khẩu sai. | Thông báo "Mật khẩu sai" ngay trong hộp thoại |
| `save` | Tuần tự hóa tài liệu lỗi, hoặc gọi `save()` khi chưa có tài liệu. | Không |
| `license` | Khóa giấy phép bị từ chối. `detail.licenseKind` cho biết lý do (`expired`, `wrong_domain`, `domain_unavailable`, `v1_format`, `bad_signature`, `no_release_key`, `malformed`, `already_activated`, `unknown`). | Banner giấy phép (xem bên dưới) |
| `render` | Không vẽ được trang, hoặc công cụ sửa chữ gặp lỗi engine. | Không |
| `search` | Không chạy được tìm kiếm. | "Search unavailable" (hoặc bản dịch) trên thanh công cụ |

```ts
import '@rectopdf/editor';

const el = document.querySelector('pdf-editor')!;

el.addEventListener('error', (e: Event) => {
  const d = (e as CustomEvent<{ code: string; message: string; licenseKind?: string }>).detail;
  if (d.code === 'license') console.warn('Vấn đề giấy phép:', d.licenseKind);
  else console.error(d.code, d.message);
});
```

### Banner và các trạng thái lỗi

- **Trống:** khi chưa mở file, một thẻ thả file mời người dùng kéo PDF vào hoặc bấm **Mở**.
- **Đang tải:** dòng trạng thái "Đang mở PDF...".
- **Lỗi:** một thẻ ghi "Không thể mở PDF này" kèm lý do và nút **Mở**.
- **Mật khẩu:** hộp thoại modal hỏi mật khẩu và hỏi lại cho đến khi đúng hoặc người dùng hủy.
- **Banner giấy phép:** khi `license-key` bị từ chối, một banner cảnh báo màu đỏ ghi "Vấn đề giấy phép:" kèm lời giải thích dễ hiểu cho từng lý do. Trình chỉnh sửa vẫn chạy ở gói Free (file lưu ra có dấu mờ).

## Chặn sửa từ trang chủ (`beforeEdit`)

`beforeEdit` là một thuộc tính JavaScript (không phải attribute) để trang chủ quyết định người dùng có được sửa tài liệu đang mở hay không, ví dụ để áp giới hạn số file trên máy chủ. Gói npm không chứa logic hạn mức: nó chỉ gọi hook của bạn.

```ts
const el = document.querySelector('pdf-editor')!;
const showMyBanner = (reason: string) => console.warn('edit blocked', reason);
el.beforeEdit = async ({ docHash, fileName }) => {
  // docHash: SHA-256 dạng hex thường của nội dung file (crypto.subtle); fileName có thể undefined
  const res = await fetch('/quota/claim', { method: 'POST', body: JSON.stringify({ docHash }) });
  return (await res.json()).allowed === true;
};
el.addEventListener('edit-blocked', (e) => {
  const { reason, docHash, fileName, error } = (e as CustomEvent).detail; // reason: 'denied' | 'error'
  showMyBanner(reason);
});
```

- Hook được chờ (await) lần đầu người dùng thử sửa một tài liệu (mở một khối chữ), trước khi có gì bị thay đổi. Xem, tìm kiếm, thu phóng không bao giờ gọi hook.
- Kết quả `true` được nhớ cho tài liệu đang mở, nên hook không được gọi lại cho đến khi mở tài liệu khác. Mở lại cùng một file sẽ gọi lại với cùng `docHash`; việc không tính trùng là việc của trang chủ.
- `false` giữ tài liệu ở chế độ chỉ xem và phát `edit-blocked` với `reason: "denied"` (mỗi lần thử sau đó phát lại mà không gọi hook). Hook ném lỗi hoặc promise bị từ chối cũng vậy với `reason: "error"` (từ chối khi lỗi), và lần thử sau sẽ gọi lại hook.
- Trình chỉnh sửa không tự vẽ banner cho trường hợp này. Hãy hiển thị thông báo của bạn cạnh phần tử khi `edit-blocked` phát ra (banner giấy phép là banner có sẵn duy nhất). Nếu `crypto.subtle` không có (ngữ cảnh không bảo mật) thì việc sửa bị chặn với `reason: "error"`.

## Công cụ

Thanh công cụ được dựng từ một danh sách đăng ký. `tools` chọn nhóm hoặc từng id công cụ.

| Id công cụ | Nhóm | Chức năng |
|---|---|---|
| `select` | `view` | Con trỏ mặc định. Cuộn, tìm kiếm, thu phóng và chuyển trang qua ảnh thu nhỏ. |
| `text` | `text` | **Sửa chữ.** Bấm vào một dòng chữ trên trang, gõ, rồi nhấn Enter hoặc **Xong** để áp dụng (Esc hoặc **Hủy** để bỏ). |

`tools="view"` cho trình xem chỉ đọc: xem trang, ảnh thu nhỏ, tìm kiếm, thu phóng và lưu, nhưng không có công cụ Sửa chữ. Bỏ thuộc tính này để hiện mọi công cụ đã đăng ký.

Thanh công cụ còn có **Mở**, **Hoàn tác**, **Làm lại**, ô tìm kiếm và **Lưu PDF**. Bảng bên cạnh liệt kê thuộc tính tài liệu (số trang, phiên bản PDF, có đặt mật khẩu hay không, và tóm tắt chữ ký số khi bản dựng engine hỗ trợ).

### Tìm kiếm

Gõ vào ô tìm kiếm trên thanh công cụ rồi nhấn Enter để tới kết quả kế tiếp hoặc Shift+Enter để về kết quả trước. Tìm kiếm là văn bản thuần, không phân biệt hoa thường, trên mọi trang, có ở mọi gói giấy phép. Giao diện không hỗ trợ biểu thức chính quy, không chuẩn hóa Unicode (truy vấn gõ dạng ký tự dựng sẵn sẽ không khớp với văn bản lưu dạng ký tự tổ hợp) và không bỏ qua dấu (`Viet` không tìm ra `Việt`).

## Phím tắt

| Phím | Tác dụng |
|---|---|
| Ctrl/Cmd+S | Lưu (tải file xuống và phát `save`) |
| Ctrl/Cmd+F | Đưa con trỏ vào ô tìm kiếm |
| Enter / Shift+Enter trong ô tìm kiếm | Kết quả kế tiếp / trước đó |
| Ctrl/Cmd+Z | Hoàn tác (bị bỏ qua khi đang gõ trong ô nhập) |
| Ctrl+Y hoặc Ctrl/Cmd+Shift+Z | Làm lại (bị bỏ qua khi đang gõ trong ô nhập) |

Khi công cụ **Sửa chữ** đang mở một dòng:

| Phím | Tác dụng |
|---|---|
| Enter | Áp dụng chỉnh sửa |
| Esc | Bỏ chỉnh sửa |
| Trái, Phải, Home, End | Di chuyển con trỏ; thêm Shift để chọn |
| Ctrl/Cmd+A | Chọn toàn bộ chữ trong dòng |
| Ctrl/Cmd+C, Ctrl/Cmd+X | Sao chép, cắt |
| Backspace, Delete | Xóa lùi, xóa tiến |
| Ctrl/Cmd+Shift+Delete | Xóa cả dòng |
| Chuột | Bấm để đặt con trỏ, kéo để chọn, bấm đúp để chọn một từ |

Bộ gõ (IME) như Telex hoặc VNI được hỗ trợ: đoạn chữ hoàn chỉnh được chèn khi kết thúc gõ. Dòng chữ chưa được xem trước trong lúc đang gõ dở.

::: info Tooltip của công cụ ghi "Chọn (V)"
Hiện chưa có phím tắt V. Hãy bấm vào công cụ hoặc gọi `setTool('select')`.
:::

## Giao diện (theme)

Đặt `theme="dark"` để dùng bảng màu tối có sẵn, và ghi đè bất kỳ biến CSS nào trong sáu biến sau trên phần tử hoặc phần tử tổ tiên:

| Biến | Điều khiển | Mặc định (sáng) |
|---|---|---|
| `--pdfe-accent` | Nút, viền focus, công cụ đang chọn, viền chỉnh sửa | `#2F4FD6` |
| `--pdfe-bg` | Vùng phía sau các trang | `#EEF0F3` |
| `--pdfe-surface` | Nền thanh công cụ và bảng bên | `#FFFFFF` |
| `--pdfe-text` | Màu chữ | `#111827` |
| `--pdfe-radius` | Độ bo góc | `8px` |
| `--pdfe-font` | Bộ phông chữ | Inter, rồi phông hệ thống |

```css
pdf-editor {
  --pdfe-accent: #0a7d5a;
  --pdfe-radius: 4px;
  --pdfe-font: 'IBM Plex Sans', system-ui, sans-serif;
}
```

Phần tử không tự theo `prefers-color-scheme`. Hãy đặt thuộc tính `theme` từ mã của bạn nếu muốn vậy. Vì nội dung nằm trong Shadow DOM, bộ chọn CSS thông thường của trang không chạm tới được; sáu biến trên là bề mặt tùy biến được hỗ trợ.

## Ngôn ngữ

`lang="en"` (mặc định) và `lang="vi"` có sẵn trong package. Ghi đè hoặc bổ sung từng dòng chữ qua thuộc tính `strings`; khóa nào bỏ trống sẽ lấy từ ngôn ngữ, rồi đến tiếng Anh.

```ts
import '@rectopdf/editor';

const el = document.querySelector('pdf-editor')!;
el.setAttribute('lang', 'vi');
el.strings = { save: 'Tải PDF xuống', searchPlaceholder: 'Tìm trong tài liệu' };
```

Đổi `lang` hoặc `strings` sẽ dựng lại giao diện.

## Khả năng truy cập

Những gì đã có hiện nay, để bạn đối chiếu với yêu cầu của mình:

- Thanh công cụ là một nhóm có nhãn; các nút công cụ là phần tử `<button>` thật có `aria-label`, và công cụ đang chọn có `aria-pressed`.
- Vùng cuộn tài liệu là một region có thể focus bằng bàn phím, nhãn "Document" (hoặc bản dịch). Mỗi trang là một canvas có `role="img"` và nhãn "Page N". Ảnh thu nhỏ là các nút; ảnh hiện tại có `aria-current="page"`.
- Kết quả tìm kiếm, mức thu phóng và trạng thái lưu được báo qua các vùng `role="status"`.
- Hộp thoại mật khẩu là `role="dialog"` modal có ô nhập gắn nhãn và thông báo lỗi `role="alert"`. Lỗi và banner giấy phép dùng `role="alert"`.
- Con trỏ nhấp nháy khi gõ chữ sẽ dừng nếu người dùng chọn giảm chuyển động.
- Bộ kiểm thử end-to-end của package chạy quét khả năng truy cập tự động (axe-core) trên Chromium, Firefox và WebKit cho trạng thái chờ và trạng thái đang sửa chữ.

Khoảng trống đã biết: khung xem trang được vẽ trên canvas và chưa có lớp chữ chọn được, nên trình đọc màn hình đọc "Page N" chứ không đọc nội dung trang. Nếu người dùng của bạn cần đọc PDF bằng công nghệ hỗ trợ, hãy cung cấp văn bản trích xuất hoặc quy trình PDF có gắn thẻ kèm theo trình chỉnh sửa.

## Giới hạn hiện tại

`<pdf-editor>` là sản phẩm còn sớm. Đây là những gì nó chưa làm được, để bạn quyết định trước khi xây dựng dựa trên nó.

- **Chỉnh sửa chỉ giới hạn ở chữ.** Công cụ chỉnh sửa duy nhất là sửa chữ tại chỗ của một dòng có sẵn. Chưa có điều khiển phông chữ, cỡ chữ, màu, căn lề, đậm hay nghiêng trên giao diện. Nút Hoàn tác và Làm lại có trên thanh công cụ, nhưng ở bản hiện tại chúng không cập nhật sau khi sửa chữ, nên vẫn bị vô hiệu dù engine đã ghi lại bước đó (`el.editor?.canUndo()` trả về `true` sau khi xác nhận). Để bỏ một chỉnh sửa chữ, nhấn Esc trước khi áp dụng.
- **Chưa có công cụ chú thích.** Tô sáng, gạch chân, ghi chú, vẽ tay, hình và con dấu chưa có trên giao diện. Chúng có trong [SDK](/docs/api/editor) và bạn gọi được qua `el.editor`.
- **Chưa có giao diện điền biểu mẫu, che nội dung, ký số hay thao tác trang.** Thêm, xóa, di chuyển, xoay trang, gộp và tách chỉ dùng được bằng mã (riêng việc gộp là bằng Rust). Trình chỉnh sửa có bảng xác minh chữ ký (tóm tắt chữ ký hiện có; chưa có nút Ký). Bảng chỉ ghi "Signature check unavailable" khi bản engine đang tải không hỗ trợ chữ ký, ví dụ bản viewer.
- **Các trường hợp biên khi sửa chữ.** Chỉ gõ được ký tự có trong phông chữ của dòng đó; ký tự khác được báo ("These characters are not in the font") và không chèn. Dòng có phông chữ không nhúng trong PDF được sửa bằng phông thay thế đi kèm, và phông CJK không nhúng sẽ chuyển sang phông thay thế có thể không có đủ glyph. Mỗi lần chỉ sửa một dòng; chưa có thao tác nhiều dòng hay cả đoạn.
- **JavaScript trong PDF ở mức cơ bản.** Engine có môi trường chạy JavaScript cho hành động của biểu mẫu, nhưng chưa có các hàm định dạng `AF*` của Acrobat (`AFNumber_Format`, `AFDate_FormatEx` và tương tự), nên trường số và ngày trong biểu mẫu thực tế không được định dạng. Giao diện trình chỉnh sửa không chạy script biểu mẫu.
- **Chưa có lớp chữ chọn được** trong khung xem trang (xem Khả năng truy cập).
- **Tìm kiếm** chỉ là văn bản thuần (xem [Tìm kiếm](#tim-kiem)).
- **An toàn khi chưa lưu** do bạn lo: component không cảnh báo trước khi trang đóng. Hãy lắng nghe `change` và dùng `beforeunload` nếu cần.
- **Gói Free** lưu ra file có dấu mờ dùng thử. Xem [Giấy phép](./licensing).
