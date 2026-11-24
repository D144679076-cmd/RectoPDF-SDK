# Kế hoạch: `@pdf-core/editor` — giao diện sửa PDF hoàn chỉnh, tối giản

**Ngày:** 2026-11-24 · **Vị trí trong lộ trình:** WS2b (sau WS2 publish-readiness, trước WS3/WS4b — demo homepage dùng chính component này)

## Bối cảnh

- `@pdf-core/pdf-react` / `pdf-vue` hiện chỉ là **viewer** (~600 dòng): xem, thumbnail, search, lớp annotation/form, toolbar.
- UI editor đầy đủ chỉ có trong app `web-editor/` (Quasar, ~7.7k dòng, `MainLayout.vue` 1k dòng, `usePdfStore.ts` 43 KB) — gắn chặt Quasar/Pinia, không đóng gói được.
- **API engine đã đủ** trong `packages/sdk/src/editor.ts`: text edit (`textEditEnter/Open/Insert/Move/Click/SelectWord/ToggleBold/SetSize/SetAlign/Commit/RenderBlock…`), `undo/redo`, `addHighlight/Underline/Strikeout/Ink/TextAnnotation/Redact`, `applyRedactions`, `drawText/Rect/Line`, `placeJpeg`, form get/set, `signPdf`, `verifySignatures`, page add/delete/move/rotate, `save`. Thiếu duy nhất `text_edit_frame_ids` (thêm 1 dòng).
→ Việc cần làm chỉ là **lớp UI**, không đụng engine.

## Quyết định thiết kế (cách đơn giản nhất)

**Một implementation duy nhất = Web Component `<pdf-editor>` viết bằng TypeScript thuần, không framework.**
- Chạy được ở React, Vue, Angular, Svelte, HTML thuần → không phải viết/bảo trì 2–3 bản UI.
- `pdf-react` và `pdf-vue` chỉ thêm wrapper mỏng `<PdfEditor>` (~40 dòng mỗi cái: map props → attributes, events → callbacks, ref → methods).
- Shadow DOM + CSS variables để khách đổi màu/brand; không phụ thuộc thư viện UI (không Quasar, không Tailwind).
- Icon: SVG inline (~20 icon). Mục tiêu JS < 50 KB gzip (không tính WASM).
- Tái dùng: `@pdf-core/pdf-ui-core` (coords, DPI, canvas); logic render lazy/queue port từ `web-editor/src/composables/useRenderQueue.ts` + `useLazyRender.ts`; tương tác text-edit port từ `web-editor/src/components/AnnotationOverlay.vue`.

## Phạm vi — "hoàn chỉnh nhưng tối giản"

Bố cục: **toolbar trên + sidebar thumbnail trái (ẩn được) + vùng trang cuộn dọc**. Một panel phụ bên phải chỉ mở khi cần (properties chữ / ký số / form).

| Nhóm | Tính năng v1 | API SDK dùng |
|---|---|---|
| Mở / lưu | Mở file (kéo-thả, chọn file, `src` URL, bytes); lưu → event `save` + nút tải về; mật khẩu PDF | `PdfDocument.open`, `save()` |
| Xem | Cuộn dọc lazy-render, zoom (fit width / %), tìm kiếm, nhảy trang | `renderPage`, search |
| Trang | Thumbnail: kéo đổi thứ tự, xoay, xoá, thêm trang trắng | `movePage/rotatePage/deletePage/addBlankPage` |
| **Sửa chữ** (điểm bán chính) | Double-click khối chữ → con trỏ gõ trực tiếp; chọn bằng chuột/phím; B/I/U/S, cỡ chữ, màu, căn lề; Esc huỷ, click ra ngoài commit | `textEdit*`, `textEditRenderBlock` |
| Annotation | Highlight / underline / strike (bôi chọn chữ), bút vẽ tự do, ghi chú, hình chữ nhật, chèn ảnh JPEG | `addHighlight…`, `addInk`, `addTextAnnotation`, `drawStrokedRect`, `placeJpeg` |
| Form | Điền form trực tiếp trên trang | `getFormFields/setFieldValue` (tái dùng FormLayer) |
| Redact | Kéo khung → xem trước → "Apply" (cảnh báo không hoàn tác) | `addRedact`, `applyRedactions` |
| Ký số | Panel: chọn chứng chỉ (.p12/.pfx hoặc PEM key+cert), lý do; tuỳ chọn LTV/TSA URL; badge trạng thái chữ ký khi mở file | `signPdf`, `verifySignatures` |
| Chung | Undo/redo (Ctrl+Z/Y), phím tắt cơ bản, trạng thái "chưa lưu" | `undo/redo` |

