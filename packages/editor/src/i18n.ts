const EN = {
  tools: 'Tools',
  toolbarLabel: 'Editor toolbar',
  toolSelect: 'Select',
  toolSelectTitle: 'Select (V)',
  undo: 'Undo',
  undoTitle: 'Undo (Ctrl+Z)',
  redo: 'Redo',
  redoTitle: 'Redo (Ctrl+Y)',
  searchPlaceholder: 'Search in document',
  searchLabel: 'Search in document',
  noResults: 'No results',
  searchUnavailable: 'Search unavailable',
  matchCount: '{i} / {n}',
  open: 'Open',
  openTitle: 'Open a PDF file',
  save: 'Save PDF',
  saveTitle: 'Save PDF (Ctrl+S)',
  noFile: 'No file open',
  statusEmpty: 'Open a PDF to start',
  statusReady: 'Ready',
  statusUnsaved: 'Unsaved changes',
  statusSaved: 'Saved at {time}',
  statusLoading: 'Opening…',
  pages: 'Pages',
  pageN: 'Page {n}',
  pageOf: 'Page {n} / {total}',
  documentLabel: 'Document',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  zoomLevel: 'Zoom level',
  fitWidth: 'Fit width',
  unsaved: 'Unsaved changes',
  privacy: 'Processed 100% in your browser · files are never uploaded',
  panelDocument: 'Document',
  properties: 'Properties',
  pageCount: 'Pages',
  pdfVersion: 'PDF version',
  encryption: 'Encryption',
  encNone: 'None',
  encYes: 'Password protected',
  signatures: 'Signatures',
  sigNone: 'No digital signatures',
  sigValid: '{n} valid signature(s)',
  sigInvalid: '{n} signature(s) invalid',
  sigUnavailable: 'Signature check unavailable',
  docHint: 'Scroll to read, press Enter in the search box to find text, and Ctrl+S to save.',
  emptyTitle: 'Open a PDF',
  emptyHint: 'Drag a PDF file here, or choose one from your computer.',
  dropHere: 'Drop the PDF to open it',
  loading: 'Opening PDF…',
  errorTitle: 'Could not open this PDF',
  errorFetch: 'The file could not be downloaded.',
  errorParse: 'The file is damaged or is not a valid PDF.',
  passwordTitle: 'Password required',
  passwordHint: 'This PDF is encrypted. Enter its password to open it.',
  passwordLabel: 'Password',
  passwordWrong: 'Incorrect password. Please try again.',
  cancel: 'Cancel',
  submit: 'Open',
  dismiss: 'Close',
} as const;

export type StringKey = keyof typeof EN;
export type Strings = Partial<Record<StringKey, string>>;

const VI: Strings = {
  tools: 'Công cụ',
  toolbarLabel: 'Thanh công cụ',
  toolSelect: 'Chọn',
  toolSelectTitle: 'Chọn (V)',
  undo: 'Hoàn tác',
  undoTitle: 'Hoàn tác (Ctrl+Z)',
  redo: 'Làm lại',
  redoTitle: 'Làm lại (Ctrl+Y)',
  searchPlaceholder: 'Tìm trong tài liệu',
  searchLabel: 'Tìm trong tài liệu',
  noResults: 'Không có kết quả',
  searchUnavailable: 'Không tìm kiếm được',
  open: 'Mở',
  openTitle: 'Mở tệp PDF',
  save: 'Lưu PDF',
  saveTitle: 'Lưu PDF (Ctrl+S)',
  noFile: 'Chưa mở tệp nào',
  statusEmpty: 'Mở một tệp PDF để bắt đầu',
  statusReady: 'Sẵn sàng',
  statusUnsaved: 'Có thay đổi chưa lưu',
  statusSaved: 'Đã lưu lúc {time}',
  statusLoading: 'Đang mở…',
  pages: 'Trang',
  pageN: 'Trang {n}',
  pageOf: 'Trang {n} / {total}',
  documentLabel: 'Tài liệu',
  zoomIn: 'Phóng to',
  zoomOut: 'Thu nhỏ',
  zoomLevel: 'Mức thu phóng',
  fitWidth: 'Vừa chiều rộng',
  unsaved: 'Có thay đổi chưa lưu',
  privacy: 'Xử lý 100% trong trình duyệt · không tải file lên',
  panelDocument: 'Tài liệu',
  properties: 'Thuộc tính',
  pageCount: 'Số trang',
  pdfVersion: 'Phiên bản',
  encryption: 'Mã hoá',
  encNone: 'Không',
  encYes: 'Có mật khẩu',
  signatures: 'Chữ ký',
  sigNone: 'Không có chữ ký số',
  sigValid: '{n} chữ ký hợp lệ',
  sigInvalid: '{n} chữ ký không hợp lệ',
  sigUnavailable: 'Không kiểm tra được chữ ký',
  docHint: 'Cuộn để đọc, nhấn Enter trong ô tìm kiếm để tìm chữ, Ctrl+S để lưu.',
  emptyTitle: 'Mở một tệp PDF',
  emptyHint: 'Kéo tệp PDF vào đây hoặc chọn từ máy tính.',
  dropHere: 'Thả tệp PDF để mở',
  loading: 'Đang mở PDF…',
  errorTitle: 'Không mở được PDF này',
  errorFetch: 'Không tải được tệp.',
  errorParse: 'Tệp bị hỏng hoặc không phải PDF hợp lệ.',
  passwordTitle: 'Cần mật khẩu',
  passwordHint: 'PDF này đã được mã hoá. Nhập mật khẩu để mở.',
  passwordLabel: 'Mật khẩu',
  passwordWrong: 'Mật khẩu sai. Vui lòng thử lại.',
  cancel: 'Huỷ',
  submit: 'Mở',
  dismiss: 'Đóng',
};

const BUNDLES: Record<string, Strings> = { en: EN, vi: VI };

/** Translator: `t(key, vars)` replaces `{name}` placeholders. */
export type Translate = (key: StringKey, vars?: Record<string, string | number>) => string;

/** Languages with a bundled string table. */
export const SUPPORTED_LANGS = Object.keys(BUNDLES);

/**
 * Build a translator. Lookup order: caller overrides, requested language
 * (region suffix ignored: `vi-VN` → `vi`), then English.
 */
export function createTranslator(lang: string | null | undefined, overrides: Strings = {}): Translate {
  const base = (lang ?? 'en').toLowerCase().split('-')[0] ?? 'en';
  const table = BUNDLES[base] ?? EN;
  return (key, vars) => {
    let s: string = overrides[key] ?? table[key] ?? EN[key];
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
    return s;
  };
}
