var Ht = Object.defineProperty;
var Kt = (n, t, e) => t in n ? Ht(n, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : n[t] = e;
var a = (n, t, e) => Kt(n, typeof t != "symbol" ? t + "" : t, e);
import * as $t from "../rectopdf.js";
const ht = ':host{display:block;height:100%;min-height:400px;--_accent: var(--pdfe-accent, #2F4FD6);--_accent-hover: color-mix(in srgb, var(--_accent) 85%, #000);--_bg: var(--pdfe-bg, #EEF0F3);--_surface: var(--pdfe-surface, #FFFFFF);--_text: var(--pdfe-text, #111827);--_radius: var(--pdfe-radius, 8px);--_font: var(--pdfe-font, Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);--_muted: #4B5563;--_border: #DDE1E7;--_border-soft: #E5E7EB;--_side: #F8F9FB;--_chip: #F3F4F6;--_field-border: #D1D5DB;--_hover: #E5E7EB;--_tool: #374151;--_page-bg: #FFFFFF;--_ok-bg: #F0FDF4;--_ok-border: #BBF7D0;--_ok-text: #166534;--_bad-bg: #FEF2F2;--_bad-border: #FECACA;--_bad-text: #991B1B;--_warn: #B45309;--_hit: rgba(250, 204, 21, .45);--_hit-current: rgba(249, 115, 22, .55);color:var(--_text);font-family:var(--_font)}:host([theme="dark"]){--_accent: var(--pdfe-accent, #6C86F5);--_bg: var(--pdfe-bg, #0F1115);--_surface: var(--pdfe-surface, #171A21);--_text: var(--pdfe-text, #E5E7EB);--_muted: #A3ABB8;--_border: #2A2F3A;--_border-soft: #262B35;--_side: #14171D;--_chip: #232833;--_field-border: #3A4150;--_hover: #2B313D;--_tool: #D1D5DB;--_ok-bg: #0F2A1A;--_ok-border: #14532D;--_ok-text: #86EFAC;--_bad-bg: #2A1213;--_bad-border: #7F1D1D;--_bad-text: #FCA5A5;--_warn: #F59E0B;color-scheme:dark}:host([hidden]){display:none}*,*:before,*:after{box-sizing:border-box}button{font-family:inherit}button:focus-visible,input:focus-visible,[tabindex]:focus-visible,a:focus-visible{outline:2px solid var(--_accent);outline-offset:2px}.pdfe-root{position:relative;display:flex;flex-direction:column;height:100%;min-height:inherit;background:var(--_bg);color:var(--_text);font-family:var(--_font);font-size:14px;overflow:hidden}.pdfe-spacer{flex:1 1 40px}.pdfe-header{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:10px 16px;background:var(--_surface);border-bottom:1px solid var(--_border)}.pdfe-brand{display:flex;align-items:center;gap:10px;padding-right:8px;margin-right:4px;border-right:1px solid var(--_border-soft);min-width:0}.pdfe-logo{width:28px;height:28px;border-radius:7px;flex:none;background:var(--_accent);color:#fff;display:flex;align-items:center;justify-content:center}.pdfe-id{display:flex;flex-direction:column;line-height:1.2;min-width:0}.pdfe-name{font-size:14px;font-weight:600;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pdfe-status{font-size:12px;color:var(--_muted)}.pdfe-tools{display:flex;flex-wrap:wrap;align-items:center;gap:2px;padding:3px;background:var(--_chip);border-radius:10px}.pdfe-tools[hidden]{display:none}.pdfe-tool{height:36px;min-width:36px;padding:0 7px;border:none;border-radius:var(--_radius);display:flex;align-items:center;justify-content:center;gap:5px;cursor:pointer;background:transparent;color:var(--_tool)}.pdfe-tool[aria-pressed=true]{background:var(--_surface);color:var(--_accent);box-shadow:0 1px 2px #11182726}.pdfe-tool:hover:not([aria-pressed=true]){background:var(--_hover)}.pdfe-tool-label{font-size:13px;font-weight:500}.pdfe-sep{width:1px;height:22px;background:var(--_field-border);margin:0 4px}.pdfe-undoredo{display:flex;align-items:center;gap:2px}.pdfe-iconbtn{width:36px;height:36px;border:none;background:transparent;border-radius:var(--_radius);color:var(--_tool);display:flex;align-items:center;justify-content:center;cursor:pointer}.pdfe-iconbtn:hover:not(:disabled){background:var(--_hover)}.pdfe-iconbtn:disabled{opacity:.4;cursor:default}.pdfe-search{display:flex;align-items:center;gap:8px;height:36px;padding:0 10px;flex:none;width:152px;background:var(--_chip);border-radius:var(--_radius);color:var(--_muted);font-size:13px}.pdfe-search input{border:none;background:transparent;outline:none;font:inherit;color:var(--_text);flex:1 1 0;width:0;min-width:0}.pdfe-search input::placeholder{color:#6b7280;opacity:1}.pdfe-search:focus-within{box-shadow:0 0 0 2px var(--_accent)}.pdfe-search input:focus-visible{outline:none}.pdfe-accents{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--_muted);white-space:nowrap;cursor:pointer}.pdfe-accents input{accent-color:var(--_accent);margin:0}.pdfe-count{font-size:12px;color:var(--_muted);white-space:nowrap;min-width:0;max-width:64px;overflow:hidden;text-overflow:ellipsis;flex:none}.pdfe-btn{height:36px;padding:0 16px;border-radius:var(--_radius);font-size:14px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;white-space:nowrap}.pdfe-btn-primary{border:none;background:var(--_accent);color:#fff}.pdfe-btn-primary:hover:not(:disabled){background:var(--_accent-hover)}.pdfe-btn-ghost{border:1px solid var(--_field-border);background:var(--_surface);color:var(--_tool);font-weight:500}.pdfe-btn-ghost:hover:not(:disabled){background:var(--_chip)}.pdfe-btn:disabled{opacity:.5;cursor:default}.pdfe-body{flex:1 1 auto;display:flex;min-height:0}.pdfe-side{width:168px;flex:0 0 168px;background:var(--_side);border-right:1px solid var(--_border);padding:16px 12px;display:flex;flex-direction:column;gap:14px;min-height:0}.pdfe-side-head{display:flex;align-items:center;justify-content:space-between}.pdfe-side-title{font-size:12px;font-weight:600;color:var(--_muted);letter-spacing:.04em;text-transform:uppercase;margin:0}.pdfe-side-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;position:relative;margin:0 -6px;padding:0 6px}.pdfe-thumbs{display:flex;flex-direction:column;gap:14px;padding:2px}.pdfe-thumb{border:none;background:transparent;padding:6px;border-radius:var(--_radius);display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;outline:1px solid transparent;outline-offset:-1px}.pdfe-thumb.is-active{outline:2px solid var(--_accent)}.pdfe-thumb-img{display:block;width:100%;background:var(--_page-bg);border-radius:3px;box-shadow:0 1px 2px #1118271f;overflow:hidden}.pdfe-thumb-img canvas{display:block;width:100%;height:auto;background:#fff}.pdfe-thumb-num{font-size:12px;color:var(--_tool)}.pdfe-mainwrap{flex:999 1 560px;min-width:0;position:relative;display:flex}.pdfe-scroll{flex:1;min-width:0;overflow:auto;position:relative}.pdfe-scroll:focus-visible{outline-offset:-3px}.pdfe-pages{display:flex;flex-direction:column;align-items:center;gap:16px;min-width:max-content;padding:32px 24px 48px}.pdfe-page{position:relative;flex:none;background:var(--_page-bg);box-shadow:0 1px 3px #1118271a,0 8px 24px #11182714}.pdfe-page canvas{position:absolute;inset:0;width:100%;height:100%;display:block}.pdfe-hl{position:absolute;inset:0;pointer-events:none}.pdfe-hit{position:absolute;background:var(--_hit);border-radius:2px;mix-blend-mode:multiply}.pdfe-hit.is-current{background:var(--_hit-current);outline:2px solid #EA580C}.pdfe-stage{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none}.pdfe-stage:empty{display:none}.pdfe-state{pointer-events:auto;max-width:360px;padding:32px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px;background:var(--_surface);border:1.5px dashed var(--_field-border);border-radius:12px}.pdfe-state h2{margin:0;font-size:18px;font-weight:600}.pdfe-state p{margin:0 0 6px;font-size:13px;color:var(--_muted);line-height:1.5}.pdfe-state-icon{color:var(--_accent)}.pdfe-state.is-error{border-style:solid;border-color:var(--_bad-border);background:var(--_bad-bg)}.pdfe-state.is-error h2,.pdfe-state.is-error p{color:var(--_bad-text)}.pdfe-panel{width:296px;flex:0 0 296px;background:var(--_surface);border-left:1px solid var(--_border);padding:20px;display:flex;flex-direction:column;gap:18px;overflow-y:auto}.pdfe-panel-body{display:flex;flex-direction:column;gap:14px}.pdfe-panel h3{margin:0;font-size:15px;font-weight:600}.pdfe-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;font-size:13px;margin:0}.pdfe-facts dt{color:var(--_muted)}.pdfe-facts dd{margin:0}.pdfe-sig{padding:12px;border-radius:var(--_radius);display:flex;flex-direction:column;gap:4px;background:var(--_chip);border:1px solid var(--_border);color:var(--_text)}.pdfe-sig.is-ok{background:var(--_ok-bg);border-color:var(--_ok-border);color:var(--_ok-text)}.pdfe-sig.is-bad{background:var(--_bad-bg);border-color:var(--_bad-border);color:var(--_bad-text)}.pdfe-sig-title{font-size:13px;font-weight:600}.pdfe-sig-detail{font-size:12px}.pdfe-sig-list{margin:6px 0 0;padding-left:16px;font-size:12px}.pdfe-hint{margin:0;font-size:13px;color:var(--_muted);line-height:1.5}.pdfe-footer{display:flex;flex-wrap:wrap;align-items:center;gap:16px;padding:8px 16px;background:var(--_surface);border-top:1px solid var(--_border);font-size:12px;color:var(--_muted)}.pdfe-zoomctl{display:flex;align-items:center;gap:4px}.pdfe-zbtn{width:28px;height:28px;border:none;background:transparent;border-radius:6px;color:var(--_tool);cursor:pointer;display:flex;align-items:center;justify-content:center}.pdfe-zbtn:hover:not(:disabled){background:var(--_hover)}.pdfe-zbtn:disabled,.pdfe-link:disabled{opacity:.4;cursor:default}.pdfe-zoom{min-width:44px;text-align:center;color:var(--_text)}.pdfe-link{border:none;background:transparent;color:var(--_accent);font:inherit;cursor:pointer;padding:4px 6px;border-radius:6px}.pdfe-link[aria-pressed=true]{font-weight:600}.pdfe-link:before{content:"· ";color:var(--_muted)}.pdfe-dirty{display:flex;align-items:center;gap:6px}.pdfe-dirty[hidden]{display:none}.pdfe-dot{width:8px;height:8px;border-radius:50%;background:#d97706}.pdfe-veil{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--_accent) 12%,transparent);border:3px dashed var(--_accent);color:var(--_accent);font-size:18px;font-weight:600;pointer-events:none}.pdfe-veil[hidden]{display:none}.pdfe-modal{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:#11182773}.pdfe-dialog{width:min(360px,calc(100% - 32px));padding:24px;border-radius:12px;background:var(--_surface);color:var(--_text);display:flex;flex-direction:column;gap:12px;box-shadow:0 12px 40px #1118274d}.pdfe-dialog h2{margin:0;font-size:17px}.pdfe-dialog p{margin:0;font-size:13px;color:var(--_muted);line-height:1.5}.pdfe-field{display:flex;flex-direction:column;gap:6px;font-size:12px;color:var(--_muted)}.pdfe-field input{height:36px;border:1px solid var(--_field-border);border-radius:var(--_radius);padding:0 10px;font:inherit;font-size:14px;color:var(--_text);background:var(--_surface)}.pdfe-err{color:var(--_bad-text)!important;font-weight:500}.pdfe-err[hidden]{display:none}.pdfe-dialog-actions{display:flex;justify-content:flex-end;gap:8px}.pdfe-file{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none}@media (max-width: 900px){.pdfe-side,.pdfe-panel{display:none!important}}@media (prefers-reduced-motion: no-preference){.pdfe-tool,.pdfe-btn{transition:background .12s ease}}.pdfe-tl{position:absolute;inset:0;pointer-events:none}.pdfe-tl-canvas{position:absolute;inset:0;width:100%;height:100%}.pdfe-tl-hover{position:absolute;border:1px dashed var(--_accent);background:color-mix(in srgb,var(--_accent) 8%,transparent);border-radius:2px;box-sizing:border-box}.pdfe-tl-box{position:absolute;border:1.5px solid var(--_accent);border-radius:2px;box-sizing:border-box}.pdfe-tl-sel{position:absolute;background:#0078ff4d}.pdfe-tl-caret{position:absolute;background:#111;animation:pdfe-blink 1.06s steps(1) infinite}@keyframes pdfe-blink{0%,55%{opacity:1}56%,to{opacity:0}}.pdfe-tl-anchor{position:absolute;overflow:visible}.pdfe-tl-input{position:absolute;left:0;top:0;width:1px;height:1em;padding:0;margin:0;border:0;outline:none;opacity:0;resize:none;overflow:hidden;background:transparent;color:transparent;font-size:16px}.pdfe-root[data-active-tool=text] .pdfe-page{cursor:default}.pdfe-textpanel{display:flex;flex-direction:column;gap:14px}.pdfe-textpanel h3{margin:0}.pdfe-textpanel[hidden],.pdfe-panel-body[hidden]{display:none}.pdfe-busy{position:absolute;left:50%;bottom:56px;transform:translate(-50%);z-index:30;display:flex;align-items:center;gap:10px;padding:8px 14px;border-radius:999px;background:var(--_surface);color:var(--_text);border:1px solid var(--_border);font-size:13px;box-shadow:0 4px 16px #1118272e}.pdfe-busy[hidden]{display:none}.pdfe-busy-cancel{height:28px;padding:0 10px;font-size:12px}.pdfe-spinner{width:16px;height:16px;border-radius:50%;border:2px solid var(--_border);border-top-color:var(--_accent)}@media (prefers-reduced-motion: no-preference){.pdfe-spinner{animation:pdfe-spin .8s linear infinite}.pdfe-page:not([data-rendered]),.pdfe-thumb:not([data-rendered]) .pdfe-thumb-img{background-image:linear-gradient(100deg,transparent 30%,rgba(47,79,214,.08) 50%,transparent 70%);background-size:200% 100%;animation:pdfe-shimmer 1.4s ease-in-out infinite}}@keyframes pdfe-spin{to{transform:rotate(360deg)}}@keyframes pdfe-shimmer{0%{background-position:200% 0}to{background-position:-200% 0}}.pdfe-page:not([data-rendered]){background-color:var(--_page-bg)}.pdfe-fmt{display:flex;flex-direction:column;gap:8px}.pdfe-fmt-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.pdfe-fmt-group{display:inline-flex;gap:2px;padding:2px;background:var(--_chip);border-radius:var(--_radius)}.pdfe-fmt-select,.pdfe-fmt-size{height:34px;padding:0 8px;font:inherit;font-size:13px;color:var(--_text);background:var(--_surface);border:1px solid var(--_field-border);border-radius:var(--_radius);min-width:0}.pdfe-fmt-select{width:100%}.pdfe-fmt-size{width:72px}.pdfe-fmt-color{width:40px;height:34px;padding:2px;border:1px solid var(--_field-border);border-radius:var(--_radius);background:var(--_surface);cursor:pointer}.pdfe-fmt-btn{width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;padding:0;border:none;background:transparent;color:var(--_tool);border-radius:6px;font:inherit;font-size:14px;cursor:pointer}.pdfe-fmt-btn:hover:not(:disabled){background:var(--_hover)}.pdfe-fmt-btn[aria-pressed=true]{background:var(--_accent);color:#fff}.pdfe-fmt-btn:disabled,.pdfe-fmt-select:disabled,.pdfe-fmt-size:disabled,.pdfe-fmt-color:disabled{opacity:.5;cursor:not-allowed}.pdfe-fmt-bold{font-weight:700}.pdfe-fmt-italic{font-style:italic}.pdfe-fmt-underline{text-decoration:underline}.pdfe-fmt-strike{text-decoration:line-through}.pdfe-tf-msg{margin:0;padding:10px 12px;font-size:13px;border-radius:var(--_radius);background:var(--_bad-bg);color:var(--_bad-text);border:1px solid var(--_bad-border)}.pdfe-tf-msg[hidden]{display:none}.pdfe-tf-actions{display:flex;gap:8px;justify-content:flex-end}@media (prefers-reduced-motion: reduce){.pdfe-tl-caret{animation:none}}.pdfe-license-notice{padding:8px 14px;font-size:13px;line-height:1.4;color:var(--_bad-text);background:var(--_bad-bg);border-bottom:1px solid var(--_bad-border)}.pdfe-license-notice[hidden]{display:none}.pdfe-pt{display:flex;flex-direction:column;gap:6px}.pdfe-pagetools{display:flex;flex-wrap:wrap;gap:2px}.pdfe-pagetools .pdfe-iconbtn{width:26px;height:26px}.pdfe-upsell{margin:0;font-size:12px;color:var(--_warn);line-height:1.4}.pdfe-upsell[hidden],.pdfe-pagetools[hidden]{display:none}.pdfe-pt-status{margin:0;font-size:11px;color:var(--_muted);min-height:14px}.pdfe-thumb.is-selected{background:color-mix(in srgb,var(--_accent) 12%,transparent)}.pdfe-thumb.is-dragging{opacity:.5}.pdfe-thumbs{position:relative}.pdfe-thumbs.is-reordering{cursor:grabbing;user-select:none}.pdfe-drop{position:absolute;left:0;right:0;height:3px;border-radius:2px;background:var(--_accent);pointer-events:none}.pdfe-sign{display:flex;flex-direction:column;gap:12px}.pdfe-sign[hidden]{display:none}.pdfe-sign h3{margin:0}.pdfe-sign p{margin:0;font-size:12px;color:var(--_muted);line-height:1.5}.pdfe-sign .pdfe-field input[type=file]{height:auto;padding:6px 8px;font-size:12px}.pdfe-sign fieldset{border:1px solid var(--_border);border-radius:var(--_radius);padding:8px 10px;display:flex;flex-direction:column;gap:6px;margin:0}.pdfe-sign legend{font-size:12px;color:var(--_muted);padding:0 4px}.pdfe-sign fieldset label{font-size:13px;color:var(--_text);display:flex;gap:6px;align-items:center}.pdfe-sign-msg{font-weight:500}.pdfe-sign-msg.is-ok{color:var(--_ok-text)}.pdfe-sign-msg.is-bad{color:var(--_bad-text)}.pdfe-sign-rect{position:absolute;box-sizing:border-box;border:2px dashed var(--_accent);background:color-mix(in srgb,var(--_accent) 10%,transparent);pointer-events:none;z-index:5}.pdfe-root[data-sign-draw=on] .pdfe-page{cursor:crosshair}.pdfe-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}';
function l(n, t = {}, ...e) {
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
function wt(n) {
  for (; n.firstChild; ) n.removeChild(n.firstChild);
}
const tt = {
  tools: "Tools",
  toolbarLabel: "Editor toolbar",
  toolSelect: "Select",
  toolSelectTitle: "Select (V)",
  toolText: "Edit text",
  toolTextTitle: "Edit text: click a line of text",
  textFormat: "Text format",
  fmtFont: "Font",
  fmtFontOriginal: "Original font",
  fmtFontOriginalNamed: "{name} (original)",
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
  toolAnnotate: "Annotate",
  toolAnnotateTitle: "Highlight, notes, drawing and shapes (A)",
  toolForms: "Forms",
  toolFormsTitle: "Fill in form fields",
  toolRedact: "Redact",
  toolRedactTitle: "Permanently remove content",
  loaderModule: "Loading tool…",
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
}, Wt = {
  tools: "Công cụ",
  toolbarLabel: "Thanh công cụ",
  toolSelect: "Chọn",
  toolSelectTitle: "Chọn (V)",
  toolText: "Sửa chữ",
  toolTextTitle: "Sửa chữ: bấm vào một dòng chữ",
  textFormat: "Định dạng chữ",
  fmtFont: "Phông chữ",
  fmtFontOriginal: "Phông gốc",
  fmtFontOriginalNamed: "{name} (gốc)",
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
  toolAnnotate: "Chú thích",
  toolAnnotateTitle: "Đánh dấu, ghi chú, vẽ và hình khối (A)",
  toolForms: "Biểu mẫu",
  toolFormsTitle: "Điền các trường biểu mẫu",
  toolRedact: "Che giấu",
  toolRedactTitle: "Xóa vĩnh viễn nội dung",
  loaderModule: "Đang tải công cụ…",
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
}, _t = { en: tt, vi: Wt }, Ws = Object.keys(_t);
function kt(n, t = {}) {
  const e = (n ?? "en").toLowerCase().split("-")[0] ?? "en", s = _t[e] ?? tt;
  return (i, o) => {
    let r = t[i] ?? s[i] ?? tt[i];
    if (o) for (const [h, c] of Object.entries(o)) r = r.split(`{${h}}`).join(String(c));
    return r;
  };
}
function ct() {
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
class qt {
  constructor() {
    a(this, "s", ct());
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
    const e = ct();
    this.set({ ...e, tool: this.s.tool, zoom: this.s.zoom, fitWidth: this.s.fitWidth, matchAccents: this.s.matchAccents, ...t });
  }
  /** Subscribe; returns an unsubscribe function. */
  subscribe(t) {
    return this.listeners.add(t), () => this.listeners.delete(t);
  }
}
const jt = {
  expired: "licenseExpired",
  wrong_domain: "licenseWrongDomain",
  domain_unavailable: "licenseDomainUnavailable",
  v1_format: "licenseV1",
  bad_signature: "licenseBadSignature",
  no_release_key: "licenseNoReleaseKey"
};
function Xt(n, t, e) {
  if (n) {
    if (e === null) {
      n.hidden = !0, n.textContent = "";
      return;
    }
    n.textContent = `${t("licenseTitle")} ${t(jt[e] ?? "licenseInvalid")}`, n.dataset.kind = e, n.hidden = !1;
  }
}
function Vt(n, t, e, s, i) {
  return e / n;
}
function Jt(n, t, e) {
  return {
    cssWidth: n * e,
    cssHeight: t * e
  };
}
function Gt(n, t) {
  const e = Math.abs(n[2] - n[0]), s = Math.abs(n[3] - n[1]), i = t === 90 || t === 270;
  return { widthPt: i ? s : e, heightPt: i ? e : s, box: n, rotate: t };
}
function Et(n) {
  return { box: n.box ?? [0, 0, n.widthPt, n.heightPt], rotate: n.rotate ?? 0 };
}
function A(n, t, e) {
  const { box: s, rotate: i } = Et(n), [o, r, h, c] = s;
  switch (i) {
    case 90:
      return [e - r, t - o];
    case 180:
      return [h - t, e - r];
    case 270:
      return [c - e, h - t];
    default:
      return [t - o, c - e];
  }
}
function Zt(n, t, e) {
  const { box: s, rotate: i } = Et(n), [o, r, h, c] = s;
  switch (i) {
    case 90:
      return [e + o, t + r];
    case 180:
      return [h - t, e + r];
    case 270:
      return [h - e, c - t];
    default:
      return [t + o, c - e];
  }
}
function j(n, t, e, s) {
  return Zt(n, t / s, e / s);
}
const et = 32, dt = 48, Yt = 24, st = 16, P = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4], Qt = 0.1, te = 6;
function ot(n) {
  return Number.isFinite(n) ? Math.min(te, Math.max(Qt, n)) : 1;
}
function ee(n, t) {
  if (t === 1)
    return P.find((i) => i > n + 1e-3) ?? P[P.length - 1];
  for (let s = P.length - 1; s >= 0; s--) {
    const i = P[s];
    if (i < n - 1e-3) return i;
  }
  return P[0];
}
function se(n, t) {
  if (n <= 0 || t <= 0) return 1;
  const e = Math.max(1, t - Yt * 2);
  return ot(Vt(n, 1, e));
}
function ie(n) {
  return `${Math.round(n * 100)}%`;
}
function pt(n, t) {
  const e = [], s = [], i = [];
  let o = et;
  for (const h of n) {
    const { cssWidth: c, cssHeight: d } = Jt(h.widthPt, h.heightPt, t);
    e.push(o), s.push(d), i.push(c), o += d + st;
  }
  const r = n.length ? o - st + dt : et + dt;
  return { tops: e, heights: s, widths: i, total: r };
}
function ne(n, t, e) {
  const s = n.tops.length;
  if (s === 0) return [0, -1];
  const i = t + e;
  let o = -1, r = -1;
  for (let h = 0; h < s; h++) {
    const c = n.tops[h];
    if (c + n.heights[h] > t && c < i)
      o < 0 && (o = h), r = h;
    else if (c >= i) break;
  }
  if (o < 0) {
    const h = t <= n.tops[0] ? 0 : s - 1;
    return [h, h];
  }
  return [o, r];
}
function ut(n, t, e) {
  const s = n.tops.length;
  if (s === 0) return 0;
  if (t + e >= n.total - 2 && t > 0) return s - 1;
  const i = t + e / 3;
  for (let o = 0; o < s; o++)
    if (i < n.tops[o] + n.heights[o] + st / 2) return o;
  return s - 1;
}
function oe(n, t) {
  const e = n.tops[Math.max(0, Math.min(t, n.tops.length - 1))] ?? 0;
  return Math.max(0, e - et / 2);
}
function X(n, t, e) {
  const [s, i] = A(t, n[0], n[1]), [o, r] = A(t, n[2], n[3]);
  return {
    left: Math.min(s, o) * e,
    top: Math.min(i, r) * e,
    width: Math.abs(o - s) * e,
    height: Math.abs(r - i) * e
  };
}
function re(n) {
  const t = (n ?? "1").trim().toLowerCase();
  if (t === "fit-width" || t === "fit") return { fit: !0, zoom: 1 };
  const e = Number.parseFloat(t);
  return { fit: !1, zoom: ot(Number.isFinite(e) ? e : 1) };
}
class ae {
  constructor(t) {
    this.host = t;
  }
  fitScale() {
    const t = Math.max(...this.host.session()?.sizes.map((e) => e.widthPt) ?? [0]);
    return se(t, this.host.viewport().scroller.clientWidth);
  }
  /** Apply the `zoom` attribute to a newly opened document (`apply`: also scroll/resize the view). */
  applyInitial(t = !0) {
    const e = re(this.host.attr());
    e.fit ? (this.host.store.set({ fitWidth: !0 }), t && this.refit()) : (this.host.store.set({ fitWidth: !1, zoom: e.zoom }), t && this.host.viewport().setScale(e.zoom));
  }
  refit() {
    const t = this.fitScale(), { store: e } = this.host;
    Math.abs(t - e.state.zoom) < 5e-3 && this.host.viewport().scale === e.state.zoom || (e.set({ zoom: t, fitWidth: !0 }), this.host.viewport().setScale(t));
  }
  set(t, e = !1) {
    this.host.session() && (this.host.store.set({ zoom: t, fitWidth: e }), this.host.viewport().setScale(t));
  }
  setClamped(t) {
    this.set(ot(t));
  }
  step(t) {
    this.set(ee(this.host.store.state.zoom, t));
  }
  fitWidth() {
    this.host.session() && this.set(this.fitScale(), !0);
  }
}
class le extends HTMLElement {
  constructor() {
    super();
    a(this, "store", new qt());
    a(this, "t", kt("en"));
    a(this, "overrides", {});
    a(this, "session", null);
    a(this, "viewport");
    a(this, "zoom", new ae({
      store: this.store,
      viewport: () => this.viewport,
      session: () => this.session,
      attr: () => this.getAttribute("zoom")
    }));
    a(this, "announcer");
    a(this, "licenseNotice");
    a(this, "licenseFailure", null);
    /**
     * Host hook awaited once per opened document, before the first edit (opening a text block).
     * Resolve `true` to allow, `false` (or throw) to keep the document read-only; the editor then
     * emits `edit-blocked`. Set to `null` to disable. The editor contains no quota logic itself.
     */
    a(this, "beforeEdit", null);
    const e = this.attachShadow({ mode: "open" });
    if (typeof CSSStyleSheet < "u" && "replaceSync" in CSSStyleSheet.prototype && "adoptedStyleSheets" in e) {
      const s = new CSSStyleSheet();
      s.replaceSync(ht), e.adoptedStyleSheets = [s];
    } else
      e.append(l("style", { text: ht }));
  }
  /** The underlying `@rectopdf/sdk` editor for advanced operations (null before a document is open). */
  get editor() {
    return this.session?.editor ?? null;
  }
  /** Scroll to a page (1-based). */
  goToPage(e) {
    this.session && this.viewport.scrollToPage(Math.max(1, Math.min(e, this.session.pageCount)) - 1);
  }
  /** Set the zoom (`1` = 100%). */
  setZoom(e) {
    this.zoom.setClamped(e);
  }
  zoomIn() {
    this.zoom.step(1);
  }
  zoomOut() {
    this.zoom.step(-1);
  }
  /** Zoom so the widest page fills the viewport width. */
  fitWidth() {
    this.zoom.fitWidth();
  }
  /** Mark the document as having unsaved changes (used by editing tools). */
  markDirty() {
    this.store.set({ dirty: !0 }), this.syncUndo();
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
  /** Append CSS of a lazily loaded module to the shadow root. */
  addStyles(e) {
    const s = this.shadowRoot;
    if ("adoptedStyleSheets" in s && typeof CSSStyleSheet < "u" && "replaceSync" in CSSStyleSheet.prototype) {
      const i = new CSSStyleSheet();
      i.replaceSync(e), s.adoptedStyleSheets = [...s.adoptedStyleSheets, i];
    } else s.append(l("style", { text: e }));
  }
  announce(e) {
    this.announcer.textContent = "", setTimeout(() => this.announcer.textContent = e, 30);
  }
  emitBlocked(e) {
    this.dispatchEvent(new CustomEvent("edit-blocked", { detail: e, bubbles: !0, composed: !0 }));
  }
  emitError(e, s, i) {
    const o = e instanceof Error ? e.message : String(e), r = { error: e, code: s, message: o };
    i !== void 0 && (r.licenseKind = i), this.dispatchEvent(new CustomEvent("error", { detail: r, bubbles: !0, composed: !0 }));
  }
  /** Show (or hide) the licence banner for the last activation result. */
  renderLicenseNotice() {
    Xt(this.licenseNotice, this.t, this.licenseFailure);
  }
}
function he(n, t, e, s) {
  if (n.altKey) return null;
  const i = n.key.toLowerCase();
  if (!(n.ctrlKey || n.metaKey)) {
    if (n.shiftKey || t || !e) return null;
    const o = s.find((r) => r.shortcut === i);
    return o ? { kind: "tool", tool: o.id } : null;
  }
  return i === "s" ? { kind: "save" } : i === "f" && e ? { kind: "find" } : (i === "z" || i === "y") && e && !t ? i === "y" || n.shiftKey ? { kind: "redo" } : { kind: "undo" } : null;
}
let B = null;
class ce {
  constructor(t, e) {
    /** Remember that the user last worked in this editor (so page-level shortcuts go to it). */
    a(this, "markActive", () => {
      B = this.owner;
    });
    /** Key press inside the editor. */
    a(this, "onKey", (t) => {
      const e = t.composedPath().some((i) => i instanceof HTMLTextAreaElement || i instanceof HTMLSelectElement || i instanceof HTMLInputElement && i.type !== "file"), s = he(t, e, this.host.hasDoc(), this.host.tools());
      s && (t.preventDefault(), s.kind === "tool" ? this.host.setTool(s.tool) : s.kind === "save" ? this.host.save() : s.kind === "find" ? this.host.find() : s.kind === "redo" ? this.host.redo() : this.host.undo());
    });
    /** Key press on the page: handled when nothing has focus (body) and this editor was last used. */
    a(this, "onDocKey", (t) => {
      if (t.composedPath().includes(this.owner)) return;
      const e = document.activeElement;
      e && e !== document.body || B && B !== this.owner || !B && document.querySelectorAll("pdf-editor").length > 1 || this.onKey(t);
    });
    this.owner = t, this.host = e;
  }
}
let it = null, St;
function de() {
  return St;
}
function E() {
  if (!it) throw new Error("Recto WASM not initialized — call initPdfSdk() first");
  return it;
}
async function pe(n) {
  St = n;
  const t = $t;
  t.default && await t.default(n ? { module_or_path: n } : void 0), it = t;
}
class R extends Error {
  constructor(t, e) {
    super(t), this.cause = e, this.name = "PdfError";
  }
}
class ft extends R {
  constructor(t, e) {
    super(t, e), this.name = "PdfParseError";
  }
}
class m extends R {
  constructor(t, e) {
    super(t, e), this.name = "PdfEditError";
  }
}
class ue extends R {
  constructor(e, s) {
    super(e, s);
    /** Machine-readable failure kind. */
    a(this, "kind", "search");
    /** Alias of `kind`, matching the `code` field used by editor error events. */
    a(this, "code", "search");
    this.name = "PdfSearchError";
  }
}
const fe = /* @__PURE__ */ new Set([
  "malformed",
  "v1_format",
  "bad_signature",
  "expired",
  "wrong_domain",
  "domain_unavailable",
  "already_activated",
  "no_release_key"
]);
class G extends R {
  constructor(e, s, i) {
    super(s, i);
    /** Machine-readable rejection reason. */
    a(this, "kind");
    /** `license_<kind>`, matching the `code` field used by other typed errors. */
    a(this, "code");
    this.name = "PdfLicenseError", this.kind = e, this.code = `license_${e}`;
  }
}
function ge(n) {
  if (n instanceof G) return n;
  const t = n instanceof Error ? n.message : String(n), e = /^\s*(?:Error:\s*)?\[license:([a-z0-9_]+)\]\s*([\s\S]*)$/.exec(t);
  return e && fe.has(e[1]) ? new G(e[1], e[2].trim(), n) : new G("unknown", t, n);
}
function b(n, t = R) {
  const e = n instanceof Error ? n.message : String(n);
  throw new t(e, n);
}
class L {
  /** Do not call directly — use `PdfDocument.open()` or `PdfDocument.openWithPassword()`. */
  constructor(t) {
    this._wasm = t;
  }
  /** Parse PDF bytes and return a `PdfDocument`. */
  static open(t) {
    const { WasmDocument: e } = E();
    try {
      return new L(e.parse(t));
    } catch (s) {
      b(s, ft);
    }
  }
  /** Parse a password-protected PDF. */
  static openWithPassword(t, e) {
    const { WasmDocument: s } = E();
    try {
      const i = new TextEncoder().encode(e);
      return new L(s.parse_with_password(t, i));
    } catch (i) {
      b(i, ft);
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
    return JSON.parse(this._wasm.extract_text_spans(t)).map((s) => {
      const i = s.font_key ?? s.font_name ?? "", o = s.display_font || s.font_name || i;
      return {
        text: s.text,
        x: s.x,
        y: s.y,
        width: s.width,
        height: s.height,
        fontSize: s.font_size,
        fontName: o,
        fontKey: i,
        baseFont: s.base_font ?? s.font_name ?? i,
        displayFont: o
      };
    });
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
    const s = typeof e == "boolean" ? { caseSensitive: e } : e, i = s.caseSensitive ?? !1, o = s.ignoreDiacritics ?? !1;
    let r;
    try {
      r = JSON.parse(this._wasm.search_text_opts(t, i, o));
    } catch (h) {
      const c = h instanceof Error ? h.message : String(h);
      throw new ue(`search failed: ${c}`, h);
    }
    return r.map((h) => ({ pageIndex: h.page_index, text: h.text, bounds: h.bounds }));
  }
  /** Resolve a PDF font resource key (e.g. `"F1"`) to the actual font name. */
  resolveFontName(t, e) {
    return this._wasm.resolve_font_name(t, e);
  }
  /** Names of distinct fonts used in the PDF without an embedded font program. */
  unembeddedFontNames() {
    return JSON.parse(this._wasm.unembedded_font_names());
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
function me(n) {
  let t = "";
  for (let e = 0; e < n.length; e += 3) {
    const s = n[e], i = e + 1 < n.length ? n[e + 1] : void 0, o = e + 2 < n.length ? n[e + 2] : void 0;
    t += N[s >> 2], t += N[(s & 3) << 4 | (i === void 0 ? 0 : i >> 4)], t += i === void 0 ? "=" : N[(i & 15) << 2 | (o === void 0 ? 0 : o >> 6)], t += o === void 0 ? "=" : N[o & 63];
  }
  return t;
}
function Z(n) {
  return typeof n == "string" ? n : me(n);
}
function be(n) {
  const { rect: t } = n;
  if (!Array.isArray(t) || t.length !== 4 || t.some((s) => typeof s != "number" || Number.isNaN(s)))
    throw new Error("SignOptions.rect must be [x1, y1, x2, y2] (numbers)");
  const e = [`"rect":[${t.join(",")}]`];
  return n.fieldName !== void 0 && e.push(`"field_name":${JSON.stringify(n.fieldName)}`), n.pageIndex !== void 0 && e.push(`"page_index":${n.pageIndex}`), n.reason !== void 0 && e.push(`"reason":${JSON.stringify(n.reason)}`), n.location !== void 0 && e.push(`"location":${JSON.stringify(n.location)}`), n.contactInfo !== void 0 && e.push(`"contact_info":${JSON.stringify(n.contactInfo)}`), n.ltv !== void 0 && e.push(`"ltv":${n.ltv}`), n.ltvCrls?.length && e.push(`"ltv_crls":[${n.ltvCrls.map((s) => JSON.stringify(Z(s))).join(",")}]`), n.ltvOcsps?.length && e.push(`"ltv_ocsps":[${n.ltvOcsps.map((s) => JSON.stringify(Z(s))).join(",")}]`), n.chainCerts?.length && e.push(`"chain_certs":[${n.chainCerts.map((s) => JSON.stringify(Z(s))).join(",")}]`), n.tsaUrl !== void 0 && e.push(`"tsa_url":${JSON.stringify(n.tsaUrl)}`), n.padesLevel !== void 0 && e.push(`"pades_level":${JSON.stringify(n.padesLevel)}`), `{${e.join(",")}}`;
}
const U = "signing APIs unavailable: build Recto with `--features wasm-render-no-js,signatures` (or wasm,signatures)";
class C {
  constructor(t) {
    this._wasm = t;
  }
  /** Open a PDF for editing. */
  static open(t) {
    const { WasmEditor: e } = E();
    try {
      return new C(e.open(t));
    } catch (s) {
      b(s, m);
    }
  }
  /** Open a password-protected PDF for editing. */
  static openWithPassword(t, e) {
    const { WasmEditor: s } = E();
    try {
      return new C(s.open_with_password(t, e));
    } catch (i) {
      b(i, m);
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
    return new L(this._wasm.borrow_doc());
  }
  /**
   * Return a document that reflects every committed edit without serialising.
   * Cheaper than `save()` + `PdfDocument.open()` for render-after-edit.
   */
  committedDocument() {
    return new L(this._wasm.make_committed_doc());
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
      b(e, m);
    }
  }
  /** Save and return updated PDF bytes. */
  save() {
    try {
      return this._wasm.save();
    } catch (t) {
      b(t, m);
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
      b(s, m);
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
  addTextBox(t, e, s, i, o, r, h = {}) {
    const { fontName: c = "Helvetica", fontSize: d = 12, color: p = [0, 0, 0], align: u = 0 } = h;
    this._wasm.add_text_box(
      t,
      e,
      s,
      i,
      o,
      r,
      c,
      d,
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
  // ── Markup annotations (editor UI) ───────────────────────────────────────
  get ui() {
    return this._wasm;
  }
  /**
   * Add an annotation as one undo step and return its id. `coords`: quad points (8 per quad) for
   * highlight/underline/strikeout, `[x1,y1,x2,y2]` for square/circle, x,y pairs for ink, `[x,y]`
   * (top-left of the icon) for a note. The annotation carries an appearance stream, so
   * `renderPage` draws it. Requires a Pro licence.
   */
  addMarkup(t, e, s, i = {}) {
    const [o, r, h] = i.color ?? (e === "highlight" ? [1, 0.92, 0.2] : [0.9, 0.1, 0.1]);
    try {
      return this.ui.annot_add(t, e, new Float64Array(s), o, r, h, i.opacity ?? 1, i.width ?? 2, i.contents ?? "");
    } catch (c) {
      b(c, m);
    }
  }
  /** Annotations of a page, including edits not yet saved. */
  listMarkup(t) {
    try {
      return JSON.parse(this.ui.annot_list(t));
    } catch (e) {
      b(e, m);
    }
  }
  /** Change colour, opacity, text, position or size of an annotation (one undo step). */
  updateMarkup(t, e) {
    try {
      this.ui.annot_update(
        t,
        new Float64Array(e.color ?? []),
        e.opacity ?? -1,
        e.contents,
        new Float64Array(e.translate ?? []),
        new Float64Array(e.rect ?? [])
      );
    } catch (s) {
      b(s, m);
    }
  }
  /** Delete an annotation (one undo step). */
  deleteMarkup(t, e) {
    try {
      this.ui.annot_delete(t, e);
    } catch (s) {
      b(s, m);
    }
  }
  /** Form fields with their current values (pending edits included), page and radio buttons. */
  listFormFields() {
    try {
      return JSON.parse(this.ui.form_list()).map((t) => ({
        id: t.id,
        name: t.name,
        fullName: t.full_name,
        fieldType: t.field_type,
        value: t.value,
        checked: t.checked,
        readonly: t.readonly,
        required: t.required,
        rect: t.rect,
        options: t.options,
        multiline: t.multiline,
        maxLen: t.max_len,
        page: t.page,
        kids: t.kids
      }));
    } catch (t) {
      b(t, m);
    }
  }
  /** Set a field by id as one undo step (text value, `true`/`false`, option, or radio state / `Off`). */
  setFormValue(t, e) {
    try {
      this.ui.form_set(t, e);
    } catch (s) {
      b(s, m);
    }
  }
  // ── Drawing ───────────────────────────────────────────────────────────────
  /** Draw a single line of text. `color` is RGB 0.0–1.0. */
  drawText(t, e, s, i, o, r, h = [0, 0, 0]) {
    this._wasm.draw_text(t, e, s, i, o, r, ...h);
  }
  /** Draw a straight line. */
  drawLine(t, e, s, i, o, r = {}) {
    const { color: h = [0, 0, 0], lineWidth: c = 1 } = r;
    this._wasm.draw_line(t, e, s, i, o, ...h, c);
  }
  /** Draw a filled rectangle. `color` is RGB 0.0–1.0. */
  drawFilledRect(t, e, s, i, o, r = [0, 0, 0]) {
    this._wasm.draw_filled_rect(t, e, s, i, o, ...r);
  }
  /** Draw a stroked (outline) rectangle. */
  drawStrokedRect(t, e, s, i, o, r = {}) {
    const { color: h = [0, 0, 0], lineWidth: c = 1 } = r;
    this._wasm.draw_stroked_rect(t, e, s, i, o, ...h, c);
  }
  /**
   * Draw an ellipse. Pass negative fill or stroke RGB values to skip that paint.
   * Colors are 0.0–1.0.
   */
  drawEllipse(t, e, s, i, o, r = null, h = null, c = 1) {
    const [d, p, u] = r ?? [-1, -1, -1], [g, f, S] = h ?? [-1, -1, -1];
    this._wasm.draw_ellipse(t, e, s, i, o, d, p, u, g, f, S, c);
  }
  /** Place a JPEG image on a page. `pixelWidth`/`pixelHeight` are the JPEG dimensions. */
  placeJpeg(t, e, s, i, o, r, h, c) {
    this._wasm.place_jpeg(t, e, s, i, o, r, h, c);
  }
  /** Place a raw RGB image. `pixels` is row-major RGB bytes (3 bytes/pixel). */
  placeRgbImage(t, e, s, i, o, r, h, c) {
    this._wasm.place_rgb_image(t, e, s, i, o, r, h, c);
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
      const r = be(s);
      if (i) {
        if (typeof o.sign_pdf_with_options_and_transport != "function")
          throw new m(U);
        return o.sign_pdf_with_options_and_transport(t, e, r, i);
      }
      if (typeof o.sign_pdf_with_options != "function")
        throw new m(U);
      return o.sign_pdf_with_options(t, e, r);
    } catch (r) {
      b(r, m);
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
          throw new m(U);
        s = e.verify_signatures_with_transport(t);
      } else {
        if (typeof e.verify_signatures != "function")
          throw new m(U);
        s = e.verify_signatures();
      }
      return JSON.parse(s);
    } catch (s) {
      b(s, m);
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
      displayFont: s.display_font ?? s.font_name,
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
      const { width: i, height: o, x: r, y: h } = s, c = s.rgba_bytes();
      return { imageData: new ImageData(new Uint8ClampedArray(c), i, o), widthPx: i, heightPx: o, x: r, y: h };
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
class ye extends Error {
  constructor() {
    super("render cancelled"), this.name = "RenderCancelledError";
  }
}
class rt {
  constructor(t) {
    a(this, "seq", 0);
    a(this, "pending", /* @__PURE__ */ new Map());
    a(this, "worker");
    a(this, "_broken", null);
    a(this, "wasmUrl");
    this.worker = t, t.onmessage = (e) => this.onMessage(e.data), t.onerror = (e) => this.fail(new Error(ve(e))), t.onmessageerror = () => this.fail(new Error("render worker message error"));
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
          "" + new URL("render-worker-Dz9zblsJ.js", import.meta.url).href,
          import.meta.url
        ), { type: "module" });
      }
      const s = new rt(e), i = t.wasmUrl ?? de();
      return s.wasmUrl = i ? xe(i) : void 0, s;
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
    return { promise: this.request({ type: "render", page: t, scale: e }, void 0, s).then((o) => {
      if (o.type === "cancelled") throw new ye();
      if (o.type !== "rendered") throw new Error("unexpected render worker response");
      return { width: o.width, height: o.height, data: new Uint8ClampedArray(o.buffer) };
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
    return this._broken ? Promise.reject(this._broken) : this.worker ? new Promise((i, o) => {
      this.pending.set(s, { resolve: i, reject: o });
      try {
        this.worker.postMessage({ ...t, id: s }, e);
      } catch (r) {
        this.pending.delete(s), this.fail(r instanceof Error ? r : new Error(String(r))), o(r);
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
function ve(n) {
  const t = n;
  return t?.message ? `render worker error: ${t.message}` : "render worker failed to start";
}
function xe(n) {
  try {
    const t = typeof document < "u" ? document.baseURI : void 0;
    return new URL(n, t).href;
  } catch {
    return n;
  }
}
function we(n, t = Math.floor(Date.now() / 1e3)) {
  try {
    E().activate_license(n, t);
  } catch (e) {
    throw ge(e);
  }
}
function _e() {
  return E().current_license_tier();
}
function ke(n) {
  return E().is_pdf_encrypted(n);
}
function Ee() {
  return JSON.parse(E().available_fonts());
}
function gt(n, t) {
  E().register_font(n, t);
}
class at extends Error {
  constructor() {
    super("PDF requires a password"), this.name = "PasswordRequiredError";
  }
}
class I extends Error {
  constructor() {
    super("Incorrect PDF password"), this.name = "PasswordIncorrectError";
  }
}
let O = null;
function Se(n) {
  return O || (O = pe(n).catch((t) => {
    throw O = null, t;
  })), O;
}
function Te(n) {
  try {
    return we(n), null;
  } catch (t) {
    const e = t?.kind;
    return { message: t instanceof Error ? t.message : String(t), kind: typeof e == "string" ? e : "unknown" };
  }
}
function Ce(n) {
  const t = new TextDecoder("latin1").decode(n.subarray(0, 1024)), e = /%PDF-(\d+\.\d+)/.exec(t);
  return e ? e[1] : "?";
}
function Pe(n) {
  return typeof ImageData > "u" || n instanceof ImageData ? n : new ImageData(n.data, n.width, n.height);
}
class Fe {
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
      return Gt(i.box, i.rotate);
    });
  }
  get pageCount() {
    return this.sizes.length;
  }
  /** Names of fonts used without embedded programs, for host-provided fallbacks. */
  unembeddedFontNames() {
    return this.doc.unembeddedFontNames();
  }
  get pdfVersion() {
    return Ce(this.bytes);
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
    const e = t ? t() : rt.spawn();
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
    return !s || s.broken ? Promise.resolve(this.render(t, e)) : s.render(t, e).promise.then(Pe).catch((i) => {
      if (s.broken || this.worker !== s)
        return this.dropWorker(s), this.render(t, e);
      throw i;
    });
  }
  /** Full-text search across pages. */
  search(t, e = !1) {
    return this.doc.search(t, { caseSensitive: !1, ignoreDiacritics: e });
  }
  /** Word spans of a page (committed state), in PDF user space. */
  textSpans(t) {
    return this.doc.extractTextSpans(t);
  }
  /** Read-only facts shown in the Document panel. */
  info() {
    return { pageCount: this.pageCount, version: this.pdfVersion, encrypted: this.encrypted, signatures: this.verifySignatures() };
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
    return Ae(this.committedBytes(), t, this.pageCount);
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
function Me(n) {
  try {
    return ke(n);
  } catch {
    return !1;
  }
}
function Tt(n, t) {
  const e = Me(n);
  try {
    const s = e && t !== void 0 ? C.openWithPassword(n, t) : C.open(n);
    try {
      return new Fe(s, n, e);
    } catch (i) {
      try {
        s.free();
      } catch {
      }
      throw i;
    }
  } catch (s) {
    throw e ? t === void 0 ? new at() : new I() : s;
  }
}
const mt = ["Helvetica", "Times-Roman", "Courier"];
function De() {
  try {
    const n = Ee();
    return n.length ? n : [...mt];
  } catch {
    return [...mt];
  }
}
function Ae(n, t, e) {
  const s = [...new Set(t)].filter((o) => o >= 0 && o < e).sort((o, r) => o - r);
  if (s.length === 0) throw new Error("No pages selected");
  const i = C.open(n);
  try {
    if (s[s.length - 1] - s[0] + 1 === s.length) return i.extractPages(s[0], s[s.length - 1] + 1);
    const o = new Set(s);
    for (let r = e - 1; r >= 0; r--) o.has(r) || i.deletePage(r);
    return i.save();
  } finally {
    i.free();
  }
}
function ze(n, t) {
  let e = null;
  try {
    e = C.open(n);
    const s = { rect: t.rect ?? [0, 0, 0, 0], pageIndex: t.pageIndex, fieldName: "Signature1" };
    return t.reason && (s.reason = t.reason), t.location && (s.location = t.location), e.signPdf(t.key, t.cert, s);
  } finally {
    t.key.fill(0), t.cert.fill(0), e?.free();
  }
}
function Ct() {
  try {
    const n = _e();
    return n === "Pro" || n === "Enterprise" ? n : "Free";
  } catch {
    return "Free";
  }
}
async function Le(n) {
  const t = await fetch(n);
  if (!t.ok) throw new Error(`HTTP ${t.status} while fetching ${n}`);
  return new Uint8Array(await t.arrayBuffer());
}
function Ie(n) {
  try {
    const e = new URL(n, typeof location < "u" ? location.href : "http://localhost/").pathname.split("/").filter(Boolean).pop() ?? "";
    return decodeURIComponent(e);
  } catch {
    return "";
  }
}
function nt(n) {
  return typeof n.arrayBuffer == "function" ? n.arrayBuffer().then((t) => new Uint8Array(t)) : new Promise((t, e) => {
    const s = new FileReader();
    s.onload = () => t(new Uint8Array(s.result)), s.onerror = () => e(s.error), s.readAsArrayBuffer(n);
  });
}
function bt(n, t, e) {
  const s = new Blob([n], { type: "application/pdf" }), i = URL.createObjectURL(s), o = l("a", { attrs: { href: i, download: t, hidden: !0 } });
  e.append(o), o.click(), o.remove(), setTimeout(() => URL.revokeObjectURL(i), 1e4);
}
const Re = {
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
  annotate: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  forms: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h5"/>',
  redact: '<rect x="3" y="9" width="18" height="6" fill="currentColor"/><path d="M6 5h12M6 19h12"/>',
  sign: '<path d="M4 20h16"/><path d="M5 16c3 0 3-8 6-8s0 8 3 8 2-4 5-4"/>'
}, Pt = { ...Re };
function lt(n, t) {
  Pt[n] = t;
}
function y(n, t = 18, e = 1.8) {
  const s = Pt[n] ?? "";
  return `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`;
}
function Be(n, t) {
  return l(
    "div",
    { class: "pdfe-state", attrs: { "data-testid": "empty-state" } },
    l("div", { class: "pdfe-state-icon", html: y("open", 28) }),
    l("h2", { text: n("emptyTitle") }),
    l("p", { text: n("emptyHint") }),
    l("button", { class: "pdfe-btn pdfe-btn-primary", text: n("open"), attrs: { type: "button" }, on: { click: t } })
  );
}
function Ne(n) {
  return l("div", { class: "pdfe-state", attrs: { "data-testid": "loading-state", role: "status", "aria-busy": "true" } }, l("p", { text: n("loading") }));
}
function Ue(n, t, e) {
  return l(
    "div",
    { class: "pdfe-state is-error", attrs: { "data-testid": "error-state", role: "alert" } },
    l("h2", { text: n("errorTitle") }),
    l("p", { text: t }),
    l("button", { class: "pdfe-btn pdfe-btn-ghost", text: n("open"), attrs: { type: "button" }, on: { click: e } })
  );
}
function Oe(n, t, e) {
  const s = l("input", {
    attrs: { type: "password", id: "pdfe-pw", autocomplete: "off", "aria-describedby": "pdfe-pw-err pdfe-pw-hint", required: !0 }
  }), i = l("p", { class: "pdfe-err", attrs: { id: "pdfe-pw-err", role: "alert" } });
  i.hidden = !0;
  const o = l("button", {
    class: "pdfe-btn pdfe-btn-ghost",
    text: n("cancel"),
    attrs: { type: "button", "data-action": "cancel" },
    on: { click: e }
  }), r = l("button", { class: "pdfe-btn pdfe-btn-primary", text: n("submit"), attrs: { type: "submit" } }), h = l(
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
            const u = [s, o, r], g = u.indexOf(h.getRootNode().activeElement), f = u[(g + (p.shiftKey ? u.length - 1 : 1)) % u.length];
            p.preventDefault(), f.focus();
          }
        }
      }
    },
    l("h2", { text: n("passwordTitle"), attrs: { id: "pdfe-pw-title" } }),
    l("p", { text: n("passwordHint"), attrs: { id: "pdfe-pw-hint" } }),
    l("label", { class: "pdfe-field" }, n("passwordLabel"), s),
    i,
    l("div", { class: "pdfe-dialog-actions" }, o, r)
  );
  return {
    el: l("div", { class: "pdfe-modal" }, h),
    setError(d) {
      i.hidden = !d, i.textContent = d ?? "", s.setAttribute("aria-invalid", d ? "true" : "false"), d && s.select();
    },
    focus() {
      s.focus();
    }
  };
}
function He(n, t, e, s) {
  wt(n), e.kind === "empty" ? n.append(Be(t, s)) : e.kind === "loading" ? n.append(Ne(t)) : e.kind === "error" && n.append(Ue(t, e.message, s));
}
function Ke(n) {
  let t = null;
  const e = () => {
    t?.el.remove(), t = null;
  };
  return { promise: new Promise((i, o) => {
    const r = Oe(
      n.t,
      (h) => {
        if (n.isStale()) return e();
        try {
          const c = Tt(n.bytes, h);
          e(), Promise.resolve(n.onOpened(c)).then(i, o);
        } catch (c) {
          c instanceof I || c instanceof at ? (r.setError(n.t("passwordWrong")), n.onWrong(c)) : (e(), n.onFatal(c), o(c));
        }
      },
      () => {
        e(), o(new Error("Password entry cancelled"));
      }
    );
    t = r, n.host.append(r.el), n.wrong && (r.setError(n.t("passwordWrong")), n.onWrong(new I())), r.focus();
  }), dispose: e };
}
const Y = /* @__PURE__ */ new Map(), Q = /* @__PURE__ */ new Map();
function Ft(n) {
  return n.replace(/^[A-Z]{6}\+/, "");
}
function $e(n) {
  const t = Ft(n).replace(/[,_]/g, "-"), e = /italic|oblique/i.test(t), s = /bold|black|heavy|demi/i.test(t);
  return { family: t.replace(/[- ]?(bold|black|heavy|demi|italic|oblique|regular|medium|light).*$/i, "").replace(/[^a-z\d]/gi, "").toLowerCase(), style: s ? e ? "boldItalic" : "bold" : e ? "italic" : "regular" };
}
async function We(n) {
  let t = Y.get(n);
  return t || (t = fetch(n).then(async (e) => {
    if (!e.ok) throw new Error(`Font manifest request failed: HTTP ${e.status}`);
    return await e.json();
  }), Y.set(n, t), t.catch(() => Y.delete(n))), t;
}
async function qe(n) {
  let t = Q.get(n);
  return t || (t = fetch(n).then(async (e) => {
    if (!e.ok) throw new Error(`Font request failed: HTTP ${e.status}`);
    return new Uint8Array(await e.arrayBuffer());
  }), Q.set(n, t), t.catch(() => Q.delete(n))), t;
}
async function je(n, t) {
  if (!n.length) return [];
  const e = new URL(`${t.replace(/\/+$/, "")}/`, document.baseURI), s = new URL("manifest.json", e).href, i = await We(s), o = [];
  for (const r of n) {
    const { family: h, style: c } = $e(r), d = i.families.find(
      (u) => u.aliases.some((g) => g.replace(/[^a-z\d]/gi, "").toLowerCase() === h)
    );
    if (!d) continue;
    const p = d.variants[c] ?? d.variants.regular;
    if (p)
      try {
        const u = await qe(new URL(p, e).href);
        gt(r, u);
        const g = Ft(r);
        g !== r && gt(g, u);
      } catch (u) {
        console.warn(`[recto] fallback font "${r}" could not be loaded`, u), o.push(r);
      }
  }
  return o;
}
class Xe {
  constructor(t) {
    a(this, "licenseApplied", null);
    a(this, "dialog", null);
    this.host = t;
  }
  async run(t, e, s, i) {
    let o, r = s ?? "";
    try {
      typeof t == "string" ? (o = await Le(t), r = r || Ie(t)) : o = t instanceof Uint8Array ? t : new Uint8Array(t);
    } catch (h) {
      throw i === this.host.loadId() && this.host.fail(h, "fetch"), h;
    }
    i === this.host.loadId() && await this.openBytes(o, r, e, i);
  }
  async openBytes(t, e, s, i) {
    const { host: o } = this;
    try {
      o.busy().relabel("open", o.t()("loaderEngine")), await Se(o.attr("wasm-url") ?? void 0), o.busy().relabel("open", o.t()("loaderOpening")), await new Promise((c) => setTimeout(c, 0));
    } catch (c) {
      throw i === o.loadId() && o.fail(c, "engine"), c;
    }
    if (i !== o.loadId()) return;
    const r = o.attr("license-key");
    if (r && r !== this.licenseApplied) {
      this.licenseApplied = r;
      const c = Te(r);
      o.onLicense(c ? c.kind : null), c && o.emitError(new Error(c.message), "license", c.kind);
    }
    let h;
    try {
      h = Tt(t, s);
    } catch (c) {
      if (c instanceof at || c instanceof I)
        return this.askPassword(t, e, i, c instanceof I);
      throw o.fail(c, "parse"), c;
    }
    await this.installWithFallbackFonts(h, e, i);
  }
  async installWithFallbackFonts(t, e, s) {
    const { host: i } = this, o = i.attr("font-assets-url");
    if (o)
      try {
        const r = await je(t.unembeddedFontNames(), o);
        r.length && i.emitError(new Error(`Could not load fallback fonts: ${r.join(", ")}`), "fetch");
      } catch (r) {
        i.emitError(r, "fetch");
      }
    if (s !== i.loadId()) {
      t.free();
      return;
    }
    i.install(t, e);
  }
  askPassword(t, e, s, i) {
    const { host: o } = this;
    o.busy().end("open"), o.store.set({ loading: !1 }), o.setStage(o.hasSession() ? { kind: "none" } : { kind: "empty" }), this.dialog?.dispose();
    const r = Ke({
      t: o.t(),
      host: o.root(),
      bytes: t,
      wrong: i,
      isStale: () => s !== o.loadId(),
      onOpened: (h) => this.installWithFallbackFonts(h, e, s),
      onFatal: (h) => o.fail(h, "parse"),
      onWrong: (h) => o.emitError(h, "password")
    });
    return this.dialog = r, r.promise;
  }
  dispose() {
    this.dialog?.dispose(), this.dialog = null;
  }
}
const Mt = {
  annotate: () => import("./annot-C6kCvC3E.js"),
  forms: () => import("./forms-P9TB-CuC.js"),
  redact: () => import("./redact-B9oJmUHN.js")
};
function Ve(n) {
  return n in Mt;
}
class Je {
  constructor(t, e, s, i = {}) {
    a(this, "features", /* @__PURE__ */ new Map());
    a(this, "pending", /* @__PURE__ */ new Map());
    a(this, "active", null);
    this.host = t, this.mount = e, this.loadingLabel = s, this.override = i;
  }
  /** Switch to `tool` (any id); loads its module when it is a lazy tool. */
  async select(t) {
    const e = this.active;
    if (this.active = Ve(t) ? t : null, e && e !== this.active && this.features.get(e)?.setActive(!1), !this.active) return;
    const s = this.active, i = await this.load(s);
    !i || this.active !== s || i.setActive(!0);
  }
  get activeId() {
    return this.active;
  }
  get(t) {
    return this.features.get(t);
  }
  load(t) {
    const e = this.features.get(t);
    if (e) return Promise.resolve(e);
    let s = this.pending.get(t);
    return s || (this.host.busy.begin(`feature-${t}`, this.loadingLabel()), s = (this.override[t] ?? Mt[t])().then((o) => {
      const r = o.create(this.host);
      return this.features.set(t, r), this.mount(t, r.panel), r.documentChanged(), r;
    }).catch((o) => (this.host.onError(o), null)).finally(() => {
      this.pending.delete(t), this.host.busy.end(`feature-${t}`);
    }), this.pending.set(t, s)), s;
  }
  documentChanged() {
    for (const t of this.features.values()) t.documentChanged();
  }
  scaleChanged() {
    for (const t of this.features.values()) t.scaleChanged();
  }
  historyChanged() {
    for (const t of this.features.values()) t.historyChanged();
  }
  flush() {
    for (const t of this.features.values()) t.flush();
  }
  /** Give the active module the first chance to handle undo/redo. */
  history(t) {
    return !!this.active && !!this.features.get(this.active)?.history(t);
  }
  dispose() {
    for (const t of this.features.values()) t.dispose();
    this.features.clear(), this.active = null;
  }
}
function Ge(n) {
  return {
    lang: n.attr("lang") ?? "en",
    get overrides() {
      return n.overrides();
    },
    root: n.root,
    viewport: n.viewport,
    session: n.session,
    tier: () => Ct(),
    announce: n.announce,
    changed: n.changed,
    touched: n.touched,
    setTool: n.setTool,
    flushText: n.flushText,
    currentMatch: () => {
      const t = n.currentMatch();
      return t ? { page: t.pageIndex, bounds: t.bounds } : null;
    },
    replaceDocument: n.replace,
    busy: n.busy,
    onError: n.onError,
    addStyles: n.addStyles
  };
}
class Ze {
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
class Ye {
  constructor(t) {
    this.host = t;
  }
  /** Enter in the search box: start a new search or step through the matches. */
  find(t, e) {
    const { search: s, store: i } = this.host, o = this.host.session();
    if (!(!o || !t)) {
      try {
        t !== s.query ? s.start(t, (r) => o.search(r, !i.state.matchAccents)) : s.step(e);
      } catch (r) {
        s.clear(), this.host.viewport().setHits([], -1), i.set({ query: t, matchIndex: -1, matchCount: 0, searchFailed: !0 }), this.host.onError(r);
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
    const { search: t, store: e } = this.host, { matches: s, index: i, query: o } = t, r = this.host.viewport();
    r.setHits(s, i), e.set({ query: o, matchIndex: i, matchCount: s.length, searchFailed: !1 });
    const h = t.current();
    h && r.scrollToRect(h.pageIndex, h.bounds);
  }
}
function Qe(n, t, e) {
  const s = (i) => Array.from(i.dataTransfer?.types ?? []).includes("Files");
  n.addEventListener("dragenter", (i) => {
    s(i) && (i.preventDefault(), t.hidden = !1);
  }), n.addEventListener("dragover", (i) => {
    s(i) && (i.preventDefault(), i.dataTransfer && (i.dataTransfer.dropEffect = "copy"), t.hidden = !1);
  }), n.addEventListener("dragleave", (i) => {
    n.contains(i.relatedTarget) || (t.hidden = !0);
  }), n.addEventListener("drop", (i) => {
    i.preventDefault(), t.hidden = !0;
    const o = Array.from(i.dataTransfer?.files ?? []), r = o.find((h) => h.type === "application/pdf" || /\.pdf$/i.test(h.name)) ?? o[0];
    r && e(r);
  });
}
class ts {
  constructor(t) {
    a(this, "el");
    a(this, "label", l("span", { class: "pdfe-busy-label" }));
    a(this, "cancelBtn");
    this.cancelBtn = l("button", { class: "pdfe-btn pdfe-btn-ghost pdfe-busy-cancel", text: t("cancel"), attrs: { type: "button", "data-action": "busy-cancel" } }), this.cancelBtn.hidden = !0, this.el = l(
      "div",
      { class: "pdfe-busy", attrs: { role: "status", "aria-live": "polite", "data-testid": "busy" } },
      l("span", { class: "pdfe-spinner", attrs: { "aria-hidden": "true" } }),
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
class es {
  constructor(t, e) {
    a(this, "el");
    a(this, "pageEl");
    a(this, "zoomEl");
    a(this, "dirtyEl");
    a(this, "fitBtn");
    a(this, "zin");
    a(this, "zout");
    this.t = t, this.pageEl = l("span", { class: "pdfe-pageind", attrs: { "data-testid": "page-indicator" } }), this.zout = l("button", {
      class: "pdfe-zbtn",
      html: y("minus", 14, 2),
      attrs: { type: "button", "aria-label": t("zoomOut"), title: t("zoomOut") },
      on: { click: e.onZoomOut }
    }), this.zoomEl = l("span", { class: "pdfe-zoom", attrs: { "data-testid": "zoom-level", role: "status", "aria-label": t("zoomLevel") } }), this.zin = l("button", {
      class: "pdfe-zbtn",
      html: y("plus", 14, 2),
      attrs: { type: "button", "aria-label": t("zoomIn"), title: t("zoomIn") },
      on: { click: e.onZoomIn }
    }), this.fitBtn = l("button", {
      class: "pdfe-link",
      text: t("fitWidth"),
      attrs: { type: "button", "data-testid": "fit-width" },
      on: { click: e.onFitWidth }
    }), this.dirtyEl = l(
      "span",
      { class: "pdfe-dirty", attrs: { "data-testid": "dirty-indicator" } },
      l("span", { class: "pdfe-dot", attrs: { "aria-hidden": "true" } }),
      t("unsaved")
    ), this.el = l(
      "div",
      { class: "pdfe-footer" },
      this.pageEl,
      l("div", { class: "pdfe-zoomctl" }, this.zout, this.zoomEl, this.zin, this.fitBtn),
      l("div", { class: "pdfe-spacer" }),
      this.dirtyEl,
      l("span", { class: "pdfe-privacy", text: t("privacy") })
    );
  }
  update(t) {
    this.pageEl.textContent = t.hasDoc ? this.t("pageOf", { n: t.currentPage + 1, total: t.pageCount }) : "", this.zoomEl.textContent = ie(t.zoom), this.dirtyEl.hidden = !t.dirty, this.fitBtn.setAttribute("aria-pressed", String(t.fitWidth));
    for (const e of [this.zin, this.zout, this.fitBtn]) e.disabled = !t.hasDoc;
  }
}
const Dt = 1, At = 400;
function ss(n) {
  const t = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(n.trim());
  return t ? [parseInt(t[1], 16) / 255, parseInt(t[2], 16) / 255, parseInt(t[3], 16) / 255] : null;
}
function is(n) {
  return n ? "#" + n.map((t) => Math.round(Math.min(1, Math.max(0, t)) * 255).toString(16).padStart(2, "0")).join("") : "#000000";
}
function zt(n, t) {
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
      return !Number.isFinite(t.size) || t.size < Dt || t.size > At ? !1 : (n.textEditSetSize(t.size), !0);
    case "color": {
      const e = ss(t.hex);
      return e ? (n.textEditApplyColor(...e), !0) : !1;
    }
    case "align":
      return n.textEditSetAlign(t.align), !0;
  }
}
lt("alignLeft", '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>');
lt("alignCenter", '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>');
lt("alignRight", '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>');
const ns = [
  { align: "left", icon: "alignLeft", label: "alignLeft" },
  { align: "center", icon: "alignCenter", label: "alignCenter" },
  { align: "right", icon: "alignRight", label: "alignRight" }
], yt = [
  { id: "bold", glyph: "B", label: "fmtBold", key: "B" },
  { id: "italic", glyph: "I", label: "fmtItalic", key: "I" },
  { id: "underline", glyph: "U", label: "fmtUnderline", key: "U" },
  { id: "strike", glyph: "S", label: "fmtStrike", key: "" }
];
class os {
  constructor(t, e, s) {
    a(this, "el");
    a(this, "toggles", /* @__PURE__ */ new Map());
    a(this, "aligns", /* @__PURE__ */ new Map());
    a(this, "font");
    a(this, "size");
    a(this, "color");
    a(this, "originalOpt");
    this.t = t, this.onFormat = s, this.originalOpt = l("option", { text: t("fmtFontOriginal"), attrs: { value: "" } }), this.font = l(
      "select",
      {
        class: "pdfe-fmt-select",
        attrs: { "aria-label": t("fmtFont"), "data-testid": "fmt-font" },
        on: { change: () => this.onFormat({ type: "font", family: this.font.value }) }
      },
      this.originalOpt,
      ...e.map((r) => l("option", { text: r, attrs: { value: r } }))
    ), this.size = l("input", {
      class: "pdfe-fmt-size",
      attrs: { type: "number", min: Dt, max: At, step: 0.5, "aria-label": t("fmtSize"), "data-testid": "fmt-size" },
      on: {
        change: () => this.onFormat({ type: "size", size: this.size.valueAsNumber }),
        keydown: (r) => {
          r.key === "Enter" && (r.preventDefault(), r.stopPropagation(), this.onFormat({ type: "size", size: this.size.valueAsNumber }));
        }
      }
    }), this.color = l("input", {
      class: "pdfe-fmt-color",
      attrs: { type: "color", value: "#000000", "aria-label": t("fmtColor"), "data-testid": "fmt-color" },
      on: { change: () => this.onFormat({ type: "color", hex: this.color.value }) }
    });
    const i = l("div", { class: "pdfe-fmt-group", attrs: { role: "group", "aria-label": t("fmtStyle") } });
    for (const r of yt) {
      const h = t(r.label), c = l("button", {
        class: `pdfe-fmt-btn pdfe-fmt-${r.id}`,
        text: r.glyph,
        attrs: {
          type: "button",
          "aria-pressed": "false",
          "aria-label": h,
          title: r.key ? `${h} (Ctrl+${r.key})` : h,
          "data-fmt": r.id
        },
        on: { click: () => this.onFormat({ type: r.id }) }
      });
      this.toggles.set(r.id, c), i.append(c);
    }
    const o = l("div", { class: "pdfe-fmt-group", attrs: { role: "group", "aria-label": t("fmtAlign") } });
    for (const r of ns) {
      const h = t(r.label), c = l("button", {
        class: "pdfe-fmt-btn",
        html: y(r.icon, 16),
        attrs: { type: "button", "aria-pressed": "false", "aria-label": h, title: h, "data-align": r.align },
        on: { click: () => this.onFormat({ type: "align", align: r.align }) }
      });
      this.aligns.set(r.align, c), o.append(c);
    }
    this.el = l(
      "div",
      { class: "pdfe-fmt", attrs: { role: "group", "aria-label": t("textFormat"), "data-testid": "format-bar" } },
      this.font,
      l("div", { class: "pdfe-fmt-row" }, this.size, this.color),
      l("div", { class: "pdfe-fmt-row" }, i, o)
    ), this.setStyle(null);
  }
  /** Replace the font list (families the engine can render); keeps the "original font" entry first. */
  setFonts(t) {
    const e = this.font.value;
    this.font.replaceChildren(this.originalOpt, ...t.map((s) => l("option", { text: s, attrs: { value: s } }))), this.font.value = e;
  }
  /**
   * Mirror the engine's active style; `null` = no block open (controls disabled).
   * `originalFamily` names the block's own font (`Arial`), shown as "Arial
   * (original)" so it is not confused with the bundled `Arial` substitute the
   * list also offers; empty keeps the generic "Original font" label.
   */
  setStyle(t, e = "") {
    const s = this.el.querySelectorAll("button, select, input");
    for (const o of s) o.disabled = t === null;
    const i = t ? e.trim() : "";
    if (this.originalOpt.textContent = i ? this.t("fmtFontOriginalNamed", { name: i }) : this.t("fmtFontOriginal"), !!t) {
      for (const o of yt) this.toggles.get(o.id)?.setAttribute("aria-pressed", String(t[o.id] === !0));
      for (const [o, r] of this.aligns) r.setAttribute("aria-pressed", String(t.align === o));
      this.font.value = t.font ?? "", this.font.value !== (t.font ?? "") && (this.font.value = ""), this.size.value = t.size === null ? "" : String(Math.round(t.size * 10) / 10), this.color.value = is(t.color);
    }
  }
}
class rs {
  constructor(t, e) {
    a(this, "el");
    /** Container for the formatting controls. */
    a(this, "formatSlot");
    a(this, "format");
    a(this, "hint");
    a(this, "msg");
    a(this, "doneBtn");
    a(this, "cancelBtn");
    this.t = t, this.formatSlot = l("div", { class: "pdfe-tf-format", attrs: { "data-testid": "text-format-slot" } }), this.format = new os(t, e.fonts ?? [], e.onFormat), this.formatSlot.append(this.format.el), this.hint = l("p", { class: "pdfe-hint", attrs: { "data-testid": "text-hint" } }), this.msg = l("p", { class: "pdfe-tf-msg", attrs: { role: "status", "aria-live": "polite", "data-testid": "text-message" } }), this.cancelBtn = l("button", {
      class: "pdfe-btn pdfe-btn-ghost",
      text: t("textCancel"),
      attrs: { type: "button", "data-action": "text-cancel", title: `${t("textCancel")} (Esc)`, disabled: !0 },
      on: { click: e.onCancel }
    }), this.doneBtn = l("button", {
      class: "pdfe-btn pdfe-btn-primary",
      text: t("textDone"),
      attrs: { type: "button", "data-action": "text-done", title: `${t("textDone")} (Enter)`, disabled: !0 },
      on: { click: e.onDone }
    }), this.el = l(
      "div",
      { class: "pdfe-textpanel", attrs: { "data-testid": "text-panel" } },
      l("h3", { text: t("textFormat") }),
      this.formatSlot,
      this.hint,
      this.msg,
      l("div", { class: "pdfe-tf-actions" }, this.cancelBtn, this.doneBtn)
    ), this.el.hidden = !0, this.update(!1, null);
  }
  /** Reflect whether a block is open and any warning to show. */
  update(t, e, s = null, i = "") {
    this.format.setStyle(t ? s : null, t ? i : ""), this.hint.textContent = this.t(t ? "textHintEditing" : "textHintIdle"), this.msg.textContent = e ?? "", this.msg.hidden = !e, this.doneBtn.disabled = !t, this.cancelBtn.disabled = !t;
  }
}
class as {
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
    this.key = l("input", { attrs: { type: "file", "data-testid": "sign-key" }, on: { change: s } }), this.cert = l("input", { attrs: { type: "file", "data-testid": "sign-cert" }, on: { change: s } }), this.reason = l("input", { attrs: { type: "text", autocomplete: "off", "data-testid": "sign-reason" } }), this.location = l("input", { attrs: { type: "text", autocomplete: "off", "data-testid": "sign-location" } });
    const i = (o, r, h) => l("input", {
      attrs: { type: "radio", name: "pdfe-sign-placement", value: o, checked: h },
      on: {
        change: () => {
          e.onPlacement(o), this.updateEnabled();
        }
      }
    });
    this.visible = i("visible", t("signVisible"), !0), this.invisible = i("invisible", t("signInvisible"), !1), this.hint = l("p", { class: "pdfe-sign-hint", text: t("signDrawHint"), attrs: { "data-testid": "sign-hint" } }), this.msg = l("p", { class: "pdfe-sign-msg", attrs: { role: "status", "aria-live": "polite", "data-testid": "sign-status" } }), this.btn = l("button", { class: "pdfe-btn pdfe-btn-primary", text: t("signButton"), attrs: { type: "button", "data-testid": "sign-button", disabled: !0 }, on: { click: () => e.onSign() } }), this.form = l(
      "div",
      { class: "pdfe-sign-form" },
      l("p", { text: t("signPrivacy"), attrs: { "data-testid": "sign-privacy" } }),
      l("label", { class: "pdfe-field" }, t("signKey"), this.key),
      l("label", { class: "pdfe-field" }, t("signCert"), this.cert),
      l("label", { class: "pdfe-field" }, t("signReason"), this.reason),
      l("label", { class: "pdfe-field" }, t("signLocation"), this.location),
      l(
        "fieldset",
        {},
        l("legend", { text: t("signPlacement") }),
        l("label", {}, this.visible, t("signVisible")),
        l("label", {}, this.invisible, t("signInvisible")),
        this.hint
      ),
      this.btn
    ), this.upsell = l("p", { class: "pdfe-upsell", text: t("signUpsell"), attrs: { "data-testid": "sign-upsell" } }), this.unsupported = l("p", { class: "pdfe-upsell", text: t("signUnavailable"), attrs: { "data-testid": "sign-unsupported" } }), this.el = l("div", { class: "pdfe-sign", attrs: { "data-testid": "sign-panel" } }, l("h3", { text: t("signTitle") }), this.form, this.upsell, this.unsupported, this.msg), this.el.hidden = !0, this.setAvailability("ok");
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
function ls(n, t) {
  if (n === null) return { tone: "none", title: t("sigUnavailable"), detail: "" };
  if (n.length === 0) return { tone: "none", title: t("sigNone"), detail: "" };
  const e = n.filter((i) => !i.valid).length, s = [...new Set(n.map((i) => i.pades_level).filter(Boolean))].join(" · ");
  return e > 0 ? { tone: "bad", title: t("sigInvalid", { n: e }), detail: s } : { tone: "ok", title: t("sigValid", { n: n.length }), detail: s };
}
class hs {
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
    /** Mount point of lazily loaded tool panels (annotations, forms, redaction). */
    a(this, "features");
    a(this, "featurePanels", /* @__PURE__ */ new Map());
    this.t = t, this.body = l("div", { class: "pdfe-panel-body" }), this.text = new rs(t, e), this.sign = new as(t, s), this.features = l("div", { class: "pdfe-features" }), this.features.hidden = !0, this.el = l("aside", { class: "pdfe-panel", attrs: { "aria-label": t("properties") } }, this.body, this.text.el, this.sign.el, this.features), this.setInfo(null);
  }
  /** Show the Document facts (`false`) or the text-tool panel (`true`). */
  showText(t) {
    this.showMode(t ? "text" : "doc");
  }
  /** Show the Document facts, the text-tool panel, the signing panel or a lazy tool's panel (by tool id). */
  showMode(t) {
    const e = this.featurePanels.has(t);
    this.body.hidden = t === "text" || t === "sign" || e, this.text.el.hidden = t !== "text", this.sign.el.hidden = t !== "sign", this.features.hidden = !e;
    for (const [s, i] of this.featurePanels) i.hidden = s !== t;
  }
  /** Register the panel of a lazily loaded tool. */
  mountFeature(t, e) {
    e.hidden = !0, this.featurePanels.set(t, e), this.features.append(e);
  }
  setInfo(t) {
    const e = this.t, s = "—", i = l(
      "dl",
      { class: "pdfe-facts" },
      ...[
        [e("pageCount"), t ? String(t.pageCount) : s, "pagecount"],
        [e("pdfVersion"), t ? `PDF ${t.version}` : s, "version"],
        [e("encryption"), t ? t.encrypted ? e("encYes") : e("encNone") : s, "encryption"]
      ].flatMap(([r, h, c]) => [
        l("dt", { text: r }),
        l("dd", { text: h, attrs: { "data-testid": `doc-${c}` } })
      ])
    ), o = [l("h3", { text: e("panelDocument") }), i];
    if (t) {
      const r = ls(t.signatures, e);
      o.push(
        l(
          "div",
          { class: `pdfe-sig is-${r.tone}`, attrs: { "data-testid": "doc-signatures" } },
          l("span", { class: "pdfe-sig-title", text: r.title }),
          r.detail ? l("span", { class: "pdfe-sig-detail", text: r.detail }) : null,
          t.signatures && t.signatures.length > 0 ? l(
            "ul",
            { class: "pdfe-sig-list" },
            ...t.signatures.map(
              (h) => l("li", {
                attrs: { "data-testid": "doc-signature" },
                text: `${h.signer_name ?? e("sigSignerUnknown")}: ${h.valid ? e("sigIntegrityOk") : e("sigIntegrityFailed")}`
              })
            )
          ) : null
        ),
        l("p", { class: "pdfe-hint", text: e("docHint") })
      );
    }
    this.body.replaceChildren(...o);
  }
}
function cs(n, t, e, s) {
  if (s) {
    const i = Math.min(n.anchor, t), o = Math.max(n.anchor, t);
    return { selected: new Set(Array.from({ length: o - i + 1 }, (r, h) => i + h)), anchor: n.anchor };
  }
  if (e) {
    const i = new Set(n.selected);
    return i.has(t) ? i.delete(t) : i.add(t), { selected: i, anchor: t };
  }
  return { selected: /* @__PURE__ */ new Set([t]), anchor: t };
}
function ds(n, t) {
  const e = t > n ? t - 1 : t;
  return e === n ? null : e;
}
function ps(n, t) {
  let e = 0;
  for (; e < n.length && t > n[e]; ) e++;
  return e;
}
function us(n, t) {
  return t <= 0 ? [] : [Math.max(0, Math.min(n[0] ?? 0, t - 1))];
}
const fs = 132;
class gs {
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
    this.sel = cs(this.sel, t, s, e.shiftKey), this.paintSelection(), this.cb.onSelect?.(this.selection), !s && !e.shiftKey && this.cb.onPick(t);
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
    const s = this.thumbs[t].button, i = (r) => this.onDragMove(r), o = (r) => {
      s.removeEventListener("pointermove", i), s.removeEventListener("pointerup", o), s.removeEventListener("pointercancel", o), this.onDragEnd(r.type === "pointerup");
    };
    s.addEventListener("pointermove", i), s.addEventListener("pointerup", o), s.addEventListener("pointercancel", o);
  }
  onDragMove(t) {
    const e = this.drag;
    if (!e) return;
    if (!e.active) {
      if (Math.abs(t.clientY - e.startY) < 6) return;
      e.active = !0, this.thumbs[e.from].button.setPointerCapture?.(t.pointerId), this.thumbs[e.from].button.classList.add("is-dragging"), this.list.classList.add("is-reordering");
    }
    const s = this.thumbs.map((i) => {
      const o = i.button.getBoundingClientRect();
      return o.top + o.height / 2;
    });
    e.slot = ps(s, t.clientY), this.showIndicator(e.slot);
  }
  showIndicator(t) {
    this.indicator || (this.indicator = l("div", { class: "pdfe-drop", attrs: { "aria-hidden": "true", "data-testid": "drop-indicator" } }), this.list.append(this.indicator));
    const e = this.thumbs[t]?.button, s = this.thumbs[this.thumbs.length - 1]?.button, i = e ? e.offsetTop - 4 : s ? s.offsetTop + s.offsetHeight + 2 : 0;
    this.indicator.style.top = `${i}px`;
  }
  onDragEnd(t) {
    const e = this.drag;
    if (this.drag = null, this.indicator?.remove(), this.indicator = null, this.list.classList.remove("is-reordering"), !e || (this.thumbs[e.from]?.button.classList.remove("is-dragging"), !e.active)) return;
    this.suppressClick = !0, setTimeout(() => this.suppressClick = !1, 0);
    const s = t ? ds(e.from, e.slot) : null;
    s !== null && this.cb.onMove?.(e.from, s);
  }
  get count() {
    return this.thumbs.length;
  }
  setDocument(t, e, s = [0]) {
    if (this.gen++, this.io?.disconnect(), this.io = null, this.queue = e, this.sizes = t ?? [], this.active = -1, this.drag = null, this.indicator = null, this.list.replaceChildren(), this.thumbs = this.sizes.map((i, o) => {
      const r = l("canvas", { attrs: { "aria-hidden": "true" } });
      r.style.aspectRatio = `${i.widthPt} / ${i.heightPt}`;
      const h = l(
        "button",
        {
          class: "pdfe-thumb",
          attrs: { type: "button", "aria-label": this.cb.label(o + 1), "aria-pressed": "false", "data-thumb": o, "data-rotate": i.rotate ?? 0 },
          on: {
            click: (c) => this.onThumbClick(o, c),
            pointerdown: (c) => this.onThumbDown(o, c),
            keydown: (c) => this.onThumbKey(o, c)
          }
        },
        l("span", { class: "pdfe-thumb-img" }, r),
        l("span", { class: "pdfe-thumb-num", text: String(o + 1) })
      );
      return this.list.append(h), { button: h, canvas: r, painted: !1 };
    }), this.setSelection(s), typeof IntersectionObserver < "u") {
      this.io = new IntersectionObserver(
        (i) => {
          for (const o of i) {
            if (!o.isIntersecting) continue;
            const r = Number(o.target.getAttribute("data-thumb"));
            this.paint(r), this.io?.unobserve(o.target);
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
      const i = e.button.offsetTop, o = i + e.button.offsetHeight;
      i < s.scrollTop ? s.scrollTop = i - 8 : o > s.scrollTop + s.clientHeight && (s.scrollTop = o - s.clientHeight + 8);
    }
  }
  paint(t) {
    const e = this.thumbs[t], s = this.sizes[t], i = this.queue;
    if (!e || !s || !i || e.painted) return;
    e.painted = !0;
    const o = this.cb.getDpr?.() ?? (window.devicePixelRatio || 1), r = fs * o / s.widthPt, h = this.gen;
    i.enqueue(t, r, "BACKGROUND").then((c) => {
      h === this.gen && (e.canvas.width = c.width, e.canvas.height = c.height, e.canvas.getContext("2d")?.putImageData(c, 0, 0), e.button.setAttribute("data-rendered", "true"));
    }).catch(() => {
      e.painted = !1;
    });
  }
}
const ms = [
  { id: "rotateLeft", icon: "rotateLeft", label: "ptRotateL" },
  { id: "rotateRight", icon: "rotateRight", label: "ptRotateR" },
  { id: "moveUp", icon: "arrowUp", label: "ptMoveUp" },
  { id: "moveDown", icon: "arrowDown", label: "ptMoveDown" },
  { id: "delete", icon: "trash", label: "ptDelete" },
  { id: "extract", icon: "extract", label: "ptExtract" }
];
function Lt(n, t) {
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
class bs {
  constructor(t, e) {
    a(this, "el");
    a(this, "bar");
    a(this, "upsell");
    a(this, "status");
    a(this, "buttons", /* @__PURE__ */ new Map());
    this.bar = l("div", { class: "pdfe-pagetools", attrs: { role: "toolbar", "aria-label": t("pageTools"), "data-testid": "page-tools" } });
    for (const s of ms) {
      const i = l("button", {
        class: "pdfe-iconbtn",
        html: y(s.icon, 16),
        attrs: { type: "button", "aria-label": t(s.label), title: t(s.label), "data-action": s.id, disabled: !0 },
        on: { click: () => e.onAction(s.id, i) }
      });
      this.buttons.set(s.id, i), this.bar.append(i);
    }
    this.upsell = l("p", { class: "pdfe-upsell", text: t("ptUpsell"), attrs: { "data-testid": "pages-upsell" } }), this.status = l("p", { class: "pdfe-pt-status", attrs: { role: "status", "aria-live": "polite", "data-testid": "pages-status" } }), this.el = l("div", { class: "pdfe-pt" }, this.bar, this.upsell, this.status), this.update({ allowed: !0, hasDoc: !1, pageCount: 0, selection: [] });
  }
  /** Enable/disable buttons for the current selection. */
  update(t) {
    this.bar.hidden = !t.allowed, this.upsell.hidden = t.allowed || !t.hasDoc;
    for (const [e, s] of this.buttons) s.disabled = !Lt(e, t);
  }
  /** Announce the result of an operation (polite live region). */
  announce(t) {
    this.status.textContent = t;
  }
}
function vt(n, t, e, s, i, o) {
  return l("button", {
    class: t,
    html: y(e),
    attrs: { type: "button", "aria-label": n(s), title: n(i), disabled: !0 },
    on: { click: o }
  });
}
class ys {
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
    this.t = t, this.cb = e, this.nameEl = l("span", { class: "pdfe-name" }), this.statusEl = l("span", { class: "pdfe-status" });
    const s = l(
      "div",
      { class: "pdfe-brand" },
      l("div", { class: "pdfe-logo", html: y("logo", 16, 2) }),
      l("div", { class: "pdfe-id" }, this.nameEl, this.statusEl)
    );
    this.nav = l("nav", { class: "pdfe-tools", attrs: { "aria-label": t("tools") } }), this.undoBtn = vt(t, "pdfe-iconbtn", "undo", "undo", "undoTitle", e.onUndo), this.redoBtn = vt(t, "pdfe-iconbtn", "redo", "redo", "redoTitle", e.onRedo), this.search = l("input", {
      attrs: { type: "search", placeholder: t("searchPlaceholder"), "aria-label": t("searchLabel"), autocomplete: "off" },
      on: {
        keydown: (h) => {
          const c = h;
          c.key === "Enter" && (c.preventDefault(), e.onFind(this.search.value, c.shiftKey));
        },
        input: () => e.onQueryChange(this.search.value)
      }
    }), this.count = l("span", { class: "pdfe-count", attrs: { role: "status", "aria-live": "polite" } });
    const i = l(
      "label",
      { class: "pdfe-search" },
      l("span", { html: y("search", 16) }),
      this.search,
      this.count
    );
    this.accents = l("input", {
      attrs: { type: "checkbox", checked: !0, "data-testid": "match-accents" },
      on: { change: () => e.onMatchAccents(this.accents.checked) }
    });
    const o = l("label", { class: "pdfe-accents", attrs: { title: t("matchAccentsTitle") } }, this.accents, l("span", { text: t("matchAccents") })), r = l(
      "button",
      {
        class: "pdfe-btn pdfe-btn-ghost",
        attrs: { type: "button", title: t("openTitle"), "data-action": "open" },
        on: { click: e.onOpen }
      },
      l("span", { html: y("open", 16, 2) }),
      t("open")
    );
    this.saveBtn = l(
      "button",
      {
        class: "pdfe-btn pdfe-btn-primary",
        attrs: { type: "button", title: t("saveTitle"), "data-action": "save", disabled: !0 },
        on: { click: e.onSave }
      },
      l("span", { html: y("download", 16, 2) }),
      t("save")
    ), this.el = l(
      "div",
      { class: "pdfe-header", attrs: { role: "group", "aria-label": t("toolbarLabel") } },
      s,
      this.nav,
      l("div", { class: "pdfe-undoredo" }, this.undoBtn, this.redoBtn),
      l("div", { class: "pdfe-spacer" }),
      i,
      o,
      r,
      this.saveBtn
    );
  }
  /** Rebuild the tool buttons from the enabled tool list. */
  setTools(t, e) {
    wt(this.nav), this.toolButtons.clear(), t.forEach((s, i) => {
      s.separatorBefore && i > 0 && this.nav.append(l("span", { class: "pdfe-sep", attrs: { "aria-hidden": "true" } }));
      const o = this.t(s.label), r = l(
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
          html: y(s.icon) + (s.showLabel ? '<span class="pdfe-tool-label"></span>' : ""),
          on: { click: () => this.cb.onTool(s.id) }
        }
      ), h = r.querySelector(".pdfe-tool-label");
      h && (h.textContent = o), this.toolButtons.set(s.id, r), this.nav.append(r);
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
class vs {
  constructor(t, e, s, i = () => window.devicePixelRatio || 1) {
    a(this, "slots", []);
    a(this, "sizes", []);
    a(this, "_layout", pt([], 1));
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
      const r = l("canvas", { attrs: { role: "img", "aria-label": this.cb.pageLabel(o + 1) } }), h = l("div", { class: "pdfe-hl", attrs: { "aria-hidden": "true" } }), c = l("div", { class: "pdfe-page", attrs: { "data-page": o } }, r, h);
      return this.pagesEl.append(c), { el: c, canvas: r, overlay: h, paintedKey: null, requestedKey: null };
    }), this.applyLayout(), this.scroller.scrollTop = 0, this.update();
  }
  /** Change the scale, keeping the page at the top of the viewport anchored. */
  setScale(t) {
    if (t === this._scale) return;
    const e = this.viewHeight(), s = ut(this._layout, this.scroller.scrollTop, e), i = this._layout.heights[s] ? (this.scroller.scrollTop - this._layout.tops[s]) / this._layout.heights[s] : 0;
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
    this.scroller.scrollTop = oe(this._layout, e), this.update();
  }
  /** Scroll so a PDF rect on `pageIndex` sits in the upper third of the viewport. */
  scrollToRect(t, e) {
    const s = this.sizes[t];
    if (!s) return;
    const i = X(e, s, this._scale), o = this._layout.tops[t] + i.top - this.viewHeight() / 3;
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
    const t = this.scroller.scrollTop, e = this.viewHeight(), [s, i] = ne(this._layout, t, e), o = ut(this._layout, t, e);
    o !== this.lastPage && (this.lastPage = o, this.cb.onPageChange(o)), this.queue?.prune((r) => r >= s - H && r <= i + H);
    for (let r = s; r <= i; r++) this.ensure(r, "IMMEDIATE");
    for (let r = i + 1; r <= i + 2; r++) this.ensure(r, "PREFETCH");
    this.ensure(s - 1, "PREFETCH");
    for (const r of [i + 3, i + 4, s - 2, s - 3]) this.ensure(r, "BACKGROUND");
    for (let r = 0; r < this.slots.length; r++)
      (r < s - H || r > i + H) && this.release(r);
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
    this._layout = pt(this.sizes, this._scale), this.slots.forEach((t, e) => {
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
    const r = this.gen, h = this.getDpr();
    let c = e;
    h > 1 && e === "IMMEDIATE" && !s.el.hasAttribute("data-rendered") && !i.getCached(t, this._scale * h) && (c = "PREFETCH", i.enqueue(t, this._scale, "IMMEDIATE").then((d) => {
      r === this.gen && s.requestedKey === o && s.paintedKey !== o && this.paintPreview(s, d);
    }).catch(() => {
    })), i.enqueue(t, this._scale * h, c).then((d) => {
      r !== this.gen || s.requestedKey !== o || (this.paint(s, d, o), this.cb.onPaint?.(t));
    }).catch((d) => {
      r === this.gen && (s.requestedKey === o && (s.requestedKey = null), d instanceof Error && d.name === "StaleRenderError" || this.cb.onError?.(d));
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
      const o = X(t.bounds, i, this._scale), r = l("div", { class: e === this.hitIndex ? "pdfe-hit is-current" : "pdfe-hit" });
      r.style.cssText = `left:${o.left}px;top:${o.top}px;width:${o.width}px;height:${o.height}px`, s.overlay.append(r);
    });
  }
}
function xs(n, t) {
  const e = new ys(n, t.toolbar), s = l("div", { class: "pdfe-thumbs" }), i = new gs(s, { onPick: t.onPickPage, label: (x) => n("pageN", { n: x }), onSelect: t.pages.onSelect, onMove: t.pages.onMove }), o = new bs(n, { onAction: t.pages.onAction }), r = l(
    "aside",
    { class: "pdfe-side", attrs: { "aria-label": n("pages") } },
    l("div", { class: "pdfe-side-head" }, l("h2", { class: "pdfe-side-title", text: n("pages") })),
    o.el,
    l("div", { class: "pdfe-side-scroll" }, s)
  ), h = l("div", { class: "pdfe-pages" }), c = l("div", { class: "pdfe-scroll", attrs: { role: "region", "aria-label": n("documentLabel"), tabindex: 0 } }, h), d = new vs(c, h, { ...t.viewport, pageLabel: (x) => n("pageN", { n: x }) }), p = l("div", { class: "pdfe-stage" }), u = l("div", { class: "pdfe-mainwrap" }, c, p), g = new hs(n, t.text, t.sign), f = new es(n, t.footer), S = l("div", { class: "pdfe-veil", text: n("dropHere"), attrs: { "aria-hidden": "true" } });
  S.hidden = !0;
  const _ = l("input", {
    class: "pdfe-file",
    attrs: { type: "file", accept: "application/pdf,.pdf", "aria-label": n("openTitle"), tabindex: -1, "data-testid": "file-input" },
    on: {
      change: () => {
        const x = _.files?.[0];
        _.value = "", x && t.onFile(x);
      }
    }
  }), T = l("div", { class: "pdfe-license-notice", attrs: { role: "alert", "data-testid": "license-error" } });
  T.hidden = !0;
  const v = new ts(n), k = l(
    "div",
    { class: "pdfe-root", attrs: { "data-pdfe": "dropzone", "data-testid": "dropzone" } },
    e.el,
    T,
    l("div", { class: "pdfe-body" }, r, u, g.el),
    f.el,
    S,
    _,
    v.el
  );
  return Qe(k, S, t.onFile), { root: k, toolbar: e, thumbs: i, pageTools: o, viewport: d, panel: g, footer: f, stageEl: p, veil: S, fileInput: _, scroller: c, licenseNotice: T, busy: v };
}
const ws = 0.85, _s = 0.3;
function V(n) {
  return n.fontSizePage ?? n.fontSize;
}
function J(n) {
  const t = V(n);
  return { ascent: ws * t, descent: _s * t };
}
function M(n, t = n.width, e) {
  const s = e ?? J(n);
  return [n.x, n.y - s.descent, n.x + t, n.y + s.ascent];
}
function D(n, t, e, s, i, o = 2) {
  const [r, h] = j(t, e, s, i);
  let c = null;
  for (const d of n) {
    const [p, u, g, f] = M(d);
    r >= p - o && r <= g + o && h >= u - o && h <= f + o && (!c || Math.abs(h - d.y) < Math.abs(h - c.y)) && (c = d);
  }
  return c;
}
function K(n, t, e, s, i) {
  return j(t, e, s, i)[0] - n.x;
}
function F(n, t, e, s = 0) {
  const i = X(n, t, e);
  return { left: i.left - s, top: i.top - s, width: i.width + 2 * s, height: i.height + 2 * s };
}
function ks(n, t = 1.5) {
  const e = Math.max(n.width, t), s = Math.max(n.height, t);
  return { left: n.left - (e - n.width) / 2, top: n.top - (s - n.height) / 2, width: e, height: s };
}
function Es(n, t, e, s, i = J(n).descent) {
  const o = Math.max(0.15 * V(n), 1), r = n.x - o, h = n.y - i + t / s, [c, d] = A(e, r, h), [p, u] = A(e, r + 1, h), [g, f] = A(e, r, h - 1);
  return [p - c, u - d, g - c, f - d, c * s, d * s];
}
function Ss(n, t, e, s, i = J(n).descent) {
  const o = Math.max(0.15 * V(n), 1), r = n.y - i;
  return [n.x - o, r, n.x - o + t / s, r + e / s];
}
function Ts(n) {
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
function Cs(n, t) {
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
      return zt(n, t.cmd) ? "text" : "none";
    default:
      return "none";
  }
}
class Ps {
  constructor(t, e) {
    a(this, "el");
    a(this, "composing", !1);
    this.cb = e, this.el = l("textarea", {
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
    const e = Ts(t);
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
class Fs {
  constructor(t) {
    a(this, "el");
    a(this, "hover", l("div", { class: "pdfe-tl-hover", attrs: { "aria-hidden": "true" } }));
    a(this, "canvas", l("canvas", { class: "pdfe-tl-canvas", attrs: { "aria-hidden": "true" } }));
    a(this, "box", l("div", { class: "pdfe-tl-box", attrs: { "aria-hidden": "true" } }));
    a(this, "sel", l("div", { class: "pdfe-tl-sel", attrs: { "aria-hidden": "true" } }));
    a(this, "caret", l("div", { class: "pdfe-tl-caret", attrs: { "aria-hidden": "true" } }));
    a(this, "anchor", l("div", { class: "pdfe-tl-anchor" }));
    this.pageEl = t, this.el = l("div", { class: "pdfe-tl" }, this.hover, this.canvas, this.sel, this.box, this.caret, this.anchor), this.clearEdit(), w(this.hover, null), t.append(this.el);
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
    const { dims: e, scale: s, dpr: i, block: o } = t, r = s * i, h = V(o), c = t.ascent > 0 && t.descent > 0 ? { ascent: t.ascent, descent: t.descent } : J(o), d = e.widthPt * s, p = e.heightPt * s, u = Math.max(1, Math.round(d * i)), g = Math.max(1, Math.round(p * i));
    (this.canvas.width !== u || this.canvas.height !== g) && (this.canvas.width = u, this.canvas.height = g);
    const f = this.canvas.getContext("2d");
    if (f) {
      f.setTransform(1, 0, 0, 1, 0, 0), f.clearRect(0, 0, u, g);
      const v = F(M(o, Math.max(o.width, t.width), c), e, s, 3);
      if (f.fillStyle = "#ffffff", f.fillRect(v.left * i, v.top * i, v.width * i, v.height * i), t.tile && t.tileW > 0) {
        const k = F(Ss(o, t.tileW, t.tileH, r, c.descent), e, s);
        f.fillStyle = "#ffffff", f.fillRect(k.left * i, k.top * i, k.width * i, k.height * i);
        const [x, Rt, Bt, Nt, Ut, Ot] = Es(o, t.tileH, e, r, c.descent);
        f.setTransform(x, Rt, Bt, Nt, Ut, Ot), f.drawImage(t.tile, 0, 0), f.setTransform(1, 0, 0, 1, 0, 0);
      }
    }
    const S = Math.max(t.width, 0);
    if (w(this.box, F(M(o, Math.max(o.width, S), c), e, s, 3)), t.selStartX !== null && t.selEndX !== null && t.selStartX !== t.selEndX) {
      const [v, k] = t.selStartX < t.selEndX ? [t.selStartX, t.selEndX] : [t.selEndX, t.selStartX], x = M({ ...o, x: o.x + v }, k - v, c);
      w(this.sel, F(x, e, s));
    } else w(this.sel, null);
    const _ = M({ ...o, x: o.x + t.caretX }, 0, c), T = ks(F([_[0], _[1] + 0.05 * h, _[2], _[3] - 0.1 * h], e, s));
    w(this.caret, T), w(this.anchor, { left: T.left, top: T.top, width: 1, height: T.height }), this.anchor.hidden = !1;
  }
}
class Ms {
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
        const i = this.host.viewport.scale, o = D(this.blocksOf(e.page), s, e.x, e.y, i);
        e.page !== this.hoverPage && this.clearHover(), this.hoverPage = e.page;
        const r = !!o && this.edit?.page === e.page && this.edit.block.id === o.id;
        this.layer(e.page)?.setHover(o && !r ? F(M(o), s, i, 2) : null), e.el.style.cursor = o ? "text" : "";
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
            this.api()?.textEditClick(K(r.block, i, e.x, e.y, o), t.shiftKey), this.refresh("caret"), this.drag = { page: e.page }, window.addEventListener("mousemove", this.onDrag), window.addEventListener("mouseup", this.onUp);
            return;
          }
          if (r && !this.commit()) return;
          const h = D(this.blocksOf(e.page), i, e.x, e.y, o);
          h && (this.open(e.page, h), this.edit ? (this.api()?.textEditClick(K(h, i, e.x, e.y, o), !1), this.refresh("caret"), t.preventDefault()) : this.gating && t.preventDefault());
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
      this.api()?.textEditClick(K(e.block, i, t.clientX - o.left, t.clientY - o.top, this.host.viewport.scale), !0), this.refresh("caret");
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
          i.textEditSelectWord(K(o.block, s, e.x, e.y, this.host.viewport.scale)), this.refresh("caret");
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
    this.layers.clear(), this.ghosts.clear(), this.edit = null, this.composeLen = 0, this.entered = -1, this.blocks.clear(), this.hoverPage = -1, this.drag = null, this.gating = !1, this.message = null, this.host.onStatus({ editing: !1, message: null, style: null, fontName: "" });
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
      e = new Fs(s), this.layers.set(t, e);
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
    this.host.onStatus({
      editing: t !== null,
      message: this.message,
      style: t ? t.state.style : null,
      fontName: t ? t.block.displayFont : ""
    });
  }
  /** Apply a formatting command to the open block's selection (or typing style) and repaint. */
  format(t) {
    const e = this.api(), s = this.edit;
    if (!(!e || !s))
      try {
        if (!zt(e, t)) return;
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
    const o = s.textEditEnter(t);
    this.entered = t, this.blocks.set(t, o);
    const r = o.find((c) => c.id === e.id) ?? o.find((c) => c.text === e.text && c.x === e.x && c.y === e.y);
    if (!r || !s.textEditOpen(r.id)) return;
    const h = new Ps(this.host.t("textEditorLabel"), {
      onAction: (c) => this.onAction(c),
      onInsert: (c) => this.onAction({ type: "insert", text: c }),
      onCompose: (c) => this.compose(c)
    });
    i.inputHost.append(h.el), i.setHover(null), i.clearEdit(), this.ghosts.delete(t), this.edit = { page: t, block: r, state: s.textEditState(), tile: null, tileKey: "", input: h, formatTick: 0 }, this.status(null), this.repaint(!0), h.focus();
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
        this.refresh(Cs(e, t));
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
    const [i, o] = [Math.min(s.selStart, s.selEnd), Math.max(s.selStart, s.selEnd)];
    navigator.clipboard?.writeText(s.text.slice(i, o)).catch(() => {
    }), t && (e.textEditBackspace(), this.refresh("text"));
  }
  refresh(t) {
    const e = this.api();
    !e || !this.edit || t === "none" || (this.edit.state = e.textEditState(), this.repaint(t === "text"), this.publish());
  }
  /** Re-raster the tile when needed and paint the overlay. */
  repaint(t) {
    const e = this.edit, s = this.api(), i = e && this.host.dims(e.page), o = e && this.layers.get(e.page);
    if (!e || !s || !i || !o) return;
    const r = this.host.viewport.scale, h = typeof window > "u" ? 1 : window.devicePixelRatio || 1, c = `${e.state.text}|${r}|${h}|${e.formatTick}`;
    if (t || c !== e.tileKey)
      try {
        const p = s.textEditRenderBlock(e.block.id, r * h).imageData, u = e.tile ?? document.createElement("canvas");
        u.width = p.width, u.height = p.height, u.getContext("2d")?.putImageData(p, 0, 0), e.tile = u, e.tileKey = c;
      } catch (p) {
        e.tile = null, this.host.onError(p);
      }
    const d = e.state;
    o.paint({
      dims: i,
      scale: r,
      dpr: h,
      block: e.block,
      caretX: d.caretX,
      width: d.width,
      selStartX: d.selStartX,
      selEndX: d.selEndX,
      ascent: d.ascent,
      descent: d.descent,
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
    this.edit = null, this.composeLen = 0, e.input.el.remove();
    const s = this.layers.get(e.page);
    s && (t ? s.hideChrome() : s.clearEdit()), this.status(null);
  }
}
const z = [
  { id: "select", group: "view", icon: "select", label: "toolSelect", title: "toolSelectTitle", shortcut: "v" },
  { id: "text", group: "text", icon: "text", label: "toolText", title: "toolTextTitle", showLabel: !0 },
  { id: "annotate", group: "annotate", icon: "annotate", label: "toolAnnotate", title: "toolAnnotateTitle", showLabel: !0, shortcut: "a" },
  { id: "forms", group: "forms", icon: "forms", label: "toolForms", title: "toolFormsTitle" },
  { id: "redact", group: "redact", icon: "redact", label: "toolRedact", title: "toolRedactTitle" },
  { id: "sign", group: "sign", icon: "sign", label: "toolSign", title: "toolSignTitle", showLabel: !0 }
];
function qs(n) {
  const t = z.findIndex((e) => e.id === n.id);
  t >= 0 ? z[t] = n : z.push(n);
}
function js() {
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
class Ds extends Error {
  constructor() {
    super("stale render"), this.name = "StaleRenderError";
  }
}
const As = () => new Promise((n) => setTimeout(n, 0));
class zs {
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
    return o ? (o.used = ++this.tick, Promise.resolve(o.pixels)) : new Promise((r, h) => {
      const c = { resolve: r, reject: h }, d = this.jobs.get(i);
      if (d) {
        d.waiters.push(c), !d.running && q.indexOf(s) < q.indexOf(d.priority) && (this.queues[d.priority] = this.queues[d.priority].filter((u) => u !== d), d.priority = s, this.queues[s].push(d));
        return;
      }
      const p = { key: i, epoch: this.epoch, page: t, scale: e, priority: s, running: !1, waiters: [c] };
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
    for (const e of t.waiters) e.reject(new Ds());
  }
  insert(t, e) {
    const s = e.width * e.height * 4;
    for (; (this.cache.size >= this.maxEntries || this.cacheBytes + s > this.maxBytes) && this.cache.size > 0; ) {
      let i = "", o = 1 / 0;
      for (const [r, h] of this.cache)
        h.used < o && (o = h.used, i = r);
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
          await As();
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
const Ls = 150;
class Is {
  constructor(t, e = Ls) {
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
async function Rs(n) {
  const t = globalThis.crypto?.subtle;
  if (!t) throw new Error("crypto.subtle is unavailable (secure context required)");
  const e = await t.digest("SHA-256", n);
  return [...new Uint8Array(e)].map((s) => s.toString(16).padStart(2, "0")).join("");
}
class Bs {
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
      this.hash ?? (this.hash = await Rs(this.bytes));
      const s = await t({ docHash: this.hash, fileName: e }) === !0;
      return this.state = s ? "allowed" : "blocked", s || this.onBlocked({ reason: "denied", docHash: this.hash, fileName: e }), s;
    } catch (s) {
      return this.onBlocked({ reason: "error", docHash: this.hash ?? "", fileName: e, error: s }), !1;
    }
  }
}
function Ns(n) {
  return new Promise((t) => {
    const e = `pdfe-cf-${Math.random().toString(36).slice(2, 8)}`, s = l("button", { class: "pdfe-btn pdfe-btn-ghost", text: n.cancelLabel, attrs: { type: "button", "data-action": "confirm-cancel" } }), i = l("button", { class: "pdfe-btn pdfe-btn-primary", text: n.confirmLabel, attrs: { type: "button", "data-action": "confirm-ok" } }), o = (c) => {
      h.remove(), n.returnFocus?.focus(), t(c);
    };
    s.addEventListener("click", () => o(!1)), i.addEventListener("click", () => o(!0));
    const r = l(
      "div",
      {
        class: "pdfe-dialog",
        attrs: { role: "alertdialog", "aria-modal": "true", "aria-labelledby": `${e}-t`, "aria-describedby": `${e}-d`, "data-testid": "confirm-dialog" },
        on: {
          keydown: (c) => {
            const d = c;
            d.key === "Escape" ? (d.stopPropagation(), o(!1)) : d.key === "Tab" && (d.preventDefault(), (r.getRootNode().activeElement === i ? s : i).focus());
          }
        }
      },
      l("h2", { text: n.title, attrs: { id: `${e}-t` } }),
      l("p", { text: n.message, attrs: { id: `${e}-d` } }),
      l("div", { class: "pdfe-dialog-actions" }, s, i)
    ), h = l("div", { class: "pdfe-modal" }, r);
    n.host.append(h), s.focus();
  });
}
class Us {
  constructor(t) {
    this.host = t;
  }
  /** Run a toolbar action. `opener` is refocused after the delete confirmation closes. */
  async run(t, e = null) {
    const s = this.host, i = s.session(), o = s.selection();
    if (!i || !s.allowed()) return;
    const r = { allowed: !0, hasDoc: !0, pageCount: i.pageCount, selection: o };
    if (Lt(t, r))
      try {
        if (t === "rotateLeft" || t === "rotateRight")
          this.apply(() => i.rotatePages(o, t === "rotateLeft" ? -90 : 90), o, o[0], s.t("ptRotated", { n: o.length }));
        else if (t === "moveUp" || t === "moveDown")
          this.move(o[0], o[0] + (t === "moveUp" ? -1 : 1));
        else if (t === "delete") {
          if (!await Ns({
            title: s.t("delTitle", { n: o.length }),
            message: s.t("delBody"),
            confirmLabel: s.t("delConfirm"),
            cancelLabel: s.t("cancel"),
            host: s.root,
            returnFocus: e
          })) return;
          const c = us(o, i.pageCount - o.length);
          this.apply(() => i.deletePages(o), c, c[0] ?? 0, s.t("ptDeleted", { n: o.length }));
        } else
          await this.extract(i, o);
      } catch (h) {
        s.tools.announce(s.t("ptFailed")), s.onError(h);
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
    const o = this.host;
    o.flushText(), t(), o.rebuilt(e, s), o.tools.announce(i);
  }
  async extract(t, e) {
    const s = this.host;
    s.flushText(), s.busy.begin("extract", s.t("loaderExtract"));
    try {
      await new Promise((r) => setTimeout(r, 0));
      const i = t.extractPages(e), o = (s.fileName() || "document.pdf").replace(/\.pdf$/i, "");
      s.download(i, `${o}-pages.pdf`), s.tools.announce(s.t("ptExtracted", { n: e.length }));
    } finally {
      s.busy.end("extract");
    }
  }
}
class Os {
  constructor(t) {
    this.host = t;
  }
  /**
   * Read the chosen key/certificate, sign the current state and replace the document with the
   * signed PDF. Key bytes are zeroed and the file inputs emptied whatever the outcome.
   */
  async sign() {
    const { panel: t, busy: e, draw: s } = this.host, i = this.host.t, o = this.host.session(), r = t.key.files?.[0], h = t.cert.files?.[0], c = s.current, d = t.placement === "invisible";
    if (!o || !r || !h || !d && !c) {
      t.setMessage(i("signNeedInputs"), "bad");
      return;
    }
    t.setBusy(!0), t.setMessage("", ""), e.begin("sign", i("loaderSigning"));
    try {
      this.host.flushText();
      const p = await nt(r), u = await nt(h);
      await new Promise((f) => setTimeout(f, 0));
      const g = ze(o.committedBytes(), {
        key: p,
        cert: u,
        reason: t.reason.value.trim(),
        location: t.location.value.trim(),
        rect: d || !c ? null : c.rect,
        pageIndex: d || !c ? 0 : c.page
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
const xt = 12;
class Hs {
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
      const s = Number(e.getAttribute("data-page")), [i, o] = this.local(t, e), r = l("div", { class: "pdfe-sign-rect" });
      e.append(r), this.preview?.remove(), this.preview = null, this.drag = { page: s, el: e, x0: i, y0: o, box: r }, window.addEventListener("pointermove", this.move), window.addEventListener("pointerup", this.up);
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
      const o = this.surface.dims(e.page);
      if (!o || Math.abs(s - e.x0) < xt || Math.abs(i - e.y0) < xt) return this.paint();
      const r = this.surface.scale, [h, c] = j(o, e.x0, e.y0, r), [d, p] = j(o, s, i, r);
      this.rect = { page: e.page, rect: [Math.min(h, d), Math.min(c, p), Math.max(h, d), Math.max(c, p)] }, this.paint(), this.onRect(this.rect);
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
    this.preview = l("div", { class: "pdfe-sign-rect", attrs: { "data-testid": "sign-rect", role: "img", "aria-label": this.label(t.page + 1) } }), Object.assign(this.preview.style, { left: `${i.left}px`, top: `${i.top}px`, width: `${i.width}px`, height: `${i.height}px` }), e.append(this.preview);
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
class It extends le {
  constructor() {
    super(...arguments);
    a(this, "built", !1);
    a(this, "queue", null);
    a(this, "search", new Ze());
    a(this, "searchFlow", new Ye({
      session: () => this.session,
      search: this.search,
      viewport: () => this.viewport,
      store: this.store,
      onError: (e) => this.emitError(e, "search")
    }));
    a(this, "loadId", 0);
    a(this, "stage", { kind: "empty" });
    a(this, "gate", null);
    a(this, "busy");
    a(this, "commitPage", -1);
    a(this, "unsub", null);
    a(this, "ro", null);
    a(this, "features");
    a(this, "keys", new ce(this, {
      hasDoc: () => !!this.session,
      tools: () => W($(this.getAttribute("tools"))),
      setTool: (e) => this.setTool(e),
      save: () => void this.saveAndDownload(),
      find: () => this.toolbar.focusSearch(),
      undo: () => this.undo(),
      redo: () => this.redo()
    }));
    a(this, "opener", new Xe({
      t: () => this.t,
      attr: (e) => this.getAttribute(e),
      busy: () => this.busy,
      store: this.store,
      root: () => this.root,
      loadId: () => this.loadId,
      hasSession: () => !!this.session,
      setStage: (e) => this.setStage(e),
      fail: (e, s) => this.fail(e, s),
      emitError: (e, s, i) => this.emitError(e, s, i),
      install: (e, s) => this.install(e, s),
      onLicense: (e) => {
        this.licenseFailure = e, this.renderLicenseNotice();
      }
    }));
    a(this, "root");
    a(this, "toolbar");
    a(this, "thumbs");
    a(this, "pageTools");
    a(this, "pages");
    a(this, "signer");
    a(this, "draw");
    /** Page operations ran in this session, so undo/redo must rebuild the page views. */
    a(this, "pagesTouched", !1);
    a(this, "pagesAllowed", !1);
    a(this, "panel");
    a(this, "text");
    a(this, "footer");
    a(this, "stageEl");
    a(this, "fileInput");
  }
  // ── Public API ──────────────────────────────────────────────────────────
  /**
   * Open a PDF from a URL, `ArrayBuffer` or `Uint8Array`.
   * Encrypted files prompt for a password unless `password` is given.
   * Resolves when the document is displayed; rejects on failure (also emits `error`).
   */
  async load(e, s, i) {
    this.ensureBuilt();
    const o = ++this.loadId;
    this.setStage({ kind: "loading" }), this.store.set({ loading: !0 }), this.busy.begin("open", this.t("loaderOpening"));
    try {
      await this.opener.run(e, s, i, o);
    } finally {
      this.busy.end("open");
    }
  }
  /** Serialise the document, emit `save` with the bytes and mark it clean. */
  async save() {
    const e = this.session;
    if (!e) throw new Error("No document is open");
    let s;
    this.busy.begin("save", this.t("loaderSaving"));
    try {
      await new Promise((i) => setTimeout(i, 0)), this.text.flush(), this.features.flush(), s = e.save();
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
  // ── Custom element lifecycle ────────────────────────────────────────────
  connectedCallback() {
    this.ensureBuilt(), document.addEventListener("keydown", this.keys.onDocKey);
    const e = this.getAttribute("src");
    e && !this.session && this.load(e).catch(() => {
    });
  }
  disconnectedCallback() {
    document.removeEventListener("keydown", this.keys.onDocKey), queueMicrotask(() => {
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
          this.session && this.zoom.applyInitial();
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
    this.t = kt(this.getAttribute("lang") ?? "en", this.overrides);
    const s = (o) => void this.loadFile(o).catch(() => {
    }), i = xs(this.t, {
      toolbar: {
        onTool: (o) => this.setTool(o),
        onUndo: () => this.undo(),
        onRedo: () => this.redo(),
        onFind: (o, r) => this.searchFlow.find(o, r),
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
          this.text.relayout(), this.draw?.paint(), this.features?.scaleChanged();
        }
      },
      text: { onDone: () => this.text.done(), onCancel: () => this.text.cancel(), onFormat: (o) => this.text.format(o) },
      sign: { onSign: () => void this.signer.sign(), onPlacement: () => this.draw.setActive(this.store.state.tool === "sign" && this.panel.sign.placement === "visible") },
      pages: {
        onAction: (o, r) => void this.pages.run(o, r),
        onSelect: () => this.refreshPageTools(),
        onMove: (o, r) => this.pages.move(o, r)
      },
      onFile: s,
      onPickPage: (o) => this.viewport.scrollToPage(o)
    });
    ({ root: this.root, toolbar: this.toolbar, thumbs: this.thumbs, viewport: this.viewport, pageTools: this.pageTools } = i), { panel: this.panel, footer: this.footer, stageEl: this.stageEl, fileInput: this.fileInput } = i, this.toolbar.setTools(W($(this.getAttribute("tools"))), this.store.state.tool), this.text = new Ms({
      viewport: this.viewport,
      t: this.t,
      api: () => this.session?.editor ?? null,
      dims: (o) => this.session?.sizes[o],
      canEdit: () => this.gate?.check() ?? !0,
      onCommitted: (o) => this.afterTextCommit(o),
      onStatus: (o) => this.panel.text.update(o.editing, o.message, o.style, o.fontName),
      onHistory: (o) => this.step(o),
      onError: (o) => this.emitError(o, "render")
    }), this.root.addEventListener("keydown", this.keys.onKey), this.root.addEventListener("pointerdown", this.keys.markActive), this.root.addEventListener("focusin", this.keys.markActive);
    for (const o of [...e.childNodes]) o.nodeName !== "STYLE" && e.removeChild(o);
    e.append(this.root), this.licenseNotice = i.licenseNotice, this.announcer = l("div", { class: "pdfe-sr", attrs: { role: "status", "aria-live": "polite", "data-testid": "announcer" } }), this.root.append(this.announcer), this.busy = new Is(i.busy), this.renderLicenseNotice(), this.pages = new Us({
      t: this.t,
      root: this.root,
      tools: this.pageTools,
      busy: this.busy,
      session: () => this.session,
      selection: () => this.thumbs.selection,
      allowed: () => this.pagesAllowed,
      flushText: () => this.text.flush(),
      rebuilt: (o, r) => this.rebuildPages(o, r, !0),
      download: (o, r) => bt(o, r, this.shadowRoot),
      fileName: () => this.store.state.fileName,
      onError: (o) => this.emitError(o, "pages")
    }), this.draw = new Hs(
      { scroller: i.scroller, get scale() {
        return i.viewport.scale;
      }, pageEl: (o) => i.viewport.pageEl(o), dims: (o) => this.session?.sizes[o] },
      (o) => this.panel.sign.setRect(o ? { page: o.page + 1, w: Math.abs(o.rect[2] - o.rect[0]), h: Math.abs(o.rect[3] - o.rect[1]) } : null),
      (o) => this.t("signRectLabel", { n: o })
    ), this.signer = new Os({
      t: this.t,
      panel: this.panel.sign,
      draw: this.draw,
      busy: this.busy,
      session: () => this.session,
      flushText: () => this.text.flush(),
      replaceDocument: (o) => this.replaceWithSigned(o),
      announce: (o) => this.announce(o),
      onError: (o) => this.emitError(o, "sign")
    }), this.features?.dispose(), this.features = new Je(
      this.featureHost(),
      (o, r) => {
        this.panel.mountFeature(o, r), this.store.state.tool === o && this.panel.showMode(o);
      },
      () => this.t("loaderModule")
    ), this.applyTool(this.store.state.tool), this.unsub = this.store.subscribe((o, r) => this.onState(o, r)), typeof ResizeObserver < "u" && (this.ro = new ResizeObserver(() => {
      this.session && this.store.state.fitWidth && this.zoom.refit();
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
    this.root.dataset.activeTool = e, this.panel.showMode(e), this.features?.select(e), this.text.setActive(e === "text"), this.draw?.setActive(e === "sign" && this.panel.sign.placement === "visible"), this.root.dataset.signDraw = e === "sign" && this.panel.sign.placement === "visible" ? "on" : "off";
  }
  /** The engine flushed a text edit: re-render the pages and mark the document dirty. */
  afterTextCommit(e) {
    this.commitPage = e, this.busy.begin("commit", this.t("loaderApplying")), setTimeout(() => this.busy.end("commit"), 4e3), this.session?.refresh(), this.queue?.clear(), this.viewport.invalidate(), this.searchFlow.reset(), this.store.set({ dirty: !0 }), this.syncUndo();
  }
  onPagePainted(e) {
    this.text.pagePainted(e), e === this.commitPage && (this.commitPage = -1, this.busy.end("commit"));
  }
  syncAll() {
    this.toolbar.update(this.store.state), this.footer.update(this.store.state);
  }
  syncUndo() {
    const e = this.session;
    this.store.set({ canUndo: !!e && e.canUndo(), canRedo: !!e && e.canRedo() });
  }
  refreshLanguage() {
    this.built && this.buildUI();
  }
  setStage(e) {
    this.stage = e, He(this.stageEl, this.t, e, () => this.fileInput.click());
  }
  // ── Loading ─────────────────────────────────────────────────────────────
  async loadFile(e) {
    return this.load(await nt(e), void 0, e.name);
  }
  install(e, s) {
    this.text.reset(), this.queue?.clear(), this.session?.free(), this.session = e, this.gate = new Bs(e.bytes, () => this.store.state.fileName, () => this.beforeEdit, (i) => this.emitBlocked(i)), this.search.clear(), this.store.set({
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
    (s || !this.queue) && (this.getAttribute("render-worker") !== "off" && e.enableWorker(), this.queue = new zs((o, r) => {
      const h = e.renderAsync(o, r);
      return this.root.dataset.renderWorker = e.workerActive ? "on" : "off", h;
    })), this.setStage({ kind: "none" }), s && this.zoom.applyInitial(!1), this.viewport.setDocument(e.sizes, this.queue, this.store.state.zoom), this.thumbs.setDocument(e.sizes, this.queue), this.thumbs.setActive(this.store.state.currentPage), this.panel.text.format.setFonts(De()), this.panel.setInfo(e.info());
    const i = Ct();
    this.pagesAllowed = i !== "Free", this.pagesTouched = !1, this.draw.clear(), this.panel.sign.setAvailability(i !== "Enterprise" ? "upsell" : e.verifySignatures() === null ? "unsupported" : "ok"), this.refreshPageTools(), s && this.store.state.fitWidth && this.zoom.refit(), this.syncAll(), this.features.documentChanged();
  }
  refreshPageTools() {
    this.pageTools.update({ allowed: this.pagesAllowed, hasDoc: !!this.session, pageCount: this.store.state.pageCount, selection: this.thumbs.selection });
  }
  /**
   * The page structure changed (rotate, delete, move, or an undo/redo of one): rebuild the
   * viewport, thumbnails and facts from the engine's committed state.
   */
  rebuildPages(e, s, i) {
    const o = this.session;
    if (!o) return;
    this.text.reset(), o.refresh(), this.queue?.clear();
    const r = this.viewport.scroller.scrollTop, h = Math.max(0, Math.min(s, o.pageCount - 1));
    this.viewport.setDocument(o.sizes, this.queue, this.store.state.zoom), this.thumbs.setDocument(o.sizes, this.queue, e), this.store.set({ pageCount: o.pageCount, currentPage: h, ...i ? { dirty: !0 } : {} }), this.thumbs.setActive(h), this.panel.setInfo(o.info()), this.searchFlow.reset(), this.draw.clear(), this.syncUndo(), this.refreshPageTools(), this.features.documentChanged(), i ? (this.pagesTouched = !0, this.viewport.scrollToPage(h)) : this.viewport.scroller.scrollTop = r;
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
    this.loadId++, this.text.reset(), this.viewport.setDocument(null, null, this.store.state.zoom), this.queue?.clear(), this.session?.free(), this.session = null, this.gate = null, this.queue = null, this.opener.dispose(), this.features?.dispose();
  }
  // ── Tool modules ────────────────────────────────────────────────────────
  featureHost() {
    return Ge({
      attr: (e) => this.getAttribute(e),
      overrides: () => this.overrides,
      root: this.root,
      viewport: this.viewport,
      session: () => this.session,
      announce: (e) => this.announce(e),
      changed: () => this.contentChanged(),
      touched: () => this.markDirty(),
      setTool: (e) => this.setTool(e),
      flushText: () => this.text.flush(),
      currentMatch: () => this.search.current(),
      replace: async (e) => {
        await this.load(e, void 0, this.store.state.fileName || "document.pdf"), this.store.set({ tool: "select", dirty: !0 });
      },
      busy: this.busy,
      onError: (e) => this.emitError(e, "render"),
      addStyles: (e) => this.addStyles(e)
    });
  }
  /** The engine document changed through a tool module: refresh, repaint and mark dirty. */
  contentChanged() {
    this.text.flush(), this.session?.refresh(), this.queue?.clear(), this.viewport.invalidate(), this.session && this.thumbs.setDocument(this.session.sizes, this.queue, this.thumbs.selection), this.searchFlow.reset(), this.store.set({ dirty: !0 }), this.syncUndo();
  }
  // ── Save / undo ─────────────────────────────────────────────────────────
  async saveAndDownload() {
    if (this.session)
      try {
        const e = await this.save(), s = this.store.state.fileName || "document.pdf";
        bt(e, /\.pdf$/i.test(s) ? s : `${s}.pdf`, this.shadowRoot);
      } catch {
      }
  }
  step(e) {
    const s = this.session;
    if (!s || (this.text.flush(), this.features.history(e))) return;
    const i = e === "undo" ? s.undo() : s.redo();
    i && this.pagesTouched ? (this.rebuildPages(this.thumbs.selection, this.store.state.currentPage, !1), this.store.set({ dirty: !0 })) : i && (s.refresh(), this.queue?.clear(), this.viewport.invalidate(), this.searchFlow.reset(), this.store.set({ dirty: !0 })), i && this.features.historyChanged(), this.syncUndo();
  }
}
a(It, "observedAttributes", ["src", "tools", "lang", "theme", "zoom", "license-key", "wasm-url"]);
function Ks(n = "pdf-editor") {
  typeof customElements < "u" && !customElements.get(n) && customElements.define(n, It);
}
Ks();
export {
  C as P,
  Ws as S,
  It as a,
  kt as b,
  j as c,
  Ks as d,
  qs as e,
  js as f,
  l as h,
  X as p,
  lt as r,
  A as u
};