**Không làm ở v1** (để v2): tabs nhiều file, version history, outline panel, layer panel, ký có hình chữ ký hiển thị, comment thread, mobile gesture nâng cao, i18n ngoài EN/VI.

## API công khai (giữ nhỏ)

```html
<pdf-editor src="/file.pdf" tools="view,text,annotate,forms,redact,sign" license-key="…" theme="light"></pdf-editor>
```

```ts
el.load(src: string | ArrayBuffer | Uint8Array, password?: string): Promise<void>
el.save(): Promise<Uint8Array>
el.setTool(tool: 'select'|'text'|'highlight'|'ink'|'note'|'rect'|'image'|'redact'): void
el.undo(); el.redo();
el.editor  // PdfEditor của @pdf-core/sdk cho tác vụ nâng cao
// events: 'ready' | 'change' | 'save' | 'error' | 'pagechange'
// CSS vars: --pdfe-accent, --pdfe-bg, --pdfe-surface, --pdfe-text, --pdfe-radius, --pdfe-font
// strings: el.strings = { save: 'Lưu', … }  (EN mặc định, VI kèm sẵn)
```

React: `<PdfEditor src onSave onChange ref />` · Vue: `<PdfEditor :src @save @change ref />`.

## Cấu trúc package

```
packages/editor/                 @pdf-core/editor
  src/element.ts                 custom element, attributes, public API, events
  src/state.ts                   store nhỏ (tool, zoom, page, dirty, selection) — pub/sub, không lib
  src/view/viewport.ts           cuộn dọc + lazy render (port useRenderQueue/useLazyRender)
  src/view/thumbnails.ts
  src/view/toolbar.ts            render theo thuộc tính `tools`
  src/tools/text-edit.ts         port từ AnnotationOverlay.vue
  src/tools/annotate.ts          highlight/ink/note/rect/image
  src/tools/redact.ts
  src/panels/sign.ts  src/panels/text-props.ts  src/panels/forms.ts
  src/styles.css  src/icons.ts  src/i18n.ts
packages/pdf-react/src/PdfEditor.tsx    wrapper
packages/pdf-vue/src/PdfEditor.vue      wrapper
```
Mỗi file < 600 dòng (theo tinh thần R4).

## Các bước (Sonnet làm tuần tự, Opus review từng bước)

| Bước | Nội dung | Ước lượng |
|---|---|---|
| E1 | Khung package + element + viewport lazy render + zoom + thumbnails + mở/lưu + search | 2–3 ngày |
| E2 | Sửa chữ trực tiếp + panel style + undo/redo (khó nhất — port từ web-editor, giữ đúng hành vi) | 3–4 ngày |
| E3 | Annotation + form + redact | 2 ngày |
| E4 | Ký số + badge verify; thao tác trang trên thumbnail | 1–2 ngày |
| E5 | Wrapper React/Vue, theme/i18n, docs `docs/guide/editor.md`, ví dụ copy-paste, bổ sung vào `publish.yml` | 1–2 ngày |

**Tổng: ~2 tuần.** Sau E5, homepage (WS4b) nhúng `<pdf-editor>` làm live demo.

## Kiểm thử — bắt buộc, là điều kiện "xong" của từng bước E1–E5

Không bước nào được coi là xong nếu chưa có test tự động tương ứng chạy xanh. Kiểm tra bằng tay qua Chrome chỉ là lớp bổ sung, không thay thế test tự động.

### Tầng 1 — Unit test (Vitest + jsdom), chạy mỗi commit
- `state.ts`: chuyển tool, zoom, dirty flag, undo/redo stack.
- Toolbar render đúng theo thuộc tính `tools`; ẩn/hiện panel.
- Mapping toạ độ màn hình ↔ PDF ở các mức zoom và trang xoay 0/90/180/270.
- Từng tool (`text-edit`, `annotate`, `redact`) gọi đúng API SDK với đúng tham số (SDK mock).
- Public API của element: `load/save/setTool/undo/redo`, các event `ready/change/save/error`.
- Wrapper React (Testing Library) và Vue (Vue Test Utils): props → attributes, events → callbacks, ref → methods.
- Mục tiêu coverage ≥ 80% dòng cho `packages/editor/src`.

### Tầng 2 — UI test tự động trên trình duyệt thật (Playwright, Chromium + Firefox + WebKit), chạy trong CI
Dùng WASM build thật, không mock. Trang test `packages/editor/e2e/harness.html`.

