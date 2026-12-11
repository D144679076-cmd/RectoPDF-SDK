var x = Object.defineProperty;
var k = (n, e, s) => e in n ? x(n, e, { enumerable: !0, configurable: !0, writable: !0, value: s }) : n[e] = s;
var h = (n, e, s) => k(n, typeof e != "symbol" ? e + "" : e, s);
import { a as v, c as T } from "./aux-i18n-BfNY3Zi-.js";
import { h as a, p as w } from "./index-DvihhpZt.js";
const C = ".pdfe-fm-toggle{display:flex;gap:8px;align-items:center;font-size:13px}.pdfe-fm-layer{position:absolute;inset:0;pointer-events:none}.pdfe-fm{position:absolute;pointer-events:auto;margin:0;padding:0 3px;font-family:Helvetica,Arial,sans-serif;color:#111;border:1px solid transparent;background:transparent;border-radius:2px}.pdfe-fm-layer[data-highlight] .pdfe-fm{background:#78a0ff38;border-color:#2f4fd680}.pdfe-fm:focus-visible{outline:2px solid var(--_accent);outline-offset:1px;background:#ffffffe6}.pdfe-fm[disabled]{cursor:not-allowed;opacity:.7}textarea.pdfe-fm{resize:none;padding-top:2px}.pdfe-fm-check{padding:0;accent-color:var(--_accent)}.pdfe-fm-sig{display:flex;align-items:center;justify-content:center;text-align:center;font-size:11px;line-height:1.2;border:1px dashed var(--_accent);background:#2f4fd614;color:var(--_accent);cursor:pointer;overflow:hidden}";
function b(n) {
  switch (n.fieldType) {
    case "Text":
      return n.multiline ? "multiline" : "text";
    case "Checkbox":
      return "checkbox";
    case "Radio":
      return n.kids.length ? "radio" : "unsupported";
    case "Combo":
      return "combo";
    case "List":
      return "list";
    case "Signature":
      return "signature";
    default:
      return "unsupported";
  }
}
function F(n) {
  switch (b(n)) {
    case "text":
    case "multiline":
      return "typeText";
    case "checkbox":
      return "typeCheckbox";
    case "radio":
      return "typeRadio";
    case "combo":
      return "typeCombo";
    case "list":
      return "typeList";
    case "signature":
      return "typeSignature";
    default:
      return "typeOther";
  }
}
function m(n) {
  return n.kids[0]?.rect ?? n.rect;
}
function L(n, e = 5) {
  const s = [], t = [...new Set(n.map((o) => o.page))].sort((o, u) => o - u);
  for (const o of t) {
    const u = n.filter((p) => p.page === o).sort((p, f) => m(f)[3] - m(p)[3]);
    let l = [], c = 1 / 0;
    const g = () => {
      s.push(...l.sort((p, f) => m(p)[0] - m(f)[0])), l = [];
    };
    for (const p of u) {
      const f = m(p)[3];
      l.length && c - f > e && g(), l.length || (c = f), l.push(p);
    }
    g();
  }
  return s;
}
function y(n) {
  return n.fullName || n.name || `#${n.id}`;
}
const P = {
  title: "Form",
  upsell: "Filling in forms is part of the Pro plan. Fill, check and save PDF forms with a Pro licence.",
  intro: "Fill in the fields on the page. Press Tab to move to the next field. Values are saved with the PDF.",
  none: "This document has no form fields.",
  listTitle: "Fields ({n})",
  listLabel: "Form fields in reading order",
  highlight: "Highlight fields",
  required: "required",
  readonly: "read-only",
  typeText: "Text",
  typeCheckbox: "Checkbox",
  typeRadio: "Radio group",
  typeCombo: "Dropdown",
  typeList: "List",
  typeSignature: "Signature",
  typeOther: "Field",
  itemPage: "page {n}",
  choose: "(choose)",
  signPlaceholder: "Signature field: use the Sign tool to sign",
  signLabel: "Signature field {name} on page {n}. Press Enter to open the Sign tool.",
  fieldLabel: "{name}",
  failed: "Could not change the field: {msg}",
  xfa: "This form uses XFA, which is not supported. Only the fallback fields are shown."
}, S = {
  title: "Biểu mẫu",
  upsell: "Điền biểu mẫu thuộc gói Pro. Điền, đánh dấu và lưu biểu mẫu PDF với giấy phép Pro.",
  intro: "Điền các trường trên trang. Nhấn Tab để sang trường kế tiếp. Giá trị được lưu cùng PDF.",
  none: "Tài liệu này không có trường biểu mẫu.",
  listTitle: "Các trường ({n})",
  listLabel: "Các trường biểu mẫu theo thứ tự đọc",
  highlight: "Tô nổi các trường",
  required: "bắt buộc",
  readonly: "chỉ đọc",
  typeText: "Văn bản",
  typeCheckbox: "Ô chọn",
  typeRadio: "Nhóm nút chọn",
  typeCombo: "Danh sách thả xuống",
  typeList: "Danh sách",
  typeSignature: "Chữ ký",
  typeOther: "Trường",
  itemPage: "trang {n}",
  choose: "(chọn)",
  signPlaceholder: "Trường chữ ký: dùng công cụ Ký để ký",
  signLabel: "Trường chữ ký {name} ở trang {n}. Nhấn Enter để mở công cụ Ký.",
  fieldLabel: "{name}",
  failed: "Không thể thay đổi trường: {msg}",
  xfa: "Biểu mẫu này dùng XFA, chưa được hỗ trợ. Chỉ hiển thị các trường dự phòng."
};
class E {
  constructor(e) {
    h(this, "panel");
    h(this, "t");
    h(this, "fields", []);
    h(this, "layers", /* @__PURE__ */ new Map());
    h(this, "active", !1);
    h(this, "upsell");
    h(this, "body");
    h(this, "listTitle");
    h(this, "list");
    h(this, "empty");
    h(this, "msg");
    h(this, "marks");
    h(this, "controls", /* @__PURE__ */ new Map());
    this.host = e;
    const s = this.t = v(P, S, e.lang, e.overrides);
    this.upsell = a("p", { class: "pdfe-upsell", text: s("upsell"), attrs: { "data-testid": "forms-upsell" } }), this.marks = a("input", { attrs: { type: "checkbox", checked: !0, "data-testid": "forms-highlight" }, on: { change: () => this.applyHighlight() } }), this.listTitle = a("h4"), this.list = a("ol", { class: "pdfe-an-list", attrs: { "aria-label": s("listLabel"), "data-testid": "forms-list" } }), this.empty = a("p", { class: "pdfe-hint", text: s("none"), attrs: { "data-testid": "forms-none" } }), this.msg = a("p", { class: "pdfe-hint", attrs: { role: "status", "aria-live": "polite", "data-testid": "forms-msg" } }), this.body = a("div", { class: "pdfe-an-body" }, a("p", { class: "pdfe-hint", text: s("intro") }), a("label", { class: "pdfe-fm-toggle" }, this.marks, s("highlight")), this.empty, this.listTitle, this.list, this.msg), this.panel = a("div", { class: "pdfe-annot pdfe-forms", attrs: { "data-testid": "forms-panel" } }, a("h3", { text: s("title") }), this.upsell, this.body), this.render();
  }
  get allowed() {
    return this.host.tier() !== "Free";
  }
  // ── Feature ───────────────────────────────────────────────────────────
  setActive(e) {
    this.active = e, this.reload(), this.render();
  }
  documentChanged() {
    this.reload(), this.render();
  }
  scaleChanged() {
    this.render();
  }
  historyChanged() {
    this.reload(), this.render();
  }
  history() {
    return !1;
  }
  /** Commit values typed into a field that has not fired `change` yet (e.g. Ctrl+S while focused). */
  flush() {
    for (const e of this.fields) this.commitFromControls(e);
  }
  dispose() {
    for (const e of this.layers.values()) e.remove();
    this.layers.clear();
  }
  // ── Data ──────────────────────────────────────────────────────────────
  reload() {
    const e = this.host.session();
    try {
      this.fields = e && this.allowed ? L(e.editor.listFormFields()) : [];
    } catch {
      this.fields = [];
    }
  }
  set(e, s, t = e.id) {
    const o = this.host.session();
    if (o) {
      try {
        o.editor.setFormValue(t, s);
      } catch (u) {
        const l = this.t("failed", { msg: u instanceof Error ? u.message : String(u) });
        this.msg.textContent = l, this.host.announce(l), this.host.onError(u), this.reload(), this.render();
        return;
      }
      e.fieldType === "Radio" ? e.value = s : e.fieldType === "Checkbox" ? e.checked = s === "true" : e.value = s, this.host.touched();
    }
  }
  current(e) {
    const s = this.controls.get(e.id), t = s?.[0];
    return t ? t instanceof HTMLInputElement && t.type === "checkbox" ? String(t.checked) : e.fieldType === "Radio" ? s.find((o) => o.checked)?.dataset.state ?? null : t.value : null;
  }
  commitFromControls(e) {
    const s = this.current(e);
    s !== null && (e.fieldType === "Checkbox" ? s !== String(e.checked) : e.fieldType === "Radio" ? s !== e.value && s !== "" : s !== e.value) && this.set(e, s);
  }
  // ── Rendering ─────────────────────────────────────────────────────────
  render() {
    this.upsell.hidden = this.allowed, this.body.hidden = !this.allowed;
    for (const t of this.layers.values()) t.remove();
    this.layers.clear(), this.controls.clear(), this.listTitle.textContent = this.t("listTitle", { n: this.fields.length }), this.listTitle.hidden = this.list.hidden = !this.fields.length, this.empty.hidden = this.fields.length > 0 || !this.host.session(), this.list.replaceChildren(...this.fields.map((t, o) => this.listItem(t, o)));
    const e = this.host.session();
    if (!this.active || !e || !this.allowed) return;
    const s = this.host.viewport.scale;
    for (const t of this.fields) {
      const o = e.sizes[t.page], u = this.host.viewport.pageEl(t.page);
      if (!o || !u) continue;
      let l = this.layers.get(t.page);
      l || (l = a("div", { class: "pdfe-fm-layer", attrs: { "data-testid": "forms-layer" } }), u.append(l), this.layers.set(t.page, l));
      const c = b(t), g = (i, r) => {
        const d = w(r, o, s);
        Object.assign(i.style, { left: `${d.left}px`, top: `${d.top}px`, width: `${d.width}px`, height: `${d.height}px`, fontSize: `${Math.max(8, Math.min(d.height * 0.7, 16 * s))}px` }), l.append(i);
      }, p = y(t), f = { "aria-label": p, "data-field-id": t.id, "data-testid": "form-widget", title: p };
      if (c === "text" || c === "multiline") {
        const i = c === "text" ? a("input", { class: "pdfe-fm", attrs: { ...f, type: "text", autocomplete: "off", maxlength: t.maxLen ?? void 0, disabled: t.readonly, "aria-required": t.required || void 0 } }) : a("textarea", { class: "pdfe-fm", attrs: { ...f, disabled: t.readonly, maxlength: t.maxLen ?? void 0, "aria-required": t.required || void 0 } });
        i.value = t.value, i.addEventListener("change", () => this.set(t, i.value)), i.addEventListener("keydown", (r) => r.stopPropagation()), g(i, t.rect), this.controls.set(t.id, [i]);
      } else if (c === "checkbox") {
        const i = a("input", { class: "pdfe-fm pdfe-fm-check", attrs: { ...f, type: "checkbox", disabled: t.readonly } });
        i.checked = t.checked, i.addEventListener("change", () => this.set(t, String(i.checked))), g(i, t.rect), this.controls.set(t.id, [i]);
      } else if (c === "radio") {
        const i = [];
        for (const r of t.kids) {
          const d = a("input", { class: "pdfe-fm pdfe-fm-check", attrs: { ...f, type: "radio", name: `pdfe-radio-${t.id}`, disabled: t.readonly, "data-state": r.state, "aria-label": `${p} ${r.state}` } });
          d.checked = t.value === r.state, d.addEventListener("change", () => d.checked && this.set(t, r.state)), g(d, r.rect), i.push(d);
        }
        this.controls.set(t.id, i);
      } else if (c === "combo" || c === "list") {
        const i = a("select", { class: "pdfe-fm", attrs: { ...f, disabled: t.readonly, size: c === "list" ? Math.min(4, Math.max(2, t.options.length)) : void 0 } });
        c === "combo" && i.append(a("option", { text: this.t("choose"), attrs: { value: "" } }));
        for (const r of t.options) i.append(a("option", { text: r, attrs: { value: r } }));
        i.value = t.value, i.addEventListener("change", () => this.set(t, i.value)), i.addEventListener("keydown", (r) => r.stopPropagation()), g(i, t.rect), this.controls.set(t.id, [i]);
      } else if (c === "signature") {
        const i = a("div", {
          class: "pdfe-fm pdfe-fm-sig",
          text: this.t("signPlaceholder"),
          attrs: { role: "button", tabindex: 0, "aria-label": this.t("signLabel", { name: p, n: t.page + 1 }), "data-testid": "form-signature" },
          on: {
            click: () => this.host.setTool("sign"),
            keydown: (r) => {
              const d = r.key;
              (d === "Enter" || d === " ") && this.host.setTool("sign");
            }
          }
        });
        g(i, t.rect);
      }
    }
    this.applyHighlight();
  }
  applyHighlight() {
    for (const e of this.layers.values()) e.toggleAttribute("data-highlight", this.marks.checked);
  }
  listItem(e, s) {
    const t = this.t, o = [e.required ? t("required") : "", e.readonly ? t("readonly") : ""].filter(Boolean).join(", ");
    return a("li", {}, a(
      "button",
      {
        class: "pdfe-an-item",
        attrs: { type: "button", "data-testid": "forms-item", "data-field-index": s },
        on: { click: () => this.focusField(e) }
      },
      a("span", { class: "pdfe-an-item-head", text: y(e) }),
      a("span", { class: "pdfe-an-item-text", text: `${t(F(e))} · ${t("itemPage", { n: e.page + 1 })}${o ? ` · ${o}` : ""}` })
    ));
  }
  focusField(e) {
    this.host.viewport.scrollToRect(e.page, m(e)), (this.controls.get(e.id)?.[0] ?? this.layers.get(e.page)?.querySelector(`[data-field-id="${e.id}"]`))?.focus();
  }
}
function D(n) {
  return n.addStyles(T), n.addStyles(C), new E(n);
}
export {
  D as create
};
