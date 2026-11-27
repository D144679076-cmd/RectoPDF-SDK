var wt = Object.defineProperty;
var _t = (n, t, e) => t in n ? wt(n, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : n[t] = e;
var a = (n, t, e) => _t(n, typeof t != "symbol" ? t + "" : t, e);
import * as Et from "./rectopdf.js";
const et = ':host{display:block;height:100%;min-height:400px;--_accent: var(--pdfe-accent, #2F4FD6);--_accent-hover: color-mix(in srgb, var(--_accent) 85%, #000);--_bg: var(--pdfe-bg, #EEF0F3);--_surface: var(--pdfe-surface, #FFFFFF);--_text: var(--pdfe-text, #111827);--_radius: var(--pdfe-radius, 8px);--_font: var(--pdfe-font, Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);--_muted: #4B5563;--_border: #DDE1E7;--_border-soft: #E5E7EB;--_side: #F8F9FB;--_chip: #F3F4F6;--_field-border: #D1D5DB;--_hover: #E5E7EB;--_tool: #374151;--_page-bg: #FFFFFF;--_ok-bg: #F0FDF4;--_ok-border: #BBF7D0;--_ok-text: #166534;--_bad-bg: #FEF2F2;--_bad-border: #FECACA;--_bad-text: #991B1B;--_warn: #B45309;--_hit: rgba(250, 204, 21, .45);--_hit-current: rgba(249, 115, 22, .55);color:var(--_text);font-family:var(--_font)}:host([theme="dark"]){--_accent: var(--pdfe-accent, #6C86F5);--_bg: var(--pdfe-bg, #0F1115);--_surface: var(--pdfe-surface, #171A21);--_text: var(--pdfe-text, #E5E7EB);--_muted: #A3ABB8;--_border: #2A2F3A;--_border-soft: #262B35;--_side: #14171D;--_chip: #232833;--_field-border: #3A4150;--_hover: #2B313D;--_tool: #D1D5DB;--_ok-bg: #0F2A1A;--_ok-border: #14532D;--_ok-text: #86EFAC;--_bad-bg: #2A1213;--_bad-border: #7F1D1D;--_bad-text: #FCA5A5;--_warn: #F59E0B;color-scheme:dark}:host([hidden]){display:none}*,*:before,*:after{box-sizing:border-box}button{font-family:inherit}button:focus-visible,input:focus-visible,[tabindex]:focus-visible,a:focus-visible{outline:2px solid var(--_accent);outline-offset:2px}.pdfe-root{position:relative;display:flex;flex-direction:column;height:100%;min-height:inherit;background:var(--_bg);color:var(--_text);font-family:var(--_font);font-size:14px;overflow:hidden}.pdfe-spacer{flex:1 1 40px}.pdfe-header{display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:10px 16px;background:var(--_surface);border-bottom:1px solid var(--_border)}.pdfe-brand{display:flex;align-items:center;gap:10px;padding-right:8px;margin-right:4px;border-right:1px solid var(--_border-soft);min-width:0}.pdfe-logo{width:28px;height:28px;border-radius:7px;flex:none;background:var(--_accent);color:#fff;display:flex;align-items:center;justify-content:center}.pdfe-id{display:flex;flex-direction:column;line-height:1.2;min-width:0}.pdfe-name{font-size:14px;font-weight:600;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pdfe-status{font-size:12px;color:var(--_muted)}.pdfe-tools{display:flex;flex-wrap:wrap;align-items:center;gap:2px;padding:3px;background:var(--_chip);border-radius:10px}.pdfe-tools[hidden]{display:none}.pdfe-tool{height:36px;min-width:36px;padding:0 9px;border:none;border-radius:var(--_radius);display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;background:transparent;color:var(--_tool)}.pdfe-tool[aria-pressed=true]{background:var(--_surface);color:var(--_accent);box-shadow:0 1px 2px #11182726}.pdfe-tool:hover:not([aria-pressed=true]){background:var(--_hover)}.pdfe-tool-label{font-size:13px;font-weight:500}.pdfe-sep{width:1px;height:22px;background:var(--_field-border);margin:0 4px}.pdfe-undoredo{display:flex;align-items:center;gap:2px}.pdfe-iconbtn{width:36px;height:36px;border:none;background:transparent;border-radius:var(--_radius);color:var(--_tool);display:flex;align-items:center;justify-content:center;cursor:pointer}.pdfe-iconbtn:hover:not(:disabled){background:var(--_hover)}.pdfe-iconbtn:disabled{opacity:.4;cursor:default}.pdfe-search{display:flex;align-items:center;gap:8px;height:36px;padding:0 10px;background:var(--_chip);border-radius:var(--_radius);color:var(--_muted);font-size:13px}.pdfe-search input{border:none;background:transparent;outline:none;font:inherit;color:var(--_text);width:150px;min-width:0}.pdfe-search input::placeholder{color:#6b7280;opacity:1}.pdfe-search:focus-within{box-shadow:0 0 0 2px var(--_accent)}.pdfe-search input:focus-visible{outline:none}.pdfe-count{font-size:12px;color:var(--_muted);white-space:nowrap;min-width:0}.pdfe-btn{height:36px;padding:0 16px;border-radius:var(--_radius);font-size:14px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;white-space:nowrap}.pdfe-btn-primary{border:none;background:var(--_accent);color:#fff}.pdfe-btn-primary:hover:not(:disabled){background:var(--_accent-hover)}.pdfe-btn-ghost{border:1px solid var(--_field-border);background:var(--_surface);color:var(--_tool);font-weight:500}.pdfe-btn-ghost:hover:not(:disabled){background:var(--_chip)}.pdfe-btn:disabled{opacity:.5;cursor:default}.pdfe-body{flex:1 1 auto;display:flex;min-height:0}.pdfe-side{width:168px;flex:0 0 168px;background:var(--_side);border-right:1px solid var(--_border);padding:16px 12px;display:flex;flex-direction:column;gap:14px;min-height:0}.pdfe-side-head{display:flex;align-items:center;justify-content:space-between}.pdfe-side-title{font-size:12px;font-weight:600;color:var(--_muted);letter-spacing:.04em;text-transform:uppercase;margin:0}.pdfe-side-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;position:relative;margin:0 -6px;padding:0 6px}.pdfe-thumbs{display:flex;flex-direction:column;gap:14px;padding:2px}.pdfe-thumb{border:none;background:transparent;padding:6px;border-radius:var(--_radius);display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;outline:1px solid transparent;outline-offset:-1px}.pdfe-thumb.is-active{outline:2px solid var(--_accent)}.pdfe-thumb-img{display:block;width:100%;background:var(--_page-bg);border-radius:3px;box-shadow:0 1px 2px #1118271f;overflow:hidden}.pdfe-thumb-img canvas{display:block;width:100%;height:auto;background:#fff}.pdfe-thumb-num{font-size:12px;color:var(--_tool)}.pdfe-mainwrap{flex:999 1 560px;min-width:0;position:relative;display:flex}.pdfe-scroll{flex:1;min-width:0;overflow:auto;position:relative}.pdfe-scroll:focus-visible{outline-offset:-3px}.pdfe-pages{display:flex;flex-direction:column;align-items:center;gap:16px;min-width:max-content;padding:32px 24px 48px}.pdfe-page{position:relative;flex:none;background:var(--_page-bg);box-shadow:0 1px 3px #1118271a,0 8px 24px #11182714}.pdfe-page canvas{position:absolute;inset:0;width:100%;height:100%;display:block}.pdfe-hl{position:absolute;inset:0;pointer-events:none}.pdfe-hit{position:absolute;background:var(--_hit);border-radius:2px;mix-blend-mode:multiply}.pdfe-hit.is-current{background:var(--_hit-current);outline:2px solid #EA580C}.pdfe-stage{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none}.pdfe-stage:empty{display:none}.pdfe-state{pointer-events:auto;max-width:360px;padding:32px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px;background:var(--_surface);border:1.5px dashed var(--_field-border);border-radius:12px}.pdfe-state h2{margin:0;font-size:18px;font-weight:600}.pdfe-state p{margin:0 0 6px;font-size:13px;color:var(--_muted);line-height:1.5}.pdfe-state-icon{color:var(--_accent)}.pdfe-state.is-error{border-style:solid;border-color:var(--_bad-border);background:var(--_bad-bg)}.pdfe-state.is-error h2,.pdfe-state.is-error p{color:var(--_bad-text)}.pdfe-panel{width:296px;flex:0 0 296px;background:var(--_surface);border-left:1px solid var(--_border);padding:20px;display:flex;flex-direction:column;gap:18px;overflow-y:auto}.pdfe-panel-body{display:flex;flex-direction:column;gap:14px}.pdfe-panel h3{margin:0;font-size:15px;font-weight:600}.pdfe-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;font-size:13px;margin:0}.pdfe-facts dt{color:var(--_muted)}.pdfe-facts dd{margin:0}.pdfe-sig{padding:12px;border-radius:var(--_radius);display:flex;flex-direction:column;gap:4px;background:var(--_chip);border:1px solid var(--_border);color:var(--_text)}.pdfe-sig.is-ok{background:var(--_ok-bg);border-color:var(--_ok-border);color:var(--_ok-text)}.pdfe-sig.is-bad{background:var(--_bad-bg);border-color:var(--_bad-border);color:var(--_bad-text)}.pdfe-sig-title{font-size:13px;font-weight:600}.pdfe-sig-detail{font-size:12px}.pdfe-sig-list{margin:6px 0 0;padding-left:16px;font-size:12px}.pdfe-hint{margin:0;font-size:13px;color:var(--_muted);line-height:1.5}.pdfe-footer{display:flex;flex-wrap:wrap;align-items:center;gap:16px;padding:8px 16px;background:var(--_surface);border-top:1px solid var(--_border);font-size:12px;color:var(--_muted)}.pdfe-zoomctl{display:flex;align-items:center;gap:4px}.pdfe-zbtn{width:28px;height:28px;border:none;background:transparent;border-radius:6px;color:var(--_tool);cursor:pointer;display:flex;align-items:center;justify-content:center}.pdfe-zbtn:hover:not(:disabled){background:var(--_hover)}.pdfe-zbtn:disabled,.pdfe-link:disabled{opacity:.4;cursor:default}.pdfe-zoom{min-width:44px;text-align:center;color:var(--_text)}.pdfe-link{border:none;background:transparent;color:var(--_accent);font:inherit;cursor:pointer;padding:4px 6px;border-radius:6px}.pdfe-link[aria-pressed=true]{font-weight:600}.pdfe-link:before{content:"· ";color:var(--_muted)}.pdfe-dirty{display:flex;align-items:center;gap:6px}.pdfe-dirty[hidden]{display:none}.pdfe-dot{width:8px;height:8px;border-radius:50%;background:#d97706}.pdfe-veil{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--_accent) 12%,transparent);border:3px dashed var(--_accent);color:var(--_accent);font-size:18px;font-weight:600;pointer-events:none}.pdfe-veil[hidden]{display:none}.pdfe-modal{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:#11182773}.pdfe-dialog{width:min(360px,calc(100% - 32px));padding:24px;border-radius:12px;background:var(--_surface);color:var(--_text);display:flex;flex-direction:column;gap:12px;box-shadow:0 12px 40px #1118274d}.pdfe-dialog h2{margin:0;font-size:17px}.pdfe-dialog p{margin:0;font-size:13px;color:var(--_muted);line-height:1.5}.pdfe-field{display:flex;flex-direction:column;gap:6px;font-size:12px;color:var(--_muted)}.pdfe-field input{height:36px;border:1px solid var(--_field-border);border-radius:var(--_radius);padding:0 10px;font:inherit;font-size:14px;color:var(--_text);background:var(--_surface)}.pdfe-err{color:var(--_bad-text)!important;font-weight:500}.pdfe-err[hidden]{display:none}.pdfe-dialog-actions{display:flex;justify-content:flex-end;gap:8px}.pdfe-file{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none}@media (max-width: 900px){.pdfe-side,.pdfe-panel{display:none!important}}@media (prefers-reduced-motion: no-preference){.pdfe-tool,.pdfe-btn{transition:background .12s ease}}.pdfe-tl{position:absolute;inset:0;pointer-events:none}.pdfe-tl-canvas{position:absolute;inset:0;width:100%;height:100%}.pdfe-tl-hover{position:absolute;border:1px dashed var(--_accent);background:color-mix(in srgb,var(--_accent) 8%,transparent);border-radius:2px;box-sizing:border-box}.pdfe-tl-box{position:absolute;border:1.5px solid var(--_accent);border-radius:2px;box-sizing:border-box}.pdfe-tl-sel{position:absolute;background:#0078ff4d}.pdfe-tl-caret{position:absolute;background:#111;animation:pdfe-blink 1.06s steps(1) infinite}@keyframes pdfe-blink{0%,55%{opacity:1}56%,to{opacity:0}}.pdfe-tl-anchor{position:absolute;overflow:visible}.pdfe-tl-input{position:absolute;left:0;top:0;width:1px;height:1em;padding:0;margin:0;border:0;outline:none;opacity:0;resize:none;overflow:hidden;background:transparent;color:transparent;font-size:16px}.pdfe-root[data-active-tool=text] .pdfe-page{cursor:default}.pdfe-textpanel{display:flex;flex-direction:column;gap:14px}.pdfe-textpanel h3{margin:0}.pdfe-textpanel[hidden],.pdfe-panel-body[hidden]{display:none}.pdfe-tf-msg{margin:0;padding:10px 12px;font-size:13px;border-radius:var(--_radius);background:var(--_bad-bg);color:var(--_bad-text);border:1px solid var(--_bad-border)}.pdfe-tf-msg[hidden]{display:none}.pdfe-tf-actions{display:flex;gap:8px;justify-content:flex-end}@media (prefers-reduced-motion: reduce){.pdfe-tl-caret{animation:none}}.pdfe-license-notice{padding:8px 14px;font-size:13px;line-height:1.4;color:var(--_bad-text);background:var(--_bad-bg);border-bottom:1px solid var(--_bad-border)}.pdfe-license-notice[hidden]{display:none}';
function d(n, t = {}, ...e) {
  const s = document.createElement(n);
  if (t.class && (s.className = t.class), t.attrs)
    for (const [i, o] of Object.entries(t.attrs))
      o === void 0 || o === !1 || s.setAttribute(i, o === !0 ? "" : String(o));
  if (t.on) for (const [i, o] of Object.entries(t.on)) s.addEventListener(i, o);
  t.html !== void 0 && (s.innerHTML = t.html), t.text !== void 0 && (s.textContent = t.text);
  for (const i of e)
    i == null || i === !1 || s.append(i);
  return s;
}
function ht(n) {
  for (; n.firstChild; ) n.removeChild(n.firstChild);
}
const j = {
  tools: "Tools",
  toolbarLabel: "Editor toolbar",
  toolSelect: "Select",
  toolSelectTitle: "Select (V)",
  toolText: "Edit text",
  toolTextTitle: "Edit text: click a line of text",
  textFormat: "Text format",
  textDone: "Done",
  textCancel: "Cancel",
  textHintIdle: "Click a line of text on the page to edit it.",
  textHintEditing: "Type to edit. Press Enter or Done to apply, Esc to cancel.",
  textMissing: "These characters are not in the font and cannot be added: {chars}",
  textEditorLabel: "Text editor",
  undo: "Undo",
  undoTitle: "Undo (Ctrl+Z)",
  redo: "Redo",
  redoTitle: "Redo (Ctrl+Y)",
  searchPlaceholder: "Search in document",
  searchLabel: "Search in document",
  noResults: "No results",
  searchUnavailable: "Search unavailable",
  matchCount: "{i} / {n}",
  open: "Open",
  openTitle: "Open a PDF file",
  save: "Save PDF",
  saveTitle: "Save PDF (Ctrl+S)",
  noFile: "No file open",
  statusEmpty: "Open a PDF to start",
  statusReady: "Ready",
  statusUnsaved: "Unsaved changes",
  statusSaved: "Saved at {time}",
  statusLoading: "Opening…",
  pages: "Pages",
  pageN: "Page {n}",
  pageOf: "Page {n} / {total}",
  documentLabel: "Document",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  zoomLevel: "Zoom level",
  fitWidth: "Fit width",
  unsaved: "Unsaved changes",
  privacy: "Processed 100% in your browser · files are never uploaded",
  panelDocument: "Document",
  properties: "Properties",
  pageCount: "Pages",
  pdfVersion: "PDF version",
  encryption: "Encryption",
  encNone: "None",
  encYes: "Password protected",
  signatures: "Signatures",
  sigNone: "No digital signatures",
  sigValid: "{n} valid signature(s)",
  sigInvalid: "{n} signature(s) invalid",
  sigUnavailable: "Signature check unavailable",
  sigIntegrityOk: "Integrity OK",
  sigIntegrityFailed: "Integrity check failed",
  sigSignerUnknown: "Unknown signer",
  docHint: "Scroll to read, press Enter in the search box to find text, and Ctrl+S to save.",
  emptyTitle: "Open a PDF",
  emptyHint: "Drag a PDF file here, or choose one from your computer.",
  dropHere: "Drop the PDF to open it",
  loading: "Opening PDF…",
  errorTitle: "Could not open this PDF",
  errorFetch: "The file could not be downloaded.",
  errorParse: "The file is damaged or is not a valid PDF.",
  errorEngine: "The PDF engine could not be loaded. Check your connection or the wasm-url setting, then try again.",
  licenseTitle: "License problem:",
  licenseExpired: "This license key has expired. Renew it to keep editing without a watermark.",
  licenseWrongDomain: "This license key is not valid for this website. Use a key issued for this domain.",
  licenseDomainUnavailable: "This license key is locked to a domain, but the page address could not be read.",
  licenseV1: "This license key uses an old format that is no longer supported. Request a new key.",
  licenseBadSignature: "This license key is not valid (signature check failed).",
  licenseNoReleaseKey: "License activation is not available in this build of the editor.",
  licenseInvalid: "This license key could not be used.",
  passwordTitle: "Password required",
  passwordHint: "This PDF is encrypted. Enter its password to open it.",
  passwordLabel: "Password",
  passwordWrong: "Incorrect password. Please try again.",
  cancel: "Cancel",
  submit: "Open",
  dismiss: "Close"
}, kt = {
  tools: "Công cụ",
  toolbarLabel: "Thanh công cụ",
  toolSelect: "Chọn",
  toolSelectTitle: "Chọn (V)",
  toolText: "Sửa chữ",
  toolTextTitle: "Sửa chữ: bấm vào một dòng chữ",
  textFormat: "Định dạng chữ",
  textDone: "Xong",
  textCancel: "Huỷ",
  textHintIdle: "Bấm vào một dòng chữ trên trang để sửa.",
  textHintEditing: "Gõ để sửa. Nhấn Enter hoặc Xong để áp dụng, Esc để huỷ.",
  textMissing: "Các ký tự này không có trong phông chữ nên không thể thêm: {chars}",
  textEditorLabel: "Trình soạn thảo chữ",
  undo: "Hoàn tác",
  undoTitle: "Hoàn tác (Ctrl+Z)",
  redo: "Làm lại",
  redoTitle: "Làm lại (Ctrl+Y)",
  searchPlaceholder: "Tìm trong tài liệu",
  searchLabel: "Tìm trong tài liệu",
  noResults: "Không có kết quả",
  searchUnavailable: "Không tìm kiếm được",
  open: "Mở",
  openTitle: "Mở tệp PDF",
  save: "Lưu PDF",
  saveTitle: "Lưu PDF (Ctrl+S)",
  noFile: "Chưa mở tệp nào",
  statusEmpty: "Mở một tệp PDF để bắt đầu",
  statusReady: "Sẵn sàng",
  statusUnsaved: "Có thay đổi chưa lưu",
  statusSaved: "Đã lưu lúc {time}",
  statusLoading: "Đang mở…",
  pages: "Trang",
  pageN: "Trang {n}",
  pageOf: "Trang {n} / {total}",
  documentLabel: "Tài liệu",
  zoomIn: "Phóng to",
  zoomOut: "Thu nhỏ",
  zoomLevel: "Mức thu phóng",
  fitWidth: "Vừa chiều rộng",
  unsaved: "Có thay đổi chưa lưu",
  privacy: "Xử lý 100% trong trình duyệt · không tải file lên",
  panelDocument: "Tài liệu",
  properties: "Thuộc tính",
  pageCount: "Số trang",
  pdfVersion: "Phiên bản",
  encryption: "Mã hoá",
  encNone: "Không",
  encYes: "Có mật khẩu",
  signatures: "Chữ ký",
  sigNone: "Không có chữ ký số",
  sigValid: "{n} chữ ký hợp lệ",
  sigInvalid: "{n} chữ ký không hợp lệ",
  sigUnavailable: "Không kiểm tra được chữ ký",
  sigIntegrityOk: "Toàn vẹn",
  sigIntegrityFailed: "Kiểm tra toàn vẹn thất bại",
  sigSignerUnknown: "Người ký không xác định",
  docHint: "Cuộn để đọc, nhấn Enter trong ô tìm kiếm để tìm chữ, Ctrl+S để lưu.",
  emptyTitle: "Mở một tệp PDF",
  emptyHint: "Kéo tệp PDF vào đây hoặc chọn từ máy tính.",
  dropHere: "Thả tệp PDF để mở",
  loading: "Đang mở PDF…",
  errorTitle: "Không mở được PDF này",
  errorFetch: "Không tải được tệp.",
  errorParse: "Tệp bị hỏng hoặc không phải PDF hợp lệ.",
  errorEngine: "Không tải được bộ máy PDF. Hãy kiểm tra kết nối hoặc thiết lập wasm-url rồi thử lại.",
  licenseTitle: "Vấn đề giấy phép:",
  licenseExpired: "Khóa giấy phép đã hết hạn. Hãy gia hạn để tiếp tục chỉnh sửa không có hình mờ.",
  licenseWrongDomain: "Khóa giấy phép không hợp lệ cho trang web này. Hãy dùng khóa cấp cho tên miền này.",
  licenseDomainUnavailable: "Khóa giấy phép bị khóa theo tên miền nhưng không đọc được địa chỉ trang.",
  licenseV1: "Khóa giấy phép dùng định dạng cũ không còn được hỗ trợ. Hãy yêu cầu khóa mới.",
  licenseBadSignature: "Khóa giấy phép không hợp lệ (chữ ký không khớp).",
  licenseNoReleaseKey: "Bản dựng này của trình chỉnh sửa chưa hỗ trợ kích hoạt giấy phép.",
  licenseInvalid: "Không thể sử dụng khóa giấy phép này.",
  passwordTitle: "Cần mật khẩu",
  passwordHint: "PDF này đã được mã hoá. Nhập mật khẩu để mở.",
  passwordLabel: "Mật khẩu",
  passwordWrong: "Mật khẩu sai. Vui lòng thử lại.",
  cancel: "Huỷ",
  submit: "Mở",
  dismiss: "Đóng"
}, ct = { en: j, vi: kt }, Be = Object.keys(ct);
function st(n, t = {}) {
  const e = (n ?? "en").toLowerCase().split("-")[0] ?? "en", s = ct[e] ?? j;
  return (i, o) => {
    let r = t[i] ?? s[i] ?? j[i];
    if (o) for (const [l, h] of Object.entries(o)) r = r.split(`{${l}}`).join(String(h));
    return r;
  };
}
function St(n, t, e, s, i) {
  return e / n;
}
function Tt(n, t, e) {
  return {
    cssWidth: n * e,
    cssHeight: t * e
  };
}
function Ct(n, t) {
  const e = Math.abs(n[2] - n[0]), s = Math.abs(n[3] - n[1]), i = t === 90 || t === 270;
  return { widthPt: i ? s : e, heightPt: i ? e : s, box: n, rotate: t };
}
function ut(n) {
  return { box: n.box ?? [0, 0, n.widthPt, n.heightPt], rotate: n.rotate ?? 0 };
}
function F(n, t, e) {
  const { box: s, rotate: i } = ut(n), [o, r, l, h] = s;
  switch (i) {
    case 90:
      return [e - r, t - o];
    case 180:
      return [l - t, e - r];
    case 270:
      return [h - e, l - t];
    default:
      return [t - o, h - e];
  }
}
function Pt(n, t, e) {
  const { box: s, rotate: i } = ut(n), [o, r, l, h] = s;
  switch (i) {
    case 90:
      return [e + o, t + r];
    case 180:
      return [l - t, e + r];
    case 270:
      return [l - e, h - t];
    default:
      return [t + o, h - e];
  }
}
function pt(n, t, e, s) {
  return Pt(n, t / s, e / s);
}
const X = 32, it = 48, Dt = 24, J = 16, k = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4], Ft = 0.1, zt = 6;
function Y(n) {
  return Number.isFinite(n) ? Math.min(zt, Math.max(Ft, n)) : 1;
}
function nt(n, t) {
  if (t === 1)
    return k.find((i) => i > n + 1e-3) ?? k[k.length - 1];
  for (let s = k.length - 1; s >= 0; s--) {
    const i = k[s];
    if (i < n - 1e-3) return i;
  }
  return k[0];
}
function At(n, t) {
  if (n <= 0 || t <= 0) return 1;
  const e = Math.max(1, t - Dt * 2);
  return Y(St(n, 1, e));
}
function It(n) {
  return `${Math.round(n * 100)}%`;
}
function ot(n, t) {
  const e = [], s = [], i = [];
  let o = X;
  for (const l of n) {
    const { cssWidth: h, cssHeight: c } = Tt(l.widthPt, l.heightPt, t);
    e.push(o), s.push(c), i.push(h), o += c + J;
  }
  const r = n.length ? o - J + it : X + it;
  return { tops: e, heights: s, widths: i, total: r };
}
function Mt(n, t, e) {
  const s = n.tops.length;
  if (s === 0) return [0, -1];
  const i = t + e;
  let o = -1, r = -1;
  for (let l = 0; l < s; l++) {
    const h = n.tops[l];
    if (h + n.heights[l] > t && h < i)
      o < 0 && (o = l), r = l;
    else if (h >= i) break;
  }
  if (o < 0) {
    const l = t <= n.tops[0] ? 0 : s - 1;
    return [l, l];
  }
  return [o, r];
}
function rt(n, t, e) {
  const s = n.tops.length;
  if (s === 0) return 0;
  if (t + e >= n.total - 2 && t > 0) return s - 1;
  const i = t + e / 3;
  for (let o = 0; o < s; o++)
    if (i < n.tops[o] + n.heights[o] + J / 2) return o;
  return s - 1;
}
function Bt(n, t) {
  const e = n.tops[Math.max(0, Math.min(t, n.tops.length - 1))] ?? 0;
  return Math.max(0, e - X / 2);
}
function Z(n, t, e) {
  const [s, i] = F(t, n[0], n[1]), [o, r] = F(t, n[2], n[3]);
  return {
    left: Math.min(s, o) * e,
    top: Math.min(i, r) * e,
    width: Math.abs(o - s) * e,
    height: Math.abs(r - i) * e
  };
}
function Lt(n) {
  const t = (n ?? "1").trim().toLowerCase();
  if (t === "fit-width" || t === "fit") return { fit: !0, zoom: 1 };
  const e = Number.parseFloat(t);
  return { fit: !1, zoom: Y(Number.isFinite(e) ? e : 1) };
}
class Nt {
  constructor() {
    a(this, "matches", []);
    a(this, "index", -1);
    a(this, "query", "");
  }
  /** Run `query` with `run`; selects the first match. Returns the match count. */
  start(t, e) {
    return this.query = t, this.matches = t ? e(t) : [], this.index = this.matches.length ? 0 : -1, this.matches.length;
  }
  /** Move to the next (or previous) match, wrapping around. */
  step(t) {
    const e = this.matches.length;
    return e ? (this.index = (this.index + (t ? e - 1 : 1)) % e, this.matches[this.index] ?? null) : null;
  }
  current() {
    return this.matches[this.index] ?? null;
  }
  clear() {
    this.matches = [], this.index = -1, this.query = "";
  }
}
let V = null;
function P() {
  if (!V) throw new Error("Recto WASM not initialized — call initPdfSdk() first");
  return V;
}
async function Ht(n) {
  const t = Et;
  t.default && await t.default(n ? { module_or_path: n } : void 0), V = t;
}
class B extends Error {
  constructor(t, e) {
    super(t), this.cause = e, this.name = "PdfError";
  }
}
class at extends B {
  constructor(t, e) {
    super(t, e), this.name = "PdfParseError";
  }
}
class v extends B {
  constructor(t, e) {
    super(t, e), this.name = "PdfEditError";
  }
}
class Rt extends B {
  constructor(e, s) {
    super(e, s);
    /** Machine-readable failure kind. */
    a(this, "kind", "search");
    /** Alias of `kind`, matching the `code` field used by editor error events. */
    a(this, "code", "search");
    this.name = "PdfSearchError";
  }
}
const Ot = /* @__PURE__ */ new Set([
  "malformed",
  "v1_format",
  "bad_signature",
  "expired",
  "wrong_domain",
  "domain_unavailable",
  "already_activated",
  "no_release_key"
]);
class W extends B {
  constructor(e, s, i) {
    super(s, i);
    /** Machine-readable rejection reason. */
    a(this, "kind");
    /** `license_<kind>`, matching the `code` field used by other typed errors. */
    a(this, "code");
    this.name = "PdfLicenseError", this.kind = e, this.code = `license_${e}`;
  }
}
function Ut(n) {
  if (n instanceof W) return n;
  const t = n instanceof Error ? n.message : String(n), e = /^\s*(?:Error:\s*)?\[license:([a-z0-9_]+)\]\s*([\s\S]*)$/.exec(t);
  return e && Ot.has(e[1]) ? new W(e[1], e[2].trim(), n) : new W("unknown", t, n);
}
function E(n, t = B) {
  const e = n instanceof Error ? n.message : String(n);
  throw new t(e, n);
}
class A {
  /** Do not call directly — use `PdfDocument.open()` or `PdfDocument.openWithPassword()`. */
  constructor(t) {
    this._wasm = t;
  }
  /** Parse PDF bytes and return a `PdfDocument`. */
  static open(t) {
    const { WasmDocument: e } = P();
    try {
      return new A(e.parse(t));
    } catch (s) {
      E(s, at);
    }
  }
  /** Parse a password-protected PDF. */
  static openWithPassword(t, e) {
    const { WasmDocument: s } = P();
    try {
      const i = new TextEncoder().encode(e);
      return new A(s.parse_with_password(t, i));
    } catch (i) {
      E(i, at);
    }
  }
  /** Total number of pages. */
  pageCount() {
    return this._wasm.page_count();
  }
  /** Page size in PDF points (1 pt = 1/72 inch). */
  pageSize(t) {
    const e = this._wasm.page_size(t);
    return { widthPt: e[0], heightPt: e[1] };
  }
  /**
   * MediaBox and rotation of a page. Search bounds, text-edit blocks and annotation
   * rects are in user space; use this to map them onto the (rotated) render.
   * Falls back to a zero-origin, unrotated box on engines without `page_geometry`.
   */
  pageGeometry(t) {
    const e = this._wasm;
    if (typeof e.page_geometry == "function") {
      const i = e.page_geometry(t), o = ((i[4] ?? 0) % 360 + 360) % 360;
      return { box: [i[0], i[1], i[2], i[3]], rotate: o === 90 || o === 180 || o === 270 ? o : 0 };
    }
    const s = this.pageSize(t);
    return { box: [0, 0, s.widthPt, s.heightPt], rotate: 0 };
  }
  /** Plain text of one page (0-based). */
  extractText(t) {
    return this._wasm.extract_text(t);
  }
  /** Detailed text spans with position data for one page. Coordinates are PDF user-space (origin bottom-left). */
  extractTextSpans(t) {
    return JSON.parse(this._wasm.extract_text_spans(t));
  }
  /** Document-level metadata (title, author, etc.). */
  getMetadata() {
    return JSON.parse(this._wasm.get_metadata());
  }
  /** Bookmark tree (outline/table of contents). */
  getOutline() {
    return JSON.parse(this._wasm.get_outline());
  }
  /** All annotations on a page. */
  listAnnotations(t) {
    return JSON.parse(this._wasm.list_annotations(t));
  }
  /**
   * Search all pages for a query string. Returns matches with page index, surrounding text, and bounds.
   * Bounds are PDF user-space coordinates [x1, y1, x2, y2] (origin bottom-left).
   */
  search(t, e = !1) {
    let s;
    try {
      s = JSON.parse(this._wasm.search_text(t, e));
    } catch (i) {
      const o = i instanceof Error ? i.message : String(i);
      throw new Rt(`search failed: ${o}`, i);
    }
    return s.map((i) => ({ pageIndex: i.page_index, text: i.text, bounds: i.bounds }));
  }
  /** Resolve a PDF font resource key (e.g. `"F1"`) to the actual font name. */
  resolveFontName(t, e) {
    return this._wasm.resolve_font_name(t, e);
  }
  /** Expose raw WASM object for composable integration (web-editor internal use). */
  get raw() {
    return this._wasm;
  }
  free() {
    this._wasm.free();
  }
  [Symbol.dispose]() {
    this.free();
  }
}
const L = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function Kt(n) {
  let t = "";
  for (let e = 0; e < n.length; e += 3) {
    const s = n[e], i = e + 1 < n.length ? n[e + 1] : void 0, o = e + 2 < n.length ? n[e + 2] : void 0;
    t += L[s >> 2], t += L[(s & 3) << 4 | (i === void 0 ? 0 : i >> 4)], t += i === void 0 ? "=" : L[(i & 15) << 2 | (o === void 0 ? 0 : o >> 6)], t += o === void 0 ? "=" : L[o & 63];
  }
  return t;
}
function $(n) {
  return typeof n == "string" ? n : Kt(n);
}
function qt(n) {
  const { rect: t } = n;
  if (!Array.isArray(t) || t.length !== 4 || t.some((s) => typeof s != "number" || Number.isNaN(s)))
    throw new Error("SignOptions.rect must be [x1, y1, x2, y2] (numbers)");
  const e = [`"rect":[${t.join(",")}]`];
  return n.fieldName !== void 0 && e.push(`"field_name":${JSON.stringify(n.fieldName)}`), n.pageIndex !== void 0 && e.push(`"page_index":${n.pageIndex}`), n.reason !== void 0 && e.push(`"reason":${JSON.stringify(n.reason)}`), n.location !== void 0 && e.push(`"location":${JSON.stringify(n.location)}`), n.contactInfo !== void 0 && e.push(`"contact_info":${JSON.stringify(n.contactInfo)}`), n.ltv !== void 0 && e.push(`"ltv":${n.ltv}`), n.ltvCrls?.length && e.push(`"ltv_crls":[${n.ltvCrls.map((s) => JSON.stringify($(s))).join(",")}]`), n.ltvOcsps?.length && e.push(`"ltv_ocsps":[${n.ltvOcsps.map((s) => JSON.stringify($(s))).join(",")}]`), n.chainCerts?.length && e.push(`"chain_certs":[${n.chainCerts.map((s) => JSON.stringify($(s))).join(",")}]`), n.tsaUrl !== void 0 && e.push(`"tsa_url":${JSON.stringify(n.tsaUrl)}`), n.padesLevel !== void 0 && e.push(`"pades_level":${JSON.stringify(n.padesLevel)}`), `{${e.join(",")}}`;
}
const N = "signing APIs unavailable: build Recto with `--features wasm-render-no-js,signatures` (or wasm,signatures)";
class I {
  constructor(t) {
    this._wasm = t;
  }
  /** Open a PDF for editing. */
  static open(t) {
    const { WasmEditor: e } = P();
    try {
      return new I(e.open(t));
    } catch (s) {
      E(s, v);
    }
  }
  /** Open a password-protected PDF for editing. */
  static openWithPassword(t, e) {
    const { WasmEditor: s } = P();
    try {
      return new I(s.open_with_password(t, e));
    } catch (i) {
      E(i, v);
    }
  }
  /** Return the current page count. */
  pageCount() {
    return this._wasm.page_count();
  }
  /**
   * Clone the editor's parsed document for read-only inspection / rendering.
   * Does not share state with the editor — safe to use alongside active edits.
   */
  document() {
    return new A(this._wasm.borrow_doc());
  }
  /**
   * Return a document that reflects every committed edit without serialising.
   * Cheaper than `save()` + `PdfDocument.open()` for render-after-edit.
   */
  committedDocument() {
    return new A(this._wasm.make_committed_doc());
  }
  /** Save and return updated PDF bytes. */
  save() {
    try {
      return this._wasm.save();
    } catch (t) {
      E(t, v);
    }
  }
  // ── Page management ──────────────────────────────────────────────────────
  /** Insert a blank page at `index`. Pass `pageCount()` to append. */
  addBlankPage(t, e = 595, s = 842) {
    this._wasm.add_blank_page(t, e, s);
  }
  /** Delete the page at `index` (0-based). */
  deletePage(t) {
    this._wasm.delete_page(t);
  }
  /** Move the page at `fromIndex` to `toIndex`. */
  movePage(t, e) {
    this._wasm.move_page(t, e);
  }
  /** Rotate a page. `degrees` must be a multiple of 90. */
  rotatePage(t, e) {
    this._wasm.rotate_page(t, e);
  }
  /** Set or replace the crop box on a page. Coordinates in PDF user-space points. */
  setCropBox(t, e, s, i, o) {
    this._wasm.set_crop_box(t, e, s, i, o);
  }
  /**
   * Extract pages `start..end` (0-based, exclusive end) into a new PDF.
   * Requires a Pro license.
   */
  extractPages(t, e) {
    try {
      return this._wasm.extract_pages(t, e);
    } catch (s) {
      E(s, v);
    }
  }
  // ── Annotations ──────────────────────────────────────────────────────────
  /** Add a highlight annotation. `quadPoints` is a flat array of 8·n values. */
  addHighlight(t, e, s = [1, 1, 0]) {
    this._wasm.add_highlight(t, new Float64Array(e), ...s);
  }
  /** Add an underline annotation. `quadPoints` is a flat array of 8·n values. */
  addUnderline(t, e, s = [0, 0, 1]) {
    this._wasm.add_underline(t, new Float64Array(e), ...s);
  }
  /** Add a strikeout annotation. `quadPoints` is a flat array of 8·n values. */
  addStrikeout(t, e, s = [1, 0, 0]) {
    this._wasm.add_strikeout(t, new Float64Array(e), ...s);
  }
  /** Add a freehand ink annotation. `points` is a flat array of x,y pairs. */
  addInk(t, e, s = [0, 0, 0], i = 1) {
    this._wasm.add_ink(t, new Float64Array(e), ...s, i);
  }
  /** Add a styled free-text box annotation. */
  addTextBox(t, e, s, i, o, r, l = {}) {
    const { fontName: h = "Helvetica", fontSize: c = 12, color: p = [0, 0, 0], align: u = 0 } = l;
    this._wasm.add_text_box(
      t,
      e,
      s,
      i,
      o,
      r,
      h,
      c,
      p[0] / 255,
      p[1] / 255,
      p[2] / 255,
      u
    );
  }
  /** Add a text (sticky note) annotation. Coordinates in PDF user-space points. */
  addTextAnnotation(t, e, s, i, o, r) {
    this._wasm.add_text_annotation(t, e, s, i, o, r);
  }
  /** Add a link annotation with a URI target. */
  addLink(t, e, s, i, o, r) {
    this._wasm.add_link(t, e, s, i, o, r);
  }
  /** Mark a rectangular area for redaction. */
  addRedact(t, e, s, i, o) {
    this._wasm.add_redact(t, e, s, i, o, 0, 0, 0);
  }
  /** Permanently apply all pending redactions. */
  applyRedactions() {
    this._wasm.apply_redactions();
  }
  /** Flatten all annotations on a single page into the content stream. */
  flattenAnnotations(t) {
    this._wasm.flatten_annotations(t);
  }
  /** Flatten annotations on every page. */
  flattenAllAnnotations() {
    this._wasm.flatten_all_annotations();
  }
  // ── Drawing ───────────────────────────────────────────────────────────────
  /** Draw a single line of text. `color` is RGB 0.0–1.0. */
  drawText(t, e, s, i, o, r, l = [0, 0, 0]) {
    this._wasm.draw_text(t, e, s, i, o, r, ...l);
  }
  /** Draw a straight line. */
  drawLine(t, e, s, i, o, r = {}) {
    const { color: l = [0, 0, 0], lineWidth: h = 1 } = r;
    this._wasm.draw_line(t, e, s, i, o, ...l, h);
  }
  /** Draw a filled rectangle. `color` is RGB 0.0–1.0. */
  drawFilledRect(t, e, s, i, o, r = [0, 0, 0]) {
    this._wasm.draw_filled_rect(t, e, s, i, o, ...r);
  }
  /** Draw a stroked (outline) rectangle. */
  drawStrokedRect(t, e, s, i, o, r = {}) {
    const { color: l = [0, 0, 0], lineWidth: h = 1 } = r;
    this._wasm.draw_stroked_rect(t, e, s, i, o, ...l, h);
  }
  /**
   * Draw an ellipse. Pass negative fill or stroke RGB values to skip that paint.
   * Colors are 0.0–1.0.
   */
  drawEllipse(t, e, s, i, o, r = null, l = null, h = 1) {
    const [c, p, u] = r ?? [-1, -1, -1], [g, f, m] = l ?? [-1, -1, -1];
    this._wasm.draw_ellipse(t, e, s, i, o, c, p, u, g, f, m, h);
  }
  /** Place a JPEG image on a page. `pixelWidth`/`pixelHeight` are the JPEG dimensions. */
  placeJpeg(t, e, s, i, o, r, l, h) {
    this._wasm.place_jpeg(t, e, s, i, o, r, l, h);
  }
  /** Place a raw RGB image. `pixels` is row-major RGB bytes (3 bytes/pixel). */
  placeRgbImage(t, e, s, i, o, r, l, h) {
    this._wasm.place_rgb_image(t, e, s, i, o, r, l, h);
  }
  // ── Forms ─────────────────────────────────────────────────────────────────
  /** Return all interactive form fields. */
  getFormFields() {
    return JSON.parse(this._wasm.get_form_fields()).map((e) => ({
      id: e.id,
      name: e.name,
      fullName: e.full_name,
      fieldType: e.field_type,
      value: e.value,
      checked: e.checked,
      readonly: e.readonly,
      required: e.required,
      rect: e.rect,
      options: e.options
    }));
  }
  /** Get the current value of a form field by name. */
  getFieldValue(t) {
    return this._wasm.get_field_value(t);
  }
  /**
   * Set a form field value. For checkboxes pass `"true"` / `"Yes"` (checked)
   * or any other value (unchecked). For combo/list fields pass the export value.
   */
  setFieldValue(t, e) {
    this._wasm.set_field_value(t, e);
  }
  // ── Metadata & signing ───────────────────────────────────────────────────
  /** Update document metadata. Pass an empty string to leave a field unchanged. */
  setMetadata(t, e, s, i) {
    this._wasm.set_metadata(t, e, s, i);
  }
  /** Whether this PDF carries a digital signature. Editing will invalidate it. */
  isSigned() {
    return this._wasm.is_signed();
  }
  /**
   * Sign the PDF **offline** (no network I/O) and return the signed bytes.
   *
   * `options` follows {@link SignOptions} — a `tsaUrl` (or `padesLevel`
   * B-T and above) requires {@link signPdfWithTransport} instead. The wasm
   * build must include the `signatures` feature. Requires an Enterprise
   * license.
   */
  signPdf(t, e, s) {
    return this.signWithTransport(t, e, s, void 0);
  }
  /**
   * Sign with a fetch callback for TSA/revocation network I/O — the path
   * for PAdES B-T/B-LT/B-LTA (`tsaUrl`, `ltv` AIA chasing). Pass
   * {@link createSyncXhrTransport} for the default synchronous XHR.
   */
  signPdfWithTransport(t, e, s, i) {
    return this.signWithTransport(t, e, s, i);
  }
  signWithTransport(t, e, s, i) {
    const o = this._wasm;
    try {
      const r = qt(s);
      if (i) {
        if (typeof o.sign_pdf_with_options_and_transport != "function")
          throw new v(N);
        return o.sign_pdf_with_options_and_transport(t, e, r, i);
      }
      if (typeof o.sign_pdf_with_options != "function")
        throw new v(N);
      return o.sign_pdf_with_options(t, e, r);
    } catch (r) {
      E(r, v);
    }
  }
  /**
   * Verify all signatures (offline — embedded DSS/CMS material only) and
   * return the parsed result list, each entry carrying `pades_level` (the
   * derived PAdES profile) and `doc_timestamp`.
   */
  verifySignatures() {
    return this.verifyWithTransport(void 0);
  }
  /**
   * Verify, fetching missing revocation material (OCSP/CRL) over `transport`
   * when an offline verdict comes back `unknown` (offline-first).
   */
  verifySignaturesWithTransport(t) {
    return this.verifyWithTransport(t);
  }
  verifyWithTransport(t) {
    const e = this._wasm;
    try {
      let s;
      if (t) {
        if (typeof e.verify_signatures_with_transport != "function")
          throw new v(N);
        s = e.verify_signatures_with_transport(t);
      } else {
        if (typeof e.verify_signatures != "function")
          throw new v(N);
        s = e.verify_signatures();
      }
      return JSON.parse(s);
    } catch (s) {
      E(s, v);
    }
  }
  // ── Undo / redo ──────────────────────────────────────────────────────────
  /** Undo the most recent committed edit. Returns `true` if a change was reverted. */
  undo() {
    return this._wasm.undo();
  }
  /** Redo the most recently undone edit. Returns `true` if a change was re-applied. */
  redo() {
    return this._wasm.redo();
  }
  canUndo() {
    return this._wasm.can_undo();
  }
  canRedo() {
    return this._wasm.can_redo();
  }
  // ── Rendering from editor ────────────────────────────────────────────────
  /** Render the editor's current (edited) state without a byte reparse. */
  renderPage(t, e = 1) {
    let s = null;
    try {
      s = this._wasm.render_page(t, e);
      const { width: i, height: o } = s, r = s.rgba_bytes();
      return { imageData: new ImageData(new Uint8ClampedArray(r), i, o), widthPx: i, heightPx: o };
    } finally {
      s?.free();
    }
  }
  // ── Word-style text editing ───────────────────────────────────────────────
  /**
   * Enter Word-style text-edit mode for a page. Returns editable block descriptors.
   * Call `textEditExit()` when done to flush edits to the writer pool.
   */
  textEditEnter(t) {
    return JSON.parse(this._wasm.text_edit_enter(t)).map((s) => ({
      id: s.id,
      text: s.text,
      x: s.x,
      y: s.y,
      width: s.width,
      fontSize: s.font_size,
      fontSizePage: s.font_size_page,
      fontName: s.font_name,
      fontKey: s.font_key,
      frameIds: s.frame_ids
    }));
  }
  /**
   * Flush all in-memory text edits to the writer pool and exit edit mode.
   * Call `save()` afterwards to persist to bytes.
   */
  textEditExit() {
    this._wasm.text_edit_exit();
  }
  /** Open a block for caret editing. Returns `false` if the block id is not found. */
  textEditOpen(t) {
    return this._wasm.text_edit_open(t);
  }
  /** Close the active block without committing. */
  textEditCancel() {
    this._wasm.text_edit_cancel();
  }
  /** Commit the open block's edited text into the page content stream. */
  textEditCommit(t) {
    return JSON.parse(this._wasm.text_edit_commit(t));
  }
  /** Current edit state (caret position, selection, style). */
  textEditState() {
    const t = JSON.parse(this._wasm.text_edit_state());
    return {
      blockId: t.block_id,
      blockFontName: t.block_font_name,
      text: t.text,
      caret: t.caret,
      caretX: t.caret_x,
      selStart: t.sel_start,
      selEnd: t.sel_end,
      selStartX: t.sel_start_x,
      selEndX: t.sel_end_x,
      x: t.x,
      y: t.y,
      fontSize: t.font_size,
      width: t.width,
      style: t.style
    };
  }
  textEditInsert(t) {
    this._wasm.text_edit_insert(t);
  }
  textEditBackspace() {
    this._wasm.text_edit_backspace();
  }
  textEditDeleteForward() {
    this._wasm.text_edit_delete_forward();
  }
  textEditDeleteAll() {
    this._wasm.text_edit_delete_all();
  }
  textEditMove(t, e) {
    this._wasm.text_edit_move(t, e);
  }
  textEditHome(t) {
    this._wasm.text_edit_home(t);
  }
  textEditEnd(t) {
    this._wasm.text_edit_end(t);
  }
  textEditClick(t, e) {
    this._wasm.text_edit_click(t, e);
  }
  textEditSelectAll() {
    this._wasm.text_edit_select_all();
  }
  textEditSelectWord(t) {
    this._wasm.text_edit_select_word(t);
  }
  textEditText() {
    return this._wasm.text_edit_text();
  }
  textEditSetFont(t) {
    this._wasm.text_edit_set_font(t);
  }
  textEditSetSize(t) {
    this._wasm.text_edit_set_size(t);
  }
  textEditSetAlign(t) {
    this._wasm.text_edit_set_align(t);
  }
  textEditApplyColor(t, e, s) {
    this._wasm.text_edit_apply_color(t, e, s);
  }
  textEditToggleBold() {
    this._wasm.text_edit_toggle_bold();
  }
  textEditToggleItalic() {
    this._wasm.text_edit_toggle_italic();
  }
  textEditToggleUnderline() {
    this._wasm.text_edit_toggle_underline();
  }
  textEditToggleStrike() {
    this._wasm.text_edit_toggle_strike();
  }
  /** Render an editable block cropped at `scale` device px per PDF pt. */
  textEditRenderBlock(t, e) {
    let s = null;
    try {
      s = this._wasm.text_edit_render_block(t, e);
      const { width: i, height: o, x: r, y: l } = s, h = s.rgba_bytes();
      return { imageData: new ImageData(new Uint8ClampedArray(h), i, o), widthPx: i, heightPx: o, x: r, y: l };
    } finally {
      s?.free();
    }
  }
  /** Expose raw WASM object for composable integration (web-editor internal use). */
  get raw() {
    return this._wasm;
  }
  free() {
    this._wasm.free();
  }
  [Symbol.dispose]() {
    this.free();
  }
}
function Wt(n, t = Math.floor(Date.now() / 1e3)) {
  try {
    P().activate_license(n, t);
  } catch (e) {
    throw Ut(e);
  }
}
function $t(n) {
  return P().is_pdf_encrypted(n);
}
class Q extends Error {
  constructor() {
    super("PDF requires a password"), this.name = "PasswordRequiredError";
  }
}
class M extends Error {
  constructor() {
    super("Incorrect PDF password"), this.name = "PasswordIncorrectError";
  }
}
let H = null;
function jt(n) {
  return H || (H = Ht(n).catch((t) => {
    throw H = null, t;
  })), H;
}
function Xt(n) {
  try {
    return Wt(n), null;
  } catch (t) {
    const e = t?.kind;
    return { message: t instanceof Error ? t.message : String(t), kind: typeof e == "string" ? e : "unknown" };
  }
}
function Jt(n) {
  const t = new TextDecoder("latin1").decode(n.subarray(0, 1024)), e = /%PDF-(\d+\.\d+)/.exec(t);
  return e ? e[1] : "?";
}
class Zt {
  constructor(t, e, s) {
    a(this, "sizes");
    a(this, "doc");
    this.editor = t, this.bytes = e, this.encrypted = s, this.doc = t.committedDocument();
    try {
      const i = t.pageCount();
      this.sizes = Array.from({ length: i }, (o, r) => {
        if (typeof this.doc.pageGeometry != "function") return this.doc.pageSize(r);
        const l = this.doc.pageGeometry(r);
        return Ct(l.box, l.rotate);
      });
    } catch (i) {
      throw this.doc.free(), i;
    }
  }
  get pageCount() {
    return this.sizes.length;
  }
  get pdfVersion() {
    return Jt(this.bytes);
  }
  /** Render a page at `scale` device px per PDF pt. Reflects committed edits. */
  render(t, e) {
    const { imageData: s } = this.editor.renderPage(t, e);
    return s;
  }
  /** Full-text search across pages. */
  search(t) {
    return this.doc.search(t, !1);
  }
  /** Verify signatures; `null` when the build has no signature support. */
  verifySignatures() {
    try {
      return this.editor.verifySignatures();
    } catch {
      return null;
    }
  }
  /** Serialise the current state to PDF bytes. */
  save() {
    return this.editor.save();
  }
  canUndo() {
    return this.editor.canUndo();
  }
  canRedo() {
    return this.editor.canRedo();
  }
  undo() {
    return this.editor.undo();
  }
  redo() {
    return this.editor.redo();
  }
  /** Refresh the read-only view after an edit. */
  refresh() {
    this.doc.free(), this.doc = this.editor.committedDocument();
  }
  free() {
    try {
      this.doc.free();
    } catch {
    }
    try {
      this.editor.free();
    } catch {
    }
  }
}
function Vt(n) {
  try {
    return $t(n);
  } catch {
    return !1;
  }
}
function ft(n, t) {
  const e = Vt(n);
  try {
    const s = e && t !== void 0 ? I.openWithPassword(n, t) : I.open(n);
    try {
      return new Zt(s, n, e);
    } catch (i) {
      try {
        s.free();
      } catch {
      }
      throw i;
    }
  } catch (s) {
    throw e ? t === void 0 ? new Q() : new M() : s;
  }
}
function Gt(n, t, e) {
  const s = (i) => Array.from(i.dataTransfer?.types ?? []).includes("Files");
  n.addEventListener("dragenter", (i) => {
    s(i) && (i.preventDefault(), t.hidden = !1);
  }), n.addEventListener("dragover", (i) => {
    s(i) && (i.preventDefault(), i.dataTransfer && (i.dataTransfer.dropEffect = "copy"), t.hidden = !1);
  }), n.addEventListener("dragleave", (i) => {
    n.contains(i.relatedTarget) || (t.hidden = !0);
  }), n.addEventListener("drop", (i) => {
    i.preventDefault(), t.hidden = !0;
    const o = Array.from(i.dataTransfer?.files ?? []), r = o.find((l) => l.type === "application/pdf" || /\.pdf$/i.test(l.name)) ?? o[0];
    r && e(r);
  });
}
const Yt = {
  logo: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
  select: '<path d="M5 3l14 8-6 2-3 6z"/>',
  text: '<path d="M5 7V5h14v2"/><path d="M12 5v14"/><path d="M9 19h6"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  download: '<path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/>',
  open: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
}, gt = { ...Yt };
function Le(n, t) {
  gt[n] = t;
}
function _(n, t = 18, e = 1.8) {
  const s = gt[n] ?? "";
  return `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`;
}
class Qt {
  constructor(t, e) {
    a(this, "el");
    a(this, "pageEl");
    a(this, "zoomEl");
    a(this, "dirtyEl");
    a(this, "fitBtn");
    a(this, "zin");
    a(this, "zout");
    this.t = t, this.pageEl = d("span", { class: "pdfe-pageind", attrs: { "data-testid": "page-indicator" } }), this.zout = d("button", {
      class: "pdfe-zbtn",
      html: _("minus", 14, 2),
      attrs: { type: "button", "aria-label": t("zoomOut"), title: t("zoomOut") },
      on: { click: e.onZoomOut }
    }), this.zoomEl = d("span", { class: "pdfe-zoom", attrs: { "data-testid": "zoom-level", role: "status", "aria-label": t("zoomLevel") } }), this.zin = d("button", {
      class: "pdfe-zbtn",
      html: _("plus", 14, 2),
      attrs: { type: "button", "aria-label": t("zoomIn"), title: t("zoomIn") },
      on: { click: e.onZoomIn }
    }), this.fitBtn = d("button", {
      class: "pdfe-link",
      text: t("fitWidth"),
      attrs: { type: "button", "data-testid": "fit-width" },
      on: { click: e.onFitWidth }
    }), this.dirtyEl = d(
      "span",
      { class: "pdfe-dirty", attrs: { "data-testid": "dirty-indicator" } },
      d("span", { class: "pdfe-dot", attrs: { "aria-hidden": "true" } }),
      t("unsaved")
    ), this.el = d(
      "div",
      { class: "pdfe-footer" },
      this.pageEl,
      d("div", { class: "pdfe-zoomctl" }, this.zout, this.zoomEl, this.zin, this.fitBtn),
      d("div", { class: "pdfe-spacer" }),
      this.dirtyEl,
      d("span", { class: "pdfe-privacy", text: t("privacy") })
    );
  }
  update(t) {
    this.pageEl.textContent = t.hasDoc ? this.t("pageOf", { n: t.currentPage + 1, total: t.pageCount }) : "", this.zoomEl.textContent = It(t.zoom), this.dirtyEl.hidden = !t.dirty, this.fitBtn.setAttribute("aria-pressed", String(t.fitWidth));
    for (const e of [this.zin, this.zout, this.fitBtn]) e.disabled = !t.hasDoc;
  }
}
class te {
  constructor(t, e) {
    a(this, "el");
    /** Container for the formatting controls (filled by the format bar). */
    a(this, "formatSlot");
    a(this, "hint");
    a(this, "msg");
    a(this, "doneBtn");
    a(this, "cancelBtn");
    this.t = t, this.formatSlot = d("div", { class: "pdfe-tf-format", attrs: { "data-testid": "text-format-slot" } }), this.hint = d("p", { class: "pdfe-hint", attrs: { "data-testid": "text-hint" } }), this.msg = d("p", { class: "pdfe-tf-msg", attrs: { role: "status", "aria-live": "polite", "data-testid": "text-message" } }), this.cancelBtn = d("button", {
      class: "pdfe-btn pdfe-btn-ghost",
      text: t("textCancel"),
      attrs: { type: "button", "data-action": "text-cancel", title: `${t("textCancel")} (Esc)`, disabled: !0 },
      on: { click: e.onCancel }
    }), this.doneBtn = d("button", {
      class: "pdfe-btn pdfe-btn-primary",
      text: t("textDone"),
      attrs: { type: "button", "data-action": "text-done", title: `${t("textDone")} (Enter)`, disabled: !0 },
      on: { click: e.onDone }
    }), this.el = d(
      "div",
      { class: "pdfe-textpanel", attrs: { "data-testid": "text-panel" } },
      d("h3", { text: t("textFormat") }),
      this.formatSlot,
      this.hint,
      this.msg,
      d("div", { class: "pdfe-tf-actions" }, this.cancelBtn, this.doneBtn)
    ), this.el.hidden = !0, this.update(!1, null);
  }
  /** Reflect whether a block is open and any warning to show. */
  update(t, e) {
    this.hint.textContent = this.t(t ? "textHintEditing" : "textHintIdle"), this.msg.textContent = e ?? "", this.msg.hidden = !e, this.doneBtn.disabled = !t, this.cancelBtn.disabled = !t;
  }
}
function ee(n, t) {
  if (n === null) return { tone: "none", title: t("sigUnavailable"), detail: "" };
  if (n.length === 0) return { tone: "none", title: t("sigNone"), detail: "" };
  const e = n.filter((i) => !i.valid).length, s = [...new Set(n.map((i) => i.pades_level).filter(Boolean))].join(" · ");
  return e > 0 ? { tone: "bad", title: t("sigInvalid", { n: e }), detail: s } : { tone: "ok", title: t("sigValid", { n: n.length }), detail: s };
}
class se {
  constructor(t, e = { onDone() {
  }, onCancel() {
  } }) {
    a(this, "el");
    a(this, "body");
    /** Text-tool controls; shown instead of the Document facts while the text tool is active. */
    a(this, "text");
    this.t = t, this.body = d("div", { class: "pdfe-panel-body" }), this.text = new te(t, e), this.el = d("aside", { class: "pdfe-panel", attrs: { "aria-label": t("properties") } }, this.body, this.text.el), this.setInfo(null);
  }
  /** Show the Document facts (`false`) or the text-tool panel (`true`). */
  showText(t) {
    this.body.hidden = t, this.text.el.hidden = !t;
  }
  setInfo(t) {
    const e = this.t, s = "—", i = d(
      "dl",
      { class: "pdfe-facts" },
      ...[
        [e("pageCount"), t ? String(t.pageCount) : s, "pagecount"],
        [e("pdfVersion"), t ? `PDF ${t.version}` : s, "version"],
        [e("encryption"), t ? t.encrypted ? e("encYes") : e("encNone") : s, "encryption"]
      ].flatMap(([r, l, h]) => [
        d("dt", { text: r }),
        d("dd", { text: l, attrs: { "data-testid": `doc-${h}` } })
      ])
    ), o = [d("h3", { text: e("panelDocument") }), i];
    if (t) {
      const r = ee(t.signatures, e);
      o.push(
        d(
          "div",
          { class: `pdfe-sig is-${r.tone}`, attrs: { "data-testid": "doc-signatures" } },
          d("span", { class: "pdfe-sig-title", text: r.title }),
          r.detail ? d("span", { class: "pdfe-sig-detail", text: r.detail }) : null,
          t.signatures && t.signatures.length > 0 ? d(
            "ul",
            { class: "pdfe-sig-list" },
            ...t.signatures.map(
              (l) => d("li", {
                attrs: { "data-testid": "doc-signature" },
                text: `${l.signer_name ?? e("sigSignerUnknown")}: ${l.valid ? e("sigIntegrityOk") : e("sigIntegrityFailed")}`
              })
            )
          ) : null
        ),
        d("p", { class: "pdfe-hint", text: e("docHint") })
      );
    }
    this.body.replaceChildren(...o);
  }
}
const ie = 132;
class ne {
  constructor(t, e) {
    a(this, "thumbs", []);
    a(this, "io", null);
    a(this, "queue", null);
    a(this, "sizes", []);
    a(this, "active", -1);
    a(this, "gen", 0);
    this.list = t, this.cb = e;
  }
  get count() {
    return this.thumbs.length;
  }
  setDocument(t, e) {
    if (this.gen++, this.io?.disconnect(), this.io = null, this.queue = e, this.sizes = t ?? [], this.active = -1, this.list.replaceChildren(), this.thumbs = this.sizes.map((s, i) => {
      const o = d("canvas", { attrs: { "aria-hidden": "true" } });
      o.style.aspectRatio = `${s.widthPt} / ${s.heightPt}`;
      const r = d(
        "button",
        {
          class: "pdfe-thumb",
          attrs: { type: "button", "aria-label": this.cb.label(i + 1), "data-thumb": i },
          on: { click: () => this.cb.onPick(i) }
        },
        d("span", { class: "pdfe-thumb-img" }, o),
        d("span", { class: "pdfe-thumb-num", text: String(i + 1) })
      );
      return this.list.append(r), { button: r, canvas: o, painted: !1 };
    }), typeof IntersectionObserver < "u") {
      this.io = new IntersectionObserver(
        (s) => {
          for (const i of s) {
            if (!i.isIntersecting) continue;
            const o = Number(i.target.getAttribute("data-thumb"));
            this.paint(o), this.io?.unobserve(i.target);
          }
        },
        { root: this.list.parentElement, rootMargin: "200px 0px" }
      );
      for (const s of this.thumbs) this.io.observe(s.button);
    } else
      for (let s = 0; s < this.thumbs.length; s++) this.paint(s);
  }
  /** Mark page `index` active and keep it visible inside the sidebar. */
  setActive(t) {
    if (t === this.active) return;
    this.thumbs[this.active]?.button.classList.remove("is-active"), this.thumbs[this.active]?.button.removeAttribute("aria-current"), this.active = t;
    const e = this.thumbs[t];
    if (!e) return;
    e.button.classList.add("is-active"), e.button.setAttribute("aria-current", "page");
    const s = this.list.parentElement;
    if (s) {
      const i = e.button.offsetTop, o = i + e.button.offsetHeight;
      i < s.scrollTop ? s.scrollTop = i - 8 : o > s.scrollTop + s.clientHeight && (s.scrollTop = o - s.clientHeight + 8);
    }
  }
  paint(t) {
    const e = this.thumbs[t], s = this.sizes[t], i = this.queue;
    if (!e || !s || !i || e.painted) return;
    e.painted = !0;
    const o = this.cb.getDpr?.() ?? (window.devicePixelRatio || 1), r = ie * o / s.widthPt, l = this.gen;
    i.enqueue(t, r, "BACKGROUND").then((h) => {
      l === this.gen && (e.canvas.width = h.width, e.canvas.height = h.height, e.canvas.getContext("2d")?.putImageData(h, 0, 0), e.button.setAttribute("data-rendered", "true"));
    }).catch(() => {
      e.painted = !1;
    });
  }
}
function lt(n, t, e, s, i, o) {
  return d("button", {
    class: t,
    html: _(e),
    attrs: { type: "button", "aria-label": n(s), title: n(i), disabled: !0 },
    on: { click: o }
  });
}
class oe {
  constructor(t, e) {
    a(this, "el");
    a(this, "nav");
    a(this, "undoBtn");
    a(this, "redoBtn");
    a(this, "search");
    a(this, "count");
    a(this, "saveBtn");
    a(this, "nameEl");
    a(this, "statusEl");
    a(this, "toolButtons", /* @__PURE__ */ new Map());
    this.t = t, this.cb = e, this.nameEl = d("span", { class: "pdfe-name" }), this.statusEl = d("span", { class: "pdfe-status" });
    const s = d(
      "div",
      { class: "pdfe-brand" },
      d("div", { class: "pdfe-logo", html: _("logo", 16, 2) }),
      d("div", { class: "pdfe-id" }, this.nameEl, this.statusEl)
    );
    this.nav = d("nav", { class: "pdfe-tools", attrs: { "aria-label": t("tools") } }), this.undoBtn = lt(t, "pdfe-iconbtn", "undo", "undo", "undoTitle", e.onUndo), this.redoBtn = lt(t, "pdfe-iconbtn", "redo", "redo", "redoTitle", e.onRedo), this.search = d("input", {
      attrs: { type: "search", placeholder: t("searchPlaceholder"), "aria-label": t("searchLabel"), autocomplete: "off" },
      on: {
        keydown: (r) => {
          const l = r;
          l.key === "Enter" && (l.preventDefault(), e.onFind(this.search.value, l.shiftKey));
        },
        input: () => e.onQueryChange(this.search.value)
      }
    }), this.count = d("span", { class: "pdfe-count", attrs: { role: "status", "aria-live": "polite" } });
    const i = d(
      "label",
      { class: "pdfe-search" },
      d("span", { html: _("search", 16) }),
      this.search,
      this.count
    ), o = d(
      "button",
      {
        class: "pdfe-btn pdfe-btn-ghost",
        attrs: { type: "button", title: t("openTitle"), "data-action": "open" },
        on: { click: e.onOpen }
      },
      d("span", { html: _("open", 16, 2) }),
      t("open")
    );
    this.saveBtn = d(
      "button",
      {
        class: "pdfe-btn pdfe-btn-primary",
        attrs: { type: "button", title: t("saveTitle"), "data-action": "save", disabled: !0 },
        on: { click: e.onSave }
      },
      d("span", { html: _("download", 16, 2) }),
      t("save")
    ), this.el = d(
      "div",
      { class: "pdfe-header", attrs: { role: "group", "aria-label": t("toolbarLabel") } },
      s,
      this.nav,
      d("div", { class: "pdfe-undoredo" }, this.undoBtn, this.redoBtn),
      d("div", { class: "pdfe-spacer" }),
      i,
      o,
      this.saveBtn
    );
  }
  /** Rebuild the tool buttons from the enabled tool list. */
  setTools(t, e) {
    ht(this.nav), this.toolButtons.clear(), t.forEach((s, i) => {
      s.separatorBefore && i > 0 && this.nav.append(d("span", { class: "pdfe-sep", attrs: { "aria-hidden": "true" } }));
      const o = this.t(s.label), r = d(
        "button",
        {
          class: "pdfe-tool",
          attrs: {
            type: "button",
            "data-tool": s.id,
            "aria-label": o,
            title: this.t(s.title),
            "aria-pressed": String(s.id === e)
          },
          html: _(s.icon) + (s.showLabel ? '<span class="pdfe-tool-label"></span>' : ""),
          on: { click: () => this.cb.onTool(s.id) }
        }
      ), l = r.querySelector(".pdfe-tool-label");
      l && (l.textContent = o), this.toolButtons.set(s.id, r), this.nav.append(r);
    }), this.nav.hidden = t.length === 0;
  }
  /** Reflect state in the controls. */
  update(t) {
    this.nameEl.textContent = t.fileName || this.t("noFile"), this.statusEl.textContent = this.statusText(t), this.undoBtn.disabled = !t.hasDoc || !t.canUndo, this.redoBtn.disabled = !t.hasDoc || !t.canRedo, this.saveBtn.disabled = !t.hasDoc;
    for (const [e, s] of this.toolButtons) s.setAttribute("aria-pressed", String(e === t.tool));
    t.searchFailed ? this.count.textContent = this.t("searchUnavailable") : t.query ? t.matchCount === 0 ? this.count.textContent = this.t("noResults") : this.count.textContent = this.t("matchCount", { i: t.matchIndex + 1, n: t.matchCount }) : this.count.textContent = "";
  }
  focusSearch() {
    this.search.focus(), this.search.select();
  }
  statusText(t) {
    if (t.loading) return this.t("statusLoading");
    if (!t.hasDoc) return this.t("statusEmpty");
    if (t.dirty) return this.t("statusUnsaved");
    if (t.savedAt) {
      const e = new Date(t.savedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      return this.t("statusSaved", { time: e });
    }
    return this.t("statusReady");
  }
}
const R = 4;
class re {
  constructor(t, e, s, i = () => window.devicePixelRatio || 1) {
    a(this, "slots", []);
    a(this, "sizes", []);
    a(this, "_layout", ot([], 1));
    a(this, "_scale", 1);
    a(this, "raf", 0);
    a(this, "gen", 0);
    a(this, "lastPage", -1);
    a(this, "hits", []);
    a(this, "hitIndex", -1);
    a(this, "queue", null);
    a(this, "ro", null);
    a(this, "onScroll", () => this.schedule());
    this.scroller = t, this.pagesEl = e, this.cb = s, this.getDpr = i, t.addEventListener("scroll", this.onScroll, { passive: !0 }), typeof ResizeObserver < "u" && (this.ro = new ResizeObserver(() => this.schedule()), this.ro.observe(t));
  }
  get layout() {
    return this._layout;
  }
  get scale() {
    return this._scale;
  }
  get pageCount() {
    return this.slots.length;
  }
  /** Number of pages whose canvas currently holds a painted bitmap. */
  get paintedCount() {
    return this.slots.filter((t) => t.paintedKey !== null).length;
  }
  /** Attach a document. Pass `null` sizes to clear. */
  setDocument(t, e, s) {
    this.gen++, this.queue = e, this.sizes = t ?? [], this._scale = s, this.lastPage = -1, this.hits = [], this.hitIndex = -1, this.pagesEl.replaceChildren(), this.slots = this.sizes.map((i, o) => {
      const r = d("canvas", { attrs: { role: "img", "aria-label": this.cb.pageLabel(o + 1) } }), l = d("div", { class: "pdfe-hl", attrs: { "aria-hidden": "true" } }), h = d("div", { class: "pdfe-page", attrs: { "data-page": o } }, r, l);
      return this.pagesEl.append(h), { el: h, canvas: r, overlay: l, paintedKey: null, requestedKey: null };
    }), this.applyLayout(), this.scroller.scrollTop = 0, this.update();
  }
  /** Change the scale, keeping the page at the top of the viewport anchored. */
  setScale(t) {
    if (t === this._scale) return;
    const e = this.viewHeight(), s = rt(this._layout, this.scroller.scrollTop, e), i = this._layout.heights[s] ? (this.scroller.scrollTop - this._layout.tops[s]) / this._layout.heights[s] : 0;
    this._scale = t, this.applyLayout(), this.slots.length && (this.scroller.scrollTop = Math.max(0, this._layout.tops[s] + i * this._layout.heights[s])), this.renderHits(), this.update(), this.cb.onScale?.();
  }
  /** The element of page `index` (child overlays may be appended to it). */
  pageEl(t) {
    return this.slots[t]?.el ?? null;
  }
  /** Scroll so page `index` starts at the top. */
  scrollToPage(t) {
    if (!this.slots.length) return;
    const e = Math.max(0, Math.min(t, this.slots.length - 1));
    this.scroller.scrollTop = Bt(this._layout, e), this.update();
  }
  /** Scroll so a PDF rect on `pageIndex` sits in the upper third of the viewport. */
  scrollToRect(t, e) {
    const s = this.sizes[t];
    if (!s) return;
    const i = Z(e, s, this._scale), o = this._layout.tops[t] + i.top - this.viewHeight() / 3;
    this.scroller.scrollTop = Math.max(0, o), this.update();
  }
  /** Replace search highlights. `current` indexes into `hits` (or -1). */
  setHits(t, e) {
    this.hits = t, this.hitIndex = e, this.renderHits();
  }
  /** Force every painted page to re-render (content changed). */
  invalidate() {
    this.gen++;
    for (const t of this.slots)
      t.paintedKey = null, t.requestedKey = null;
    this.update();
  }
  /** Recompute current page and kick off renders for the visible window. */
  update() {
    if (this.raf && (cancelAnimationFrame(this.raf), this.raf = 0), !this.slots.length) return;
    const t = this.scroller.scrollTop, e = this.viewHeight(), [s, i] = Mt(this._layout, t, e), o = rt(this._layout, t, e);
    o !== this.lastPage && (this.lastPage = o, this.cb.onPageChange(o)), this.queue?.prune((r) => r >= s - R && r <= i + R);
    for (let r = s; r <= i; r++) this.ensure(r, "IMMEDIATE");
    for (let r = i + 1; r <= i + 2; r++) this.ensure(r, "PREFETCH");
    this.ensure(s - 1, "PREFETCH");
    for (let r = 0; r < this.slots.length; r++)
      (r < s - R || r > i + R) && this.release(r);
  }
  destroy() {
    this.scroller.removeEventListener("scroll", this.onScroll), this.ro?.disconnect(), this.raf && cancelAnimationFrame(this.raf), this.gen++;
  }
  viewHeight() {
    return this.scroller.clientHeight || window.innerHeight || 800;
  }
  schedule() {
    this.raf || (this.raf = requestAnimationFrame(() => {
      this.raf = 0, this.update();
    }));
  }
  applyLayout() {
    this._layout = ot(this.sizes, this._scale), this.slots.forEach((t, e) => {
      t.el.style.width = `${this._layout.widths[e]}px`, t.el.style.height = `${this._layout.heights[e]}px`;
    });
  }
  keyFor() {
    return `${this._scale.toFixed(3)}@${this.getDpr()}`;
  }
  ensure(t, e) {
    const s = this.slots[t], i = this.queue;
    if (!s || !i) return;
    const o = this.keyFor();
    if (s.paintedKey === o || s.requestedKey === o && e !== "IMMEDIATE") return;
    s.requestedKey = o;
    const r = this.gen;
    i.enqueue(t, this._scale * this.getDpr(), e).then((l) => {
      r !== this.gen || s.requestedKey !== o || (this.paint(s, l, o), this.cb.onPaint?.(t));
    }).catch((l) => {
      r === this.gen && (s.requestedKey === o && (s.requestedKey = null), l instanceof Error && l.name === "StaleRenderError" || this.cb.onError?.(l));
    });
  }
  paint(t, e, s) {
    const { canvas: i } = t;
    i.width = e.width, i.height = e.height, i.getContext("2d")?.putImageData(e, 0, 0), t.paintedKey = s, t.el.setAttribute("data-rendered", "true");
  }
  release(t) {
    const e = this.slots[t];
    !e || e.paintedKey === null && e.requestedKey === null || (e.paintedKey = null, e.requestedKey = null, e.canvas.width = 0, e.canvas.height = 0, e.el.removeAttribute("data-rendered"));
  }
  renderHits() {
    for (const t of this.slots) t.overlay.replaceChildren();
    this.hits.forEach((t, e) => {
      const s = this.slots[t.pageIndex], i = this.sizes[t.pageIndex];
      if (!s || !i) return;
      const o = Z(t.bounds, i, this._scale), r = d("div", { class: e === this.hitIndex ? "pdfe-hit is-current" : "pdfe-hit" });
      r.style.cssText = `left:${o.left}px;top:${o.top}px;width:${o.width}px;height:${o.height}px`, s.overlay.append(r);
    });
  }
}
function ae(n, t) {
  const e = new oe(n, t.toolbar), s = d("div", { class: "pdfe-thumbs" }), i = new ne(s, { onPick: t.onPickPage, label: (b) => n("pageN", { n: b }) }), o = d(
    "aside",
    { class: "pdfe-side", attrs: { "aria-label": n("pages") } },
    d("div", { class: "pdfe-side-head" }, d("h2", { class: "pdfe-side-title", text: n("pages") })),
    d("div", { class: "pdfe-side-scroll" }, s)
  ), r = d("div", { class: "pdfe-pages" }), l = d("div", { class: "pdfe-scroll", attrs: { role: "region", "aria-label": n("documentLabel"), tabindex: 0 } }, r), h = new re(l, r, { ...t.viewport, pageLabel: (b) => n("pageN", { n: b }) }), c = d("div", { class: "pdfe-stage" }), p = d("div", { class: "pdfe-mainwrap" }, l, c), u = new se(n, t.text), g = new Qt(n, t.footer), f = d("div", { class: "pdfe-veil", text: n("dropHere"), attrs: { "aria-hidden": "true" } });
  f.hidden = !0;
  const m = d("input", {
    class: "pdfe-file",
    attrs: { type: "file", accept: "application/pdf,.pdf", "aria-label": n("openTitle"), tabindex: -1, "data-testid": "file-input" },
    on: {
      change: () => {
        const b = m.files?.[0];
        m.value = "", b && t.onFile(b);
      }
    }
  }), x = d("div", { class: "pdfe-license-notice", attrs: { role: "alert", "data-testid": "license-error" } });
  x.hidden = !0;
  const w = d(
    "div",
    { class: "pdfe-root", attrs: { "data-pdfe": "dropzone", "data-testid": "dropzone" } },
    e.el,
    x,
    d("div", { class: "pdfe-body" }, o, p, u.el),
    g.el,
    f,
    m
  );
  return Gt(w, f, t.onFile), { root: w, toolbar: e, thumbs: i, viewport: h, panel: u, footer: g, stageEl: c, veil: f, fileInput: m, scroller: l, licenseNotice: x };
}
function le(n, t) {
  return d(
    "div",
    { class: "pdfe-state", attrs: { "data-testid": "empty-state" } },
    d("div", { class: "pdfe-state-icon", html: _("open", 28) }),
    d("h2", { text: n("emptyTitle") }),
    d("p", { text: n("emptyHint") }),
    d("button", { class: "pdfe-btn pdfe-btn-primary", text: n("open"), attrs: { type: "button" }, on: { click: t } })
  );
}
function de(n) {
  return d("div", { class: "pdfe-state", attrs: { "data-testid": "loading-state", role: "status", "aria-busy": "true" } }, d("p", { text: n("loading") }));
}
function he(n, t, e) {
  return d(
    "div",
    { class: "pdfe-state is-error", attrs: { "data-testid": "error-state", role: "alert" } },
    d("h2", { text: n("errorTitle") }),
    d("p", { text: t }),
    d("button", { class: "pdfe-btn pdfe-btn-ghost", text: n("open"), attrs: { type: "button" }, on: { click: e } })
  );
}
function ce(n, t, e) {
  const s = d("input", {
    attrs: { type: "password", id: "pdfe-pw", autocomplete: "off", "aria-describedby": "pdfe-pw-err pdfe-pw-hint", required: !0 }
  }), i = d("p", { class: "pdfe-err", attrs: { id: "pdfe-pw-err", role: "alert" } });
  i.hidden = !0;
  const o = d("button", {
    class: "pdfe-btn pdfe-btn-ghost",
    text: n("cancel"),
    attrs: { type: "button", "data-action": "cancel" },
    on: { click: e }
  }), r = d("button", { class: "pdfe-btn pdfe-btn-primary", text: n("submit"), attrs: { type: "submit" } }), l = d(
    "form",
    {
      class: "pdfe-dialog",
      attrs: { role: "dialog", "aria-modal": "true", "aria-labelledby": "pdfe-pw-title", "data-testid": "password-dialog" },
      on: {
        submit: (c) => {
          c.preventDefault(), t(s.value);
        },
        keydown: (c) => {
          const p = c;
          if (p.key === "Escape")
            p.stopPropagation(), e();
          else if (p.key === "Tab") {
            const u = [s, o, r], g = u.indexOf(l.getRootNode().activeElement), f = u[(g + (p.shiftKey ? u.length - 1 : 1)) % u.length];
            p.preventDefault(), f.focus();
          }
        }
      }
    },
    d("h2", { text: n("passwordTitle"), attrs: { id: "pdfe-pw-title" } }),
    d("p", { text: n("passwordHint"), attrs: { id: "pdfe-pw-hint" } }),
    d("label", { class: "pdfe-field" }, n("passwordLabel"), s),
    i,
    d("div", { class: "pdfe-dialog-actions" }, o, r)
  );
  return {
    el: d("div", { class: "pdfe-modal" }, l),
    setError(c) {
      i.hidden = !c, i.textContent = c ?? "", s.setAttribute("aria-invalid", c ? "true" : "false"), c && s.select();
    },
    focus() {
      s.focus();
    }
  };
}
function ue(n, t, e, s) {
  ht(n), e.kind === "empty" ? n.append(le(t, s)) : e.kind === "loading" ? n.append(de(t)) : e.kind === "error" && n.append(he(t, e.message, s));
}
function pe(n) {
  let t = null;
  const e = () => {
    t?.el.remove(), t = null;
  };
  return { promise: new Promise((i, o) => {
    const r = ce(
      n.t,
      (l) => {
        if (n.isStale()) return e();
        try {
          const h = ft(n.bytes, l);
          e(), n.onOpened(h), i();
        } catch (h) {
          h instanceof M || h instanceof Q ? (r.setError(n.t("passwordWrong")), n.onWrong(h)) : (e(), n.onFatal(h), o(h));
        }
      },
      () => {
        e(), o(new Error("Password entry cancelled"));
      }
    );
    t = r, n.host.append(r.el), n.wrong && (r.setError(n.t("passwordWrong")), n.onWrong(new M())), r.focus();
  }), dispose: e };
}
function dt() {
  return {
    loading: !1,
    hasDoc: !1,
    fileName: "",
    pageCount: 0,
    currentPage: 0,
    zoom: 1,
    fitWidth: !1,
    tool: "select",
    dirty: !1,
    canUndo: !1,
    canRedo: !1,
    savedAt: null,
    query: "",
    matchIndex: -1,
    matchCount: 0,
    searchFailed: !1
  };
}
class fe {
  constructor() {
    a(this, "s", dt());
    a(this, "listeners", /* @__PURE__ */ new Set());
  }
  get state() {
    return this.s;
  }
  /** Apply a patch; returns the set of keys that actually changed. */
  set(t) {
    const e = /* @__PURE__ */ new Set(), s = { ...this.s };
    for (const i of Object.keys(t))
      s[i] !== t[i] && (s[i] = t[i], e.add(i));
    if (e.size === 0) return e;
    this.s = s;
    for (const i of [...this.listeners]) i(e, this.s);
    return e;
  }
  /** Reset to the initial state (keeps `tool` and `zoom` preferences). */
  reset(t = {}) {
    const e = dt();
    this.set({ ...e, tool: this.s.tool, zoom: this.s.zoom, fitWidth: this.s.fitWidth, ...t });
  }
  /** Subscribe; returns an unsubscribe function. */
  subscribe(t) {
    return this.listeners.add(t), () => this.listeners.delete(t);
  }
}
const ge = 0.85, tt = 0.3;
function T(n, t = n.width) {
  return [n.x, n.y - tt * n.fontSize, n.x + t, n.y + ge * n.fontSize];
}
function D(n, t, e, s, i, o = 2) {
  const [r, l] = pt(t, e, s, i);
  let h = null;
  for (const c of n) {
    const [p, u, g, f] = T(c);
    r >= p - o && r <= g + o && l >= u - o && l <= f + o && (!h || Math.abs(l - c.y) < Math.abs(l - h.y)) && (h = c);
  }
  return h;
}
function O(n, t, e, s, i) {
  return pt(t, e, s, i)[0] - n.x;
}
function S(n, t, e, s = 0) {
  const i = Z(n, t, e);
  return { left: i.left - s, top: i.top - s, width: i.width + 2 * s, height: i.height + 2 * s };
}
function me(n, t = 1.5) {
  const e = Math.max(n.width, t), s = Math.max(n.height, t);
  return { left: n.left - (e - n.width) / 2, top: n.top - (s - n.height) / 2, width: e, height: s };
}
function xe(n, t, e, s) {
  const i = Math.max(0.15 * n.fontSize, 1), o = n.x - i, r = n.y - tt * n.fontSize + t / s, [l, h] = F(e, o, r), [c, p] = F(e, o + 1, r), [u, g] = F(e, o, r - 1);
  return [c - l, p - h, u - l, g - h, l * s, h * s];
}
function be(n, t, e, s) {
  const i = Math.max(0.15 * n.fontSize, 1), o = n.y - tt * n.fontSize;
  return [n.x - i, o, n.x - i + t / s, o + e / s];
}
function ve(n) {
  if (n.ctrlKey || n.metaKey)
    switch (n.key.toLowerCase()) {
      case "a":
        return { type: "selectAll" };
      case "c":
        return { type: "copy" };
      case "x":
        return { type: "cut" };
      case "delete":
        return n.shiftKey ? { type: "deleteAll" } : { type: "delete" };
    }
  switch (n.key) {
    case "Enter":
      return { type: "commit" };
    case "Escape":
      return { type: "cancel" };
    case "Backspace":
      return { type: "backspace" };
    case "Delete":
      return { type: "delete" };
    case "ArrowLeft":
      return { type: "move", left: !0, extend: n.shiftKey };
    case "ArrowRight":
      return { type: "move", left: !1, extend: n.shiftKey };
    case "Home":
      return { type: "home", extend: n.shiftKey };
    case "End":
      return { type: "end", extend: n.shiftKey };
    default:
      return null;
  }
}
function ye(n, t) {
  switch (t.type) {
    case "insert":
      return n.textEditInsert(t.text), "text";
    case "backspace":
      return n.textEditBackspace(), "text";
    case "delete":
      return n.textEditDeleteForward(), "text";
    case "deleteAll":
      return n.textEditDeleteAll(), "text";
    case "move":
      return n.textEditMove(t.left, t.extend), "caret";
    case "home":
      return n.textEditHome(t.extend), "caret";
    case "end":
      return n.textEditEnd(t.extend), "caret";
    case "selectAll":
      return n.textEditSelectAll(), "caret";
    default:
      return "none";
  }
}
class we {
  constructor(t, e) {
    a(this, "el");
    a(this, "composing", !1);
    this.cb = e, this.el = d("textarea", {
      class: "pdfe-tl-input",
      attrs: { "aria-label": t, autocomplete: "off", autocapitalize: "off", spellcheck: !1, rows: 1, tabindex: 0 },
      on: {
        keydown: (s) => this.onKeyDown(s),
        input: (s) => this.onInput(s),
        compositionstart: () => {
          this.composing = !0;
        },
        compositionend: (s) => this.onCompositionEnd(s)
      }
    });
  }
  /** True between `compositionstart` and `compositionend`. */
  get isComposing() {
    return this.composing;
  }
  focus() {
    this.el.focus({ preventScroll: !0 });
  }
  onKeyDown(t) {
    if (this.composing || t.isComposing || t.keyCode === 229) return;
    const e = ve(t);
    e && (t.preventDefault(), t.stopPropagation(), this.cb.onAction(e));
  }
  onInput(t) {
    if (this.composing || t.isComposing || t.inputType === "insertCompositionText") return;
    const e = this.el.value;
    this.el.value = "", e && this.cb.onInsert(e.replace(/\r?\n/g, " "));
  }
  onCompositionEnd(t) {
    this.composing = !1, this.el.value = "", t.data && this.cb.onInsert(t.data);
  }
}
function y(n, t) {
  n.hidden = t === null, t && (n.style.cssText = `left:${t.left}px;top:${t.top}px;width:${t.width}px;height:${t.height}px`);
}
class _e {
  constructor(t) {
    a(this, "el");
    a(this, "hover", d("div", { class: "pdfe-tl-hover", attrs: { "aria-hidden": "true" } }));
    a(this, "canvas", d("canvas", { class: "pdfe-tl-canvas", attrs: { "aria-hidden": "true" } }));
    a(this, "box", d("div", { class: "pdfe-tl-box", attrs: { "aria-hidden": "true" } }));
    a(this, "sel", d("div", { class: "pdfe-tl-sel", attrs: { "aria-hidden": "true" } }));
    a(this, "caret", d("div", { class: "pdfe-tl-caret", attrs: { "aria-hidden": "true" } }));
    a(this, "anchor", d("div", { class: "pdfe-tl-anchor" }));
    this.pageEl = t, this.el = d("div", { class: "pdfe-tl" }, this.hover, this.canvas, this.sel, this.box, this.caret, this.anchor), this.clearEdit(), y(this.hover, null), t.append(this.el);
  }
  /** Element the hidden textarea is placed in (follows the caret). */
  get inputHost() {
    return this.anchor;
  }
  setHover(t) {
    y(this.hover, t);
  }
  /** Remove the edit chrome (box, selection, caret) but keep the painted canvas (ghost until repaint). */
  hideChrome() {
    y(this.box, null), y(this.sel, null), y(this.caret, null);
  }
  /** Remove everything shown for an edit, including the preview canvas. */
  clearEdit() {
    this.hideChrome(), this.canvas.getContext("2d")?.clearRect(0, 0, this.canvas.width, this.canvas.height), this.canvas.width = 0, this.canvas.height = 0;
  }
  destroy() {
    this.el.remove();
  }
  /** Paint the cover + tile and position selection, caret and outline. */
  paint(t) {
    const { dims: e, scale: s, dpr: i, block: o } = t, r = s * i, l = e.widthPt * s, h = e.heightPt * s, c = Math.max(1, Math.round(l * i)), p = Math.max(1, Math.round(h * i));
    (this.canvas.width !== c || this.canvas.height !== p) && (this.canvas.width = c, this.canvas.height = p);
    const u = this.canvas.getContext("2d");
    if (u) {
      u.setTransform(1, 0, 0, 1, 0, 0), u.clearRect(0, 0, c, p);
      const x = S(T(o, Math.max(o.width, t.width)), e, s, 3);
      if (u.fillStyle = "#ffffff", u.fillRect(x.left * i, x.top * i, x.width * i, x.height * i), t.tile && t.tileW > 0) {
        const w = S(be(o, t.tileW, t.tileH, r), e, s);
        u.fillStyle = "#ffffff", u.fillRect(w.left * i, w.top * i, w.width * i, w.height * i);
        const [b, mt, xt, bt, vt, yt] = xe(o, t.tileH, e, r);
        u.setTransform(b, mt, xt, bt, vt, yt), u.drawImage(t.tile, 0, 0), u.setTransform(1, 0, 0, 1, 0, 0);
      }
    }
    const g = Math.max(t.width, 0);
    if (y(this.box, S(T(o, Math.max(o.width, g)), e, s, 3)), t.selStartX !== null && t.selEndX !== null && t.selStartX !== t.selEndX) {
      const [x, w] = t.selStartX < t.selEndX ? [t.selStartX, t.selEndX] : [t.selEndX, t.selStartX], b = T({ ...o, x: o.x + x }, w - x);
      y(this.sel, S(b, e, s));
    } else y(this.sel, null);
    const f = T({ ...o, x: o.x + t.caretX }, 0), m = me(S([f[0], f[1] + 0.05 * o.fontSize, f[2], f[3] - 0.1 * o.fontSize], e, s));
    y(this.caret, m), y(this.anchor, { left: m.left, top: m.top, width: 1, height: m.height }), this.anchor.hidden = !1;
  }
}
class Ee {
  constructor(t) {
    a(this, "on", !1);
    a(this, "entered", -1);
    a(this, "blocks", /* @__PURE__ */ new Map());
    a(this, "layers", /* @__PURE__ */ new Map());
    a(this, "ghosts", /* @__PURE__ */ new Set());
    a(this, "edit", null);
    a(this, "hoverPage", -1);
    a(this, "drag", null);
    a(this, "gating", !1);
    a(this, "onMove", (t) => {
      if (!this.on || this.drag) return;
      const e = this.pageAt(t);
      if (!e || this.edit && this.edit.page !== e.page) return this.clearHover();
      try {
        const s = this.host.dims(e.page);
        if (!s) return;
        const i = this.host.viewport.scale, o = D(this.blocksOf(e.page), s, e.x, e.y, i);
        e.page !== this.hoverPage && this.clearHover(), this.hoverPage = e.page;
        const r = !!o && this.edit?.page === e.page && this.edit.block.id === o.id;
        this.layer(e.page)?.setHover(o && !r ? S(T(o), s, i, 2) : null), e.el.style.cursor = o ? "text" : "";
      } catch (s) {
        this.host.onError(s);
      }
    });
    a(this, "onLeave", () => this.clearHover());
    a(this, "onDown", (t) => {
      if (!this.on || t.button !== 0) return;
      const e = this.pageAt(t);
      if (!t.target.closest(".pdfe-tl-input") && ((this.edit || this.gating) && t.preventDefault(), !this.gating))
        try {
          const i = e ? this.host.dims(e.page) : void 0, o = this.host.viewport.scale;
          if (!e || !i) {
            this.edit && this.done();
            return;
          }
          const r = this.edit;
          if (r && r.page === e.page && D([r.block], i, e.x, e.y, o, 4)) {
            this.api()?.textEditClick(O(r.block, i, e.x, e.y, o), t.shiftKey), this.refresh("caret"), this.drag = { page: e.page }, window.addEventListener("mousemove", this.onDrag), window.addEventListener("mouseup", this.onUp);
            return;
          }
          if (r && !this.commit()) return;
          const l = D(this.blocksOf(e.page), i, e.x, e.y, o);
          l && (this.open(e.page, l), this.edit ? (this.api()?.textEditClick(O(l, i, e.x, e.y, o), !1), this.refresh("caret"), t.preventDefault()) : this.gating && t.preventDefault());
        } catch (i) {
          this.host.onError(i);
        }
    });
    a(this, "onDrag", (t) => {
      const e = this.edit;
      if (!this.drag || !e) return;
      const s = this.host.viewport.pageEl(e.page), i = this.host.dims(e.page);
      if (!s || !i) return;
      const o = s.getBoundingClientRect();
      this.api()?.textEditClick(O(e.block, i, t.clientX - o.left, t.clientY - o.top, this.host.viewport.scale), !0), this.refresh("caret");
    });
    a(this, "onUp", () => {
      this.drag = null, window.removeEventListener("mousemove", this.onDrag), window.removeEventListener("mouseup", this.onUp);
    });
    a(this, "onDbl", (t) => {
      if (!this.on) return;
      const e = this.pageAt(t), s = e ? this.host.dims(e.page) : void 0, i = this.api();
      if (!(!e || !s || !i))
        try {
          let o = this.edit;
          if (!o || o.page !== e.page) {
            const r = D(this.blocksOf(e.page), s, e.x, e.y, this.host.viewport.scale);
            r && this.open(e.page, r), o = this.edit;
          }
          if (!o || !D([o.block], s, e.x, e.y, this.host.viewport.scale, 4)) return;
          i.textEditSelectWord(O(o.block, s, e.x, e.y, this.host.viewport.scale)), this.refresh("caret");
        } catch (o) {
          this.host.onError(o);
        }
    });
    this.host = t;
    const { scroller: e } = t.viewport;
    e.addEventListener("mousedown", this.onDown), e.addEventListener("mousemove", this.onMove), e.addEventListener("mouseleave", this.onLeave), e.addEventListener("dblclick", this.onDbl);
  }
  /** True while a block is open for editing. */
  get editing() {
    return this.edit !== null;
  }
  /** Switch the tool on or off. Turning it off commits the open block and flushes the engine. */
  setActive(t) {
    t !== this.on && (this.on = t, t || (this.flush(), this.clearHover()));
  }
  /**
   * Commit the open block (if it changed), flush engine edits to the writer pool and
   * re-render. Must run before saving. Safe to call when idle.
   */
  flush() {
    const t = this.host.api();
    t && (this.edit && !this.commit() && this.cancel(), this.entered >= 0 && (this.entered = -1, this.blocks.clear(), t.textEditExit()));
  }
  /** Forget everything without touching the engine (document closed/replaced). */
  reset() {
    for (const t of this.layers.values()) t.destroy();
    this.layers.clear(), this.ghosts.clear(), this.edit = null, this.entered = -1, this.blocks.clear(), this.hoverPage = -1, this.drag = null, this.gating = !1, this.host.onStatus({ editing: !1, message: null });
  }
  /** Apply the Done button / click-outside: commit, or cancel when nothing changed. */
  done() {
    this.edit && this.commit();
  }
  /** Esc / Cancel: close the open block without changes. */
  cancel() {
    const t = this.host.api();
    !this.edit || !t || (t.textEditCancel(), this.close());
  }
  /** Repaint after a zoom change. */
  relayout() {
    this.clearHover(), this.edit && this.repaint(!0);
  }
  /** A page was repainted by the viewport: drop the ghost preview left after a commit. */
  pagePainted(t) {
    this.ghosts.delete(t) && !(this.edit && this.edit.page === t) && this.layers.get(t)?.clearEdit();
  }
  // ── pointer ────────────────────────────────────────────────────────────
  pageAt(t) {
    const e = t.target?.closest(".pdfe-page");
    if (!e) return null;
    const s = Number(e.dataset.page), i = e.getBoundingClientRect();
    return Number.isFinite(s) ? { page: s, x: t.clientX - i.left, y: t.clientY - i.top, el: e } : null;
  }
  layer(t) {
    let e = this.layers.get(t);
    if (!e) {
      const s = this.host.viewport.pageEl(t);
      if (!s) return null;
      e = new _e(s), this.layers.set(t, e);
    }
    return e;
  }
  /** Blocks of a page, entering it in the engine on first use (flushes the previous page first). */
  blocksOf(t) {
    const e = this.host.api();
    return e ? (this.entered !== t && (this.entered >= 0 && (e.textEditExit(), this.blocks.clear()), this.blocks.set(t, e.textEditEnter(t)), this.entered = t), this.blocks.get(t) ?? []) : [];
  }
  clearHover() {
    this.hoverPage >= 0 && this.layers.get(this.hoverPage)?.setHover(null), this.hoverPage = -1;
  }
  // ── editing ────────────────────────────────────────────────────────────
  api() {
    return this.host.api();
  }
  status(t) {
    this.host.onStatus({ editing: this.edit !== null, message: t });
  }
  /** Open `block` of `page` for editing (re-enters the page first: the engine keeps one edit model). */
  open(t, e) {
    if (this.gating) return;
    const s = this.host.canEdit();
    if (s === !0) return this.openNow(t, e);
    s !== !1 && (this.gating = !0, s.then((i) => {
      this.gating = !1, i && this.on && !this.edit && this.api() && this.openNow(t, e);
    }).catch(() => {
      this.gating = !1;
    }));
  }
  openNow(t, e) {
    const s = this.api(), i = this.layer(t);
    if (!s || !i) return;
    this.hoverPage = -1, this.entered !== t && this.entered >= 0 && s.textEditExit();
    const o = s.textEditEnter(t);
    this.entered = t, this.blocks.set(t, o);
    const r = o.find((h) => h.id === e.id) ?? o.find((h) => h.text === e.text && h.x === e.x && h.y === e.y);
    if (!r || !s.textEditOpen(r.id)) return;
    const l = new we(this.host.t("textEditorLabel"), {
      onAction: (h) => this.onAction(h),
      onInsert: (h) => this.onAction({ type: "insert", text: h })
    });
    i.inputHost.append(l.el), i.setHover(null), i.clearEdit(), this.ghosts.delete(t), this.edit = { page: t, block: r, state: s.textEditState(), tile: null, tileKey: "", input: l }, this.status(null), this.repaint(!0), l.focus();
  }
  onAction(t) {
    const e = this.api(), s = this.edit;
    if (!(!e || !s))
      try {
        if (t.type === "commit") return void this.done();
        if (t.type === "cancel") return this.cancel();
        if (t.type === "copy" || t.type === "cut") return this.clipboard(t.type === "cut");
        this.refresh(ye(e, t));
      } catch (i) {
        this.host.onError(i);
      }
  }
  clipboard(t) {
    const e = this.api(), s = this.edit && e?.textEditState();
    if (!e || !s || s.selStart === null || s.selEnd === null) return;
    const [i, o] = [Math.min(s.selStart, s.selEnd), Math.max(s.selStart, s.selEnd)];
    navigator.clipboard?.writeText(s.text.slice(i, o)).catch(() => {
    }), t && (e.textEditBackspace(), this.refresh("text"));
  }
  refresh(t) {
    const e = this.api();
    !e || !this.edit || t === "none" || (this.edit.state = e.textEditState(), this.repaint(t === "text"));
  }
  /** Re-raster the tile when needed and paint the overlay. */
  repaint(t) {
    const e = this.edit, s = this.api(), i = e && this.host.dims(e.page), o = e && this.layers.get(e.page);
    if (!e || !s || !i || !o) return;
    const r = this.host.viewport.scale, l = typeof window > "u" ? 1 : window.devicePixelRatio || 1, h = `${e.state.text}|${r}|${l}`;
    if (t || h !== e.tileKey)
      try {
        const p = s.textEditRenderBlock(e.block.id, r * l).imageData, u = e.tile ?? document.createElement("canvas");
        u.width = p.width, u.height = p.height, u.getContext("2d")?.putImageData(p, 0, 0), e.tile = u, e.tileKey = h;
      } catch (p) {
        e.tile = null, this.host.onError(p);
      }
    const c = e.state;
    o.paint({
      dims: i,
      scale: r,
      dpr: l,
      block: e.block,
      caretX: c.caretX,
      width: c.width,
      selStartX: c.selStartX,
      selEndX: c.selEndX,
      tile: e.tile,
      tileW: e.tile?.width ?? 0,
      tileH: e.tile?.height ?? 0
    });
  }
  /**
   * Commit the open block. Returns true when the edit was applied or was a no-op (the block is
   * closed); false when the engine refused it (glyphs missing from the font): the block stays open.
   */
  commit() {
    const t = this.api(), e = this.edit;
    if (!t || !e) return !0;
    if (t.textEditState().text === e.block.text)
      return t.textEditCancel(), this.close(), !0;
    const i = t.textEditCommit(e.block.id);
    if (!i.committed) {
      const r = [.../* @__PURE__ */ new Set([...i.missing])].join(" ");
      return this.status(this.host.t("textMissing", { chars: r || "?" })), !1;
    }
    const { page: o } = e;
    return t.textEditExit(), this.entered = -1, this.blocks.clear(), this.ghosts.add(o), this.close(!0), this.host.onCommitted(o), !0;
  }
  /** Tear down the open block's UI. `keepGhost` leaves the painted preview until the page repaints. */
  close(t = !1) {
    const e = this.edit;
    if (!e) return;
    this.edit = null, e.input.el.remove();
    const s = this.layers.get(e.page);
    s && (t ? s.hideChrome() : s.clearEdit()), this.status(null);
  }
}
const z = [
  { id: "select", group: "view", icon: "select", label: "toolSelect", title: "toolSelectTitle", shortcut: "v" },
  { id: "text", group: "text", icon: "text", label: "toolText", title: "toolTextTitle", showLabel: !0 }
];
function Ne(n) {
  const t = z.findIndex((e) => e.id === n.id);
  t >= 0 ? z[t] = n : z.push(n);
}
function He() {
  return z;
}
function U(n) {
  return !n || !n.trim() ? null : new Set(
    n.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean)
  );
}
function K(n) {
  return z.filter((t) => n === null || n.has(t.group) || n.has(t.id));
}
const q = ["IMMEDIATE", "PREFETCH", "BACKGROUND"];
class ke extends Error {
  constructor() {
    super("stale render"), this.name = "StaleRenderError";
  }
}
const Se = () => new Promise((n) => setTimeout(n, 0));
class Te {
  constructor(t, e = {}) {
    a(this, "cache", /* @__PURE__ */ new Map());
    a(this, "cacheBytes", 0);
    a(this, "queues", { IMMEDIATE: [], PREFETCH: [], BACKGROUND: [] });
    a(this, "jobs", /* @__PURE__ */ new Map());
    a(this, "draining", !1);
    a(this, "epoch", 0);
    a(this, "tick", 0);
    a(this, "maxEntries");
    a(this, "maxBytes");
    this.renderFn = t, this.maxEntries = e.maxEntries ?? 48, this.maxBytes = e.maxBytes ?? 256 * 1024 * 1024;
  }
  keyOf(t, e) {
    return `${this.epoch}:${t}@${e.toFixed(3)}`;
  }
  /** Cached pixels for `(page, scale)`, if present. */
  getCached(t, e) {
    const s = this.cache.get(this.keyOf(t, e));
    return s && (s.used = ++this.tick), s?.pixels;
  }
  /** Request pixels; resolves from cache or after the render job runs. */
  enqueue(t, e, s) {
    const i = this.keyOf(t, e), o = this.cache.get(i);
    return o ? (o.used = ++this.tick, Promise.resolve(o.pixels)) : new Promise((r, l) => {
      const h = { resolve: r, reject: l }, c = this.jobs.get(i);
      if (c) {
        c.waiters.push(h), !c.running && q.indexOf(s) < q.indexOf(c.priority) && (this.queues[c.priority] = this.queues[c.priority].filter((u) => u !== c), c.priority = s, this.queues[s].push(c));
        return;
      }
      const p = { key: i, epoch: this.epoch, page: t, scale: e, priority: s, running: !1, waiters: [h] };
      this.jobs.set(i, p), this.queues[s].push(p), this.drain();
    });
  }
  /** Drop all cached pixels and pending work (document replaced or content changed). */
  clear() {
    this.epoch++, this.cache.clear(), this.cacheBytes = 0;
    for (const t of q) {
      for (const e of this.queues[t]) this.failJob(e);
      this.queues[t] = [];
    }
  }
  /** Reject queued PREFETCH jobs for pages failing `keep` (BACKGROUND jobs are thumbnails and stay). */
  prune(t) {
    this.queues.PREFETCH = this.queues.PREFETCH.filter((e) => t(e.page) ? !0 : (this.failJob(e), !1));
  }
  /** Number of jobs waiting (not including the one rendering). */
  get pending() {
    return q.reduce((t, e) => t + this.queues[e].length, 0);
  }
  /** Number of cached entries. */
  get cached() {
    return this.cache.size;
  }
  failJob(t) {
    this.jobs.delete(t.key);
    for (const e of t.waiters) e.reject(new ke());
  }
  insert(t, e) {
    const s = e.width * e.height * 4;
    for (; (this.cache.size >= this.maxEntries || this.cacheBytes + s > this.maxBytes) && this.cache.size > 0; ) {
      let i = "", o = 1 / 0;
      for (const [r, l] of this.cache)
        l.used < o && (o = l.used, i = r);
      this.cacheBytes -= this.cache.get(i).bytes, this.cache.delete(i);
    }
    this.cache.set(t, { pixels: e, bytes: s, used: ++this.tick }), this.cacheBytes += s;
  }
  next() {
    return this.queues.IMMEDIATE.shift() ?? this.queues.PREFETCH.shift() ?? this.queues.BACKGROUND.shift();
  }
  async drain() {
    if (!this.draining) {
      this.draining = !0;
      try {
        for (; ; ) {
          await Se();
          const t = this.next();
          if (!t) break;
          if (t.running = !0, t.epoch !== this.epoch) {
            this.failJob(t);
            continue;
          }
          try {
            const e = this.renderFn(t.page, t.scale);
            this.jobs.delete(t.key), this.insert(t.key, e);
            for (const s of t.waiters) s.resolve(e);
          } catch (e) {
            this.jobs.delete(t.key);
            for (const s of t.waiters) s.reject(e);
          }
        }
      } finally {
        this.draining = !1;
      }
    }
  }
}
async function Ce(n) {
  const t = globalThis.crypto?.subtle;
  if (!t) throw new Error("crypto.subtle is unavailable (secure context required)");
  const e = await t.digest("SHA-256", n);
  return [...new Uint8Array(e)].map((s) => s.toString(16).padStart(2, "0")).join("");
}
class Pe {
  constructor(t, e, s, i) {
    a(this, "state", "idle");
    a(this, "pending", null);
    a(this, "hash", null);
    this.bytes = t, this.fileName = e, this.hook = s, this.onBlocked = i;
  }
  /** `true` when editing may proceed right now, `false` when blocked, else a promise of either. */
  check() {
    const t = this.hook();
    return typeof t != "function" || this.state === "allowed" ? !0 : this.state === "blocked" ? (this.onBlocked({ reason: "denied", docHash: this.hash ?? "", fileName: this.fileName() || void 0 }), !1) : (this.pending ?? (this.pending = this.ask(t).finally(() => {
      this.pending = null;
    })), this.pending);
  }
  async ask(t) {
    const e = this.fileName() || void 0;
    try {
      this.hash ?? (this.hash = await Ce(this.bytes));
      const s = await t({ docHash: this.hash, fileName: e }) === !0;
      return this.state = s ? "allowed" : "blocked", s || this.onBlocked({ reason: "denied", docHash: this.hash, fileName: e }), s;
    } catch (s) {
      return this.onBlocked({ reason: "error", docHash: this.hash ?? "", fileName: e, error: s }), !1;
    }
  }
}
async function De(n) {
  const t = await fetch(n);
  if (!t.ok) throw new Error(`HTTP ${t.status} while fetching ${n}`);
  return new Uint8Array(await t.arrayBuffer());
}
function Fe(n) {
  try {
    const e = new URL(n, typeof location < "u" ? location.href : "http://localhost/").pathname.split("/").filter(Boolean).pop() ?? "";
    return decodeURIComponent(e);
  } catch {
    return "";
  }
}
function ze(n) {
  return typeof n.arrayBuffer == "function" ? n.arrayBuffer().then((t) => new Uint8Array(t)) : new Promise((t, e) => {
    const s = new FileReader();
    s.onload = () => t(new Uint8Array(s.result)), s.onerror = () => e(s.error), s.readAsArrayBuffer(n);
  });
}
function Ae(n, t, e) {
  const s = new Blob([n], { type: "application/pdf" }), i = URL.createObjectURL(s), o = d("a", { attrs: { href: i, download: t, hidden: !0 } });
  e.append(o), o.click(), o.remove(), setTimeout(() => URL.revokeObjectURL(i), 1e4);
}
const C = class C extends HTMLElement {
  constructor() {
    super();
    a(this, "store", new fe());
    a(this, "t", st("en"));
    a(this, "overrides", {});
    a(this, "built", !1);
    a(this, "session", null);
    a(this, "queue", null);
    a(this, "search", new Nt());
    a(this, "loadId", 0);
    a(this, "stage", { kind: "empty" });
    a(this, "dialog", null);
    a(this, "gate", null);
    a(this, "licenseApplied", null);
    a(this, "licenseFailure", null);
    a(this, "unsub", null);
    a(this, "ro", null);
    a(this, "root");
    a(this, "toolbar");
    a(this, "thumbs");
    a(this, "viewport");
    a(this, "panel");
    a(this, "text");
    a(this, "footer");
    a(this, "stageEl");
    a(this, "licenseNotice");
    a(this, "fileInput");
    /**
     * Host hook awaited once per opened document, before the first edit (opening a text block).
     * Resolve `true` to allow, `false` (or throw) to keep the document read-only; the editor then
     * emits `edit-blocked`. Set to `null` to disable. The editor contains no quota logic itself.
     */
    a(this, "beforeEdit", null);
    // ── Keyboard ────────────────────────────────────────────────────────────
    a(this, "onKey", (e) => {
      if (e.altKey) return;
      const s = e.key.toLowerCase(), i = e.composedPath().some((o) => o instanceof HTMLTextAreaElement || o instanceof HTMLInputElement && o.type !== "file");
      if (!(e.ctrlKey || e.metaKey)) {
        if (e.shiftKey || i || !this.session) return;
        const o = K(U(this.getAttribute("tools"))).find((r) => r.shortcut === s);
        o && (e.preventDefault(), this.setTool(o.id));
        return;
      }
      s === "s" ? (e.preventDefault(), this.saveAndDownload()) : s === "f" && this.session ? (e.preventDefault(), this.toolbar.focusSearch()) : (s === "z" || s === "y") && this.session && !i && (e.preventDefault(), s === "y" || e.shiftKey ? this.redo() : this.undo());
    });
    /** Handles shortcuts when nothing in the page has focus (body) and this editor was last used. */
    a(this, "onDocKey", (e) => {
      if (e.composedPath().includes(this)) return;
      const s = document.activeElement;
      if (s && s !== document.body) return;
      const i = C.active;
      i && i !== this || !i && document.querySelectorAll("pdf-editor").length > 1 || this.onKey(e);
    });
    const e = this.attachShadow({ mode: "open" });
    if (typeof CSSStyleSheet < "u" && "replaceSync" in CSSStyleSheet.prototype && "adoptedStyleSheets" in e) {
      const s = new CSSStyleSheet();
      s.replaceSync(et), e.adoptedStyleSheets = [s];
    } else
      e.append(d("style", { text: et }));
  }
  // ── Public API ──────────────────────────────────────────────────────────
  /** The underlying `@rectopdf/sdk` editor for advanced operations (null before a document is open). */
  get editor() {
    return this.session?.editor ?? null;
  }
  /** Override UI strings; missing keys fall back to the selected language, then English. */
  get strings() {
    return { ...this.overrides };
  }
  set strings(e) {
    this.overrides = { ...e }, this.refreshLanguage();
  }
  /** Snapshot of the UI state (read-only). */
  get state() {
    return this.store.state;
  }
  /**
   * Open a PDF from a URL, `ArrayBuffer` or `Uint8Array`.
   * Encrypted files prompt for a password unless `password` is given.
   * Resolves when the document is displayed; rejects on failure (also emits `error`).
   */
  async load(e, s, i) {
    this.ensureBuilt();
    const o = ++this.loadId;
    this.setStage({ kind: "loading" }), this.store.set({ loading: !0 });
    let r, l = i ?? "";
    try {
      typeof e == "string" ? (r = await De(e), l = l || Fe(e)) : r = e instanceof Uint8Array ? e : new Uint8Array(e);
    } catch (h) {
      throw o === this.loadId && this.fail(h, "fetch"), h;
    }
    o === this.loadId && await this.openBytes(r, l, s, o);
  }
  /** Serialise the document, emit `save` with the bytes and mark it clean. */
  async save() {
    const e = this.session;
    if (!e) throw new Error("No document is open");
    let s;
    try {
      this.text.flush(), s = e.save();
    } catch (i) {
      throw this.emitError(i, "save"), i;
    }
    return this.store.set({ dirty: !1, savedAt: Date.now() }), this.dispatchEvent(new CustomEvent("save", { detail: { bytes: s }, bubbles: !0, composed: !0 })), s;
  }
  /** Select a tool by id. Unknown or disabled tools are ignored. */
  setTool(e) {
    K(U(this.getAttribute("tools"))).some((s) => s.id === e) && this.store.set({ tool: e });
  }
  /** Undo the last committed edit. */
  undo() {
    this.step("undo");
  }
  /** Redo the last undone edit. */
  redo() {
    this.step("redo");
  }
  /** Scroll to a page (1-based). */
  goToPage(e) {
    this.session && this.viewport.scrollToPage(Math.max(1, Math.min(e, this.session.pageCount)) - 1);
  }
  /** Set the zoom (`1` = 100%). */
  setZoom(e) {
    this.applyZoom(Y(e), !1);
  }
  zoomIn() {
    this.applyZoom(nt(this.store.state.zoom, 1), !1);
  }
  zoomOut() {
    this.applyZoom(nt(this.store.state.zoom, -1), !1);
  }
  /** Zoom so the widest page fills the viewport width. */
  fitWidth() {
    this.session && this.applyZoom(this.fitScale(), !0);
  }
  /** Mark the document as having unsaved changes (used by editing tools). */
  markDirty() {
    this.store.set({ dirty: !0 }), this.syncUndo();
  }
  // ── Custom element lifecycle ────────────────────────────────────────────
  connectedCallback() {
    this.ensureBuilt(), document.addEventListener("keydown", this.onDocKey);
    const e = this.getAttribute("src");
    e && !this.session && this.load(e).catch(() => {
    });
  }
  disconnectedCallback() {
    document.removeEventListener("keydown", this.onDocKey), queueMicrotask(() => {
      this.isConnected || this.teardown();
    });
  }
  attributeChangedCallback(e, s, i) {
    if (!(!this.built || s === i))
      switch (e) {
        case "src":
          i && this.load(i).catch(() => {
          });
          break;
        case "tools":
          this.toolbar.setTools(K(U(i)), this.store.state.tool);
          break;
        case "lang":
          this.refreshLanguage();
          break;
        case "zoom":
          this.session && this.applyInitialZoom();
          break;
      }
  }
  // ── Build ───────────────────────────────────────────────────────────────
  ensureBuilt() {
    this.built || (this.built = !0, this.buildUI());
  }
  buildUI() {
    this.unsub?.(), this.viewport?.destroy(), this.ro?.disconnect();
    const e = this.shadowRoot;
    this.t = st(this.getAttribute("lang") ?? "en", this.overrides);
    const s = (r) => void this.loadFile(r).catch(() => {
    }), i = ae(this.t, {
      toolbar: {
        onTool: (r) => this.setTool(r),
        onUndo: () => this.undo(),
        onRedo: () => this.redo(),
        onFind: (r, l) => this.find(r, l),
        onQueryChange: (r) => this.onQueryChange(r),
        onOpen: () => this.fileInput.click(),
        onSave: () => void this.saveAndDownload()
      },
      footer: { onZoomIn: () => this.zoomIn(), onZoomOut: () => this.zoomOut(), onFitWidth: () => this.fitWidth() },
      viewport: {
        onPageChange: (r) => this.store.set({ currentPage: r }),
        onError: (r) => this.emitError(r, "render"),
        onPaint: (r) => this.text.pagePainted(r),
        onScale: () => this.text.relayout()
      },
      text: { onDone: () => this.text.done(), onCancel: () => this.text.cancel() },
      onFile: s,
      onPickPage: (r) => this.viewport.scrollToPage(r)
    });
    ({ root: this.root, toolbar: this.toolbar, thumbs: this.thumbs, viewport: this.viewport } = i), { panel: this.panel, footer: this.footer, stageEl: this.stageEl, fileInput: this.fileInput } = i, this.toolbar.setTools(K(U(this.getAttribute("tools"))), this.store.state.tool), this.text = new Ee({
      viewport: this.viewport,
      t: this.t,
      api: () => this.session?.editor ?? null,
      dims: (r) => this.session?.sizes[r],
      canEdit: () => this.gate?.check() ?? !0,
      onCommitted: () => this.afterTextCommit(),
      onStatus: (r) => this.panel.text.update(r.editing, r.message),
      onError: (r) => this.emitError(r, "render")
    }), this.applyTool(this.store.state.tool), this.root.addEventListener("keydown", this.onKey);
    const o = () => {
      C.active = this;
    };
    this.root.addEventListener("pointerdown", o), this.root.addEventListener("focusin", o);
    for (const r of [...e.childNodes]) r.nodeName !== "STYLE" && e.removeChild(r);
    e.append(this.root), this.licenseNotice = i.licenseNotice, this.renderLicenseNotice(), this.unsub = this.store.subscribe((r, l) => this.onState(r, l)), typeof ResizeObserver < "u" && (this.ro = new ResizeObserver(() => {
      this.session && this.store.state.fitWidth && this.refit();
    }), this.ro.observe(i.scroller)), this.syncAll(), this.session ? this.attachSession(this.session, !1) : this.setStage(this.stage);
  }
  // ── State sync ──────────────────────────────────────────────────────────
  onState(e, s) {
    this.toolbar.update(s), this.footer.update(s), e.has("tool") && this.applyTool(s.tool), e.has("currentPage") && (this.thumbs.setActive(s.currentPage), s.hasDoc && this.dispatchEvent(
      new CustomEvent("pagechange", { detail: { page: s.currentPage + 1, pageCount: s.pageCount }, bubbles: !0, composed: !0 })
    )), s.hasDoc && (e.has("dirty") || e.has("canUndo") || e.has("canRedo")) && this.dispatchEvent(
      new CustomEvent("change", { detail: { dirty: s.dirty, canUndo: s.canUndo, canRedo: s.canRedo }, bubbles: !0, composed: !0 })
    );
  }
  applyTool(e) {
    this.root.dataset.activeTool = e, this.panel.showText(e === "text"), this.text.setActive(e === "text");
  }
  /** The engine flushed a text edit: re-render the pages and mark the document dirty. */
  afterTextCommit() {
    this.session?.refresh(), this.queue?.clear(), this.viewport.invalidate(), this.resetSearch(), this.store.set({ dirty: !0 }), this.syncUndo();
  }
  syncAll() {
    const e = this.store.state;
    this.toolbar.update(e), this.footer.update(e);
  }
  syncUndo() {
    const e = this.session;
    this.store.set({ canUndo: !!e && e.canUndo(), canRedo: !!e && e.canRedo() });
  }
  refreshLanguage() {
    this.built && this.buildUI();
  }
  setStage(e) {
    this.stage = e, ue(this.stageEl, this.t, e, () => this.fileInput.click());
  }
  // ── Loading ─────────────────────────────────────────────────────────────
  async loadFile(e) {
    const s = await ze(e);
    return this.load(s, void 0, e.name);
  }
  async openBytes(e, s, i, o) {
    try {
      await jt(this.getAttribute("wasm-url") ?? void 0);
    } catch (h) {
      throw o === this.loadId && this.fail(h, "engine"), h;
    }
    if (o !== this.loadId) return;
    const r = this.getAttribute("license-key");
    if (r && r !== this.licenseApplied) {
      this.licenseApplied = r;
      const h = Xt(r);
      this.licenseFailure = h ? h.kind : null, this.renderLicenseNotice(), h && this.emitError(new Error(h.message), "license", h.kind);
    }
    let l;
    try {
      l = ft(e, i);
    } catch (h) {
      if (h instanceof Q || h instanceof M)
        return this.askPassword(e, s, o, h instanceof M);
      throw this.fail(h, "parse"), h;
    }
    this.install(l, s);
  }
  askPassword(e, s, i, o) {
    this.store.set({ loading: !1 }), this.setStage(this.session ? { kind: "none" } : { kind: "empty" }), this.dialog?.dispose();
    const r = pe({
      t: this.t,
      host: this.root,
      bytes: e,
      wrong: o,
      isStale: () => i !== this.loadId,
      onOpened: (l) => this.install(l, s),
      onFatal: (l) => this.fail(l, "parse"),
      onWrong: (l) => this.emitError(l, "password")
    });
    return this.dialog = r, r.promise;
  }
  install(e, s) {
    this.text.reset(), this.queue?.clear(), this.session?.free(), this.session = e, this.gate = new Pe(e.bytes, () => this.store.state.fileName, () => this.beforeEdit, (i) => this.emitBlocked(i)), this.search.clear(), this.store.set({
      hasDoc: !0,
      loading: !1,
      fileName: s || "document.pdf",
      pageCount: e.pageCount,
      currentPage: 0,
      dirty: !1,
      savedAt: null,
      query: "",
      matchIndex: -1,
      matchCount: 0,
      searchFailed: !1
    }), this.syncUndo(), this.attachSession(e, !0), this.dispatchEvent(new CustomEvent("ready", { detail: { pageCount: e.pageCount }, bubbles: !0, composed: !0 }));
  }
  attachSession(e, s) {
    (s || !this.queue) && (this.queue = new Te((i, o) => e.render(i, o))), this.setStage({ kind: "none" }), s && this.applyInitialZoom(!1), this.viewport.setDocument(e.sizes, this.queue, this.store.state.zoom), this.thumbs.setDocument(e.sizes, this.queue), this.thumbs.setActive(this.store.state.currentPage), this.panel.setInfo({
      pageCount: e.pageCount,
      version: e.pdfVersion,
      encrypted: e.encrypted,
      signatures: e.verifySignatures()
    }), s && this.store.state.fitWidth && this.refit(), this.syncAll();
  }
  fail(e, s) {
    this.text.reset(), this.queue?.clear(), this.session?.free(), this.session = null, this.gate = null, this.queue = null, this.viewport.setDocument(null, null, this.store.state.zoom), this.thumbs.setDocument(null, null), this.panel.setInfo(null), this.store.reset(), this.setStage({ kind: "error", message: s === "fetch" ? this.t("errorFetch") : s === "engine" ? this.t("errorEngine") : this.t("errorParse") }), this.emitError(e, s);
  }
  teardown() {
    this.loadId++, this.text.reset(), this.viewport.setDocument(null, null, this.store.state.zoom), this.queue?.clear(), this.session?.free(), this.session = null, this.gate = null, this.queue = null, this.dialog?.dispose(), this.dialog = null;
  }
  emitBlocked(e) {
    this.dispatchEvent(new CustomEvent("edit-blocked", { detail: e, bubbles: !0, composed: !0 }));
  }
  emitError(e, s, i) {
    const o = e instanceof Error ? e.message : String(e), r = { error: e, code: s, message: o };
    i !== void 0 && (r.licenseKind = i), this.dispatchEvent(new CustomEvent("error", { detail: r, bubbles: !0, composed: !0 }));
  }
  /** Show (or hide) the license banner for the last activation result. */
  renderLicenseNotice() {
    const e = this.licenseNotice;
    if (!e) return;
    const s = this.licenseFailure;
    if (s === null) {
      e.hidden = !0, e.textContent = "";
      return;
    }
    const i = {
      expired: "licenseExpired",
      wrong_domain: "licenseWrongDomain",
      domain_unavailable: "licenseDomainUnavailable",
      v1_format: "licenseV1",
      bad_signature: "licenseBadSignature",
      no_release_key: "licenseNoReleaseKey"
    };
    e.textContent = `${this.t("licenseTitle")} ${this.t(i[s] ?? "licenseInvalid")}`, e.dataset.kind = s, e.hidden = !1;
  }
  // ── Zoom ────────────────────────────────────────────────────────────────
  fitScale() {
    const e = Math.max(...this.session?.sizes.map((s) => s.widthPt) ?? [0]);
    return At(e, this.viewport.scroller.clientWidth);
  }
  applyInitialZoom(e = !0) {
    const s = Lt(this.getAttribute("zoom"));
    s.fit ? (this.store.set({ fitWidth: !0 }), e && this.refit()) : (this.store.set({ fitWidth: !1, zoom: s.zoom }), e && this.viewport.setScale(s.zoom));
  }
  refit() {
    const e = this.fitScale();
    Math.abs(e - this.store.state.zoom) < 5e-3 && this.viewport.scale === this.store.state.zoom || (this.store.set({ zoom: e, fitWidth: !0 }), this.viewport.setScale(e));
  }
  applyZoom(e, s) {
    this.session && (this.store.set({ zoom: e, fitWidth: s }), this.viewport.setScale(e));
  }
  // ── Search ──────────────────────────────────────────────────────────────
  find(e, s) {
    const i = this.session;
    if (!(!i || !e)) {
      try {
        e !== this.search.query ? this.search.start(e, (o) => i.search(o)) : this.search.step(s);
      } catch (o) {
        this.search.clear(), this.viewport.setHits([], -1), this.store.set({ query: e, matchIndex: -1, matchCount: 0, searchFailed: !0 }), this.emitError(o, "search");
        return;
      }
      this.showMatches();
    }
  }
  onQueryChange(e) {
    e !== this.search.query && this.resetSearch();
  }
  /** Drop cached matches/highlights (the next Enter searches the current document state afresh). */
  resetSearch() {
    this.search.clear(), this.viewport.setHits([], -1), this.store.set({ query: "", matchIndex: -1, matchCount: 0, searchFailed: !1 });
  }
  showMatches() {
    const { matches: e, index: s, query: i } = this.search;
    this.viewport.setHits(e, s), this.store.set({ query: i, matchIndex: s, matchCount: e.length, searchFailed: !1 });
    const o = this.search.current();
    o && this.viewport.scrollToRect(o.pageIndex, o.bounds);
  }
  // ── Save / undo ─────────────────────────────────────────────────────────
  async saveAndDownload() {
    if (this.session)
      try {
        const e = await this.save(), s = this.store.state.fileName || "document.pdf";
        Ae(e, /\.pdf$/i.test(s) ? s : `${s}.pdf`, this.shadowRoot);
      } catch {
      }
  }
  step(e) {
    const s = this.session;
    if (!s) return;
    (e === "undo" ? s.undo() : s.redo()) && (s.refresh(), this.queue?.clear(), this.viewport.invalidate(), this.resetSearch(), this.store.set({ dirty: !0 })), this.syncUndo();
  }
};
a(C, "observedAttributes", ["src", "tools", "lang", "theme", "zoom", "license-key", "wasm-url"]), a(C, "active", null);
let G = C;
function Ie(n = "pdf-editor") {
  typeof customElements < "u" && !customElements.get(n) && customElements.define(n, G);
}
Ie();
export {
  G as PdfEditorElement,
  Be as SUPPORTED_LANGS,
  st as createTranslator,
  Ie as defineEditor,
  Le as registerIcon,
  Ne as registerTool,
  He as registeredTools
};
