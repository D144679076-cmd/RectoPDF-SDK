var zt = Object.defineProperty;
var It = (n, t, e) => t in n ? zt(n, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : n[t] = e;
var a = (n, t, e) => It(n, typeof t != "symbol" ? t + "" : t, e);
import * as Lt from "./rectopdf.js";
const at = ':host{display:block;height:100%;min-height:400px;--_accent: var(--pdfe-accent, #2F4FD6);--_accent-hover: color-mix(in srgb, var(--_accent) 85%, #000);--_bg: var(--pdfe-bg, #EEF0F3);--_surface: var(--pdfe-surface, #FFFFFF);--_text: var(--pdfe-text, #111827);--_radius: var(--pdfe-radius, 8px);--_font: var(--pdfe-font, Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);--_muted: #4B5563;--_border: #DDE1E7;--_border-soft: #E5E7EB;--_side: #F8F9FB;--_chip: #F3F4F6;--_field-border: #D1D5DB;--_hover: #E5E7EB;--_tool: #374151;--_page-bg: #FFFFFF;--_ok-bg: #F0FDF4;--_ok-border: #BBF7D0;--_ok-text: #166534;--_bad-bg: #FEF2F2;--_bad-border: #FECACA;--_bad-text: #991B1B;--_warn: #B45309;--_hit: rgba(250, 204, 21, .45);--_hit-current: rgba(249, 115, 22, .55);color:var(--_text);font-family:var(--_font)}:host([theme="dark"]){--_accent: var(--pdfe-accent, #6C86F5);--_bg: var(--pdfe-bg, #0F1115);--_surface: var(--pdfe-surface, #171A21);--_text: var(--pdfe-text, #E5E7EB);--_muted: #A3ABB8;--_border: #2A2F3A;--_border-soft: #262B35;--_side: #14171D;--_chip: #232833;--_field-border: #3A4150;--_hover: #2B313D;--_tool: #D1D5DB;--_ok-bg: #0F2A1A;--_ok-border: #14532D;--_ok-text: #86EFAC;--_bad-bg: #2A1213;--_bad-border: #7F1D1D;--_bad-text: #FCA5A5;--_warn: #F59E0B;color-scheme:dark}:host([hidden]){display:none}*,*:before,*:after{box-sizing:border-box}button{font-family:inherit}button:focus-visible,input:focus-visible,[tabindex]:focus-visible,a:focus-visible{outline:2px solid var(--_accent);outline-offset:2px}.pdfe-root{position:relative;display:flex;flex-direction:column;height:100%;min-height:inherit;background:var(--_bg);color:var(--_text);font-family:var(--_font);font-size:14px;overflow:hidden}.pdfe-spacer{flex:1 1 40px}.pdfe-header{display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:10px 16px;background:var(--_surface);border-bottom:1px solid var(--_border)}.pdfe-brand{display:flex;align-items:center;gap:10px;padding-right:8px;margin-right:4px;border-right:1px solid var(--_border-soft);min-width:0}.pdfe-logo{width:28px;height:28px;border-radius:7px;flex:none;background:var(--_accent);color:#fff;display:flex;align-items:center;justify-content:center}.pdfe-id{display:flex;flex-direction:column;line-height:1.2;min-width:0}.pdfe-name{font-size:14px;font-weight:600;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pdfe-status{font-size:12px;color:var(--_muted)}.pdfe-tools{display:flex;flex-wrap:wrap;align-items:center;gap:2px;padding:3px;background:var(--_chip);border-radius:10px}.pdfe-tools[hidden]{display:none}.pdfe-tool{height:36px;min-width:36px;padding:0 9px;border:none;border-radius:var(--_radius);display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;background:transparent;color:var(--_tool)}.pdfe-tool[aria-pressed=true]{background:var(--_surface);color:var(--_accent);box-shadow:0 1px 2px #11182726}.pdfe-tool:hover:not([aria-pressed=true]){background:var(--_hover)}.pdfe-tool-label{font-size:13px;font-weight:500}.pdfe-sep{width:1px;height:22px;background:var(--_field-border);margin:0 4px}.pdfe-undoredo{display:flex;align-items:center;gap:2px}.pdfe-iconbtn{width:36px;height:36px;border:none;background:transparent;border-radius:var(--_radius);color:var(--_tool);display:flex;align-items:center;justify-content:center;cursor:pointer}.pdfe-iconbtn:hover:not(:disabled){background:var(--_hover)}.pdfe-iconbtn:disabled{opacity:.4;cursor:default}.pdfe-search{display:flex;align-items:center;gap:8px;height:36px;padding:0 10px;background:var(--_chip);border-radius:var(--_radius);color:var(--_muted);font-size:13px}.pdfe-search input{border:none;background:transparent;outline:none;font:inherit;color:var(--_text);width:150px;min-width:0}.pdfe-search input::placeholder{color:#6b7280;opacity:1}.pdfe-search:focus-within{box-shadow:0 0 0 2px var(--_accent)}.pdfe-search input:focus-visible{outline:none}.pdfe-accents{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--_muted);white-space:nowrap;cursor:pointer}.pdfe-accents input{accent-color:var(--_accent);margin:0}.pdfe-count{font-size:12px;color:var(--_muted);white-space:nowrap;min-width:0}.pdfe-btn{height:36px;padding:0 16px;border-radius:var(--_radius);font-size:14px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;white-space:nowrap}.pdfe-btn-primary{border:none;background:var(--_accent);color:#fff}.pdfe-btn-primary:hover:not(:disabled){background:var(--_accent-hover)}.pdfe-btn-ghost{border:1px solid var(--_field-border);background:var(--_surface);color:var(--_tool);font-weight:500}.pdfe-btn-ghost:hover:not(:disabled){background:var(--_chip)}.pdfe-btn:disabled{opacity:.5;cursor:default}.pdfe-body{flex:1 1 auto;display:flex;min-height:0}.pdfe-side{width:168px;flex:0 0 168px;background:var(--_side);border-right:1px solid var(--_border);padding:16px 12px;display:flex;flex-direction:column;gap:14px;min-height:0}.pdfe-side-head{display:flex;align-items:center;justify-content:space-between}.pdfe-side-title{font-size:12px;font-weight:600;color:var(--_muted);letter-spacing:.04em;text-transform:uppercase;margin:0}.pdfe-side-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;position:relative;margin:0 -6px;padding:0 6px}.pdfe-thumbs{display:flex;flex-direction:column;gap:14px;padding:2px}.pdfe-thumb{border:none;background:transparent;padding:6px;border-radius:var(--_radius);display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;outline:1px solid transparent;outline-offset:-1px}.pdfe-thumb.is-active{outline:2px solid var(--_accent)}.pdfe-thumb-img{display:block;width:100%;background:var(--_page-bg);border-radius:3px;box-shadow:0 1px 2px #1118271f;overflow:hidden}.pdfe-thumb-img canvas{display:block;width:100%;height:auto;background:#fff}.pdfe-thumb-num{font-size:12px;color:var(--_tool)}.pdfe-mainwrap{flex:999 1 560px;min-width:0;position:relative;display:flex}.pdfe-scroll{flex:1;min-width:0;overflow:auto;position:relative}.pdfe-scroll:focus-visible{outline-offset:-3px}.pdfe-pages{display:flex;flex-direction:column;align-items:center;gap:16px;min-width:max-content;padding:32px 24px 48px}.pdfe-page{position:relative;flex:none;background:var(--_page-bg);box-shadow:0 1px 3px #1118271a,0 8px 24px #11182714}.pdfe-page canvas{position:absolute;inset:0;width:100%;height:100%;display:block}.pdfe-hl{position:absolute;inset:0;pointer-events:none}.pdfe-hit{position:absolute;background:var(--_hit);border-radius:2px;mix-blend-mode:multiply}.pdfe-hit.is-current{background:var(--_hit-current);outline:2px solid #EA580C}.pdfe-stage{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none}.pdfe-stage:empty{display:none}.pdfe-state{pointer-events:auto;max-width:360px;padding:32px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px;background:var(--_surface);border:1.5px dashed var(--_field-border);border-radius:12px}.pdfe-state h2{margin:0;font-size:18px;font-weight:600}.pdfe-state p{margin:0 0 6px;font-size:13px;color:var(--_muted);line-height:1.5}.pdfe-state-icon{color:var(--_accent)}.pdfe-state.is-error{border-style:solid;border-color:var(--_bad-border);background:var(--_bad-bg)}.pdfe-state.is-error h2,.pdfe-state.is-error p{color:var(--_bad-text)}.pdfe-panel{width:296px;flex:0 0 296px;background:var(--_surface);border-left:1px solid var(--_border);padding:20px;display:flex;flex-direction:column;gap:18px;overflow-y:auto}.pdfe-panel-body{display:flex;flex-direction:column;gap:14px}.pdfe-panel h3{margin:0;font-size:15px;font-weight:600}.pdfe-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;font-size:13px;margin:0}.pdfe-facts dt{color:var(--_muted)}.pdfe-facts dd{margin:0}.pdfe-sig{padding:12px;border-radius:var(--_radius);display:flex;flex-direction:column;gap:4px;background:var(--_chip);border:1px solid var(--_border);color:var(--_text)}.pdfe-sig.is-ok{background:var(--_ok-bg);border-color:var(--_ok-border);color:var(--_ok-text)}.pdfe-sig.is-bad{background:var(--_bad-bg);border-color:var(--_bad-border);color:var(--_bad-text)}.pdfe-sig-title{font-size:13px;font-weight:600}.pdfe-sig-detail{font-size:12px}.pdfe-sig-list{margin:6px 0 0;padding-left:16px;font-size:12px}.pdfe-hint{margin:0;font-size:13px;color:var(--_muted);line-height:1.5}.pdfe-footer{display:flex;flex-wrap:wrap;align-items:center;gap:16px;padding:8px 16px;background:var(--_surface);border-top:1px solid var(--_border);font-size:12px;color:var(--_muted)}.pdfe-zoomctl{display:flex;align-items:center;gap:4px}.pdfe-zbtn{width:28px;height:28px;border:none;background:transparent;border-radius:6px;color:var(--_tool);cursor:pointer;display:flex;align-items:center;justify-content:center}.pdfe-zbtn:hover:not(:disabled){background:var(--_hover)}.pdfe-zbtn:disabled,.pdfe-link:disabled{opacity:.4;cursor:default}.pdfe-zoom{min-width:44px;text-align:center;color:var(--_text)}.pdfe-link{border:none;background:transparent;color:var(--_accent);font:inherit;cursor:pointer;padding:4px 6px;border-radius:6px}.pdfe-link[aria-pressed=true]{font-weight:600}.pdfe-link:before{content:"· ";color:var(--_muted)}.pdfe-dirty{display:flex;align-items:center;gap:6px}.pdfe-dirty[hidden]{display:none}.pdfe-dot{width:8px;height:8px;border-radius:50%;background:#d97706}.pdfe-veil{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--_accent) 12%,transparent);border:3px dashed var(--_accent);color:var(--_accent);font-size:18px;font-weight:600;pointer-events:none}.pdfe-veil[hidden]{display:none}.pdfe-modal{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:#11182773}.pdfe-dialog{width:min(360px,calc(100% - 32px));padding:24px;border-radius:12px;background:var(--_surface);color:var(--_text);display:flex;flex-direction:column;gap:12px;box-shadow:0 12px 40px #1118274d}.pdfe-dialog h2{margin:0;font-size:17px}.pdfe-dialog p{margin:0;font-size:13px;color:var(--_muted);line-height:1.5}.pdfe-field{display:flex;flex-direction:column;gap:6px;font-size:12px;color:var(--_muted)}.pdfe-field input{height:36px;border:1px solid var(--_field-border);border-radius:var(--_radius);padding:0 10px;font:inherit;font-size:14px;color:var(--_text);background:var(--_surface)}.pdfe-err{color:var(--_bad-text)!important;font-weight:500}.pdfe-err[hidden]{display:none}.pdfe-dialog-actions{display:flex;justify-content:flex-end;gap:8px}.pdfe-file{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none}@media (max-width: 900px){.pdfe-side,.pdfe-panel{display:none!important}}@media (prefers-reduced-motion: no-preference){.pdfe-tool,.pdfe-btn{transition:background .12s ease}}.pdfe-tl{position:absolute;inset:0;pointer-events:none}.pdfe-tl-canvas{position:absolute;inset:0;width:100%;height:100%}.pdfe-tl-hover{position:absolute;border:1px dashed var(--_accent);background:color-mix(in srgb,var(--_accent) 8%,transparent);border-radius:2px;box-sizing:border-box}.pdfe-tl-box{position:absolute;border:1.5px solid var(--_accent);border-radius:2px;box-sizing:border-box}.pdfe-tl-sel{position:absolute;background:#0078ff4d}.pdfe-tl-caret{position:absolute;background:#111;animation:pdfe-blink 1.06s steps(1) infinite}@keyframes pdfe-blink{0%,55%{opacity:1}56%,to{opacity:0}}.pdfe-tl-anchor{position:absolute;overflow:visible}.pdfe-tl-input{position:absolute;left:0;top:0;width:1px;height:1em;padding:0;margin:0;border:0;outline:none;opacity:0;resize:none;overflow:hidden;background:transparent;color:transparent;font-size:16px}.pdfe-root[data-active-tool=text] .pdfe-page{cursor:default}.pdfe-textpanel{display:flex;flex-direction:column;gap:14px}.pdfe-textpanel h3{margin:0}.pdfe-textpanel[hidden],.pdfe-panel-body[hidden]{display:none}.pdfe-busy{position:absolute;left:50%;bottom:56px;transform:translate(-50%);z-index:30;display:flex;align-items:center;gap:10px;padding:8px 14px;border-radius:999px;background:var(--_surface);color:var(--_text);border:1px solid var(--_border);font-size:13px;box-shadow:0 4px 16px #1118272e}.pdfe-busy[hidden]{display:none}.pdfe-busy-cancel{height:28px;padding:0 10px;font-size:12px}.pdfe-spinner{width:16px;height:16px;border-radius:50%;border:2px solid var(--_border);border-top-color:var(--_accent)}@media (prefers-reduced-motion: no-preference){.pdfe-spinner{animation:pdfe-spin .8s linear infinite}.pdfe-page:not([data-rendered]),.pdfe-thumb:not([data-rendered]) .pdfe-thumb-img{background-image:linear-gradient(100deg,transparent 30%,rgba(47,79,214,.08) 50%,transparent 70%);background-size:200% 100%;animation:pdfe-shimmer 1.4s ease-in-out infinite}}@keyframes pdfe-spin{to{transform:rotate(360deg)}}@keyframes pdfe-shimmer{0%{background-position:200% 0}to{background-position:-200% 0}}.pdfe-page:not([data-rendered]){background-color:var(--_page-bg)}.pdfe-fmt{display:flex;flex-direction:column;gap:8px}.pdfe-fmt-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.pdfe-fmt-group{display:inline-flex;gap:2px;padding:2px;background:var(--_chip);border-radius:var(--_radius)}.pdfe-fmt-select,.pdfe-fmt-size{height:34px;padding:0 8px;font:inherit;font-size:13px;color:var(--_text);background:var(--_surface);border:1px solid var(--_field-border);border-radius:var(--_radius);min-width:0}.pdfe-fmt-select{width:100%}.pdfe-fmt-size{width:72px}.pdfe-fmt-color{width:40px;height:34px;padding:2px;border:1px solid var(--_field-border);border-radius:var(--_radius);background:var(--_surface);cursor:pointer}.pdfe-fmt-btn{width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;padding:0;border:none;background:transparent;color:var(--_tool);border-radius:6px;font:inherit;font-size:14px;cursor:pointer}.pdfe-fmt-btn:hover:not(:disabled){background:var(--_hover)}.pdfe-fmt-btn[aria-pressed=true]{background:var(--_accent);color:#fff}.pdfe-fmt-btn:disabled,.pdfe-fmt-select:disabled,.pdfe-fmt-size:disabled,.pdfe-fmt-color:disabled{opacity:.5;cursor:not-allowed}.pdfe-fmt-bold{font-weight:700}.pdfe-fmt-italic{font-style:italic}.pdfe-fmt-underline{text-decoration:underline}.pdfe-fmt-strike{text-decoration:line-through}.pdfe-tf-msg{margin:0;padding:10px 12px;font-size:13px;border-radius:var(--_radius);background:var(--_bad-bg);color:var(--_bad-text);border:1px solid var(--_bad-border)}.pdfe-tf-msg[hidden]{display:none}.pdfe-tf-actions{display:flex;gap:8px;justify-content:flex-end}@media (prefers-reduced-motion: reduce){.pdfe-tl-caret{animation:none}}.pdfe-license-notice{padding:8px 14px;font-size:13px;line-height:1.4;color:var(--_bad-text);background:var(--_bad-bg);border-bottom:1px solid var(--_bad-border)}.pdfe-license-notice[hidden]{display:none}.pdfe-pt{display:flex;flex-direction:column;gap:6px}.pdfe-pagetools{display:flex;flex-wrap:wrap;gap:2px}.pdfe-pagetools .pdfe-iconbtn{width:26px;height:26px}.pdfe-upsell{margin:0;font-size:12px;color:var(--_warn);line-height:1.4}.pdfe-upsell[hidden],.pdfe-pagetools[hidden]{display:none}.pdfe-pt-status{margin:0;font-size:11px;color:var(--_muted);min-height:14px}.pdfe-thumb.is-selected{background:color-mix(in srgb,var(--_accent) 12%,transparent)}.pdfe-thumb.is-dragging{opacity:.5}.pdfe-thumbs{position:relative}.pdfe-thumbs.is-reordering{cursor:grabbing;user-select:none}.pdfe-drop{position:absolute;left:0;right:0;height:3px;border-radius:2px;background:var(--_accent);pointer-events:none}.pdfe-sign{display:flex;flex-direction:column;gap:12px}.pdfe-sign[hidden]{display:none}.pdfe-sign h3{margin:0}.pdfe-sign p{margin:0;font-size:12px;color:var(--_muted);line-height:1.5}.pdfe-sign .pdfe-field input[type=file]{height:auto;padding:6px 8px;font-size:12px}.pdfe-sign fieldset{border:1px solid var(--_border);border-radius:var(--_radius);padding:8px 10px;display:flex;flex-direction:column;gap:6px;margin:0}.pdfe-sign legend{font-size:12px;color:var(--_muted);padding:0 4px}.pdfe-sign fieldset label{font-size:13px;color:var(--_text);display:flex;gap:6px;align-items:center}.pdfe-sign-msg{font-weight:500}.pdfe-sign-msg.is-ok{color:var(--_ok-text)}.pdfe-sign-msg.is-bad{color:var(--_bad-text)}.pdfe-sign-rect{position:absolute;box-sizing:border-box;border:2px dashed var(--_accent);background:color-mix(in srgb,var(--_accent) 10%,transparent);pointer-events:none;z-index:5}.pdfe-root[data-sign-draw=on] .pdfe-page{cursor:crosshair}.pdfe-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}';
function c(n, t = {}, ...e) {
  const s = document.createElement(n);
  if (t.class && (s.className = t.class), t.attrs)
    for (const [i, r] of Object.entries(t.attrs))
      r === void 0 || r === !1 || s.setAttribute(i, r === !0 ? "" : String(r));
  if (t.on) for (const [i, r] of Object.entries(t.on)) s.addEventListener(i, r);
  t.html !== void 0 && (s.innerHTML = t.html), t.text !== void 0 && (s.textContent = t.text);
  for (const i of e)
    i == null || i === !1 || s.append(i);
  return s;
}
function yt(n) {
  for (; n.firstChild; ) n.removeChild(n.firstChild);
}
const Z = {
  tools: "Tools",
  toolbarLabel: "Editor toolbar",
  toolSelect: "Select",
  toolSelectTitle: "Select (V)",
  toolText: "Edit text",
  toolTextTitle: "Edit text: click a line of text",
  textFormat: "Text format",
  fmtFont: "Font",
  fmtFontOriginal: "Original font",
  fmtSize: "Font size",
  fmtColor: "Text colour",
  fmtStyle: "Character style",
  fmtBold: "Bold",
  fmtItalic: "Italic",
  fmtUnderline: "Underline",
  fmtStrike: "Strikethrough",
  fmtAlign: "Alignment",
  alignLeft: "Align left",
  alignCenter: "Align centre",
  alignRight: "Align right",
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
  matchAccents: "Match accents",
  matchAccentsTitle: "On: accents must match exactly (Việt). Off: Viet also finds Việt.",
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
  loaderEngine: "Preparing engine…",
  loaderOpening: "Opening document…",
  loaderSaving: "Saving…",
  loaderApplying: "Applying edit…",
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
  dismiss: "Close",
  pageTools: "Page tools",
  ptRotateL: "Rotate left",
  ptRotateR: "Rotate right",
  ptMoveUp: "Move page up",
  ptMoveDown: "Move page down",
  ptDelete: "Delete pages",
  ptExtract: "Extract pages to a new PDF",
  ptUpsell: "Page tools need a Pro license.",
  ptSelected: "{n} selected",
  ptRotated: "{n} page(s) rotated",
  ptDeleted: "{n} page(s) deleted",
  ptMoved: "Page moved to position {n}",
  ptExtracted: "{n} page(s) extracted",
  ptFailed: "The page operation failed.",
  delTitle: "Delete {n} page(s)?",
  delBody: "You can undo this with Ctrl+Z.",
  delConfirm: "Delete",
  delLast: "A document needs at least one page.",
  loaderPages: "Updating pages…",
  loaderExtract: "Extracting pages…",
  loaderSigning: "Signing…",
  toolSign: "Sign",
  toolSignTitle: "Digitally sign the document",
  signTitle: "Digital signature",
  signPrivacy: "Your key and certificate stay on this device. They are used once to sign and are wiped from memory afterwards.",
  signUpsell: "Digital signatures need an Enterprise license.",
  signUnavailable: "This build of the engine cannot create signatures.",
  signKey: "Private key (PKCS#8 DER)",
  signCert: "Certificate (X.509 DER)",
  signReason: "Reason",
  signLocation: "Location",
  signPlacement: "Signature appearance",
  signVisible: "Visible: draw a rectangle on a page",
  signInvisible: "Invisible",
  signDrawHint: "Drag on a page to place the signature.",
  signRectSet: "Placed on page {page} ({w} × {h} pt)",
  signButton: "Sign document",
  signDone: "Document signed. Use Save to download it.",
  signFailed: "Signing failed: {msg}",
  signNeedInputs: "Choose a key and a certificate, and place the signature.",
  signRectLabel: "Signature rectangle on page {n}"
}, Rt = {
  tools: "Công cụ",
  toolbarLabel: "Thanh công cụ",
  toolSelect: "Chọn",
  toolSelectTitle: "Chọn (V)",
  toolText: "Sửa chữ",
  toolTextTitle: "Sửa chữ: bấm vào một dòng chữ",
  textFormat: "Định dạng chữ",
  fmtFont: "Phông chữ",
  fmtFontOriginal: "Phông gốc",
  fmtSize: "Cỡ chữ",
  fmtColor: "Màu chữ",
  fmtStyle: "Kiểu chữ",
  fmtBold: "In đậm",
  fmtItalic: "In nghiêng",
  fmtUnderline: "Gạch chân",
  fmtStrike: "Gạch ngang",
  fmtAlign: "Căn lề",
  alignLeft: "Căn trái",
  alignCenter: "Căn giữa",
  alignRight: "Căn phải",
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
  matchAccents: "Khớp dấu",
  matchAccentsTitle: "Bật: phải khớp đúng dấu (Việt). Tắt: Viet cũng tìm thấy Việt.",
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
  loaderEngine: "Đang chuẩn bị bộ máy…",
  loaderOpening: "Đang mở tài liệu…",
  loaderSaving: "Đang lưu…",
  loaderApplying: "Đang áp dụng chỉnh sửa…",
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
  dismiss: "Đóng",
  pageTools: "Công cụ trang",
  ptRotateL: "Xoay trái",
  ptRotateR: "Xoay phải",
  ptMoveUp: "Chuyển trang lên",
  ptMoveDown: "Chuyển trang xuống",
  ptDelete: "Xoá trang",
  ptExtract: "Trích trang ra PDF mới",
  ptUpsell: "Công cụ trang cần giấy phép Pro.",
  ptSelected: "Đã chọn {n}",
  ptRotated: "Đã xoay {n} trang",
  ptDeleted: "Đã xoá {n} trang",
  ptMoved: "Đã chuyển trang đến vị trí {n}",
  ptExtracted: "Đã trích {n} trang",
  ptFailed: "Thao tác trang không thành công.",
  delTitle: "Xoá {n} trang?",
  delBody: "Bạn có thể hoàn tác bằng Ctrl+Z.",
  delConfirm: "Xoá",
  delLast: "Tài liệu cần có ít nhất một trang.",
  loaderPages: "Đang cập nhật trang…",
  loaderExtract: "Đang trích trang…",
  loaderSigning: "Đang ký…",
  toolSign: "Ký",
  toolSignTitle: "Ký số tài liệu",
  signTitle: "Chữ ký số",
  signPrivacy: "Khóa và chứng thư của bạn chỉ nằm trên thiết bị này. Chúng chỉ được dùng một lần để ký rồi bị xoá khỏi bộ nhớ.",
  signUpsell: "Chữ ký số cần giấy phép Enterprise.",
  signUnavailable: "Bản dựng engine này không thể tạo chữ ký.",
  signKey: "Khóa riêng (PKCS#8 DER)",
  signCert: "Chứng thư (X.509 DER)",
  signReason: "Lý do",
  signLocation: "Địa điểm",
  signPlacement: "Kiểu hiển thị chữ ký",
  signVisible: "Hiển thị: vẽ một khung trên trang",
  signInvisible: "Ẩn",
  signDrawHint: "Kéo trên một trang để đặt chữ ký.",
  signRectSet: "Đặt ở trang {page} ({w} × {h} pt)",
  signButton: "Ký tài liệu",
  signDone: "Đã ký tài liệu. Dùng Lưu để tải về.",
  signFailed: "Ký không thành công: {msg}",
  signNeedInputs: "Chọn khóa và chứng thư, rồi đặt vị trí chữ ký.",
  signRectLabel: "Khung chữ ký trên trang {n}"
}, wt = { en: Z, vi: Rt }, Es = Object.keys(wt);
function lt(n, t = {}) {
  const e = (n ?? "en").toLowerCase().split("-")[0] ?? "en", s = wt[e] ?? Z;
  return (i, r) => {
    let o = t[i] ?? s[i] ?? Z[i];
    if (r) for (const [l, h] of Object.entries(r)) o = o.split(`{${l}}`).join(String(h));
    return o;
  };
}
function Bt(n, t, e, s, i) {
  return e / n;
}
function Nt(n, t, e) {
  return {
    cssWidth: n * e,
    cssHeight: t * e
  };
}
function Ut(n, t) {
  const e = Math.abs(n[2] - n[0]), s = Math.abs(n[3] - n[1]), i = t === 90 || t === 270;
  return { widthPt: i ? s : e, heightPt: i ? e : s, box: n, rotate: t };
}
function _t(n) {
  return { box: n.box ?? [0, 0, n.widthPt, n.heightPt], rotate: n.rotate ?? 0 };
}
function F(n, t, e) {
  const { box: s, rotate: i } = _t(n), [r, o, l, h] = s;
  switch (i) {
    case 90:
      return [e - o, t - r];
    case 180:
      return [l - t, e - o];
    case 270:
      return [h - e, l - t];
    default:
      return [t - r, h - e];
  }
}
function Ot(n, t, e) {
  const { box: s, rotate: i } = _t(n), [r, o, l, h] = s;
  switch (i) {
    case 90:
      return [e + r, t + o];
    case 180:
      return [l - t, e + o];
    case 270:
      return [l - e, h - t];
    default:
      return [t + r, h - e];
  }
}
function j(n, t, e, s) {
  return Ot(n, t / s, e / s);
}
const G = 32, ct = 48, Ht = 24, Y = 16, C = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4], Kt = 0.1, $t = 6;
function st(n) {
  return Number.isFinite(n) ? Math.min($t, Math.max(Kt, n)) : 1;
}
function ht(n, t) {
  if (t === 1)
    return C.find((i) => i > n + 1e-3) ?? C[C.length - 1];
  for (let s = C.length - 1; s >= 0; s--) {
    const i = C[s];
    if (i < n - 1e-3) return i;
  }
  return C[0];
}
function Wt(n, t) {
  if (n <= 0 || t <= 0) return 1;
  const e = Math.max(1, t - Ht * 2);
  return st(Bt(n, 1, e));
}
function qt(n) {
  return `${Math.round(n * 100)}%`;
}
function dt(n, t) {
  const e = [], s = [], i = [];
  let r = G;
  for (const l of n) {
    const { cssWidth: h, cssHeight: d } = Nt(l.widthPt, l.heightPt, t);
    e.push(r), s.push(d), i.push(h), r += d + Y;
  }
  const o = n.length ? r - Y + ct : G + ct;
  return { tops: e, heights: s, widths: i, total: o };
}
function jt(n, t, e) {
  const s = n.tops.length;
  if (s === 0) return [0, -1];
  const i = t + e;
  let r = -1, o = -1;
  for (let l = 0; l < s; l++) {
    const h = n.tops[l];
    if (h + n.heights[l] > t && h < i)
      r < 0 && (r = l), o = l;
    else if (h >= i) break;
  }
  if (r < 0) {
    const l = t <= n.tops[0] ? 0 : s - 1;
    return [l, l];
  }
  return [r, o];
}
function pt(n, t, e) {
  const s = n.tops.length;
  if (s === 0) return 0;
  if (t + e >= n.total - 2 && t > 0) return s - 1;
  const i = t + e / 3;
  for (let r = 0; r < s; r++)
    if (i < n.tops[r] + n.heights[r] + Y / 2) return r;
  return s - 1;
}
function Xt(n, t) {
  const e = n.tops[Math.max(0, Math.min(t, n.tops.length - 1))] ?? 0;
  return Math.max(0, e - G / 2);
}
function X(n, t, e) {
  const [s, i] = F(t, n[0], n[1]), [r, o] = F(t, n[2], n[3]);
  return {
    left: Math.min(s, r) * e,
    top: Math.min(i, o) * e,
    width: Math.abs(r - s) * e,
    height: Math.abs(o - i) * e
  };
}
function Vt(n) {
  const t = (n ?? "1").trim().toLowerCase();
  if (t === "fit-width" || t === "fit") return { fit: !0, zoom: 1 };
  const e = Number.parseFloat(t);
  return { fit: !1, zoom: st(Number.isFinite(e) ? e : 1) };
}
class Jt {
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
class Zt {
  constructor(t) {
    this.host = t;
  }
  /** Enter in the search box: start a new search or step through the matches. */
  find(t, e) {
    const { search: s, store: i } = this.host, r = this.host.session();
    if (!(!r || !t)) {
      try {
        t !== s.query ? s.start(t, (o) => r.search(o, !i.state.matchAccents)) : s.step(e);
      } catch (o) {
        s.clear(), this.host.viewport().setHits([], -1), i.set({ query: t, matchIndex: -1, matchCount: 0, searchFailed: !0 }), this.host.onError(o);
        return;
      }
      this.showMatches();
    }
  }
  /** The text in the search box changed. */
  onQueryChange(t) {
    t !== this.host.search.query && this.reset();
  }
  /** "Match accents" toggled. */
  setMatchAccents(t) {
    this.host.store.set({ matchAccents: t }), this.reset();
  }
  /** Drop cached matches/highlights (the next Enter searches the current document state afresh). */
  reset() {
    this.host.search.clear(), this.host.viewport().setHits([], -1), this.host.store.set({ query: "", matchIndex: -1, matchCount: 0, searchFailed: !1 });
  }
  showMatches() {
    const { search: t, store: e } = this.host, { matches: s, index: i, query: r } = t, o = this.host.viewport();
    o.setHits(s, i), e.set({ query: r, matchIndex: i, matchCount: s.length, searchFailed: !1 });
    const l = t.current();
    l && o.scrollToRect(l.pageIndex, l.bounds);
  }
}
let Q = null, kt;
function Gt() {
  return kt;
}
function E() {
  if (!Q) throw new Error("Recto WASM not initialized — call initPdfSdk() first");
  return Q;
}
async function Yt(n) {
  kt = n;
  const t = Lt;
  t.default && await t.default(n ? { module_or_path: n } : void 0), Q = t;
}
class R extends Error {
  constructor(t, e) {
    super(t), this.cause = e, this.name = "PdfError";
  }
}
class ut extends R {
  constructor(t, e) {
    super(t, e), this.name = "PdfParseError";
  }
}
class x extends R {
  constructor(t, e) {
    super(t, e), this.name = "PdfEditError";
  }
}
class Qt extends R {
  constructor(e, s) {
    super(e, s);
    /** Machine-readable failure kind. */
    a(this, "kind", "search");
    /** Alias of `kind`, matching the `code` field used by editor error events. */
    a(this, "code", "search");
    this.name = "PdfSearchError";
  }
}
const te = /* @__PURE__ */ new Set([
  "malformed",
  "v1_format",
  "bad_signature",
  "expired",
  "wrong_domain",
  "domain_unavailable",
  "already_activated",
  "no_release_key"
]);
class V extends R {
  constructor(e, s, i) {
    super(s, i);
    /** Machine-readable rejection reason. */
    a(this, "kind");
    /** `license_<kind>`, matching the `code` field used by other typed errors. */
    a(this, "code");
    this.name = "PdfLicenseError", this.kind = e, this.code = `license_${e}`;
  }
}
function ee(n) {
  if (n instanceof V) return n;
  const t = n instanceof Error ? n.message : String(n), e = /^\s*(?:Error:\s*)?\[license:([a-z0-9_]+)\]\s*([\s\S]*)$/.exec(t);
  return e && te.has(e[1]) ? new V(e[1], e[2].trim(), n) : new V("unknown", t, n);
}
function _(n, t = R) {
  const e = n instanceof Error ? n.message : String(n);
  throw new t(e, n);
}
class I {
  /** Do not call directly — use `PdfDocument.open()` or `PdfDocument.openWithPassword()`. */
  constructor(t) {
    this._wasm = t;
  }
  /** Parse PDF bytes and return a `PdfDocument`. */
  static open(t) {
    const { WasmDocument: e } = E();
    try {
      return new I(e.parse(t));
    } catch (s) {
      _(s, ut);
    }
  }
  /** Parse a password-protected PDF. */
  static openWithPassword(t, e) {
    const { WasmDocument: s } = E();
    try {
      const i = new TextEncoder().encode(e);
      return new I(s.parse_with_password(t, i));
    } catch (i) {
      _(i, ut);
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
      const i = e.page_geometry(t), r = ((i[4] ?? 0) % 360 + 360) % 360;
      return { box: [i[0], i[1], i[2], i[3]], rotate: r === 90 || r === 180 || r === 270 ? r : 0 };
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
   *
   * The second argument is either a `caseSensitive` boolean (legacy form) or a
   * {@link SearchOptions} object, e.g. `{ caseSensitive: false, ignoreDiacritics: true }`.
   * `match.text` is always the original page text (with accents).
   */
  search(t, e = !1) {
    const s = typeof e == "boolean" ? { caseSensitive: e } : e, i = s.caseSensitive ?? !1, r = s.ignoreDiacritics ?? !1;
    let o;
    try {
      o = JSON.parse(this._wasm.search_text_opts(t, i, r));
    } catch (l) {
      const h = l instanceof Error ? l.message : String(l);
      throw new Qt(`search failed: ${h}`, l);
    }
    return o.map((l) => ({ pageIndex: l.page_index, text: l.text, bounds: l.bounds }));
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
const N = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function se(n) {
  let t = "";
  for (let e = 0; e < n.length; e += 3) {
    const s = n[e], i = e + 1 < n.length ? n[e + 1] : void 0, r = e + 2 < n.length ? n[e + 2] : void 0;
    t += N[s >> 2], t += N[(s & 3) << 4 | (i === void 0 ? 0 : i >> 4)], t += i === void 0 ? "=" : N[(i & 15) << 2 | (r === void 0 ? 0 : r >> 6)], t += r === void 0 ? "=" : N[r & 63];
  }
  return t;
}
function J(n) {
  return typeof n == "string" ? n : se(n);
}
function ie(n) {
  const { rect: t } = n;
  if (!Array.isArray(t) || t.length !== 4 || t.some((s) => typeof s != "number" || Number.isNaN(s)))
    throw new Error("SignOptions.rect must be [x1, y1, x2, y2] (numbers)");
  const e = [`"rect":[${t.join(",")}]`];
  return n.fieldName !== void 0 && e.push(`"field_name":${JSON.stringify(n.fieldName)}`), n.pageIndex !== void 0 && e.push(`"page_index":${n.pageIndex}`), n.reason !== void 0 && e.push(`"reason":${JSON.stringify(n.reason)}`), n.location !== void 0 && e.push(`"location":${JSON.stringify(n.location)}`), n.contactInfo !== void 0 && e.push(`"contact_info":${JSON.stringify(n.contactInfo)}`), n.ltv !== void 0 && e.push(`"ltv":${n.ltv}`), n.ltvCrls?.length && e.push(`"ltv_crls":[${n.ltvCrls.map((s) => JSON.stringify(J(s))).join(",")}]`), n.ltvOcsps?.length && e.push(`"ltv_ocsps":[${n.ltvOcsps.map((s) => JSON.stringify(J(s))).join(",")}]`), n.chainCerts?.length && e.push(`"chain_certs":[${n.chainCerts.map((s) => JSON.stringify(J(s))).join(",")}]`), n.tsaUrl !== void 0 && e.push(`"tsa_url":${JSON.stringify(n.tsaUrl)}`), n.padesLevel !== void 0 && e.push(`"pades_level":${JSON.stringify(n.padesLevel)}`), `{${e.join(",")}}`;
}
const U = "signing APIs unavailable: build Recto with `--features wasm-render-no-js,signatures` (or wasm,signatures)";
class S {
  constructor(t) {
    this._wasm = t;
  }
  /** Open a PDF for editing. */
  static open(t) {
    const { WasmEditor: e } = E();
    try {
      return new S(e.open(t));
    } catch (s) {
      _(s, x);
    }
  }
  /** Open a password-protected PDF for editing. */
  static openWithPassword(t, e) {
    const { WasmEditor: s } = E();
    try {
      return new S(s.open_with_password(t, e));
    } catch (i) {
      _(i, x);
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
    return new I(this._wasm.borrow_doc());
  }
  /**
   * Return a document that reflects every committed edit without serialising.
   * Cheaper than `save()` + `PdfDocument.open()` for render-after-edit.
   */
  committedDocument() {
    return new I(this._wasm.make_committed_doc());
  }
  /**
   * Serialise the committed state (original bytes + edits) WITHOUT the trial watermark and
   * without changing the editor, so a render worker can mirror it after every commit.
   * Returns `null` on engine builds that predate `committed_snapshot`.
   */
  committedSnapshot() {
    const t = this._wasm;
    if (typeof t.committed_snapshot != "function") return null;
    try {
      return t.committed_snapshot();
    } catch (e) {
      _(e, x);
    }
  }
  /** Save and return updated PDF bytes. */
  save() {
    try {
      return this._wasm.save();
    } catch (t) {
      _(t, x);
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
  setCropBox(t, e, s, i, r) {
    this._wasm.set_crop_box(t, e, s, i, r);
  }
  /**
   * Extract pages `start..end` (0-based, exclusive end) into a new PDF.
   * Requires a Pro license.
   */
  extractPages(t, e) {
    try {
      return this._wasm.extract_pages(t, e);
    } catch (s) {
      _(s, x);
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
  addTextBox(t, e, s, i, r, o, l = {}) {
    const { fontName: h = "Helvetica", fontSize: d = 12, color: p = [0, 0, 0], align: u = 0 } = l;
    this._wasm.add_text_box(
      t,
      e,
      s,
      i,
      r,
      o,
      h,
      d,
      p[0] / 255,
      p[1] / 255,
      p[2] / 255,
      u
    );
  }
  /** Add a text (sticky note) annotation. Coordinates in PDF user-space points. */
  addTextAnnotation(t, e, s, i, r, o) {
    this._wasm.add_text_annotation(t, e, s, i, r, o);
  }
  /** Add a link annotation with a URI target. */
  addLink(t, e, s, i, r, o) {
    this._wasm.add_link(t, e, s, i, r, o);
  }
  /** Mark a rectangular area for redaction. */
  addRedact(t, e, s, i, r) {
    this._wasm.add_redact(t, e, s, i, r, 0, 0, 0);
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
  drawText(t, e, s, i, r, o, l = [0, 0, 0]) {
    this._wasm.draw_text(t, e, s, i, r, o, ...l);
  }
  /** Draw a straight line. */
  drawLine(t, e, s, i, r, o = {}) {
    const { color: l = [0, 0, 0], lineWidth: h = 1 } = o;
    this._wasm.draw_line(t, e, s, i, r, ...l, h);
  }
  /** Draw a filled rectangle. `color` is RGB 0.0–1.0. */
  drawFilledRect(t, e, s, i, r, o = [0, 0, 0]) {
    this._wasm.draw_filled_rect(t, e, s, i, r, ...o);
  }
  /** Draw a stroked (outline) rectangle. */
  drawStrokedRect(t, e, s, i, r, o = {}) {
    const { color: l = [0, 0, 0], lineWidth: h = 1 } = o;
    this._wasm.draw_stroked_rect(t, e, s, i, r, ...l, h);
  }
  /**
   * Draw an ellipse. Pass negative fill or stroke RGB values to skip that paint.
   * Colors are 0.0–1.0.
   */
  drawEllipse(t, e, s, i, r, o = null, l = null, h = 1) {
    const [d, p, u] = o ?? [-1, -1, -1], [g, f, b] = l ?? [-1, -1, -1];
    this._wasm.draw_ellipse(t, e, s, i, r, d, p, u, g, f, b, h);
  }
  /** Place a JPEG image on a page. `pixelWidth`/`pixelHeight` are the JPEG dimensions. */
  placeJpeg(t, e, s, i, r, o, l, h) {
    this._wasm.place_jpeg(t, e, s, i, r, o, l, h);
  }
  /** Place a raw RGB image. `pixels` is row-major RGB bytes (3 bytes/pixel). */
  placeRgbImage(t, e, s, i, r, o, l, h) {
    this._wasm.place_rgb_image(t, e, s, i, r, o, l, h);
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
    const r = this._wasm;
    try {
      const o = ie(s);
      if (i) {
        if (typeof r.sign_pdf_with_options_and_transport != "function")
          throw new x(U);
        return r.sign_pdf_with_options_and_transport(t, e, o, i);
      }
      if (typeof r.sign_pdf_with_options != "function")
        throw new x(U);
      return r.sign_pdf_with_options(t, e, o);
    } catch (o) {
      _(o, x);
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
          throw new x(U);
        s = e.verify_signatures_with_transport(t);
      } else {
        if (typeof e.verify_signatures != "function")
          throw new x(U);
        s = e.verify_signatures();
      }
      return JSON.parse(s);
    } catch (s) {
      _(s, x);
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
      const { width: i, height: r } = s, o = s.rgba_bytes();
      return { imageData: new ImageData(new Uint8ClampedArray(o), i, r), widthPx: i, heightPx: r };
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
      ascent: t.ascent ?? 0,
      descent: t.descent ?? 0,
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
      const { width: i, height: r, x: o, y: l } = s, h = s.rgba_bytes();
      return { imageData: new ImageData(new Uint8ClampedArray(h), i, r), widthPx: i, heightPx: r, x: o, y: l };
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
class ne extends Error {
  constructor() {
    super("render cancelled"), this.name = "RenderCancelledError";
  }
}
class it {
  constructor(t) {
    a(this, "seq", 0);
    a(this, "pending", /* @__PURE__ */ new Map());
    a(this, "worker");
    a(this, "_broken", null);
    a(this, "wasmUrl");
    this.worker = t, t.onmessage = (e) => this.onMessage(e.data), t.onerror = (e) => this.fail(new Error(re(e))), t.onmessageerror = () => this.fail(new Error("render worker message error"));
  }
  /**
   * Start a render worker, or return `null` when workers (or module workers) are
   * unavailable in this environment (Node, old browsers, CSP that forbids workers).
   */
  static spawn(t = {}) {
    try {
      let e;
      if (t.workerFactory)
        e = t.workerFactory();
      else {
        if (typeof Worker > "u") return null;
        e = new Worker(new URL(
          /* @vite-ignore */
          "" + new URL("assets/render-worker-Dz9zblsJ.js", import.meta.url).href,
          import.meta.url
        ), { type: "module" });
      }
      const s = new it(e), i = t.wasmUrl ?? Gt();
      return s.wasmUrl = i ? oe(i) : void 0, s;
    } catch {
      return null;
    }
  }
  /** The failure that disabled this worker, or `null` while it is healthy. */
  get broken() {
    return this._broken;
  }
  /** Send the document bytes (copied, the caller keeps its buffer). Resolves with the page count. */
  open(t) {
    return this.request({ type: "open", bytes: t, wasmUrl: this.wasmUrl }).then((e) => e.type === "ok" ? e.pageCount ?? 0 : 0);
  }
  /**
   * Replace the mirrored document with a new snapshot (after a committed edit or undo).
   * `bytes` is transferred (the caller must not reuse the buffer).
   */
  update(t) {
    return this.request({ type: "update", bytes: t }, [t.buffer]).then(() => {
    });
  }
  /** Render `page` (0-based) at `scale` device px per PDF pt. */
  render(t, e) {
    const s = ++this.seq;
    return { promise: this.request({ type: "render", page: t, scale: e }, void 0, s).then((r) => {
      if (r.type === "cancelled") throw new ne();
      if (r.type !== "rendered") throw new Error("unexpected render worker response");
      return { width: r.width, height: r.height, data: new Uint8ClampedArray(r.buffer) };
    }), cancel: () => this.cancel(s) };
  }
  /** Ask the worker to drop a queued render. A render already running finishes normally. */
  cancel(t) {
    this._broken || !this.worker || (this.worker.postMessage({ type: "cancel", id: ++this.seq, target: t }), this.pending.set(this.seq, { resolve: () => {
    }, reject: () => {
    } }));
  }
  /** Free the worker's document and terminate it. Safe to call more than once. */
  dispose() {
    if (!this.worker) return;
    const t = this.worker;
    this.worker = null, this.rejectAll(new Error("render worker disposed"));
    try {
      t.terminate();
    } catch {
    }
  }
  request(t, e, s = ++this.seq) {
    return this._broken ? Promise.reject(this._broken) : this.worker ? new Promise((i, r) => {
      this.pending.set(s, { resolve: i, reject: r });
      try {
        this.worker.postMessage({ ...t, id: s }, e);
      } catch (o) {
        this.pending.delete(s), this.fail(o instanceof Error ? o : new Error(String(o))), r(o);
      }
    }) : Promise.reject(new Error("render worker disposed"));
  }
  onMessage(t) {
    const e = this.pending.get(t.id);
    e && (this.pending.delete(t.id), t.type === "error" ? e.reject(new Error(t.message)) : e.resolve(t));
  }
  fail(t) {
    if (!this._broken) {
      this._broken = t, this.rejectAll(t);
      try {
        this.worker?.terminate();
      } catch {
      }
    }
  }
  rejectAll(t) {
    const e = [...this.pending.values()];
    this.pending.clear();
    for (const s of e) s.reject(t);
  }
}
function re(n) {
  const t = n;
  return t?.message ? `render worker error: ${t.message}` : "render worker failed to start";
}
function oe(n) {
  try {
    const t = typeof document < "u" ? document.baseURI : void 0;
    return new URL(n, t).href;
  } catch {
    return n;
  }
}
function ae(n, t = Math.floor(Date.now() / 1e3)) {
  try {
    E().activate_license(n, t);
  } catch (e) {
    throw ee(e);
  }
}
function le() {
  return E().current_license_tier();
}
function ce(n) {
  return E().is_pdf_encrypted(n);
}
function he() {
  return JSON.parse(E().available_fonts());
}
class nt extends Error {
  constructor() {
    super("PDF requires a password"), this.name = "PasswordRequiredError";
  }
}
class L extends Error {
  constructor() {
    super("Incorrect PDF password"), this.name = "PasswordIncorrectError";
  }
}
let O = null;
function de(n) {
  return O || (O = Yt(n).catch((t) => {
    throw O = null, t;
  })), O;
}
function pe(n) {
  try {
    return ae(n), null;
  } catch (t) {
    const e = t?.kind;
    return { message: t instanceof Error ? t.message : String(t), kind: typeof e == "string" ? e : "unknown" };
  }
}
function ue(n) {
  const t = new TextDecoder("latin1").decode(n.subarray(0, 1024)), e = /%PDF-(\d+\.\d+)/.exec(t);
  return e ? e[1] : "?";
}
function fe(n) {
  return typeof ImageData > "u" || n instanceof ImageData ? n : new ImageData(n.data, n.width, n.height);
}
class ge {
  constructor(t, e, s) {
    a(this, "sizes");
    a(this, "doc");
    a(this, "worker", null);
    this.editor = t, this.bytes = e, this.encrypted = s, this.doc = t.committedDocument();
    try {
      this.sizes = this.readSizes();
    } catch (i) {
      throw this.doc.free(), i;
    }
  }
  readSizes() {
    const t = this.editor.pageCount();
    return Array.from({ length: t }, (e, s) => {
      if (typeof this.doc.pageGeometry != "function") return this.doc.pageSize(s);
      const i = this.doc.pageGeometry(s);
      return Ut(i.box, i.rotate);
    });
  }
  get pageCount() {
    return this.sizes.length;
  }
  get pdfVersion() {
    return ue(this.bytes);
  }
  /** Render a page at `scale` device px per PDF pt. Reflects committed edits. */
  render(t, e) {
    const { imageData: s } = this.editor.renderPage(t, e);
    return s;
  }
  /**
   * Start mirroring this document into a render worker so `renderAsync` does not block the
   * main thread. No-op (and the session keeps rendering on the main thread) for encrypted
   * documents, when workers are unavailable, or when the worker fails to start.
   * `factory` is a test hook.
   */
  enableWorker(t) {
    if (this.worker || this.encrypted) return;
    const e = t ? t() : it.spawn();
    e && (this.worker = e, e.open(this.bytes).catch(() => this.dropWorker(e)));
  }
  /** Whether renders currently go to a healthy worker. */
  get workerActive() {
    return !!this.worker && !this.worker.broken;
  }
  dropWorker(t) {
    this.worker === t && (this.worker = null), t.dispose();
  }
  /**
   * Render a page without blocking the main thread when a worker is active; falls back to the
   * synchronous main-thread render if there is no worker or it fails. Reflects committed edits.
   */
  renderAsync(t, e) {
    const s = this.worker;
    return !s || s.broken ? Promise.resolve(this.render(t, e)) : s.render(t, e).promise.then(fe).catch((i) => {
      if (s.broken || this.worker !== s)
        return this.dropWorker(s), this.render(t, e);
      throw i;
    });
  }
  /** Full-text search across pages. */
  search(t, e = !1) {
    return this.doc.search(t, { caseSensitive: !1, ignoreDiacritics: e });
  }
  /** Verify signatures; `null` when the build has no signature support. */
  verifySignatures() {
    try {
      return this.editor.verifySignatures();
    } catch {
      return null;
    }
  }
  /** Rotate pages (0-based) by `delta` degrees (a multiple of 90) from their current rotation. */
  rotatePages(t, e) {
    for (const s of t) {
      const i = this.sizes[s]?.rotate ?? 0;
      this.editor.rotatePage(s, ((i + e) % 360 + 360) % 360);
    }
  }
  /** Delete pages (0-based), highest index first so earlier indices stay valid. */
  deletePages(t) {
    for (const e of [...t].sort((s, i) => i - s)) this.editor.deletePage(e);
  }
  /** Move the page at `from` so it ends up at index `to`. */
  movePage(t, e) {
    this.editor.movePage(t, e);
  }
  /** Bytes of the committed state (the base of extraction and signing). */
  committedBytes() {
    return this.editor.committedSnapshot() ?? this.bytes;
  }
  /** Extract the pages (0-based indices) of the current state into a new PDF. */
  extractPages(t) {
    return xe(this.committedBytes(), t, this.pageCount);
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
    this.doc.free(), this.doc = this.editor.committedDocument(), this.sizes = this.readSizes(), this.syncWorker();
  }
  /** Mirror the committed state into the render worker (cheap no-op without one). */
  syncWorker() {
    const t = this.worker;
    if (t)
      try {
        const e = this.editor.committedSnapshot();
        if (!e) return this.dropWorker(t);
        t.update(e).catch(() => this.dropWorker(t));
      } catch {
        this.dropWorker(t);
      }
  }
  free() {
    this.worker && this.dropWorker(this.worker);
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
function me(n) {
  try {
    return ce(n);
  } catch {
    return !1;
  }
}
function Et(n, t) {
  const e = me(n);
  try {
    const s = e && t !== void 0 ? S.openWithPassword(n, t) : S.open(n);
    try {
      return new ge(s, n, e);
    } catch (i) {
      try {
        s.free();
      } catch {
      }
      throw i;
    }
  } catch (s) {
    throw e ? t === void 0 ? new nt() : new L() : s;
  }
}
const ft = ["Helvetica", "Times-Roman", "Courier"];
function be() {
  try {
    const n = he();
    return n.length ? n : [...ft];
  } catch {
    return [...ft];
  }
}
function xe(n, t, e) {
  const s = [...new Set(t)].filter((r) => r >= 0 && r < e).sort((r, o) => r - o);
  if (s.length === 0) throw new Error("No pages selected");
  const i = S.open(n);
  try {
    if (s[s.length - 1] - s[0] + 1 === s.length) return i.extractPages(s[0], s[s.length - 1] + 1);
    const r = new Set(s);
    for (let o = e - 1; o >= 0; o--) r.has(o) || i.deletePage(o);
    return i.save();
  } finally {
    i.free();
  }
}
function ve(n, t) {
  let e = null;
  try {
    e = S.open(n);
    const s = { rect: t.rect ?? [0, 0, 0, 0], pageIndex: t.pageIndex, fieldName: "Signature1" };
    return t.reason && (s.reason = t.reason), t.location && (s.location = t.location), e.signPdf(t.key, t.cert, s);
  } finally {
    t.key.fill(0), t.cert.fill(0), e?.free();
  }
}
function ye() {
  try {
    const n = le();
    return n === "Pro" || n === "Enterprise" ? n : "Free";
  } catch {
    return "Free";
  }
}
function we(n, t, e) {
  const s = (i) => Array.from(i.dataTransfer?.types ?? []).includes("Files");
  n.addEventListener("dragenter", (i) => {
    s(i) && (i.preventDefault(), t.hidden = !1);
  }), n.addEventListener("dragover", (i) => {
    s(i) && (i.preventDefault(), i.dataTransfer && (i.dataTransfer.dropEffect = "copy"), t.hidden = !1);
  }), n.addEventListener("dragleave", (i) => {
    n.contains(i.relatedTarget) || (t.hidden = !0);
  }), n.addEventListener("drop", (i) => {
    i.preventDefault(), t.hidden = !0;
    const r = Array.from(i.dataTransfer?.files ?? []), o = r.find((l) => l.type === "application/pdf" || /\.pdf$/i.test(l.name)) ?? r[0];
    o && e(o);
  });
}
class _e {
  constructor(t) {
    a(this, "el");
    a(this, "label", c("span", { class: "pdfe-busy-label" }));
    a(this, "cancelBtn");
    this.cancelBtn = c("button", { class: "pdfe-btn pdfe-btn-ghost pdfe-busy-cancel", text: t("cancel"), attrs: { type: "button", "data-action": "busy-cancel" } }), this.cancelBtn.hidden = !0, this.el = c(
      "div",
      { class: "pdfe-busy", attrs: { role: "status", "aria-live": "polite", "data-testid": "busy" } },
      c("span", { class: "pdfe-spinner", attrs: { "aria-hidden": "true" } }),
      this.label,
      this.cancelBtn
    ), this.el.hidden = !0;
  }
  show(t, e) {
    this.label.textContent = t, this.cancelBtn.hidden = !e, this.cancelBtn.onclick = e ?? null, this.el.hidden = !1;
  }
  hide() {
    this.el.hidden = !0, this.label.textContent = "";
  }
}
const ke = {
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
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  rotateLeft: '<path d="M3 4v5h5"/><path d="M3.5 9A9 9 0 1 1 5 16"/>',
  rotateRight: '<path d="M21 4v5h-5"/><path d="M20.5 9A9 9 0 1 0 19 16"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
  arrowUp: '<path d="M12 19V5"/><path d="M6 11l6-6 6 6"/>',
  arrowDown: '<path d="M12 5v14"/><path d="M6 13l6 6 6-6"/>',
  extract: '<path d="M6 3h8l4 4v6"/><path d="M14 3v4h4"/><path d="M6 3v18h6"/><path d="M14 18h7"/><path d="M18 15l3 3-3 3"/>',
  sign: '<path d="M4 20h16"/><path d="M5 16c3 0 3-8 6-8s0 8 3 8 2-4 5-4"/>'
}, St = { ...ke };
function rt(n, t) {
  St[n] = t;
}
function v(n, t = 18, e = 1.8) {
  const s = St[n] ?? "";
  return `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`;
}
class Ee {
  constructor(t, e) {
    a(this, "el");
    a(this, "pageEl");
    a(this, "zoomEl");
    a(this, "dirtyEl");
    a(this, "fitBtn");
    a(this, "zin");
    a(this, "zout");
    this.t = t, this.pageEl = c("span", { class: "pdfe-pageind", attrs: { "data-testid": "page-indicator" } }), this.zout = c("button", {
      class: "pdfe-zbtn",
      html: v("minus", 14, 2),
      attrs: { type: "button", "aria-label": t("zoomOut"), title: t("zoomOut") },
      on: { click: e.onZoomOut }
    }), this.zoomEl = c("span", { class: "pdfe-zoom", attrs: { "data-testid": "zoom-level", role: "status", "aria-label": t("zoomLevel") } }), this.zin = c("button", {
      class: "pdfe-zbtn",
      html: v("plus", 14, 2),
      attrs: { type: "button", "aria-label": t("zoomIn"), title: t("zoomIn") },
      on: { click: e.onZoomIn }
    }), this.fitBtn = c("button", {
      class: "pdfe-link",
      text: t("fitWidth"),
      attrs: { type: "button", "data-testid": "fit-width" },
      on: { click: e.onFitWidth }
    }), this.dirtyEl = c(
      "span",
      { class: "pdfe-dirty", attrs: { "data-testid": "dirty-indicator" } },
      c("span", { class: "pdfe-dot", attrs: { "aria-hidden": "true" } }),
      t("unsaved")
    ), this.el = c(
      "div",
      { class: "pdfe-footer" },
      this.pageEl,
      c("div", { class: "pdfe-zoomctl" }, this.zout, this.zoomEl, this.zin, this.fitBtn),
      c("div", { class: "pdfe-spacer" }),
      this.dirtyEl,
      c("span", { class: "pdfe-privacy", text: t("privacy") })
    );
  }
  update(t) {
    this.pageEl.textContent = t.hasDoc ? this.t("pageOf", { n: t.currentPage + 1, total: t.pageCount }) : "", this.zoomEl.textContent = qt(t.zoom), this.dirtyEl.hidden = !t.dirty, this.fitBtn.setAttribute("aria-pressed", String(t.fitWidth));
    for (const e of [this.zin, this.zout, this.fitBtn]) e.disabled = !t.hasDoc;
  }
}
const Tt = 1, Ct = 400;
function Se(n) {
  const t = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(n.trim());
  return t ? [parseInt(t[1], 16) / 255, parseInt(t[2], 16) / 255, parseInt(t[3], 16) / 255] : null;
}
function Te(n) {
  return n ? "#" + n.map((t) => Math.round(Math.min(1, Math.max(0, t)) * 255).toString(16).padStart(2, "0")).join("") : "#000000";
}
function Pt(n, t) {
  switch (t.type) {
    case "bold":
      return n.textEditToggleBold(), !0;
    case "italic":
      return n.textEditToggleItalic(), !0;
    case "underline":
      return n.textEditToggleUnderline(), !0;
    case "strike":
      return n.textEditToggleStrike(), !0;
    case "font":
      return t.family ? (n.textEditSetFont(t.family), !0) : !1;
    case "size":
      return !Number.isFinite(t.size) || t.size < Tt || t.size > Ct ? !1 : (n.textEditSetSize(t.size), !0);
    case "color": {
      const e = Se(t.hex);
      return e ? (n.textEditApplyColor(...e), !0) : !1;
    }
    case "align":
      return n.textEditSetAlign(t.align), !0;
  }
}
rt("alignLeft", '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>');
rt("alignCenter", '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>');
rt("alignRight", '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>');
const Ce = [
  { align: "left", icon: "alignLeft", label: "alignLeft" },
  { align: "center", icon: "alignCenter", label: "alignCenter" },
  { align: "right", icon: "alignRight", label: "alignRight" }
], gt = [
  { id: "bold", glyph: "B", label: "fmtBold", key: "B" },
  { id: "italic", glyph: "I", label: "fmtItalic", key: "I" },
  { id: "underline", glyph: "U", label: "fmtUnderline", key: "U" },
  { id: "strike", glyph: "S", label: "fmtStrike", key: "" }
];
class Pe {
  constructor(t, e, s) {
    a(this, "el");
    a(this, "toggles", /* @__PURE__ */ new Map());
    a(this, "aligns", /* @__PURE__ */ new Map());
    a(this, "font");
    a(this, "size");
    a(this, "color");
    a(this, "originalOpt");
    this.onFormat = s, this.originalOpt = c("option", { text: t("fmtFontOriginal"), attrs: { value: "" } }), this.font = c(
      "select",
      {
        class: "pdfe-fmt-select",
        attrs: { "aria-label": t("fmtFont"), "data-testid": "fmt-font" },
        on: { change: () => this.onFormat({ type: "font", family: this.font.value }) }
      },
      this.originalOpt,
      ...e.map((o) => c("option", { text: o, attrs: { value: o } }))
    ), this.size = c("input", {
      class: "pdfe-fmt-size",
      attrs: { type: "number", min: Tt, max: Ct, step: 0.5, "aria-label": t("fmtSize"), "data-testid": "fmt-size" },
      on: {
        change: () => this.onFormat({ type: "size", size: this.size.valueAsNumber }),
        keydown: (o) => {
          o.key === "Enter" && (o.preventDefault(), o.stopPropagation(), this.onFormat({ type: "size", size: this.size.valueAsNumber }));
        }
      }
    }), this.color = c("input", {
      class: "pdfe-fmt-color",
      attrs: { type: "color", value: "#000000", "aria-label": t("fmtColor"), "data-testid": "fmt-color" },
      on: { change: () => this.onFormat({ type: "color", hex: this.color.value }) }
    });
    const i = c("div", { class: "pdfe-fmt-group", attrs: { role: "group", "aria-label": t("fmtStyle") } });
    for (const o of gt) {
      const l = t(o.label), h = c("button", {
        class: `pdfe-fmt-btn pdfe-fmt-${o.id}`,
        text: o.glyph,
        attrs: {
          type: "button",
          "aria-pressed": "false",
          "aria-label": l,
          title: o.key ? `${l} (Ctrl+${o.key})` : l,
          "data-fmt": o.id
        },
        on: { click: () => this.onFormat({ type: o.id }) }
      });
      this.toggles.set(o.id, h), i.append(h);
    }
    const r = c("div", { class: "pdfe-fmt-group", attrs: { role: "group", "aria-label": t("fmtAlign") } });
    for (const o of Ce) {
      const l = t(o.label), h = c("button", {
        class: "pdfe-fmt-btn",
        html: v(o.icon, 16),
        attrs: { type: "button", "aria-pressed": "false", "aria-label": l, title: l, "data-align": o.align },
        on: { click: () => this.onFormat({ type: "align", align: o.align }) }
      });
      this.aligns.set(o.align, h), r.append(h);
    }
    this.el = c(
      "div",
      { class: "pdfe-fmt", attrs: { role: "group", "aria-label": t("textFormat"), "data-testid": "format-bar" } },
      this.font,
      c("div", { class: "pdfe-fmt-row" }, this.size, this.color),
      c("div", { class: "pdfe-fmt-row" }, i, r)
    ), this.setStyle(null);
  }
  /** Replace the font list (families the engine can render); keeps the "original font" entry first. */
  setFonts(t) {
    const e = this.font.value;
    this.font.replaceChildren(this.originalOpt, ...t.map((s) => c("option", { text: s, attrs: { value: s } }))), this.font.value = e;
  }
  /** Mirror the engine's active style; `null` = no block open (controls disabled). */
  setStyle(t) {
    const e = this.el.querySelectorAll("button, select, input");
    for (const s of e) s.disabled = t === null;
    if (t) {
      for (const s of gt) this.toggles.get(s.id)?.setAttribute("aria-pressed", String(t[s.id] === !0));
      for (const [s, i] of this.aligns) i.setAttribute("aria-pressed", String(t.align === s));
      this.font.value = t.font ?? "", this.font.value !== (t.font ?? "") && (this.font.value = ""), this.size.value = t.size === null ? "" : String(Math.round(t.size * 10) / 10), this.color.value = Te(t.color);
    }
  }
}
class De {
  constructor(t, e) {
    a(this, "el");
    /** Container for the formatting controls. */
    a(this, "formatSlot");
    a(this, "format");
    a(this, "hint");
    a(this, "msg");
    a(this, "doneBtn");
    a(this, "cancelBtn");
    this.t = t, this.formatSlot = c("div", { class: "pdfe-tf-format", attrs: { "data-testid": "text-format-slot" } }), this.format = new Pe(t, e.fonts ?? [], e.onFormat), this.formatSlot.append(this.format.el), this.hint = c("p", { class: "pdfe-hint", attrs: { "data-testid": "text-hint" } }), this.msg = c("p", { class: "pdfe-tf-msg", attrs: { role: "status", "aria-live": "polite", "data-testid": "text-message" } }), this.cancelBtn = c("button", {
      class: "pdfe-btn pdfe-btn-ghost",
      text: t("textCancel"),
      attrs: { type: "button", "data-action": "text-cancel", title: `${t("textCancel")} (Esc)`, disabled: !0 },
      on: { click: e.onCancel }
    }), this.doneBtn = c("button", {
      class: "pdfe-btn pdfe-btn-primary",
      text: t("textDone"),
      attrs: { type: "button", "data-action": "text-done", title: `${t("textDone")} (Enter)`, disabled: !0 },
      on: { click: e.onDone }
    }), this.el = c(
      "div",
      { class: "pdfe-textpanel", attrs: { "data-testid": "text-panel" } },
      c("h3", { text: t("textFormat") }),
      this.formatSlot,
      this.hint,
      this.msg,
      c("div", { class: "pdfe-tf-actions" }, this.cancelBtn, this.doneBtn)
    ), this.el.hidden = !0, this.update(!1, null);
  }
  /** Reflect whether a block is open and any warning to show. */
  update(t, e, s = null) {
    this.format.setStyle(t ? s : null), this.hint.textContent = this.t(t ? "textHintEditing" : "textHintIdle"), this.msg.textContent = e ?? "", this.msg.hidden = !e, this.doneBtn.disabled = !t, this.cancelBtn.disabled = !t;
  }
}
class Me {
  constructor(t, e) {
    a(this, "el");
    a(this, "form");
    a(this, "upsell");
    a(this, "unsupported");
    a(this, "key");
    a(this, "cert");
    a(this, "reason");
    a(this, "location");
    a(this, "visible");
    a(this, "invisible");
    a(this, "hint");
    a(this, "msg");
    a(this, "btn");
    a(this, "hasRect", !1);
    a(this, "working", !1);
    this.t = t;
    const s = () => this.updateEnabled();
    this.key = c("input", { attrs: { type: "file", "data-testid": "sign-key" }, on: { change: s } }), this.cert = c("input", { attrs: { type: "file", "data-testid": "sign-cert" }, on: { change: s } }), this.reason = c("input", { attrs: { type: "text", autocomplete: "off", "data-testid": "sign-reason" } }), this.location = c("input", { attrs: { type: "text", autocomplete: "off", "data-testid": "sign-location" } });
    const i = (r, o, l) => c("input", {
      attrs: { type: "radio", name: "pdfe-sign-placement", value: r, checked: l },
      on: {
        change: () => {
          e.onPlacement(r), this.updateEnabled();
        }
      }
    });
    this.visible = i("visible", t("signVisible"), !0), this.invisible = i("invisible", t("signInvisible"), !1), this.hint = c("p", { class: "pdfe-sign-hint", text: t("signDrawHint"), attrs: { "data-testid": "sign-hint" } }), this.msg = c("p", { class: "pdfe-sign-msg", attrs: { role: "status", "aria-live": "polite", "data-testid": "sign-status" } }), this.btn = c("button", { class: "pdfe-btn pdfe-btn-primary", text: t("signButton"), attrs: { type: "button", "data-testid": "sign-button", disabled: !0 }, on: { click: () => e.onSign() } }), this.form = c(
      "div",
      { class: "pdfe-sign-form" },
      c("p", { text: t("signPrivacy"), attrs: { "data-testid": "sign-privacy" } }),
      c("label", { class: "pdfe-field" }, t("signKey"), this.key),
      c("label", { class: "pdfe-field" }, t("signCert"), this.cert),
      c("label", { class: "pdfe-field" }, t("signReason"), this.reason),
      c("label", { class: "pdfe-field" }, t("signLocation"), this.location),
      c(
        "fieldset",
        {},
        c("legend", { text: t("signPlacement") }),
        c("label", {}, this.visible, t("signVisible")),
        c("label", {}, this.invisible, t("signInvisible")),
        this.hint
      ),
      this.btn
    ), this.upsell = c("p", { class: "pdfe-upsell", text: t("signUpsell"), attrs: { "data-testid": "sign-upsell" } }), this.unsupported = c("p", { class: "pdfe-upsell", text: t("signUnavailable"), attrs: { "data-testid": "sign-unsupported" } }), this.el = c("div", { class: "pdfe-sign", attrs: { "data-testid": "sign-panel" } }, c("h3", { text: t("signTitle") }), this.form, this.upsell, this.unsupported, this.msg), this.el.hidden = !0, this.setAvailability("ok");
  }
  /** Show the form, the Enterprise upsell, or the "engine cannot sign" notice. */
  setAvailability(t) {
    this.form.hidden = t !== "ok", this.upsell.hidden = t !== "upsell", this.unsupported.hidden = t !== "unsupported";
  }
  get placement() {
    return this.invisible.checked ? "invisible" : "visible";
  }
  /** Describe the drawn rectangle (or `null` to ask for one). */
  setRect(t) {
    this.hasRect = !!t, this.hint.textContent = t ? this.t("signRectSet", { page: t.page, w: Math.round(t.w), h: Math.round(t.h) }) : this.t("signDrawHint"), this.hint.hidden = this.placement === "invisible", this.updateEnabled();
  }
  setBusy(t) {
    this.working = t, this.updateEnabled();
  }
  setMessage(t, e) {
    this.msg.textContent = t, this.msg.className = `pdfe-sign-msg${e ? ` is-${e}` : ""}`, this.msg.setAttribute("role", e === "bad" ? "alert" : "status");
  }
  /** Drop references to the chosen key and certificate (the inputs are emptied). */
  clearSecrets() {
    this.key.value = "", this.cert.value = "", this.updateEnabled();
  }
  updateEnabled() {
    const t = !!this.key.files?.length && !!this.cert.files?.length, e = this.placement === "invisible" || this.hasRect;
    this.btn.disabled = this.working || !t || !e, this.hint.hidden = this.placement === "invisible";
  }
}
function Ae(n, t) {
  if (n === null) return { tone: "none", title: t("sigUnavailable"), detail: "" };
  if (n.length === 0) return { tone: "none", title: t("sigNone"), detail: "" };
  const e = n.filter((i) => !i.valid).length, s = [...new Set(n.map((i) => i.pades_level).filter(Boolean))].join(" · ");
  return e > 0 ? { tone: "bad", title: t("sigInvalid", { n: e }), detail: s } : { tone: "ok", title: t("sigValid", { n: n.length }), detail: s };
}
class Fe {
  constructor(t, e = { onDone() {
  }, onCancel() {
  }, onFormat() {
  } }, s = { onSign() {
  }, onPlacement() {
  } }) {
    a(this, "el");
    a(this, "body");
    /** Text-tool controls; shown instead of the Document facts while the text tool is active. */
    a(this, "text");
    /** Digital-signature form; shown while the Sign tool is active. */
    a(this, "sign");
    this.t = t, this.body = c("div", { class: "pdfe-panel-body" }), this.text = new De(t, e), this.sign = new Me(t, s), this.el = c("aside", { class: "pdfe-panel", attrs: { "aria-label": t("properties") } }, this.body, this.text.el, this.sign.el), this.setInfo(null);
  }
  /** Show the Document facts (`false`) or the text-tool panel (`true`). */
  showText(t) {
    this.showMode(t ? "text" : "doc");
  }
  /** Show the Document facts, the text-tool panel or the signing panel. */
  showMode(t) {
    this.body.hidden = t !== "doc", this.text.el.hidden = t !== "text", this.sign.el.hidden = t !== "sign";
  }
  setInfo(t) {
    const e = this.t, s = "—", i = c(
      "dl",
      { class: "pdfe-facts" },
      ...[
        [e("pageCount"), t ? String(t.pageCount) : s, "pagecount"],
        [e("pdfVersion"), t ? `PDF ${t.version}` : s, "version"],
        [e("encryption"), t ? t.encrypted ? e("encYes") : e("encNone") : s, "encryption"]
      ].flatMap(([o, l, h]) => [
        c("dt", { text: o }),
        c("dd", { text: l, attrs: { "data-testid": `doc-${h}` } })
      ])
    ), r = [c("h3", { text: e("panelDocument") }), i];
    if (t) {
      const o = Ae(t.signatures, e);
      r.push(
        c(
          "div",
          { class: `pdfe-sig is-${o.tone}`, attrs: { "data-testid": "doc-signatures" } },
          c("span", { class: "pdfe-sig-title", text: o.title }),
          o.detail ? c("span", { class: "pdfe-sig-detail", text: o.detail }) : null,
          t.signatures && t.signatures.length > 0 ? c(
            "ul",
            { class: "pdfe-sig-list" },
            ...t.signatures.map(
              (l) => c("li", {
                attrs: { "data-testid": "doc-signature" },
                text: `${l.signer_name ?? e("sigSignerUnknown")}: ${l.valid ? e("sigIntegrityOk") : e("sigIntegrityFailed")}`
              })
            )
          ) : null
        ),
        c("p", { class: "pdfe-hint", text: e("docHint") })
      );
    }
    this.body.replaceChildren(...r);
  }
}
function ze(n, t, e, s) {
  if (s) {
    const i = Math.min(n.anchor, t), r = Math.max(n.anchor, t);
    return { selected: new Set(Array.from({ length: r - i + 1 }, (o, l) => i + l)), anchor: n.anchor };
  }
  if (e) {
    const i = new Set(n.selected);
    return i.has(t) ? i.delete(t) : i.add(t), { selected: i, anchor: t };
  }
  return { selected: /* @__PURE__ */ new Set([t]), anchor: t };
}
function Ie(n, t) {
  const e = t > n ? t - 1 : t;
  return e === n ? null : e;
}
function Le(n, t) {
  let e = 0;
  for (; e < n.length && t > n[e]; ) e++;
  return e;
}
function Re(n, t) {
  return t <= 0 ? [] : [Math.max(0, Math.min(n[0] ?? 0, t - 1))];
}
const Be = 132;
class Ne {
  constructor(t, e) {
    a(this, "thumbs", []);
    a(this, "io", null);
    a(this, "queue", null);
    a(this, "sizes", []);
    a(this, "active", -1);
    a(this, "gen", 0);
    a(this, "sel", { selected: /* @__PURE__ */ new Set([0]), anchor: 0 });
    a(this, "drag", null);
    a(this, "indicator", null);
    a(this, "suppressClick", !1);
    this.list = t, this.cb = e;
  }
  /** Selected page indices, ascending. */
  get selection() {
    return [...this.sel.selected].filter((t) => t < this.thumbs.length).sort((t, e) => t - e);
  }
  /** Replace the selection (does not notify). */
  setSelection(t) {
    const e = new Set(t.filter((s) => s >= 0 && s < this.thumbs.length));
    this.sel = { selected: e, anchor: t[0] ?? 0 }, this.paintSelection();
  }
  paintSelection() {
    this.thumbs.forEach((t, e) => {
      const s = this.sel.selected.has(e);
      t.button.classList.toggle("is-selected", s), t.button.setAttribute("aria-pressed", s ? "true" : "false");
    });
  }
  onThumbClick(t, e) {
    if (this.suppressClick) {
      this.suppressClick = !1;
      return;
    }
    const s = e.ctrlKey || e.metaKey;
    this.sel = ze(this.sel, t, s, e.shiftKey), this.paintSelection(), this.cb.onSelect?.(this.selection), !s && !e.shiftKey && this.cb.onPick(t);
  }
  onThumbKey(t, e) {
    if (!e.altKey || e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const s = t + (e.key === "ArrowUp" ? -1 : 1);
    s >= 0 && s < this.thumbs.length && this.cb.onMove?.(t, s);
  }
  onThumbDown(t, e) {
    if (e.button !== 0 || e.pointerType === "touch" || !this.cb.onMove) return;
    this.drag = { from: t, startY: e.clientY, active: !1, slot: t };
    const s = this.thumbs[t].button, i = (o) => this.onDragMove(o), r = (o) => {
      s.removeEventListener("pointermove", i), s.removeEventListener("pointerup", r), s.removeEventListener("pointercancel", r), this.onDragEnd(o.type === "pointerup");
    };
    s.addEventListener("pointermove", i), s.addEventListener("pointerup", r), s.addEventListener("pointercancel", r);
  }
  onDragMove(t) {
    const e = this.drag;
    if (!e) return;
    if (!e.active) {
      if (Math.abs(t.clientY - e.startY) < 6) return;
      e.active = !0, this.thumbs[e.from].button.setPointerCapture?.(t.pointerId), this.thumbs[e.from].button.classList.add("is-dragging"), this.list.classList.add("is-reordering");
    }
    const s = this.thumbs.map((i) => {
      const r = i.button.getBoundingClientRect();
      return r.top + r.height / 2;
    });
    e.slot = Le(s, t.clientY), this.showIndicator(e.slot);
  }
  showIndicator(t) {
    this.indicator || (this.indicator = c("div", { class: "pdfe-drop", attrs: { "aria-hidden": "true", "data-testid": "drop-indicator" } }), this.list.append(this.indicator));
    const e = this.thumbs[t]?.button, s = this.thumbs[this.thumbs.length - 1]?.button, i = e ? e.offsetTop - 4 : s ? s.offsetTop + s.offsetHeight + 2 : 0;
    this.indicator.style.top = `${i}px`;
  }
  onDragEnd(t) {
    const e = this.drag;
    if (this.drag = null, this.indicator?.remove(), this.indicator = null, this.list.classList.remove("is-reordering"), !e || (this.thumbs[e.from]?.button.classList.remove("is-dragging"), !e.active)) return;
    this.suppressClick = !0, setTimeout(() => this.suppressClick = !1, 0);
    const s = t ? Ie(e.from, e.slot) : null;
    s !== null && this.cb.onMove?.(e.from, s);
  }
  get count() {
    return this.thumbs.length;
  }
  setDocument(t, e, s = [0]) {
    if (this.gen++, this.io?.disconnect(), this.io = null, this.queue = e, this.sizes = t ?? [], this.active = -1, this.drag = null, this.indicator = null, this.list.replaceChildren(), this.thumbs = this.sizes.map((i, r) => {
      const o = c("canvas", { attrs: { "aria-hidden": "true" } });
      o.style.aspectRatio = `${i.widthPt} / ${i.heightPt}`;
      const l = c(
        "button",
        {
          class: "pdfe-thumb",
          attrs: { type: "button", "aria-label": this.cb.label(r + 1), "aria-pressed": "false", "data-thumb": r, "data-rotate": i.rotate ?? 0 },
          on: {
            click: (h) => this.onThumbClick(r, h),
            pointerdown: (h) => this.onThumbDown(r, h),
            keydown: (h) => this.onThumbKey(r, h)
          }
        },
        c("span", { class: "pdfe-thumb-img" }, o),
        c("span", { class: "pdfe-thumb-num", text: String(r + 1) })
      );
      return this.list.append(l), { button: l, canvas: o, painted: !1 };
    }), this.setSelection(s), typeof IntersectionObserver < "u") {
      this.io = new IntersectionObserver(
        (i) => {
          for (const r of i) {
            if (!r.isIntersecting) continue;
            const o = Number(r.target.getAttribute("data-thumb"));
            this.paint(o), this.io?.unobserve(r.target);
          }
        },
        { root: this.list.parentElement, rootMargin: "200px 0px" }
      );
      for (const i of this.thumbs) this.io.observe(i.button);
    } else
      for (let i = 0; i < this.thumbs.length; i++) this.paint(i);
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
      const i = e.button.offsetTop, r = i + e.button.offsetHeight;
      i < s.scrollTop ? s.scrollTop = i - 8 : r > s.scrollTop + s.clientHeight && (s.scrollTop = r - s.clientHeight + 8);
    }
  }
  paint(t) {
    const e = this.thumbs[t], s = this.sizes[t], i = this.queue;
    if (!e || !s || !i || e.painted) return;
    e.painted = !0;
    const r = this.cb.getDpr?.() ?? (window.devicePixelRatio || 1), o = Be * r / s.widthPt, l = this.gen;
    i.enqueue(t, o, "BACKGROUND").then((h) => {
      l === this.gen && (e.canvas.width = h.width, e.canvas.height = h.height, e.canvas.getContext("2d")?.putImageData(h, 0, 0), e.button.setAttribute("data-rendered", "true"));
    }).catch(() => {
      e.painted = !1;
    });
  }
}
const Ue = [
  { id: "rotateLeft", icon: "rotateLeft", label: "ptRotateL" },
  { id: "rotateRight", icon: "rotateRight", label: "ptRotateR" },
  { id: "moveUp", icon: "arrowUp", label: "ptMoveUp" },
  { id: "moveDown", icon: "arrowDown", label: "ptMoveDown" },
  { id: "delete", icon: "trash", label: "ptDelete" },
  { id: "extract", icon: "extract", label: "ptExtract" }
];
function Dt(n, t) {
  if (!t.allowed || !t.hasDoc || t.selection.length === 0) return !1;
  const e = t.selection[0], s = t.selection[t.selection.length - 1];
  switch (n) {
    case "moveUp":
      return t.selection.length === 1 && e > 0;
    case "moveDown":
      return t.selection.length === 1 && s < t.pageCount - 1;
    case "delete":
      return t.selection.length < t.pageCount;
    default:
      return !0;
  }
}
class Oe {
  constructor(t, e) {
    a(this, "el");
    a(this, "bar");
    a(this, "upsell");
    a(this, "status");
    a(this, "buttons", /* @__PURE__ */ new Map());
    this.bar = c("div", { class: "pdfe-pagetools", attrs: { role: "toolbar", "aria-label": t("pageTools"), "data-testid": "page-tools" } });
    for (const s of Ue) {
      const i = c("button", {
        class: "pdfe-iconbtn",
        html: v(s.icon, 16),
        attrs: { type: "button", "aria-label": t(s.label), title: t(s.label), "data-action": s.id, disabled: !0 },
        on: { click: () => e.onAction(s.id, i) }
      });
      this.buttons.set(s.id, i), this.bar.append(i);
    }
    this.upsell = c("p", { class: "pdfe-upsell", text: t("ptUpsell"), attrs: { "data-testid": "pages-upsell" } }), this.status = c("p", { class: "pdfe-pt-status", attrs: { role: "status", "aria-live": "polite", "data-testid": "pages-status" } }), this.el = c("div", { class: "pdfe-pt" }, this.bar, this.upsell, this.status), this.update({ allowed: !0, hasDoc: !1, pageCount: 0, selection: [] });
  }
  /** Enable/disable buttons for the current selection. */
  update(t) {
    this.bar.hidden = !t.allowed, this.upsell.hidden = t.allowed || !t.hasDoc;
    for (const [e, s] of this.buttons) s.disabled = !Dt(e, t);
  }
  /** Announce the result of an operation (polite live region). */
  announce(t) {
    this.status.textContent = t;
  }
}
function mt(n, t, e, s, i, r) {
  return c("button", {
    class: t,
    html: v(e),
    attrs: { type: "button", "aria-label": n(s), title: n(i), disabled: !0 },
    on: { click: r }
  });
}
class He {
  constructor(t, e) {
    a(this, "el");
    a(this, "nav");
    a(this, "undoBtn");
    a(this, "redoBtn");
    a(this, "search");
    a(this, "count");
    a(this, "accents");
    a(this, "saveBtn");
    a(this, "nameEl");
    a(this, "statusEl");
    a(this, "toolButtons", /* @__PURE__ */ new Map());
    this.t = t, this.cb = e, this.nameEl = c("span", { class: "pdfe-name" }), this.statusEl = c("span", { class: "pdfe-status" });
    const s = c(
      "div",
      { class: "pdfe-brand" },
      c("div", { class: "pdfe-logo", html: v("logo", 16, 2) }),
      c("div", { class: "pdfe-id" }, this.nameEl, this.statusEl)
    );
    this.nav = c("nav", { class: "pdfe-tools", attrs: { "aria-label": t("tools") } }), this.undoBtn = mt(t, "pdfe-iconbtn", "undo", "undo", "undoTitle", e.onUndo), this.redoBtn = mt(t, "pdfe-iconbtn", "redo", "redo", "redoTitle", e.onRedo), this.search = c("input", {
      attrs: { type: "search", placeholder: t("searchPlaceholder"), "aria-label": t("searchLabel"), autocomplete: "off" },
      on: {
        keydown: (l) => {
          const h = l;
          h.key === "Enter" && (h.preventDefault(), e.onFind(this.search.value, h.shiftKey));
        },
        input: () => e.onQueryChange(this.search.value)
      }
    }), this.count = c("span", { class: "pdfe-count", attrs: { role: "status", "aria-live": "polite" } });
    const i = c(
      "label",
      { class: "pdfe-search" },
      c("span", { html: v("search", 16) }),
      this.search,
      this.count
    );
    this.accents = c("input", {
      attrs: { type: "checkbox", checked: !0, "data-testid": "match-accents" },
      on: { change: () => e.onMatchAccents(this.accents.checked) }
    });
    const r = c("label", { class: "pdfe-accents", attrs: { title: t("matchAccentsTitle") } }, this.accents, c("span", { text: t("matchAccents") })), o = c(
      "button",
      {
        class: "pdfe-btn pdfe-btn-ghost",
        attrs: { type: "button", title: t("openTitle"), "data-action": "open" },
        on: { click: e.onOpen }
      },
      c("span", { html: v("open", 16, 2) }),
      t("open")
    );
    this.saveBtn = c(
      "button",
      {
        class: "pdfe-btn pdfe-btn-primary",
        attrs: { type: "button", title: t("saveTitle"), "data-action": "save", disabled: !0 },
        on: { click: e.onSave }
      },
      c("span", { html: v("download", 16, 2) }),
      t("save")
    ), this.el = c(
      "div",
      { class: "pdfe-header", attrs: { role: "group", "aria-label": t("toolbarLabel") } },
      s,
      this.nav,
      c("div", { class: "pdfe-undoredo" }, this.undoBtn, this.redoBtn),
      c("div", { class: "pdfe-spacer" }),
      i,
      r,
      o,
      this.saveBtn
    );
  }
  /** Rebuild the tool buttons from the enabled tool list. */
  setTools(t, e) {
    yt(this.nav), this.toolButtons.clear(), t.forEach((s, i) => {
      s.separatorBefore && i > 0 && this.nav.append(c("span", { class: "pdfe-sep", attrs: { "aria-hidden": "true" } }));
      const r = this.t(s.label), o = c(
        "button",
        {
          class: "pdfe-tool",
          attrs: {
            type: "button",
            "data-tool": s.id,
            "aria-label": r,
            title: this.t(s.title),
            "aria-pressed": String(s.id === e)
          },
          html: v(s.icon) + (s.showLabel ? '<span class="pdfe-tool-label"></span>' : ""),
          on: { click: () => this.cb.onTool(s.id) }
        }
      ), l = o.querySelector(".pdfe-tool-label");
      l && (l.textContent = r), this.toolButtons.set(s.id, o), this.nav.append(o);
    }), this.nav.hidden = t.length === 0;
  }
  /** Reflect state in the controls. */
  update(t) {
    this.nameEl.textContent = t.fileName || this.t("noFile"), this.statusEl.textContent = this.statusText(t), this.undoBtn.disabled = !t.hasDoc || !t.canUndo, this.redoBtn.disabled = !t.hasDoc || !t.canRedo, this.saveBtn.disabled = !t.hasDoc, this.accents.checked = t.matchAccents;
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
const H = 4;
class Ke {
  constructor(t, e, s, i = () => window.devicePixelRatio || 1) {
    a(this, "slots", []);
    a(this, "sizes", []);
    a(this, "_layout", dt([], 1));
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
    this.gen++, this.queue = e, this.sizes = t ?? [], this._scale = s, this.lastPage = -1, this.hits = [], this.hitIndex = -1, this.pagesEl.replaceChildren(), this.slots = this.sizes.map((i, r) => {
      const o = c("canvas", { attrs: { role: "img", "aria-label": this.cb.pageLabel(r + 1) } }), l = c("div", { class: "pdfe-hl", attrs: { "aria-hidden": "true" } }), h = c("div", { class: "pdfe-page", attrs: { "data-page": r } }, o, l);
      return this.pagesEl.append(h), { el: h, canvas: o, overlay: l, paintedKey: null, requestedKey: null };
    }), this.applyLayout(), this.scroller.scrollTop = 0, this.update();
  }
  /** Change the scale, keeping the page at the top of the viewport anchored. */
  setScale(t) {
    if (t === this._scale) return;
    const e = this.viewHeight(), s = pt(this._layout, this.scroller.scrollTop, e), i = this._layout.heights[s] ? (this.scroller.scrollTop - this._layout.tops[s]) / this._layout.heights[s] : 0;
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
    this.scroller.scrollTop = Xt(this._layout, e), this.update();
  }
  /** Scroll so a PDF rect on `pageIndex` sits in the upper third of the viewport. */
  scrollToRect(t, e) {
    const s = this.sizes[t];
    if (!s) return;
    const i = X(e, s, this._scale), r = this._layout.tops[t] + i.top - this.viewHeight() / 3;
    this.scroller.scrollTop = Math.max(0, r), this.update();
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
    const t = this.scroller.scrollTop, e = this.viewHeight(), [s, i] = jt(this._layout, t, e), r = pt(this._layout, t, e);
    r !== this.lastPage && (this.lastPage = r, this.cb.onPageChange(r)), this.queue?.prune((o) => o >= s - H && o <= i + H);
    for (let o = s; o <= i; o++) this.ensure(o, "IMMEDIATE");
    for (let o = i + 1; o <= i + 2; o++) this.ensure(o, "PREFETCH");
    this.ensure(s - 1, "PREFETCH");
    for (const o of [i + 3, i + 4, s - 2, s - 3]) this.ensure(o, "BACKGROUND");
    for (let o = 0; o < this.slots.length; o++)
      (o < s - H || o > i + H) && this.release(o);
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
    this._layout = dt(this.sizes, this._scale), this.slots.forEach((t, e) => {
      t.el.style.width = `${this._layout.widths[e]}px`, t.el.style.height = `${this._layout.heights[e]}px`;
    });
  }
  keyFor() {
    return `${this._scale.toFixed(3)}@${this.getDpr()}`;
  }
  ensure(t, e) {
    const s = this.slots[t], i = this.queue;
    if (!s || !i) return;
    const r = this.keyFor();
    if (s.paintedKey === r || s.requestedKey === r && e !== "IMMEDIATE") return;
    s.requestedKey = r;
    const o = this.gen, l = this.getDpr();
    let h = e;
    l > 1 && e === "IMMEDIATE" && !s.el.hasAttribute("data-rendered") && !i.getCached(t, this._scale * l) && (h = "PREFETCH", i.enqueue(t, this._scale, "IMMEDIATE").then((d) => {
      o === this.gen && s.requestedKey === r && s.paintedKey !== r && this.paintPreview(s, d);
    }).catch(() => {
    })), i.enqueue(t, this._scale * l, h).then((d) => {
      o !== this.gen || s.requestedKey !== r || (this.paint(s, d, r), this.cb.onPaint?.(t));
    }).catch((d) => {
      o === this.gen && (s.requestedKey === r && (s.requestedKey = null), d instanceof Error && d.name === "StaleRenderError" || this.cb.onError?.(d));
    });
  }
  paint(t, e, s) {
    const { canvas: i } = t;
    i.width = e.width, i.height = e.height, i.getContext("2d")?.putImageData(e, 0, 0), t.paintedKey = s, t.el.setAttribute("data-rendered", "true");
  }
  /** Paint a provisional lower-resolution bitmap (the canvas is CSS-scaled to the page box); no key is recorded. */
  paintPreview(t, e) {
    t.canvas.width = e.width, t.canvas.height = e.height, t.canvas.getContext("2d")?.putImageData(e, 0, 0), t.el.setAttribute("data-rendered", "true");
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
      const r = X(t.bounds, i, this._scale), o = c("div", { class: e === this.hitIndex ? "pdfe-hit is-current" : "pdfe-hit" });
      o.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`, s.overlay.append(o);
    });
  }
}
function $e(n, t) {
  const e = new He(n, t.toolbar), s = c("div", { class: "pdfe-thumbs" }), i = new Ne(s, { onPick: t.onPickPage, label: (k) => n("pageN", { n: k }), onSelect: t.pages.onSelect, onMove: t.pages.onMove }), r = new Oe(n, { onAction: t.pages.onAction }), o = c(
    "aside",
    { class: "pdfe-side", attrs: { "aria-label": n("pages") } },
    c("div", { class: "pdfe-side-head" }, c("h2", { class: "pdfe-side-title", text: n("pages") })),
    r.el,
    c("div", { class: "pdfe-side-scroll" }, s)
  ), l = c("div", { class: "pdfe-pages" }), h = c("div", { class: "pdfe-scroll", attrs: { role: "region", "aria-label": n("documentLabel"), tabindex: 0 } }, l), d = new Ke(h, l, { ...t.viewport, pageLabel: (k) => n("pageN", { n: k }) }), p = c("div", { class: "pdfe-stage" }), u = c("div", { class: "pdfe-mainwrap" }, h, p), g = new Fe(n, t.text, t.sign), f = new Ee(n, t.footer), b = c("div", { class: "pdfe-veil", text: n("dropHere"), attrs: { "aria-hidden": "true" } });
  b.hidden = !0;
  const m = c("input", {
    class: "pdfe-file",
    attrs: { type: "file", accept: "application/pdf,.pdf", "aria-label": n("openTitle"), tabindex: -1, "data-testid": "file-input" },
    on: {
      change: () => {
        const k = m.files?.[0];
        m.value = "", k && t.onFile(k);
      }
    }
  }), y = c("div", { class: "pdfe-license-notice", attrs: { role: "alert", "data-testid": "license-error" } });
  y.hidden = !0;
  const T = new _e(n), B = c(
    "div",
    { class: "pdfe-root", attrs: { "data-pdfe": "dropzone", "data-testid": "dropzone" } },
    e.el,
    y,
    c("div", { class: "pdfe-body" }, o, u, g.el),
    f.el,
    b,
    m,
    T.el
  );
  return we(B, b, t.onFile), { root: B, toolbar: e, thumbs: i, pageTools: r, viewport: d, panel: g, footer: f, stageEl: p, veil: b, fileInput: m, scroller: h, licenseNotice: y, busy: T };
}
function We(n, t) {
  return c(
    "div",
    { class: "pdfe-state", attrs: { "data-testid": "empty-state" } },
    c("div", { class: "pdfe-state-icon", html: v("open", 28) }),
    c("h2", { text: n("emptyTitle") }),
    c("p", { text: n("emptyHint") }),
    c("button", { class: "pdfe-btn pdfe-btn-primary", text: n("open"), attrs: { type: "button" }, on: { click: t } })
  );
}
function qe(n) {
  return c("div", { class: "pdfe-state", attrs: { "data-testid": "loading-state", role: "status", "aria-busy": "true" } }, c("p", { text: n("loading") }));
}
function je(n, t, e) {
  return c(
    "div",
    { class: "pdfe-state is-error", attrs: { "data-testid": "error-state", role: "alert" } },
    c("h2", { text: n("errorTitle") }),
    c("p", { text: t }),
    c("button", { class: "pdfe-btn pdfe-btn-ghost", text: n("open"), attrs: { type: "button" }, on: { click: e } })
  );
}
function Xe(n, t, e) {
  const s = c("input", {
    attrs: { type: "password", id: "pdfe-pw", autocomplete: "off", "aria-describedby": "pdfe-pw-err pdfe-pw-hint", required: !0 }
  }), i = c("p", { class: "pdfe-err", attrs: { id: "pdfe-pw-err", role: "alert" } });
  i.hidden = !0;
  const r = c("button", {
    class: "pdfe-btn pdfe-btn-ghost",
    text: n("cancel"),
    attrs: { type: "button", "data-action": "cancel" },
    on: { click: e }
  }), o = c("button", { class: "pdfe-btn pdfe-btn-primary", text: n("submit"), attrs: { type: "submit" } }), l = c(
    "form",
    {
      class: "pdfe-dialog",
      attrs: { role: "dialog", "aria-modal": "true", "aria-labelledby": "pdfe-pw-title", "data-testid": "password-dialog" },
      on: {
        submit: (d) => {
          d.preventDefault(), t(s.value);
        },
        keydown: (d) => {
          const p = d;
          if (p.key === "Escape")
            p.stopPropagation(), e();
          else if (p.key === "Tab") {
            const u = [s, r, o], g = u.indexOf(l.getRootNode().activeElement), f = u[(g + (p.shiftKey ? u.length - 1 : 1)) % u.length];
            p.preventDefault(), f.focus();
          }
        }
      }
    },
    c("h2", { text: n("passwordTitle"), attrs: { id: "pdfe-pw-title" } }),
    c("p", { text: n("passwordHint"), attrs: { id: "pdfe-pw-hint" } }),
    c("label", { class: "pdfe-field" }, n("passwordLabel"), s),
    i,
    c("div", { class: "pdfe-dialog-actions" }, r, o)
  );
  return {
    el: c("div", { class: "pdfe-modal" }, l),
    setError(d) {
      i.hidden = !d, i.textContent = d ?? "", s.setAttribute("aria-invalid", d ? "true" : "false"), d && s.select();
    },
    focus() {
      s.focus();
    }
  };
}
function Ve(n, t, e, s) {
  yt(n), e.kind === "empty" ? n.append(We(t, s)) : e.kind === "loading" ? n.append(qe(t)) : e.kind === "error" && n.append(je(t, e.message, s));
}
function Je(n) {
  let t = null;
  const e = () => {
    t?.el.remove(), t = null;
  };
  return { promise: new Promise((i, r) => {
    const o = Xe(
      n.t,
      (l) => {
        if (n.isStale()) return e();
        try {
          const h = Et(n.bytes, l);
          e(), n.onOpened(h), i();
        } catch (h) {
          h instanceof L || h instanceof nt ? (o.setError(n.t("passwordWrong")), n.onWrong(h)) : (e(), n.onFatal(h), r(h));
        }
      },
      () => {
        e(), r(new Error("Password entry cancelled"));
      }
    );
    t = o, n.host.append(o.el), n.wrong && (o.setError(n.t("passwordWrong")), n.onWrong(new L())), o.focus();
  }), dispose: e };
}
function bt() {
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
    searchFailed: !1,
    matchAccents: !0
  };
}
class Ze {
  constructor() {
    a(this, "s", bt());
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
    const e = bt();
    this.set({ ...e, tool: this.s.tool, zoom: this.s.zoom, fitWidth: this.s.fitWidth, matchAccents: this.s.matchAccents, ...t });
  }
  /** Subscribe; returns an unsubscribe function. */
  subscribe(t) {
    return this.listeners.add(t), () => this.listeners.delete(t);
  }
}
const Ge = 0.85, ot = 0.3;
function D(n, t = n.width) {
  return [n.x, n.y - ot * n.fontSize, n.x + t, n.y + Ge * n.fontSize];
}
function A(n, t, e, s, i, r = 2) {
  const [o, l] = j(t, e, s, i);
  let h = null;
  for (const d of n) {
    const [p, u, g, f] = D(d);
    o >= p - r && o <= g + r && l >= u - r && l <= f + r && (!h || Math.abs(l - d.y) < Math.abs(l - h.y)) && (h = d);
  }
  return h;
}
function K(n, t, e, s, i) {
  return j(t, e, s, i)[0] - n.x;
}
function P(n, t, e, s = 0) {
  const i = X(n, t, e);
  return { left: i.left - s, top: i.top - s, width: i.width + 2 * s, height: i.height + 2 * s };
}
function Ye(n, t = 1.5) {
  const e = Math.max(n.width, t), s = Math.max(n.height, t);
  return { left: n.left - (e - n.width) / 2, top: n.top - (s - n.height) / 2, width: e, height: s };
}
function Qe(n, t, e, s) {
  const i = Math.max(0.15 * n.fontSize, 1), r = n.x - i, o = n.y - ot * n.fontSize + t / s, [l, h] = F(e, r, o), [d, p] = F(e, r + 1, o), [u, g] = F(e, r, o - 1);
  return [d - l, p - h, u - l, g - h, l * s, h * s];
}
function ts(n, t, e, s) {
  const i = Math.max(0.15 * n.fontSize, 1), r = n.y - ot * n.fontSize;
  return [n.x - i, r, n.x - i + t / s, r + e / s];
}
function es(n) {
  if (n.ctrlKey || n.metaKey)
    switch (n.key.toLowerCase()) {
      case "a":
        return { type: "selectAll" };
      case "c":
        return { type: "copy" };
      case "x":
        return { type: "cut" };
      case "b":
        return { type: "format", cmd: { type: "bold" } };
      case "i":
        return { type: "format", cmd: { type: "italic" } };
      case "u":
        return { type: "format", cmd: { type: "underline" } };
      case "z":
        return n.shiftKey ? { type: "redo" } : { type: "undo" };
      case "y":
        return { type: "redo" };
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
function ss(n, t) {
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
    case "format":
      return Pt(n, t.cmd) ? "text" : "none";
    default:
      return "none";
  }
}
class is {
  constructor(t, e) {
    a(this, "el");
    a(this, "composing", !1);
    this.cb = e, this.el = c("textarea", {
      class: "pdfe-tl-input",
      attrs: { "aria-label": t, autocomplete: "off", autocapitalize: "off", spellcheck: !1, rows: 1, tabindex: 0 },
      on: {
        keydown: (s) => this.onKeyDown(s),
        input: (s) => this.onInput(s),
        compositionstart: () => {
          this.composing = !0;
        },
        compositionupdate: (s) => this.cb.onCompose(s.data ?? ""),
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
    const e = es(t);
    e && (t.preventDefault(), t.stopPropagation(), this.cb.onAction(e));
  }
  onInput(t) {
    if (this.composing || t.isComposing || t.inputType === "insertCompositionText") return;
    const e = this.el.value;
    this.el.value = "", e && this.cb.onInsert(e.replace(/\r?\n/g, " "));
  }
  onCompositionEnd(t) {
    this.composing = !1, this.el.value = "", this.cb.onCompose(""), t.data && this.cb.onInsert(t.data);
  }
}
function w(n, t) {
  n.hidden = t === null, t && (n.style.cssText = `left:${t.left}px;top:${t.top}px;width:${t.width}px;height:${t.height}px`);
}
class ns {
  constructor(t) {
    a(this, "el");
    a(this, "hover", c("div", { class: "pdfe-tl-hover", attrs: { "aria-hidden": "true" } }));
    a(this, "canvas", c("canvas", { class: "pdfe-tl-canvas", attrs: { "aria-hidden": "true" } }));
    a(this, "box", c("div", { class: "pdfe-tl-box", attrs: { "aria-hidden": "true" } }));
    a(this, "sel", c("div", { class: "pdfe-tl-sel", attrs: { "aria-hidden": "true" } }));
    a(this, "caret", c("div", { class: "pdfe-tl-caret", attrs: { "aria-hidden": "true" } }));
    a(this, "anchor", c("div", { class: "pdfe-tl-anchor" }));
    this.pageEl = t, this.el = c("div", { class: "pdfe-tl" }, this.hover, this.canvas, this.sel, this.box, this.caret, this.anchor), this.clearEdit(), w(this.hover, null), t.append(this.el);
  }
  /** Element the hidden textarea is placed in (follows the caret). */
  get inputHost() {
    return this.anchor;
  }
  setHover(t) {
    w(this.hover, t);
  }
  /** Remove the edit chrome (box, selection, caret) but keep the painted canvas (ghost until repaint). */
  hideChrome() {
    w(this.box, null), w(this.sel, null), w(this.caret, null);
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
    const { dims: e, scale: s, dpr: i, block: r } = t, o = s * i, l = e.widthPt * s, h = e.heightPt * s, d = Math.max(1, Math.round(l * i)), p = Math.max(1, Math.round(h * i));
    (this.canvas.width !== d || this.canvas.height !== p) && (this.canvas.width = d, this.canvas.height = p);
    const u = this.canvas.getContext("2d");
    if (u) {
      u.setTransform(1, 0, 0, 1, 0, 0), u.clearRect(0, 0, d, p);
      const m = P(D(r, Math.max(r.width, t.width)), e, s, 3);
      if (u.fillStyle = "#ffffff", u.fillRect(m.left * i, m.top * i, m.width * i, m.height * i), t.tile && t.tileW > 0) {
        const y = P(ts(r, t.tileW, t.tileH, o), e, s);
        u.fillStyle = "#ffffff", u.fillRect(y.left * i, y.top * i, y.width * i, y.height * i);
        const [T, B, k, Mt, At, Ft] = Qe(r, t.tileH, e, o);
        u.setTransform(T, B, k, Mt, At, Ft), u.drawImage(t.tile, 0, 0), u.setTransform(1, 0, 0, 1, 0, 0);
      }
    }
    const g = Math.max(t.width, 0);
    if (w(this.box, P(D(r, Math.max(r.width, g)), e, s, 3)), t.selStartX !== null && t.selEndX !== null && t.selStartX !== t.selEndX) {
      const [m, y] = t.selStartX < t.selEndX ? [t.selStartX, t.selEndX] : [t.selEndX, t.selStartX], T = D({ ...r, x: r.x + m }, y - m);
      w(this.sel, P(T, e, s));
    } else w(this.sel, null);
    const f = D({ ...r, x: r.x + t.caretX }, 0), b = Ye(P([f[0], f[1] + 0.05 * r.fontSize, f[2], f[3] - 0.1 * r.fontSize], e, s));
    w(this.caret, b), w(this.anchor, { left: b.left, top: b.top, width: 1, height: b.height }), this.anchor.hidden = !1;
  }
}
class rs {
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
    a(this, "message", null);
    /** Code points of IME composition text currently inserted in the engine as a preview. */
    a(this, "composeLen", 0);
    a(this, "onMove", (t) => {
      if (!this.on || this.drag) return;
      const e = this.pageAt(t);
      if (!e || this.edit && this.edit.page !== e.page) return this.clearHover();
      try {
        const s = this.host.dims(e.page);
        if (!s) return;
        const i = this.host.viewport.scale, r = A(this.blocksOf(e.page), s, e.x, e.y, i);
        e.page !== this.hoverPage && this.clearHover(), this.hoverPage = e.page;
        const o = !!r && this.edit?.page === e.page && this.edit.block.id === r.id;
        this.layer(e.page)?.setHover(r && !o ? P(D(r), s, i, 2) : null), e.el.style.cursor = r ? "text" : "";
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
          const i = e ? this.host.dims(e.page) : void 0, r = this.host.viewport.scale;
          if (!e || !i) {
            this.edit && this.done();
            return;
          }
          const o = this.edit;
          if (o && o.page === e.page && A([o.block], i, e.x, e.y, r, 4)) {
            this.api()?.textEditClick(K(o.block, i, e.x, e.y, r), t.shiftKey), this.refresh("caret"), this.drag = { page: e.page }, window.addEventListener("mousemove", this.onDrag), window.addEventListener("mouseup", this.onUp);
            return;
          }
          if (o && !this.commit()) return;
          const l = A(this.blocksOf(e.page), i, e.x, e.y, r);
          l && (this.open(e.page, l), this.edit ? (this.api()?.textEditClick(K(l, i, e.x, e.y, r), !1), this.refresh("caret"), t.preventDefault()) : this.gating && t.preventDefault());
        } catch (i) {
          this.host.onError(i);
        }
    });
    a(this, "onDrag", (t) => {
      const e = this.edit;
      if (!this.drag || !e) return;
      const s = this.host.viewport.pageEl(e.page), i = this.host.dims(e.page);
      if (!s || !i) return;
      const r = s.getBoundingClientRect();
      this.api()?.textEditClick(K(e.block, i, t.clientX - r.left, t.clientY - r.top, this.host.viewport.scale), !0), this.refresh("caret");
    });
    a(this, "onUp", () => {
      this.drag = null, window.removeEventListener("mousemove", this.onDrag), window.removeEventListener("mouseup", this.onUp);
    });
    a(this, "onDbl", (t) => {
      if (!this.on) return;
      const e = this.pageAt(t), s = e ? this.host.dims(e.page) : void 0, i = this.api();
      if (!(!e || !s || !i))
        try {
          let r = this.edit;
          if (!r || r.page !== e.page) {
            const o = A(this.blocksOf(e.page), s, e.x, e.y, this.host.viewport.scale);
            o && this.open(e.page, o), r = this.edit;
          }
          if (!r || !A([r.block], s, e.x, e.y, this.host.viewport.scale, 4)) return;
          i.textEditSelectWord(K(r.block, s, e.x, e.y, this.host.viewport.scale)), this.refresh("caret");
        } catch (r) {
          this.host.onError(r);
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
    this.layers.clear(), this.ghosts.clear(), this.edit = null, this.composeLen = 0, this.entered = -1, this.blocks.clear(), this.hoverPage = -1, this.drag = null, this.gating = !1, this.message = null, this.host.onStatus({ editing: !1, message: null, style: null });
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
      e = new ns(s), this.layers.set(t, e);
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
    this.message = t, this.publish();
  }
  /** Push editing state, warning and active style to the panel. */
  publish() {
    const t = this.edit;
    this.host.onStatus({ editing: t !== null, message: this.message, style: t ? t.state.style : null });
  }
  /** Apply a formatting command to the open block's selection (or typing style) and repaint. */
  format(t) {
    const e = this.api(), s = this.edit;
    if (!(!e || !s))
      try {
        if (!Pt(e, t)) return;
        s.formatTick++, this.refresh("text"), s.input.focus();
      } catch (i) {
        this.host.onError(i);
      }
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
    const r = s.textEditEnter(t);
    this.entered = t, this.blocks.set(t, r);
    const o = r.find((h) => h.id === e.id) ?? r.find((h) => h.text === e.text && h.x === e.x && h.y === e.y);
    if (!o || !s.textEditOpen(o.id)) return;
    const l = new is(this.host.t("textEditorLabel"), {
      onAction: (h) => this.onAction(h),
      onInsert: (h) => this.onAction({ type: "insert", text: h }),
      onCompose: (h) => this.compose(h)
    });
    i.inputHost.append(l.el), i.setHover(null), i.clearEdit(), this.ghosts.delete(t), this.edit = { page: t, block: o, state: s.textEditState(), tile: null, tileKey: "", input: l, formatTick: 0 }, this.status(null), this.repaint(!0), l.focus();
  }
  onAction(t) {
    const e = this.api(), s = this.edit;
    if (!(!e || !s))
      try {
        if (t.type === "commit") return void this.done();
        if (t.type === "cancel") return this.cancel();
        if (t.type === "undo" || t.type === "redo") return this.host.onHistory(t.type);
        if (t.type === "format") return this.format(t.cmd);
        if (t.type === "copy" || t.type === "cut") return this.clipboard(t.type === "cut");
        this.refresh(ss(e, t));
      } catch (i) {
        this.host.onError(i);
      }
  }
  /**
   * IME live preview: the composing text is inserted into the engine model (so the normal
   * preview overlay renders it) and swapped for the new composition text on every update.
   * `''` removes it again (`compositionend` then inserts the final text).
   */
  compose(t) {
    const e = this.api();
    if (!(!e || !this.edit))
      try {
        for (let s = 0; s < this.composeLen; s++) e.textEditBackspace();
        this.composeLen = 0, t && (e.textEditInsert(t), this.composeLen = [...t].length), this.refresh("text");
      } catch (s) {
        this.host.onError(s);
      }
  }
  clipboard(t) {
    const e = this.api(), s = this.edit && e?.textEditState();
    if (!e || !s || s.selStart === null || s.selEnd === null) return;
    const [i, r] = [Math.min(s.selStart, s.selEnd), Math.max(s.selStart, s.selEnd)];
    navigator.clipboard?.writeText(s.text.slice(i, r)).catch(() => {
    }), t && (e.textEditBackspace(), this.refresh("text"));
  }
  refresh(t) {
    const e = this.api();
    !e || !this.edit || t === "none" || (this.edit.state = e.textEditState(), this.repaint(t === "text"), this.publish());
  }
  /** Re-raster the tile when needed and paint the overlay. */
  repaint(t) {
    const e = this.edit, s = this.api(), i = e && this.host.dims(e.page), r = e && this.layers.get(e.page);
    if (!e || !s || !i || !r) return;
    const o = this.host.viewport.scale, l = typeof window > "u" ? 1 : window.devicePixelRatio || 1, h = `${e.state.text}|${o}|${l}|${e.formatTick}`;
    if (t || h !== e.tileKey)
      try {
        const p = s.textEditRenderBlock(e.block.id, o * l).imageData, u = e.tile ?? document.createElement("canvas");
        u.width = p.width, u.height = p.height, u.getContext("2d")?.putImageData(p, 0, 0), e.tile = u, e.tileKey = h;
      } catch (p) {
        e.tile = null, this.host.onError(p);
      }
    const d = e.state;
    r.paint({
      dims: i,
      scale: o,
      dpr: l,
      block: e.block,
      caretX: d.caretX,
      width: d.width,
      selStartX: d.selStartX,
      selEndX: d.selEndX,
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
    if (t.textEditState().text === e.block.text && e.formatTick === 0)
      return t.textEditCancel(), this.close(), !0;
    const i = t.textEditCommit(e.block.id);
    if (!i.committed) {
      const o = [.../* @__PURE__ */ new Set([...i.missing])].join(" ");
      return this.status(this.host.t("textMissing", { chars: o || "?" })), !1;
    }
    const { page: r } = e;
    return t.textEditExit(), this.entered = -1, this.blocks.clear(), this.ghosts.add(r), this.close(!0), this.host.onCommitted(r), !0;
  }
  /** Tear down the open block's UI. `keepGhost` leaves the painted preview until the page repaints. */
  close(t = !1) {
    const e = this.edit;
    if (!e) return;
    this.edit = null, this.composeLen = 0, e.input.el.remove();
    const s = this.layers.get(e.page);
    s && (t ? s.hideChrome() : s.clearEdit()), this.status(null);
  }
}
const z = [
  { id: "select", group: "view", icon: "select", label: "toolSelect", title: "toolSelectTitle", shortcut: "v" },
  { id: "text", group: "text", icon: "text", label: "toolText", title: "toolTextTitle", showLabel: !0 },
  { id: "sign", group: "sign", icon: "sign", label: "toolSign", title: "toolSignTitle", showLabel: !0 }
];
function Ss(n) {
  const t = z.findIndex((e) => e.id === n.id);
  t >= 0 ? z[t] = n : z.push(n);
}
function Ts() {
  return z;
}
function $(n) {
  return !n || !n.trim() ? null : new Set(
    n.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean)
  );
}
function W(n) {
  return z.filter((t) => n === null || n.has(t.group) || n.has(t.id));
}
const q = ["IMMEDIATE", "PREFETCH", "BACKGROUND"];
class os extends Error {
  constructor() {
    super("stale render"), this.name = "StaleRenderError";
  }
}
const as = () => new Promise((n) => setTimeout(n, 0));
class ls {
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
    const i = this.keyOf(t, e), r = this.cache.get(i);
    return r ? (r.used = ++this.tick, Promise.resolve(r.pixels)) : new Promise((o, l) => {
      const h = { resolve: o, reject: l }, d = this.jobs.get(i);
      if (d) {
        d.waiters.push(h), !d.running && q.indexOf(s) < q.indexOf(d.priority) && (this.queues[d.priority] = this.queues[d.priority].filter((u) => u !== d), d.priority = s, this.queues[s].push(d));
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
    for (const e of t.waiters) e.reject(new os());
  }
  insert(t, e) {
    const s = e.width * e.height * 4;
    for (; (this.cache.size >= this.maxEntries || this.cacheBytes + s > this.maxBytes) && this.cache.size > 0; ) {
      let i = "", r = 1 / 0;
      for (const [o, l] of this.cache)
        l.used < r && (r = l.used, i = o);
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
          await as();
          const t = this.next();
          if (!t) break;
          if (t.running = !0, t.epoch !== this.epoch) {
            this.failJob(t);
            continue;
          }
          try {
            const e = this.renderFn(t.page, t.scale), s = e instanceof Promise ? await e : e;
            if (t.epoch !== this.epoch) {
              this.failJob(t);
              continue;
            }
            this.jobs.delete(t.key), this.insert(t.key, s);
            for (const i of t.waiters) i.resolve(s);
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
const cs = {
  expired: "licenseExpired",
  wrong_domain: "licenseWrongDomain",
  domain_unavailable: "licenseDomainUnavailable",
  v1_format: "licenseV1",
  bad_signature: "licenseBadSignature",
  no_release_key: "licenseNoReleaseKey"
};
function hs(n, t, e) {
  if (n) {
    if (e === null) {
      n.hidden = !0, n.textContent = "";
      return;
    }
    n.textContent = `${t("licenseTitle")} ${t(cs[e] ?? "licenseInvalid")}`, n.dataset.kind = e, n.hidden = !1;
  }
}
function ds(n, t, e, s) {
  if (n.altKey) return null;
  const i = n.key.toLowerCase();
  if (!(n.ctrlKey || n.metaKey)) {
    if (n.shiftKey || t || !e) return null;
    const r = s.find((o) => o.shortcut === i);
    return r ? { kind: "tool", tool: r.id } : null;
  }
  return i === "s" ? { kind: "save" } : i === "f" && e ? { kind: "find" } : (i === "z" || i === "y") && e && !t ? i === "y" || n.shiftKey ? { kind: "redo" } : { kind: "undo" } : null;
}
const ps = 150;
class us {
  constructor(t, e = ps) {
    a(this, "ops", []);
    a(this, "timer", null);
    a(this, "visible", !1);
    this.view = t, this.delay = e;
  }
  /** True while the view is shown. */
  get shown() {
    return this.visible;
  }
  /** True while any step is registered (shown or not). */
  get active() {
    return this.ops.length > 0;
  }
  begin(t, e, s) {
    if (this.ops = this.ops.filter((i) => i.id !== t), this.ops.push({ id: t, label: e, onCancel: s }), this.visible) return this.render();
    this.timer === null && (this.timer = setTimeout(() => {
      this.timer = null, this.ops.length && this.render();
    }, this.delay));
  }
  /** Change the label of a running step (e.g. "Preparing engine…" to "Opening…"). */
  relabel(t, e) {
    const s = this.ops.find((i) => i.id === t);
    s && (s.label = e, this.visible && this.render());
  }
  end(t) {
    if (this.ops = this.ops.filter((e) => e.id !== t), this.ops.length) return this.visible ? this.render() : void 0;
    this.timer !== null && (clearTimeout(this.timer), this.timer = null), this.visible && (this.visible = !1, this.view.hide());
  }
  /** Cancel the most recent cancellable step. Returns whether one was cancelled. */
  cancel() {
    const t = [...this.ops].reverse().find((e) => e.onCancel);
    return t ? (t.onCancel?.(), this.end(t.id), !0) : !1;
  }
  render() {
    const t = this.ops[this.ops.length - 1];
    this.visible = !0, this.view.show(t.label, t.onCancel ? () => void this.cancel() : void 0);
  }
}
async function fs(n) {
  const t = globalThis.crypto?.subtle;
  if (!t) throw new Error("crypto.subtle is unavailable (secure context required)");
  const e = await t.digest("SHA-256", n);
  return [...new Uint8Array(e)].map((s) => s.toString(16).padStart(2, "0")).join("");
}
class gs {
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
      this.hash ?? (this.hash = await fs(this.bytes));
      const s = await t({ docHash: this.hash, fileName: e }) === !0;
      return this.state = s ? "allowed" : "blocked", s || this.onBlocked({ reason: "denied", docHash: this.hash, fileName: e }), s;
    } catch (s) {
      return this.onBlocked({ reason: "error", docHash: this.hash ?? "", fileName: e, error: s }), !1;
    }
  }
}
async function ms(n) {
  const t = await fetch(n);
  if (!t.ok) throw new Error(`HTTP ${t.status} while fetching ${n}`);
  return new Uint8Array(await t.arrayBuffer());
}
function bs(n) {
  try {
    const e = new URL(n, typeof location < "u" ? location.href : "http://localhost/").pathname.split("/").filter(Boolean).pop() ?? "";
    return decodeURIComponent(e);
  } catch {
    return "";
  }
}
function tt(n) {
  return typeof n.arrayBuffer == "function" ? n.arrayBuffer().then((t) => new Uint8Array(t)) : new Promise((t, e) => {
    const s = new FileReader();
    s.onload = () => t(new Uint8Array(s.result)), s.onerror = () => e(s.error), s.readAsArrayBuffer(n);
  });
}
function xt(n, t, e) {
  const s = new Blob([n], { type: "application/pdf" }), i = URL.createObjectURL(s), r = c("a", { attrs: { href: i, download: t, hidden: !0 } });
  e.append(r), r.click(), r.remove(), setTimeout(() => URL.revokeObjectURL(i), 1e4);
}
function xs(n) {
  return new Promise((t) => {
    const e = `pdfe-cf-${Math.random().toString(36).slice(2, 8)}`, s = c("button", { class: "pdfe-btn pdfe-btn-ghost", text: n.cancelLabel, attrs: { type: "button", "data-action": "confirm-cancel" } }), i = c("button", { class: "pdfe-btn pdfe-btn-primary", text: n.confirmLabel, attrs: { type: "button", "data-action": "confirm-ok" } }), r = (h) => {
      l.remove(), n.returnFocus?.focus(), t(h);
    };
    s.addEventListener("click", () => r(!1)), i.addEventListener("click", () => r(!0));
    const o = c(
      "div",
      {
        class: "pdfe-dialog",
        attrs: { role: "alertdialog", "aria-modal": "true", "aria-labelledby": `${e}-t`, "aria-describedby": `${e}-d`, "data-testid": "confirm-dialog" },
        on: {
          keydown: (h) => {
            const d = h;
            d.key === "Escape" ? (d.stopPropagation(), r(!1)) : d.key === "Tab" && (d.preventDefault(), (o.getRootNode().activeElement === i ? s : i).focus());
          }
        }
      },
      c("h2", { text: n.title, attrs: { id: `${e}-t` } }),
      c("p", { text: n.message, attrs: { id: `${e}-d` } }),
      c("div", { class: "pdfe-dialog-actions" }, s, i)
    ), l = c("div", { class: "pdfe-modal" }, o);
    n.host.append(l), s.focus();
  });
}
class vs {
  constructor(t) {
    this.host = t;
  }
  /** Run a toolbar action. `opener` is refocused after the delete confirmation closes. */
  async run(t, e = null) {
    const s = this.host, i = s.session(), r = s.selection();
    if (!i || !s.allowed()) return;
    const o = { allowed: !0, hasDoc: !0, pageCount: i.pageCount, selection: r };
    if (Dt(t, o))
      try {
        if (t === "rotateLeft" || t === "rotateRight")
          this.apply(() => i.rotatePages(r, t === "rotateLeft" ? -90 : 90), r, r[0], s.t("ptRotated", { n: r.length }));
        else if (t === "moveUp" || t === "moveDown")
          this.move(r[0], r[0] + (t === "moveUp" ? -1 : 1));
        else if (t === "delete") {
          if (!await xs({
            title: s.t("delTitle", { n: r.length }),
            message: s.t("delBody"),
            confirmLabel: s.t("delConfirm"),
            cancelLabel: s.t("cancel"),
            host: s.root,
            returnFocus: e
          })) return;
          const h = Re(r, i.pageCount - r.length);
          this.apply(() => i.deletePages(r), h, h[0] ?? 0, s.t("ptDeleted", { n: r.length }));
        } else
          await this.extract(i, r);
      } catch (l) {
        s.tools.announce(s.t("ptFailed")), s.onError(l);
      }
  }
  /** Move the page at `from` to index `to` (drag-and-drop and Alt+Arrow). */
  move(t, e) {
    const s = this.host.session();
    if (!(!s || !this.host.allowed() || t === e || e < 0 || e >= s.pageCount))
      try {
        this.apply(() => s.movePage(t, e), [e], e, this.host.t("ptMoved", { n: e + 1 }));
      } catch (i) {
        this.host.tools.announce(this.host.t("ptFailed")), this.host.onError(i);
      }
  }
  apply(t, e, s, i) {
    const r = this.host;
    r.flushText(), t(), r.rebuilt(e, s), r.tools.announce(i);
  }
  async extract(t, e) {
    const s = this.host;
    s.flushText(), s.busy.begin("extract", s.t("loaderExtract"));
    try {
      await new Promise((o) => setTimeout(o, 0));
      const i = t.extractPages(e), r = (s.fileName() || "document.pdf").replace(/\.pdf$/i, "");
      s.download(i, `${r}-pages.pdf`), s.tools.announce(s.t("ptExtracted", { n: e.length }));
    } finally {
      s.busy.end("extract");
    }
  }
}
class ys {
  constructor(t) {
    this.host = t;
  }
  /**
   * Read the chosen key/certificate, sign the current state and replace the document with the
   * signed PDF. Key bytes are zeroed and the file inputs emptied whatever the outcome.
   */
  async sign() {
    const { panel: t, busy: e, draw: s } = this.host, i = this.host.t, r = this.host.session(), o = t.key.files?.[0], l = t.cert.files?.[0], h = s.current, d = t.placement === "invisible";
    if (!r || !o || !l || !d && !h) {
      t.setMessage(i("signNeedInputs"), "bad");
      return;
    }
    t.setBusy(!0), t.setMessage("", ""), e.begin("sign", i("loaderSigning"));
    try {
      this.host.flushText();
      const p = await tt(o), u = await tt(l);
      await new Promise((f) => setTimeout(f, 0));
      const g = ve(r.committedBytes(), {
        key: p,
        cert: u,
        reason: t.reason.value.trim(),
        location: t.location.value.trim(),
        rect: d || !h ? null : h.rect,
        pageIndex: d || !h ? 0 : h.page
      });
      t.clearSecrets(), s.clear(), await this.host.replaceDocument(g), t.setMessage(i("signDone"), "ok"), this.host.announce(i("signDone"));
    } catch (p) {
      const u = i("signFailed", { msg: p instanceof Error ? p.message : String(p) });
      t.setMessage(u, "bad"), this.host.announce(u), this.host.onError(p);
    } finally {
      t.clearSecrets(), t.setBusy(!1), e.end("sign");
    }
  }
}
const vt = 12;
class ws {
  constructor(t, e, s) {
    a(this, "active", !1);
    a(this, "rect", null);
    a(this, "preview", null);
    a(this, "drag", null);
    a(this, "down", (t) => {
      if (!this.active || t.button !== 0) return;
      const e = t.target.closest?.("[data-page]");
      if (!e) return;
      t.preventDefault();
      const s = Number(e.getAttribute("data-page")), [i, r] = this.local(t, e), o = c("div", { class: "pdfe-sign-rect" });
      e.append(o), this.preview?.remove(), this.preview = null, this.drag = { page: s, el: e, x0: i, y0: r, box: o }, window.addEventListener("pointermove", this.move), window.addEventListener("pointerup", this.up);
    });
    a(this, "move", (t) => {
      const e = this.drag;
      if (!e) return;
      const [s, i] = this.local(t, e.el);
      Object.assign(e.box.style, { left: `${Math.min(s, e.x0)}px`, top: `${Math.min(i, e.y0)}px`, width: `${Math.abs(s - e.x0)}px`, height: `${Math.abs(i - e.y0)}px` });
    });
    a(this, "up", (t) => {
      const e = this.drag;
      if (!e) return;
      const [s, i] = this.local(t, e.el);
      this.cancelDrag();
      const r = this.surface.dims(e.page);
      if (!r || Math.abs(s - e.x0) < vt || Math.abs(i - e.y0) < vt) return this.paint();
      const o = this.surface.scale, [l, h] = j(r, e.x0, e.y0, o), [d, p] = j(r, s, i, o);
      this.rect = { page: e.page, rect: [Math.min(l, d), Math.min(h, p), Math.max(l, d), Math.max(h, p)] }, this.paint(), this.onRect(this.rect);
    });
    this.surface = t, this.onRect = e, this.label = s, t.scroller.addEventListener("pointerdown", this.down);
  }
  setActive(t) {
    this.active = t, t || this.cancelDrag(), this.paint();
  }
  get current() {
    return this.rect;
  }
  /** Forget the rectangle (new document, or after signing). */
  clear() {
    this.rect = null, this.cancelDrag(), this.preview = null, this.onRect(null);
  }
  /** Re-draw the preview after the view was rebuilt or rescaled. */
  paint() {
    this.preview?.remove(), this.preview = null;
    const t = this.rect;
    if (!t || !this.active) return;
    const e = this.surface.pageEl(t.page), s = this.surface.dims(t.page);
    if (!e || !s) return;
    const i = X(t.rect, s, this.surface.scale);
    this.preview = c("div", { class: "pdfe-sign-rect", attrs: { "data-testid": "sign-rect", role: "img", "aria-label": this.label(t.page + 1) } }), Object.assign(this.preview.style, { left: `${i.left}px`, top: `${i.top}px`, width: `${i.width}px`, height: `${i.height}px` }), e.append(this.preview);
  }
  cancelDrag() {
    this.drag?.box.remove(), this.drag = null, window.removeEventListener("pointermove", this.move), window.removeEventListener("pointerup", this.up);
  }
  local(t, e) {
    const s = e.getBoundingClientRect();
    return [Math.max(0, Math.min(t.clientX - s.left, s.width)), Math.max(0, Math.min(t.clientY - s.top, s.height))];
  }
  destroy() {
    this.cancelDrag(), this.surface.scroller.removeEventListener("pointerdown", this.down);
  }
}
const M = class M extends HTMLElement {
  constructor() {
    super();
    a(this, "store", new Ze());
    a(this, "t", lt("en"));
    a(this, "overrides", {});
    a(this, "built", !1);
    a(this, "session", null);
    a(this, "queue", null);
    a(this, "search", new Jt());
    a(this, "searchFlow", new Zt({
      session: () => this.session,
      search: this.search,
      viewport: () => this.viewport,
      store: this.store,
      onError: (e) => this.emitError(e, "search")
    }));
    a(this, "loadId", 0);
    a(this, "stage", { kind: "empty" });
    a(this, "dialog", null);
    a(this, "gate", null);
    a(this, "busy");
    a(this, "commitPage", -1);
    a(this, "licenseApplied", null);
    a(this, "licenseFailure", null);
    a(this, "unsub", null);
    a(this, "ro", null);
    a(this, "root");
    a(this, "toolbar");
    a(this, "thumbs");
    a(this, "pageTools");
    a(this, "pages");
    a(this, "signer");
    a(this, "draw");
    a(this, "announcer");
    /** Page operations ran in this session, so undo/redo must rebuild the page views. */
    a(this, "pagesTouched", !1);
    a(this, "pagesAllowed", !1);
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
      const s = e.composedPath().some((r) => r instanceof HTMLTextAreaElement || r instanceof HTMLInputElement && r.type !== "file"), i = ds(e, s, !!this.session, W($(this.getAttribute("tools"))));
      i && (e.preventDefault(), i.kind === "tool" ? this.setTool(i.tool) : i.kind === "save" ? this.saveAndDownload() : i.kind === "find" ? this.toolbar.focusSearch() : i.kind === "redo" ? this.redo() : this.undo());
    });
    /** Handles shortcuts when nothing in the page has focus (body) and this editor was last used. */
    a(this, "onDocKey", (e) => {
      if (e.composedPath().includes(this)) return;
      const s = document.activeElement;
      if (s && s !== document.body) return;
      const i = M.active;
      i && i !== this || !i && document.querySelectorAll("pdf-editor").length > 1 || this.onKey(e);
    });
    const e = this.attachShadow({ mode: "open" });
    if (typeof CSSStyleSheet < "u" && "replaceSync" in CSSStyleSheet.prototype && "adoptedStyleSheets" in e) {
      const s = new CSSStyleSheet();
      s.replaceSync(at), e.adoptedStyleSheets = [s];
    } else
      e.append(c("style", { text: at }));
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
    const r = ++this.loadId;
    this.setStage({ kind: "loading" }), this.store.set({ loading: !0 }), this.busy.begin("open", this.t("loaderOpening"));
    try {
      await this.loadInner(e, s, i, r);
    } finally {
      this.busy.end("open");
    }
  }
  async loadInner(e, s, i, r) {
    let o, l = i ?? "";
    try {
      typeof e == "string" ? (o = await ms(e), l = l || bs(e)) : o = e instanceof Uint8Array ? e : new Uint8Array(e);
    } catch (h) {
      throw r === this.loadId && this.fail(h, "fetch"), h;
    }
    r === this.loadId && await this.openBytes(o, l, s, r);
  }
  /** Serialise the document, emit `save` with the bytes and mark it clean. */
  async save() {
    const e = this.session;
    if (!e) throw new Error("No document is open");
    let s;
    this.busy.begin("save", this.t("loaderSaving"));
    try {
      await new Promise((i) => setTimeout(i, 0)), this.text.flush(), s = e.save();
    } catch (i) {
      throw this.emitError(i, "save"), i;
    } finally {
      this.busy.end("save");
    }
    return this.store.set({ dirty: !1, savedAt: Date.now() }), this.dispatchEvent(new CustomEvent("save", { detail: { bytes: s }, bubbles: !0, composed: !0 })), s;
  }
  /** Select a tool by id. Unknown or disabled tools are ignored. */
  setTool(e) {
    W($(this.getAttribute("tools"))).some((s) => s.id === e) && this.store.set({ tool: e });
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
    this.applyZoom(st(e), !1);
  }
  zoomIn() {
    this.applyZoom(ht(this.store.state.zoom, 1), !1);
  }
  zoomOut() {
    this.applyZoom(ht(this.store.state.zoom, -1), !1);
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
          this.toolbar.setTools(W($(i)), this.store.state.tool);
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
    this.t = lt(this.getAttribute("lang") ?? "en", this.overrides);
    const s = (o) => void this.loadFile(o).catch(() => {
    }), i = $e(this.t, {
      toolbar: {
        onTool: (o) => this.setTool(o),
        onUndo: () => this.undo(),
        onRedo: () => this.redo(),
        onFind: (o, l) => this.searchFlow.find(o, l),
        onQueryChange: (o) => this.searchFlow.onQueryChange(o),
        onMatchAccents: (o) => this.searchFlow.setMatchAccents(o),
        onOpen: () => this.fileInput.click(),
        onSave: () => void this.saveAndDownload()
      },
      footer: { onZoomIn: () => this.zoomIn(), onZoomOut: () => this.zoomOut(), onFitWidth: () => this.fitWidth() },
      viewport: {
        onPageChange: (o) => this.store.set({ currentPage: o }),
        onError: (o) => this.emitError(o, "render"),
        onPaint: (o) => this.onPagePainted(o),
        onScale: () => {
          this.text.relayout(), this.draw?.paint();
        }
      },
      text: { onDone: () => this.text.done(), onCancel: () => this.text.cancel(), onFormat: (o) => this.text.format(o) },
      sign: { onSign: () => void this.signer.sign(), onPlacement: () => this.draw.setActive(this.store.state.tool === "sign" && this.panel.sign.placement === "visible") },
      pages: {
        onAction: (o, l) => void this.pages.run(o, l),
        onSelect: () => this.refreshPageTools(),
        onMove: (o, l) => this.pages.move(o, l)
      },
      onFile: s,
      onPickPage: (o) => this.viewport.scrollToPage(o)
    });
    ({ root: this.root, toolbar: this.toolbar, thumbs: this.thumbs, viewport: this.viewport, pageTools: this.pageTools } = i), { panel: this.panel, footer: this.footer, stageEl: this.stageEl, fileInput: this.fileInput } = i, this.toolbar.setTools(W($(this.getAttribute("tools"))), this.store.state.tool), this.text = new rs({
      viewport: this.viewport,
      t: this.t,
      api: () => this.session?.editor ?? null,
      dims: (o) => this.session?.sizes[o],
      canEdit: () => this.gate?.check() ?? !0,
      onCommitted: (o) => this.afterTextCommit(o),
      onStatus: (o) => this.panel.text.update(o.editing, o.message, o.style),
      onHistory: (o) => this.step(o),
      onError: (o) => this.emitError(o, "render")
    }), this.root.addEventListener("keydown", this.onKey);
    const r = () => {
      M.active = this;
    };
    this.root.addEventListener("pointerdown", r), this.root.addEventListener("focusin", r);
    for (const o of [...e.childNodes]) o.nodeName !== "STYLE" && e.removeChild(o);
    e.append(this.root), this.licenseNotice = i.licenseNotice, this.announcer = c("div", { class: "pdfe-sr", attrs: { role: "status", "aria-live": "polite", "data-testid": "announcer" } }), this.root.append(this.announcer), this.busy = new us(i.busy), this.renderLicenseNotice(), this.pages = new vs({
      t: this.t,
      root: this.root,
      tools: this.pageTools,
      busy: this.busy,
      session: () => this.session,
      selection: () => this.thumbs.selection,
      allowed: () => this.pagesAllowed,
      flushText: () => this.text.flush(),
      rebuilt: (o, l) => this.rebuildPages(o, l, !0),
      download: (o, l) => xt(o, l, this.shadowRoot),
      fileName: () => this.store.state.fileName,
      onError: (o) => this.emitError(o, "pages")
    }), this.draw = new ws(
      { scroller: i.scroller, get scale() {
        return i.viewport.scale;
      }, pageEl: (o) => i.viewport.pageEl(o), dims: (o) => this.session?.sizes[o] },
      (o) => {
        o && this.session?.sizes[o.page], this.panel.sign.setRect(o ? { page: o.page + 1, w: Math.abs(o.rect[2] - o.rect[0]), h: Math.abs(o.rect[3] - o.rect[1]) } : null);
      },
      (o) => this.t("signRectLabel", { n: o })
    ), this.signer = new ys({
      t: this.t,
      panel: this.panel.sign,
      draw: this.draw,
      busy: this.busy,
      session: () => this.session,
      flushText: () => this.text.flush(),
      replaceDocument: (o) => this.replaceWithSigned(o),
      announce: (o) => this.announce(o),
      onError: (o) => this.emitError(o, "sign")
    }), this.applyTool(this.store.state.tool), this.unsub = this.store.subscribe((o, l) => this.onState(o, l)), typeof ResizeObserver < "u" && (this.ro = new ResizeObserver(() => {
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
    this.root.dataset.activeTool = e, this.panel.showMode(e === "text" ? "text" : e === "sign" ? "sign" : "doc"), this.text.setActive(e === "text"), this.draw?.setActive(e === "sign" && this.panel.sign.placement === "visible"), this.root.dataset.signDraw = e === "sign" && this.panel.sign.placement === "visible" ? "on" : "off";
  }
  /** The engine flushed a text edit: re-render the pages and mark the document dirty. */
  afterTextCommit(e) {
    this.commitPage = e, this.busy.begin("commit", this.t("loaderApplying")), setTimeout(() => this.busy.end("commit"), 4e3), this.session?.refresh(), this.queue?.clear(), this.viewport.invalidate(), this.searchFlow.reset(), this.store.set({ dirty: !0 }), this.syncUndo();
  }
  onPagePainted(e) {
    this.text.pagePainted(e), e === this.commitPage && (this.commitPage = -1, this.busy.end("commit"));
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
    this.stage = e, Ve(this.stageEl, this.t, e, () => this.fileInput.click());
  }
  // ── Loading ─────────────────────────────────────────────────────────────
  async loadFile(e) {
    const s = await tt(e);
    return this.load(s, void 0, e.name);
  }
  async openBytes(e, s, i, r) {
    try {
      this.busy.relabel("open", this.t("loaderEngine")), await de(this.getAttribute("wasm-url") ?? void 0), this.busy.relabel("open", this.t("loaderOpening")), await new Promise((h) => setTimeout(h, 0));
    } catch (h) {
      throw r === this.loadId && this.fail(h, "engine"), h;
    }
    if (r !== this.loadId) return;
    const o = this.getAttribute("license-key");
    if (o && o !== this.licenseApplied) {
      this.licenseApplied = o;
      const h = pe(o);
      this.licenseFailure = h ? h.kind : null, this.renderLicenseNotice(), h && this.emitError(new Error(h.message), "license", h.kind);
    }
    let l;
    try {
      l = Et(e, i);
    } catch (h) {
      if (h instanceof nt || h instanceof L)
        return this.askPassword(e, s, r, h instanceof L);
      throw this.fail(h, "parse"), h;
    }
    this.install(l, s);
  }
  askPassword(e, s, i, r) {
    this.busy.end("open"), this.store.set({ loading: !1 }), this.setStage(this.session ? { kind: "none" } : { kind: "empty" }), this.dialog?.dispose();
    const o = Je({
      t: this.t,
      host: this.root,
      bytes: e,
      wrong: r,
      isStale: () => i !== this.loadId,
      onOpened: (l) => this.install(l, s),
      onFatal: (l) => this.fail(l, "parse"),
      onWrong: (l) => this.emitError(l, "password")
    });
    return this.dialog = o, o.promise;
  }
  install(e, s) {
    this.text.reset(), this.queue?.clear(), this.session?.free(), this.session = e, this.gate = new gs(e.bytes, () => this.store.state.fileName, () => this.beforeEdit, (i) => this.emitBlocked(i)), this.search.clear(), this.store.set({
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
    (s || !this.queue) && (this.getAttribute("render-worker") !== "off" && e.enableWorker(), this.queue = new ls((r, o) => {
      const l = e.renderAsync(r, o);
      return this.root.dataset.renderWorker = e.workerActive ? "on" : "off", l;
    })), this.setStage({ kind: "none" }), s && this.applyInitialZoom(!1), this.viewport.setDocument(e.sizes, this.queue, this.store.state.zoom), this.thumbs.setDocument(e.sizes, this.queue), this.thumbs.setActive(this.store.state.currentPage), this.panel.text.format.setFonts(be()), this.panel.setInfo(this.docInfo(e));
    const i = ye();
    this.pagesAllowed = i !== "Free", this.pagesTouched = !1, this.draw.clear(), this.panel.sign.setAvailability(i !== "Enterprise" ? "upsell" : e.verifySignatures() === null ? "unsupported" : "ok"), this.refreshPageTools(), s && this.store.state.fitWidth && this.refit(), this.syncAll();
  }
  docInfo(e) {
    return { pageCount: e.pageCount, version: e.pdfVersion, encrypted: e.encrypted, signatures: e.verifySignatures() };
  }
  refreshPageTools() {
    this.pageTools.update({ allowed: this.pagesAllowed, hasDoc: !!this.session, pageCount: this.store.state.pageCount, selection: this.thumbs.selection });
  }
  announce(e) {
    this.announcer.textContent = "", setTimeout(() => this.announcer.textContent = e, 30);
  }
  /**
   * The page structure changed (rotate, delete, move, or an undo/redo of one): rebuild the
   * viewport, thumbnails and facts from the engine's committed state.
   */
  rebuildPages(e, s, i) {
    const r = this.session;
    if (!r) return;
    this.text.reset(), r.refresh(), this.queue?.clear();
    const o = this.viewport.scroller.scrollTop, l = Math.max(0, Math.min(s, r.pageCount - 1));
    this.viewport.setDocument(r.sizes, this.queue, this.store.state.zoom), this.thumbs.setDocument(r.sizes, this.queue, e), this.store.set({ pageCount: r.pageCount, currentPage: l, ...i ? { dirty: !0 } : {} }), this.thumbs.setActive(l), this.panel.setInfo(this.docInfo(r)), this.searchFlow.reset(), this.draw.clear(), this.syncUndo(), this.refreshPageTools(), i ? (this.pagesTouched = !0, this.viewport.scrollToPage(l)) : this.viewport.scroller.scrollTop = o;
  }
  /** Replace the open document with freshly signed bytes (undo history starts over). */
  async replaceWithSigned(e) {
    const s = this.store.state.fileName || "document.pdf";
    await this.load(e, void 0, s), this.store.set({ tool: "select" }), this.dispatchEvent(new CustomEvent("signed", { detail: { bytes: e }, bubbles: !0, composed: !0 }));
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
    const r = e instanceof Error ? e.message : String(e), o = { error: e, code: s, message: r };
    i !== void 0 && (o.licenseKind = i), this.dispatchEvent(new CustomEvent("error", { detail: o, bubbles: !0, composed: !0 }));
  }
  /** Show (or hide) the license banner for the last activation result. */
  renderLicenseNotice() {
    hs(this.licenseNotice, this.t, this.licenseFailure);
  }
  // ── Zoom ────────────────────────────────────────────────────────────────
  fitScale() {
    const e = Math.max(...this.session?.sizes.map((s) => s.widthPt) ?? [0]);
    return Wt(e, this.viewport.scroller.clientWidth);
  }
  applyInitialZoom(e = !0) {
    const s = Vt(this.getAttribute("zoom"));
    s.fit ? (this.store.set({ fitWidth: !0 }), e && this.refit()) : (this.store.set({ fitWidth: !1, zoom: s.zoom }), e && this.viewport.setScale(s.zoom));
  }
  refit() {
    const e = this.fitScale();
    Math.abs(e - this.store.state.zoom) < 5e-3 && this.viewport.scale === this.store.state.zoom || (this.store.set({ zoom: e, fitWidth: !0 }), this.viewport.setScale(e));
  }
  applyZoom(e, s) {
    this.session && (this.store.set({ zoom: e, fitWidth: s }), this.viewport.setScale(e));
  }
  // ── Save / undo ─────────────────────────────────────────────────────────
  async saveAndDownload() {
    if (this.session)
      try {
        const e = await this.save(), s = this.store.state.fileName || "document.pdf";
        xt(e, /\.pdf$/i.test(s) ? s : `${s}.pdf`, this.shadowRoot);
      } catch {
      }
  }
  step(e) {
    const s = this.session;
    if (!s) return;
    this.text.flush();
    const i = e === "undo" ? s.undo() : s.redo();
    i && this.pagesTouched ? (this.rebuildPages(this.thumbs.selection, this.store.state.currentPage, !1), this.store.set({ dirty: !0 })) : i && (s.refresh(), this.queue?.clear(), this.viewport.invalidate(), this.searchFlow.reset(), this.store.set({ dirty: !0 })), this.syncUndo();
  }
};
a(M, "observedAttributes", ["src", "tools", "lang", "theme", "zoom", "license-key", "wasm-url"]), a(M, "active", null);
let et = M;
function _s(n = "pdf-editor") {
  typeof customElements < "u" && !customElements.get(n) && customElements.define(n, et);
}
_s();
export {
  et as PdfEditorElement,
  Es as SUPPORTED_LANGS,
  lt as createTranslator,
  _s as defineEditor,
  rt as registerIcon,
  Ss as registerTool,
  Ts as registeredTools
};