**Luật bắt buộc: test chỉ thao tác như người dùng thật.**
- Mọi hành động đi qua chuột và bàn phím trên UI: `page.click`, `page.dblclick`, `page.keyboard.type`, kéo-thả (`page.mouse`), chọn file qua `setInputFiles` trên ô chọn file hoặc thả file vào vùng drop.
- **Cấm** gọi `el.load()`, `el.save()`, `el.setTool()`, `el.editor.*`, `page.evaluate` để thực hiện thao tác hay đổi state. Lint rule trong thư mục e2e chặn các lệnh này.
- Lưu file bằng nút Save / Ctrl+S, bắt file qua sự kiện `download` của Playwright.
- Kiểm tra kết quả cũng qua UI: mở lại file vừa tải về **bằng chính giao diện** (thả file vào editor), rồi kiểm tra bằng những gì người dùng thấy: ô tìm kiếm tìm ra chữ mới, thumbnail đúng số trang và thứ tự, panel chữ ký hiện "hợp lệ", ảnh chụp trang khớp ảnh chuẩn. Đọc bytes file bằng SDK chỉ là kiểm tra phụ thêm, không thay cho kiểm tra trên UI.

Các kịch bản:

| Kịch bản | Kiểm tra |
|---|---|
| Mở file, cuộn, zoom, nhảy trang, search | Đúng số trang; canvas khác trống; kết quả search đúng trang |
| Sửa chữ: double-click → gõ → bold → Ctrl+S | Mở lại bytes đã lưu bằng SDK → extract text chứa chữ mới, chữ cũ bị thay |
| Undo/redo sau khi sửa | Text trở lại như trước rồi lặp lại đúng |
| Highlight / ink / note / rect / chèn ảnh | Bản đã lưu có annotation đúng subtype và đúng trang |
| Điền form | `getFieldValue` trên bản đã lưu khớp giá trị đã gõ |
| Redact → Apply | Extract text không còn chữ bị che |
| Ký bằng cert fixture | `verifySignatures` trên bản đã lưu: hợp lệ |
| Thumbnail: đổi thứ tự / xoay / xoá / thêm trang | Số trang và thứ tự trang trong bản đã lưu đúng |
| File có mật khẩu, file hỏng | Hiện hộp mật khẩu; file hỏng phát event `error`, không crash |

- Ảnh chụp so sánh (`toHaveScreenshot`) cho toolbar, sidebar và 1 trang render, ngưỡng lệch nhỏ, để bắt lỗi giao diện bị vỡ.
- Kiểm tra truy cập bằng bàn phím và `axe-core` (không có lỗi mức serious/critical).
- Chạy cả 3 app mẫu (HTML thuần, React Vite, Vue Vite): mở file + sửa chữ + lưu thành công.
- Kiểm tra kích thước bundle (`size-limit` < 50 KB gz).
- Thêm job vào `.github/workflows/ci.yml` (cài Playwright browsers, cache), chặn merge nếu fail.

### Tầng 3 — Kiểm thử khám phá qua Claude in Chrome (sau mỗi bước E1–E5)
Dành cho những thứ test tự động khó bắt: cảm giác thao tác, chữ bị nhảy vị trí, con trỏ sai chỗ, giao diện xấu.
- Chạy `npm run dev` cho harness, rồi **agent Haiku** lái Chrome của bạn theo checklist `packages/editor/e2e/manual-checklist.md` (mở file thật từ `tests/fixtures/` và vài PDF tiếng Việt/CJK/RTL), chụp màn hình mỗi bước.
- Haiku ghi lỗi vào `packages/editor/e2e/qa-report-<ngày>.md` (bước tái hiện + ảnh). Tôi (Opus) review danh sách; mỗi lỗi thật được chuyển thành **một test Playwright mới** trước khi sửa, để lỗi không quay lại.
- Chỉ chạy trên localhost, không đăng nhập hay gửi gì ra ngoài.

### Điều kiện "xong" của mỗi bước
Unit test xanh + Playwright xanh trên 3 trình duyệt + lượt QA Chrome không còn lỗi mức chặn + `npm pack --dry-run` thành công.

## Rủi ro

| Rủi ro | Giảm thiểu |
|---|---|
| Port text-edit lệch hành vi so với web-editor | Viết e2e so sánh cùng thao tác trên web-editor và `<pdf-editor>` |
| Web Component + React 18 event/props | Wrapper tự gắn listener qua ref (không dựa vào React synthetic events) |
| Render nặng ở file lớn | Giữ cơ chế queue/lazy của web-editor; render trong worker là v2 |
