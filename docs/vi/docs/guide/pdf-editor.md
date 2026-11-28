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
| `signed` | `{ bytes: Uint8Array }` | Công cụ Ký đã ký tài liệu. File đã ký thay thế tài liệu đang mở; dùng **Lưu PDF** để tải về. |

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
| `pages` | Thao tác trang (xoay, xoá, chuyển, trích) lỗi. | "Thao tác trang không thành công." dưới công cụ trang |
| `sign` | Ký không thành công (khóa hoặc chứng thư không đọc được, thiếu hỗ trợ chữ ký, giấy phép). | Lý do, hiện trong bảng Ký |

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
| `annotate` | `annotate` | **Chú thích** (`A`). Tô sáng, gạch chân, gạch ngang, ghi chú, vẽ tay, hình chữ nhật và elip (Pro). Xem [Chú thích](#chu-thich). |
| `forms` | `forms` | **Biểu mẫu.** Điền các trường AcroForm ngay trên trang (Pro). Xem [Biểu mẫu](#bieu-mau). |
| `redact` | `redact` | **Che giấu.** Đánh dấu vùng và xóa vĩnh viễn nội dung (Pro). Xem [Che giấu nội dung](#che-giau-noi-dung). |
| `sign` | `sign` | **Ký.** Ký số tài liệu bằng khóa và chứng thư của bạn (Enterprise). Xem [Ký số](#ky-so). |

`tools="view"` cho trình xem chỉ đọc: xem trang, ảnh thu nhỏ, tìm kiếm, thu phóng và lưu, nhưng không có công cụ Sửa chữ. Bỏ thuộc tính này để hiện mọi công cụ đã đăng ký.

Thanh công cụ còn có **Mở**, **Hoàn tác**, **Làm lại**, ô tìm kiếm và **Lưu PDF**. Bảng bên cạnh liệt kê thuộc tính tài liệu (số trang, phiên bản PDF, có đặt mật khẩu hay không, và tóm tắt chữ ký số khi bản dựng engine hỗ trợ).

### Công cụ trang

Phía trên ảnh thu nhỏ có một thanh công cụ nhỏ (giấy phép Pro và Enterprise; gói do engine báo, trình chỉnh sửa không đoán). Ở gói Free nó được thay bằng một dòng báo rằng công cụ trang cần giấy phép Pro.

| Nút | Chức năng |
|---|---|
| Xoay trái / phải | Xoay mọi trang đã chọn 90 độ. |
| Chuyển trang lên / xuống | Chuyển trang đã chọn một vị trí (khi chọn một trang). |
| Xoá trang | Xoá các trang đã chọn sau khi xác nhận. Luôn giữ lại ít nhất một trang. |
| Trích trang ra PDF mới | Tải về các trang đã chọn thành `<tên>-pages.pdf`. Dùng trạng thái hiện tại, kể cả chưa lưu. |

Chọn trang bằng cách bấm ảnh thu nhỏ; Ctrl/Cmd+bấm để thêm/bớt một trang, Shift+bấm để chọn một dãy. Đổi thứ tự bằng cách kéo ảnh thu nhỏ (vạch xanh chỉ vị trí thả), bằng nút chuyển, hoặc Alt+Lên / Alt+Xuống trên ảnh thu nhỏ đang focus. Mỗi thao tác là một bước hoàn tác (Hoàn tác và Làm lại hoạt động qua xoay, xoá, chuyển), đánh dấu tài liệu chưa lưu, và làm mới ảnh thu nhỏ, số trang và bản sao của worker vẽ trang. Kết quả được đọc qua vùng thông báo (live region).

Chưa có chèn trang từ PDF khác: engine gộp được cả file thành tài liệu mới nhưng chưa chèn trang vào tài liệu đang mở kèm hoàn tác.

### Chú thích

Công cụ **Chú thích** cần giấy phép Pro (gói Free thấy lời mời nâng cấp). Chọn công cụ con trong bảng bên phải (mỗi nút có `aria-pressed`):

- **Tô sáng, Gạch chân, Gạch ngang:** bấm vào một từ hoặc kéo qua đoạn chữ trên trang. Không dùng chuột: tìm đoạn chữ (Ctrl+F, Enter) rồi bấm **Đánh dấu kết quả tìm kiếm hiện tại**. Đoạn chữ được đánh dấu lưu làm bình luận của chú thích.
- **Ghi chú:** bấm vào chỗ đặt ghi chú (hoặc **Thêm vào giữa trang**), gõ nội dung trong bảng rồi bấm **Thêm ghi chú** (Ctrl+Enter). Nội dung ghi chú, kể cả tiếng Việt, được giữ qua lưu và mở lại.
- **Vẽ** (tay), **Hình chữ nhật** và **Hình elip:** nhấn và kéo trên trang. Hình chữ nhật và elip cũng đặt được vào giữa trang bằng một nút.

Màu (sáu ô màu hoặc màu tùy chọn) và độ mờ áp dụng cho chú thích mới; khi đang chọn một chú thích thì đổi chính nó. Với **Chọn**, bấm vào chú thích (hoặc mục của nó trong danh sách **Bình luận**), kéo để di chuyển, kéo điểm nắm để đổi kích thước hình chữ nhật/elip, dùng phím mũi tên (Shift: 10 pt) để dịch chuyển, sửa bình luận, nhấn Delete hoặc **Xóa chú thích** để xóa. **Bình luận** liệt kê mọi chú thích của tài liệu theo trang. Mọi thao tác đều hoàn tác được.

Chú thích có luồng hiển thị riêng nên được vẽ trong khung xem, ảnh thu nhỏ và các trình đọc PDF khác. Tô sáng dùng chế độ trộn nhân nên chữ bên dưới vẫn đọc được. Chỉ hình chữ nhật và elip đổi kích thước được; nét vẽ, ghi chú và đánh dấu chữ chỉ di chuyển được.

### Biểu mẫu

Công cụ **Biểu mẫu** cần giấy phép Pro. Nó vẽ các ô nhập HTML thật lên trang cho mọi trường AcroForm: văn bản (một và nhiều dòng), ô chọn, nhóm nút chọn và danh sách thả xuống; trường chữ ký hiện là khung nét đứt mở công cụ Ký. Nhấn Tab để đi qua các trường (từng trang, từ trên xuống, từ trái sang phải). Bảng liệt kê trường theo thứ tự đó và có thể tô nổi chúng. Giá trị được ghi vào PDF khi rời trường, lưu bằng **Lưu PDF** và hoàn tác được. Trường chỉ đọc bị vô hiệu.

Trình chỉnh sửa chưa chạy JavaScript của biểu mẫu (script định dạng, kiểm tra, tính toán bị bỏ qua); giá trị không phải Latin hiện được trong ô nhập nhưng hình dạng engine vẽ cho trình đọc khác dùng phông Helvetica. Biểu mẫu chỉ có XFA chưa được hỗ trợ.

### Che giấu nội dung

Công cụ **Che giấu** cần giấy phép Pro và gồm hai bước. Trước hết **đánh dấu** nội dung cần xóa: ở chế độ **Chọn chữ** bấm một từ hoặc kéo qua đoạn chữ (hoặc **Đánh dấu kết quả tìm kiếm hiện tại**); ở chế độ **Vẽ vùng** kéo một hình chữ nhật (hoặc **Đánh dấu một vùng ở giữa trang**). Các vùng hiện là ô đỏ và nằm trong danh sách ở bảng; có thể bỏ từng vùng, hoàn tác/làm lại (Ctrl+Z / nút trong bảng) vì lúc này PDF chưa bị đụng tới.

Sau đó bấm **Áp dụng che giấu…**. Hộp thoại xác nhận giải thích rằng chữ, hình ảnh và nét vẽ dưới mọi vùng sẽ bị **xóa vĩnh viễn** và thay bằng ô đen, và yêu cầu đánh dấu "Tôi hiểu đây là thay đổi vĩnh viễn" thì nút mới dùng được (tiêu điểm bắt đầu ở Hủy; Esc để hủy). Engine viết lại các trang bị ảnh hưởng (nội dung bị xóa khỏi tệp chứ không chỉ che), chú thích nằm dưới vùng cũng bị xóa, rồi tài liệu tải lại. **Sau khi áp dụng, Hoàn tác không khôi phục được nội dung đã xóa** và lịch sử hoàn tác bắt đầu lại. Tìm kiếm không còn thấy chữ đã che.

Giới hạn: nếu một dòng chữ chỉ bị phủ một phần, toàn bộ đoạn chữ chứa nó bị xóa (thà xóa thừa còn hơn để sót); thuộc tính tài liệu, dấu trang và tệp đính kèm không thay đổi; tệp có mật khẩu không che giấu được trong trình chỉnh sửa (hãy lưu bản không mật khẩu trước).

### Ký số

Công cụ **Ký** cần giấy phép Enterprise (kiểm tra theo gói do engine báo; gói Pro hoặc Free thấy lời mời nâng cấp thay vì biểu mẫu). Chọn khóa riêng PKCS#8 DER và chứng thư X.509 DER bằng ô chọn file, nhập lý do và địa điểm nếu muốn, rồi vẽ một khung trên trang (chữ ký hiển thị) hoặc chọn **Ẩn**. **Ký tài liệu** ký trạng thái hiện tại (kể cả chỉnh sửa chưa lưu), thay tài liệu đang mở bằng file đã ký (lịch sử hoàn tác bắt đầu lại), và bảng Tài liệu hiện kết quả xác minh ("1 valid signature"). Nhấn **Lưu PDF** để tải về; sự kiện `signed` cũng mang các byte đó.

Khóa và chứng thư không rời thiết bị: chỉ đọc từ file khi bạn nhấn Ký, đưa cho engine ngay trong trình duyệt, ghi đè bằng số 0 trong bộ nhớ rồi xoá khỏi ô chọn file (cả khi ký lỗi). Không ghi log, không tải lên. Chữ ký hiển thị có khung hiển thị ("Digitally signed", lý do, địa điểm) trong file; khung này cũng được vẽ trong khung xem trang của trình chỉnh sửa. Chưa hỗ trợ PKCS#12 (`.p12`); hãy đổi sang khóa PKCS#8 DER và chứng thư DER (ví dụ bằng `openssl`). Chỉ khóa RSA, chữ ký PAdES B-B ngoại tuyến: dấu thời gian (B-T trở lên) cần `signPdfWithTransport` của SDK.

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
- Công cụ trang là `role="toolbar"` có nhãn; ảnh thu nhỏ dùng `aria-pressed` cho việc chọn, đổi thứ tự được bằng bàn phím, và kết quả được đọc qua vùng thông báo. Hộp xác nhận xoá là `role="alertdialog"` modal, bắt đầu ở nút Huỷ, giữ Tab trong hộp, đóng bằng Esc và trả focus về nút đã mở nó.
- Hộp thoại mật khẩu là `role="dialog"` modal có ô nhập gắn nhãn và thông báo lỗi `role="alert"`. Lỗi và banner giấy phép dùng `role="alert"`.
- Con trỏ nhấp nháy khi gõ chữ sẽ dừng nếu người dùng chọn giảm chuyển động.
- Bộ kiểm thử end-to-end của package chạy quét khả năng truy cập tự động (axe-core) trên Chromium, Firefox và WebKit cho trạng thái chờ và trạng thái đang sửa chữ.

Khoảng trống đã biết: khung xem trang được vẽ trên canvas và chưa có lớp chữ chọn được, nên trình đọc màn hình đọc "Page N" chứ không đọc nội dung trang. Nếu người dùng của bạn cần đọc PDF bằng công nghệ hỗ trợ, hãy cung cấp văn bản trích xuất hoặc quy trình PDF có gắn thẻ kèm theo trình chỉnh sửa.

## Giới hạn hiện tại

`<pdf-editor>` là sản phẩm còn sớm. Đây là những gì nó chưa làm được, để bạn quyết định trước khi xây dựng dựa trên nó.

- **Chỉnh sửa chỉ giới hạn ở chữ.** Công cụ chỉnh sửa duy nhất là sửa chữ tại chỗ của một dòng có sẵn. Chưa có điều khiển phông chữ, cỡ chữ, màu, căn lề, đậm hay nghiêng trên giao diện. Nút Hoàn tác và Làm lại có trên thanh công cụ, nhưng ở bản hiện tại chúng không cập nhật sau khi sửa chữ, nên vẫn bị vô hiệu dù engine đã ghi lại bước đó (`el.editor?.canUndo()` trả về `true` sau khi xác nhận). Để bỏ một chỉnh sửa chữ, nhấn Esc trước khi áp dụng.
- **Công cụ chú thích ở mức cơ bản.** Có tô sáng, gạch chân, gạch ngang, ghi chú, vẽ tay, hình chữ nhật và elip; chưa có con dấu, hộp chữ tự do, liên kết và tệp đính kèm (có trong [SDK](/docs/api/editor), gọi qua `el.editor`). Chỉ ghi chú, hình khối và đánh dấu theo kết quả tìm kiếm làm được không cần chuột; vẽ tay cần con trỏ.
- **Biểu mẫu và che giấu còn sơ khai.** Trường biểu mẫu được điền mà không chạy JavaScript của biểu mẫu, và che giấu xóa cả đoạn chữ. Gộp, tách, thêm trang trắng và chèn trang từ PDF khác chỉ dùng được bằng mã (riêng việc gộp là bằng Rust). Xoay, xoá, đổi thứ tự và trích trang có ở thanh bên ảnh thu nhỏ (Pro), công cụ Ký có ở gói Enterprise (xem trên). Ký chỉ nhận khóa PKCS#8 DER và chứng thư DER (không có PKCS#12) và tạo chữ ký PAdES B-B ngoại tuyến. Bảng Tài liệu chỉ ghi "Signature check unavailable" khi bản engine đang tải không hỗ trợ chữ ký, ví dụ bản viewer.
- **Các trường hợp biên khi sửa chữ.** Chỉ gõ được ký tự có trong phông chữ của dòng đó; ký tự khác được báo ("These characters are not in the font") và không chèn. Dòng có phông chữ không nhúng trong PDF được sửa bằng phông thay thế đi kèm, và phông CJK không nhúng sẽ chuyển sang phông thay thế có thể không có đủ glyph. Mỗi lần chỉ sửa một dòng; chưa có thao tác nhiều dòng hay cả đoạn.
- **JavaScript trong PDF chưa nối vào giao diện.** Engine có môi trường chạy JavaScript cho hành động của biểu mẫu, nhưng giao diện trình chỉnh sửa không chạy script biểu mẫu, nên không có định dạng, kiểm tra hay tính toán khi điền biểu mẫu.
- **Chưa có lớp chữ chọn được** trong khung xem trang (xem Khả năng truy cập).
- **Tìm kiếm** chỉ là văn bản thuần (xem [Tìm kiếm](#tim-kiem)).
- **An toàn khi chưa lưu** do bạn lo: component không cảnh báo trước khi trang đóng. Hãy lắng nghe `change` và dùng `beforeunload` nếu cần.
- **Gói Free** lưu ra file có dấu mờ dùng thử. Xem [Giấy phép](./licensing).
