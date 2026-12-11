var B = Object.defineProperty;
var O = (a, t, e) => t in a ? B(a, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : a[t] = e;
var r = (a, t, e) => O(a, typeof t != "symbol" ? t + "" : t, e);
import { a as I, c as L } from "./aux-i18n-BfNY3Zi-.js";
import { c as g, u as S, h, p as D } from "./index-DvihhpZt.js";
import { W as q, P as $, w as H, a as R, q as G, u as U, t as K } from "./words-C41XvBFk.js";
const N = [
  { id: "select", label: "select", hint: "hintSelect" },
  { id: "highlight", label: "highlight", hint: "hintMarkup" },
  { id: "underline", label: "underline", hint: "hintMarkup" },
  { id: "strikeout", label: "strikeout", hint: "hintMarkup" },
  { id: "note", label: "note", hint: "hintNote" },
  { id: "ink", label: "ink", hint: "hintInk" },
  { id: "square", label: "square", hint: "hintShape" },
  { id: "circle", label: "circle", hint: "hintShape" }
], m = [
  { key: "swatchYellow", rgb: [1, 0.92, 0.2] },
  { key: "swatchGreen", rgb: [0.3, 0.85, 0.4] },
  { key: "swatchBlue", rgb: [0.2, 0.45, 0.95] },
  { key: "swatchRed", rgb: [0.9, 0.15, 0.15] },
  { key: "swatchOrange", rgb: [1, 0.55, 0.1] },
  { key: "swatchBlack", rgb: [0, 0, 0] }
];
function A(a) {
  switch (a) {
    case "highlight":
      return m[0].rgb;
    case "underline":
      return m[2].rgb;
    case "strikeout":
    case "square":
    case "circle":
    case "ink":
      return m[3].rgb;
    case "note":
      return [1, 0.85, 0.2];
    default:
      return m[0].rgb;
  }
}
function V(a) {
  return a === "highlight" ? 0.5 : 1;
}
function k(a) {
  return a === "highlight" || a === "underline" || a === "strikeout";
}
function y(a) {
  return a === "square" || a === "circle";
}
function C(a) {
  return `#${a.map((t) => Math.round(Math.max(0, Math.min(1, t)) * 255).toString(16).padStart(2, "0")).join("")}`;
}
function F(a) {
  const t = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(a.trim());
  return t ? [parseInt(t[1], 16) / 255, parseInt(t[2], 16) / 255, parseInt(t[3], 16) / 255] : null;
}
function M(a) {
  switch (a) {
    case "Highlight":
      return "typeHighlight";
    case "Underline":
      return "typeUnderline";
    case "StrikeOut":
      return "typeStrike";
    case "Text":
      return "typeNote";
    case "Ink":
      return "typeInk";
    case "Square":
      return "typeSquare";
    case "Circle":
      return "typeCircle";
    default:
      return "typeOther";
  }
}
function W(a) {
  return a === "select" ? null : a;
}
class z {
  constructor() {
    r(this, "s", { tool: "select", color: A("highlight"), opacity: 1, width: 2, selected: null, pendingNote: null });
    r(this, "colorTouched", !1);
    r(this, "opacityTouched", !1);
    r(this, "listeners", /* @__PURE__ */ new Set());
  }
  get view() {
    return this.s;
  }
  subscribe(t) {
    return this.listeners.add(t), () => this.listeners.delete(t);
  }
  set(t) {
    this.s = { ...this.s, ...t };
    for (const e of [...this.listeners]) e(this.s);
  }
  setTool(t) {
    const e = { tool: t, pendingNote: null };
    !this.colorTouched && t !== "select" && (e.color = A(t)), !this.opacityTouched && t !== "select" && (e.opacity = V(t)), t !== "select" && (e.selected = null), this.set(e);
  }
  /** Pick a colour (the user's choice then survives tool changes). */
  setColor(t) {
    this.colorTouched = !0, this.set({ color: t });
  }
  setOpacity(t) {
    this.opacityTouched = !0, this.set({ opacity: Math.max(0.05, Math.min(1, t)) });
  }
  setWidth(t) {
    this.set({ width: Math.max(0.5, Math.min(20, t)) });
  }
  select(t) {
    this.s.selected !== t && this.set({ selected: t });
  }
  setPendingNote(t) {
    this.set({ pendingNote: t });
  }
  /** Reflect the properties of the selected annotation in the pickers (does not count as a user choice). */
  adopt(t) {
    this.set({ color: t.color, opacity: t.opacity, width: t.width });
  }
}
function P(a, t, e) {
  const s = g(a, 0, 0, 1), i = g(a, t, e, 1);
  return [i[0] - s[0], i[1] - s[1]];
}
function T(a, t, e, s, i, n) {
  const [o, l] = g(a, e, s, t), [u, d] = g(a, i, n, t);
  return [Math.min(o, u), Math.min(l, d), Math.max(o, u), Math.max(l, d)];
}
const Y = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
function j(a, t, e, s, i = 8) {
  let [n, o, l, u] = a;
  return t.includes("w") && (n = Math.min(n + e, l - i)), t.includes("e") && (l = Math.max(l + e, n + i)), t.includes("n") && (o = Math.min(o + s, u - i)), t.includes("s") && (u = Math.max(u + s, o + i)), [n, o, l, u];
}
function E(a, t, e) {
  const [s, i] = S(a, e[0], e[1]), [n, o] = S(a, e[2], e[3]);
  return [Math.min(s, n) * t, Math.min(i, o) * t, Math.max(s, n) * t, Math.max(i, o) * t];
}
function X(a, t = 1.5) {
  const e = [];
  for (const i of a) {
    const n = e[e.length - 1];
    (!n || Math.hypot(i[0] - n[0], i[1] - n[1]) >= t) && e.push(i);
  }
  const s = a[a.length - 1];
  return s && e.length && e[e.length - 1] !== s && e.push(s), e;
}
function _(a, t = 160, e = 90) {
  const [s, i] = g(a, a.widthPt / 2, a.heightPt / 2, 1);
  return [s - t / 2, i - e / 2, s + t / 2, i + e / 2];
}
const J = /* @__PURE__ */ new Set(["Highlight", "Underline", "StrikeOut", "Text", "Ink", "Square", "Circle", "FreeText", "Stamp"]);
class Q {
  constructor(t, e) {
    r(this, "layers", /* @__PURE__ */ new Map());
    /** Boxes accept the pointer (Select sub-tool) or let it through (drawing sub-tools). */
    r(this, "interactive", !1);
    r(this, "items", []);
    r(this, "selected", null);
    this.host = t, this.cb = e;
  }
  /** Redraw every page layer. */
  paint(t, e) {
    this.items = [...t], this.selected = e;
    for (const i of this.layers.values()) i.remove();
    this.layers.clear();
    const s = this.host.scale();
    for (const i of this.items) {
      const n = this.host.pageEl(i.page), o = this.host.dims(i.page);
      if (!n || !o || !J.has(i.subtype)) continue;
      let l = this.layers.get(i.page);
      l || (l = h("div", { class: "pdfe-an-layer", attrs: { "data-interactive": this.interactive ? "on" : "off" } }), n.append(l), this.layers.set(i.page, l)), l.append(this.box(i, o, s));
    }
  }
  /** Switch pointer handling without rebuilding. */
  setInteractive(t) {
    this.interactive = t;
    for (const e of this.layers.values()) e.setAttribute("data-interactive", t ? "on" : "off");
  }
  clear() {
    for (const t of this.layers.values()) t.remove();
    this.layers.clear(), this.items = [];
  }
  /** Focus the box of annotation `id` (keyboard users come back here after the panel). */
  focus(t) {
    this.layers.get(this.items.find((e) => e.id === t)?.page ?? -1)?.querySelector(`[data-annot-id="${t}"]`)?.focus();
  }
  box(t, e, s) {
    const [i, n, o, l] = E(e, s, t.rect), u = t.subtype === "Square" || t.subtype === "Circle", d = t.id === this.selected, c = h("div", {
      class: `pdfe-an${d ? " is-selected" : ""}`,
      attrs: {
        role: "button",
        tabindex: d || !this.interactive ? 0 : -1,
        "aria-pressed": d ? "true" : "false",
        "aria-label": this.host.label("boxLabel", { type: this.host.label(M(t.subtype)), n: t.page + 1 }),
        "data-annot-id": t.id,
        "data-testid": "annot-box",
        "data-pdfe-nodraw": ""
      }
    });
    if (Object.assign(c.style, { left: `${i}px`, top: `${n}px`, width: `${Math.max(o - i, 6)}px`, height: `${Math.max(l - n, 6)}px` }), c.addEventListener("pointerdown", (p) => this.press(p, t, c, e, s, null)), c.addEventListener("keydown", (p) => this.key(p, t, e)), c.addEventListener("click", () => this.cb.onSelect(t.id)), d && u)
      for (const p of Y) {
        const w = h("span", { class: `pdfe-an-handle is-${p}`, attrs: { "data-handle": p, "data-pdfe-nodraw": "", "aria-hidden": "true" } });
        w.addEventListener("pointerdown", (b) => this.press(b, t, c, e, s, p)), c.append(w);
      }
    return c;
  }
  key(t, e, s) {
    if (t.key === "Delete" || t.key === "Backspace") {
      t.preventDefault(), this.cb.onDelete(e);
      return;
    }
    if (t.key === "Enter" || t.key === " ") {
      t.preventDefault(), this.cb.onSelect(e.id);
      return;
    }
    const i = t.shiftKey ? 10 : 1, o = { ArrowLeft: [-i, 0], ArrowRight: [i, 0], ArrowUp: [0, -i], ArrowDown: [0, i] }[t.key];
    if (!o) return;
    t.preventDefault(), t.stopPropagation();
    const [l, u] = P(s, o[0], o[1]);
    this.cb.onMove(e, l, u);
  }
  /** Pointer press on a box (move) or on a handle (resize). */
  press(t, e, s, i, n, o) {
    if (!this.interactive || t.button !== 0) return;
    t.preventDefault(), t.stopPropagation(), this.cb.onSelect(e.id);
    const l = t.clientX, u = t.clientY, d = E(i, n, e.rect);
    let c = d, p = !1;
    const w = (v) => {
      const f = v.clientX - l, x = v.clientY - u;
      !p && Math.hypot(f, x) < 3 || (p = !0, c = o ? j(d, o, f, x) : [d[0] + f, d[1] + x, d[2] + f, d[3] + x], Object.assign(s.style, { left: `${c[0]}px`, top: `${c[1]}px`, width: `${c[2] - c[0]}px`, height: `${c[3] - c[1]}px` }));
    }, b = () => {
      if (window.removeEventListener("pointermove", w), window.removeEventListener("pointerup", b), !!p)
        if (o) this.cb.onResize(e, T(i, n, c[0], c[1], c[2], c[3]));
        else {
          const [v, f] = P(i, (c[0] - d[0]) / n, (c[1] - d[1]) / n);
          this.cb.onMove(e, v, f);
        }
    };
    window.addEventListener("pointermove", w), window.addEventListener("pointerup", b);
  }
}
class Z {
  constructor(t, e) {
    r(this, "el");
    r(this, "body");
    r(this, "upsell");
    r(this, "toolBtns", /* @__PURE__ */ new Map());
    r(this, "swatches", []);
    r(this, "custom");
    r(this, "opacity");
    r(this, "opacityOut");
    r(this, "width");
    r(this, "widthRow");
    r(this, "hint");
    r(this, "centre");
    r(this, "match");
    r(this, "matchMsg");
    r(this, "noteBox");
    r(this, "noteText");
    r(this, "selBox");
    r(this, "selTitle");
    r(this, "selText");
    r(this, "selId", null);
    r(this, "commentsTitle");
    r(this, "list");
    r(this, "selType", "");
    this.t = t, this.cb = e, this.upsell = h("p", { class: "pdfe-upsell", text: t("upsell"), attrs: { "data-testid": "annot-upsell" } });
    const s = h("div", { class: "pdfe-an-tools", attrs: { role: "group", "aria-label": t("toolsLabel") } });
    for (const n of N) {
      const o = h("button", {
        class: "pdfe-btn pdfe-btn-ghost",
        text: t(n.label),
        attrs: { type: "button", "aria-pressed": "false", "data-annot-tool": n.id },
        on: { click: () => e.onTool(n.id) }
      });
      this.toolBtns.set(n.id, o), s.append(o);
    }
    this.hint = h("p", { class: "pdfe-hint", attrs: { "data-testid": "annot-hint" } });
    const i = h("div", { class: "pdfe-an-swatches", attrs: { role: "group", "aria-label": t("colour") } });
    for (const n of m) {
      const o = h("button", {
        class: "pdfe-an-swatch",
        attrs: { type: "button", "aria-pressed": "false", "aria-label": t(n.key), title: t(n.key), "data-color": C(n.rgb) },
        on: { click: () => e.onColor(n.rgb) }
      });
      o.style.background = C(n.rgb), this.swatches.push(o), i.append(o);
    }
    this.custom = h("input", {
      class: "pdfe-an-custom",
      attrs: { type: "color", "aria-label": t("colourPick"), title: t("colourPick"), "data-testid": "annot-colour" },
      on: { change: () => {
        const n = F(this.custom.value);
        n && e.onColor(n);
      } }
    }), i.append(this.custom), this.opacityOut = h("output", { text: t("opacityValue", { n: 100 }) }), this.opacity = h("input", {
      attrs: { type: "range", min: 5, max: 100, step: 5, value: 100, "aria-label": t("opacity"), "data-testid": "annot-opacity" },
      on: {
        input: () => this.opacityOut.textContent = t("opacityValue", { n: this.opacity.value }),
        change: () => e.onOpacity(Number(this.opacity.value) / 100)
      }
    }), this.width = h("select", {
      attrs: { "aria-label": t("width") },
      on: { change: () => e.onWidth(Number(this.width.value)) }
    });
    for (const n of [1, 2, 3, 5, 8]) this.width.append(h("option", { text: `${n} pt`, attrs: { value: n } }));
    this.width.value = "2", this.widthRow = h("label", { class: "pdfe-field" }, t("width"), this.width), this.centre = h("button", { class: "pdfe-btn pdfe-btn-ghost", text: t("atCentre"), attrs: { type: "button", "data-testid": "annot-centre" }, on: { click: () => e.onCentre() } }), this.match = h("button", { class: "pdfe-btn pdfe-btn-ghost", text: t("markMatch"), attrs: { type: "button", "data-testid": "annot-match" }, on: { click: () => e.onMatch() } }), this.matchMsg = h("p", { class: "pdfe-hint", attrs: { role: "status", "aria-live": "polite", "data-testid": "annot-msg" } }), this.noteText = h("textarea", { attrs: { rows: 4, "aria-label": t("noteText"), "data-testid": "annot-note-text" }, on: {
      keydown: (n) => {
        const o = n;
        o.stopPropagation(), o.key === "Enter" && (o.ctrlKey || o.metaKey) ? (o.preventDefault(), e.onNoteAdd(this.noteText.value)) : o.key === "Escape" && (o.preventDefault(), e.onNoteCancel());
      }
    } }), this.noteBox = h(
      "section",
      { class: "pdfe-an-note", attrs: { "aria-label": t("newNote"), "data-testid": "annot-note-form" } },
      h("h4", { text: t("newNote") }),
      this.noteText,
      h(
        "div",
        { class: "pdfe-dialog-actions" },
        h("button", { class: "pdfe-btn pdfe-btn-ghost", text: t("noteCancel"), attrs: { type: "button" }, on: { click: () => e.onNoteCancel() } }),
        h("button", { class: "pdfe-btn pdfe-btn-primary", text: t("noteAdd"), attrs: { type: "button", "data-testid": "annot-note-add" }, on: { click: () => e.onNoteAdd(this.noteText.value) } })
      )
    ), this.noteBox.hidden = !0, this.selTitle = h("h4"), this.selText = h("textarea", { attrs: { rows: 3, "aria-label": t("contents"), "data-testid": "annot-contents" }, on: {
      keydown: (n) => n.stopPropagation(),
      change: () => {
        this.selId !== null && e.onContents(this.selId, this.selText.value);
      }
    } }), this.selBox = h(
      "section",
      { class: "pdfe-an-sel", attrs: { "data-testid": "annot-selected" } },
      this.selTitle,
      h("label", { class: "pdfe-field" }, t("contents"), this.selText),
      h("button", { class: "pdfe-btn pdfe-btn-ghost", text: t("delete"), attrs: { type: "button", "data-testid": "annot-delete" }, on: { click: () => {
        this.selId !== null && e.onDelete(this.selId);
      } } })
    ), this.selBox.hidden = !0, this.commentsTitle = h("h4"), this.list = h("ul", { class: "pdfe-an-list", attrs: { "aria-label": t("commentsList"), "data-testid": "comments-list" } }), this.body = h(
      "div",
      { class: "pdfe-an-body" },
      s,
      this.hint,
      h("div", { class: "pdfe-an-opts" }, i, h("label", { class: "pdfe-field" }, t("opacity"), h("span", { class: "pdfe-an-range" }, this.opacity, this.opacityOut)), this.widthRow),
      h("div", { class: "pdfe-an-quick" }, this.centre, this.match, this.matchMsg),
      this.noteBox,
      this.selBox,
      h("section", { class: "pdfe-an-comments", attrs: { "aria-label": t("commentsTitle", { n: 0 }) } }, this.commentsTitle, this.list)
    ), this.el = h("div", { class: "pdfe-annot", attrs: { "data-testid": "annot-panel" } }, h("h3", { text: t("title") }), this.upsell, this.body), this.setAvailable(!0), this.setItems([]);
  }
  setAvailable(t) {
    this.upsell.hidden = t, this.body.hidden = !t;
  }
  /** Reflect the tool state. */
  update(t) {
    for (const [i, n] of this.toolBtns) n.setAttribute("aria-pressed", String(i === t.tool));
    const e = C(t.color);
    for (const i of this.swatches) i.setAttribute("aria-pressed", String(i.dataset.color === e));
    this.custom.value = e, this.opacity.value = String(Math.round(t.opacity * 100)), this.opacityOut.textContent = this.t("opacityValue", { n: Math.round(t.opacity * 100) }), this.width.value = String(t.width);
    const s = N.find((i) => i.id === t.tool);
    this.hint.textContent = s ? this.t(s.hint) : "", this.widthRow.hidden = !(t.tool === "ink" || y(t.tool) || this.selType === "Ink" || this.selType === "Square" || this.selType === "Circle"), this.centre.hidden = !(t.tool === "note" || y(t.tool)), this.match.hidden = !k(t.tool), t.tool !== "select" && (this.matchMsg.textContent = ""), this.noteBox.hidden = !t.pendingNote, t.pendingNote && (this.noteText.value = "", queueMicrotask(() => this.noteText.focus()));
  }
  /** Show the editor for the selected annotation (or hide it). */
  setSelected(t) {
    this.selId = t?.id ?? null, this.selType = t?.subtype ?? "", this.selBox.hidden = !t, t && (this.selTitle.textContent = this.t("selected", { type: this.t(M(t.subtype)) }), this.selText.value = t.contents, this.markCurrent());
  }
  message(t) {
    this.matchMsg.textContent = t;
  }
  focusContents() {
    this.selText.focus();
  }
  /** Rebuild the Comments list. */
  setItems(t) {
    if (this.commentsTitle.textContent = this.t("commentsTitle", { n: t.length }), !t.length) {
      this.list.replaceChildren(h("li", { class: "pdfe-hint", text: this.t("commentsEmpty") }));
      return;
    }
    this.list.replaceChildren(
      ...t.map(
        (e) => h("li", {}, h(
          "button",
          {
            class: "pdfe-an-item",
            attrs: { type: "button", "data-annot-item": e.id, "aria-pressed": "false" },
            on: { click: () => this.cb.onPick(e) }
          },
          h("span", { class: "pdfe-an-item-head", text: `${this.t(M(e.subtype))} · ${this.t("itemPage", { n: e.page + 1 })}` }),
          e.contents ? h("span", { class: "pdfe-an-item-text", text: e.contents }) : null
        ))
      )
    ), this.markCurrent();
  }
  markCurrent() {
    for (const t of this.list.querySelectorAll("[data-annot-item]")) t.setAttribute("aria-pressed", String(Number(t.dataset.annotItem) === this.selId));
  }
}
const tt = {
  title: "Annotate",
  upsell: "Annotations are part of the Pro plan. Highlight, comment, draw and add shapes to PDFs with a Pro licence.",
  toolsLabel: "Annotation tool",
  select: "Select",
  highlight: "Highlight",
  underline: "Underline",
  strikeout: "Strike out",
  note: "Note",
  ink: "Draw",
  square: "Rectangle",
  circle: "Ellipse",
  hintSelect: "Click an annotation to select it. Drag to move it; shapes can be resized with the handles. Arrow keys move, Delete removes.",
  hintMarkup: "Click a word, or drag across text, to mark it. Without a pointer: search for the text, then use the button below.",
  hintNote: "Click the page where the note should go, or use the button below.",
  hintInk: "Press and drag on the page to draw freehand.",
  hintShape: "Press and drag on the page to draw the shape, or use the button below to place one in the centre.",
  colour: "Colour",
  colourPick: "Custom colour",
  opacity: "Opacity",
  opacityValue: "{n}%",
  width: "Line width",
  swatchYellow: "Yellow",
  swatchGreen: "Green",
  swatchBlue: "Blue",
  swatchRed: "Red",
  swatchOrange: "Orange",
  swatchBlack: "Black",
  markMatch: "Mark current search match",
  noMatch: "Search for the text first (Ctrl+F), then press Enter to select a match.",
  atCentre: "Add at centre of page",
  newNote: "New note",
  noteText: "Note text",
  noteAdd: "Add note",
  noteCancel: "Cancel",
  selected: "Selected: {type}",
  contents: "Comment",
  delete: "Delete annotation",
  commentsTitle: "Comments ({n})",
  commentsEmpty: "No annotations yet.",
  commentsList: "Annotations in this document",
  itemPage: "Page {n}",
  typeHighlight: "Highlight",
  typeUnderline: "Underline",
  typeStrike: "Strike out",
  typeNote: "Note",
  typeInk: "Drawing",
  typeSquare: "Rectangle",
  typeCircle: "Ellipse",
  typeOther: "Annotation",
  boxLabel: "{type} on page {n}",
  announceAdded: "{type} added on page {n}",
  announceDeleted: "Annotation deleted",
  announceMoved: "Annotation moved",
  noText: "No text found there.",
  failed: "Could not change the annotation: {msg}",
  loaderAdd: "Adding annotation…"
}, et = {
  title: "Chú thích",
  upsell: "Chú thích thuộc gói Pro. Đánh dấu, bình luận, vẽ và thêm hình khối vào PDF với giấy phép Pro.",
  toolsLabel: "Công cụ chú thích",
  select: "Chọn",
  highlight: "Tô sáng",
  underline: "Gạch chân",
  strikeout: "Gạch ngang",
  note: "Ghi chú",
  ink: "Vẽ",
  square: "Hình chữ nhật",
  circle: "Hình elip",
  hintSelect: "Bấm vào chú thích để chọn. Kéo để di chuyển; hình khối có thể đổi kích thước bằng các điểm nắm. Phím mũi tên để dịch chuyển, Delete để xóa.",
  hintMarkup: "Bấm vào một từ, hoặc kéo qua đoạn chữ để đánh dấu. Không dùng chuột: tìm đoạn chữ rồi bấm nút bên dưới.",
  hintNote: "Bấm vào chỗ cần đặt ghi chú trên trang, hoặc dùng nút bên dưới.",
  hintInk: "Nhấn và kéo trên trang để vẽ tay.",
  hintShape: "Nhấn và kéo trên trang để vẽ hình, hoặc dùng nút bên dưới để đặt một hình ở giữa trang.",
  colour: "Màu",
  colourPick: "Màu tùy chọn",
  opacity: "Độ mờ",
  opacityValue: "{n}%",
  width: "Độ dày nét",
  swatchYellow: "Vàng",
  swatchGreen: "Xanh lá",
  swatchBlue: "Xanh dương",
  swatchRed: "Đỏ",
  swatchOrange: "Cam",
  swatchBlack: "Đen",
  markMatch: "Đánh dấu kết quả tìm kiếm hiện tại",
  noMatch: "Hãy tìm đoạn chữ trước (Ctrl+F), rồi nhấn Enter để chọn một kết quả.",
  atCentre: "Thêm vào giữa trang",
  newNote: "Ghi chú mới",
  noteText: "Nội dung ghi chú",
  noteAdd: "Thêm ghi chú",
  noteCancel: "Hủy",
  selected: "Đang chọn: {type}",
  contents: "Bình luận",
  delete: "Xóa chú thích",
  commentsTitle: "Bình luận ({n})",
  commentsEmpty: "Chưa có chú thích nào.",
  commentsList: "Các chú thích trong tài liệu",
  itemPage: "Trang {n}",
  typeHighlight: "Tô sáng",
  typeUnderline: "Gạch chân",
  typeStrike: "Gạch ngang",
  typeNote: "Ghi chú",
  typeInk: "Nét vẽ",
  typeSquare: "Hình chữ nhật",
  typeCircle: "Hình elip",
  typeOther: "Chú thích",
  boxLabel: "{type} ở trang {n}",
  announceAdded: "Đã thêm {type} ở trang {n}",
  announceDeleted: "Đã xóa chú thích",
  announceMoved: "Đã di chuyển chú thích",
  noText: "Không có chữ ở đó.",
  failed: "Không thể thay đổi chú thích: {msg}",
  loaderAdd: "Đang thêm chú thích…"
};
class st {
  constructor(t) {
    r(this, "panel");
    r(this, "state", new z());
    r(this, "t");
    r(this, "view");
    r(this, "layer");
    r(this, "drag");
    r(this, "words");
    r(this, "items", []);
    r(this, "active", !1);
    r(this, "previews", []);
    r(this, "stroke", []);
    r(this, "strokeEl", null);
    this.host = t, this.t = I(tt, et, t.lang, t.overrides);
    const e = () => t.viewport.scale;
    this.layer = new Q(
      { scale: e, pageEl: (s) => t.viewport.pageEl(s), dims: (s) => t.session()?.sizes[s], label: (s, i) => this.t(s, i) },
      {
        onSelect: (s) => this.select(s),
        onMove: (s, i, n) => this.edit(() => this.ed().updateMarkup(s.id, { translate: [i, n] }), this.t("announceMoved")),
        onResize: (s, i) => this.edit(() => this.ed().updateMarkup(s.id, { rect: i })),
        onDelete: (s) => this.remove(s)
      }
    ), this.view = new Z(this.t, {
      onTool: (s) => this.state.setTool(s),
      onColor: (s) => {
        this.state.setColor(s), this.patchSelected({ color: s });
      },
      onOpacity: (s) => {
        this.state.setOpacity(s), this.patchSelected({ opacity: s });
      },
      onWidth: (s) => this.state.setWidth(s),
      onCentre: () => this.placeAtCentre(),
      onMatch: () => this.markMatch(),
      onNoteAdd: (s) => this.addNote(s),
      onNoteCancel: () => this.state.setPendingNote(null),
      onContents: (s, i) => this.edit(() => this.ed().updateMarkup(s, { contents: i })),
      onDelete: (s) => {
        const i = this.items.find((n) => n.id === s);
        i && this.remove(i);
      },
      onPick: (s) => {
        this.state.setTool("select"), this.select(s.id), t.viewport.scrollToRect(s.page, s.rect), this.layer.focus(s.id);
      }
    }), this.panel = this.view.el, this.words = new q((s) => t.session()?.textSpans(s) ?? []), this.drag = new $(t.viewport.scroller, {
      start: (s) => this.dragStart(s),
      move: (s) => this.dragMove(s),
      end: (s) => this.dragEnd(s),
      cancel: () => this.clearPreview()
    }), this.state.subscribe((s) => {
      this.view.update(s), this.view.setSelected(this.items.find((i) => i.id === s.selected) ?? null), this.syncMode(), this.layer.paint(this.items, s.selected);
    }), this.view.update(this.state.view);
  }
  ed() {
    const t = this.host.session();
    if (!t) throw new Error("No document is open");
    return t.editor;
  }
  get allowed() {
    return this.host.tier() !== "Free";
  }
  syncMode() {
    const t = this.state.view;
    this.drag.enabled = this.active && this.allowed, this.layer.setInteractive(this.active && this.allowed && t.tool === "select"), this.host.viewport.scroller.dataset.annotMode = this.active ? t.tool : "";
  }
  // ── Feature ───────────────────────────────────────────────────────────
  setActive(t) {
    this.active = t, this.view.setAvailable(this.allowed), this.syncMode(), t || (this.clearPreview(), this.state.setPendingNote(null));
  }
  documentChanged() {
    this.words.clear(), this.state.select(null), this.state.setPendingNote(null), this.view.setAvailable(this.allowed), this.reload();
  }
  scaleChanged() {
    this.layer.paint(this.items, this.state.view.selected);
  }
  historyChanged() {
    this.words.clear(), this.reload();
  }
  history() {
    return !1;
  }
  flush() {
  }
  dispose() {
    this.drag.destroy(), this.layer.clear(), this.clearPreview();
  }
  // ── Items ─────────────────────────────────────────────────────────────
  reload() {
    const t = this.host.session(), e = [];
    if (t && this.allowed)
      for (let i = 0; i < t.pageCount; i++)
        try {
          for (const n of t.editor.listMarkup(i)) e.push({ ...n, page: i });
        } catch {
        }
    this.items = e;
    const s = this.state.view.selected;
    s !== null && !e.some((i) => i.id === s) && this.state.select(null), this.view.setItems(e), this.view.setSelected(e.find((i) => i.id === this.state.view.selected) ?? null), this.layer.paint(e, this.state.view.selected);
  }
  select(t) {
    this.state.select(t);
    const e = this.items.find((s) => s.id === t);
    e && this.state.adopt(e);
  }
  /** Run an engine edit, then refresh pages and lists. */
  edit(t, e) {
    try {
      t();
    } catch (s) {
      const i = s instanceof Error ? s.message : String(s);
      return this.host.announce(this.t("failed", { msg: i })), this.view.message(this.t("failed", { msg: i })), this.host.onError(s), !1;
    }
    return this.host.changed(), this.reload(), e && this.host.announce(e), !0;
  }
  add(t, e, s, i = {}) {
    const n = W(e);
    if (!n) return null;
    const o = this.state.view;
    let l = null;
    if (!this.edit(() => {
      l = this.ed().addMarkup(t, n, s, { color: o.color, opacity: o.opacity, width: o.width, ...i });
    }) || l === null) return null;
    const d = this.t(M({ highlight: "Highlight", underline: "Underline", strikeout: "StrikeOut", note: "Text", ink: "Ink", square: "Square", circle: "Circle" }[n]));
    return this.host.announce(this.t("announceAdded", { type: d, n: t + 1 })), (e === "note" || y(e)) && this.select(l), l;
  }
  remove(t) {
    this.edit(() => this.ed().deleteMarkup(t.page, t.id), this.t("announceDeleted"));
  }
  patchSelected(t) {
    const e = this.state.view.selected;
    e !== null && this.allowed && this.edit(() => this.ed().updateMarkup(e, t));
  }
  // ── Creation gestures ─────────────────────────────────────────────────
  dims(t) {
    return this.host.session()?.sizes[t];
  }
  user(t, e, s) {
    const i = this.dims(t.page);
    return i ? g(i, e, s, this.host.viewport.scale) : [0, 0];
  }
  dragStart(t) {
    const e = this.state.view.tool;
    return e === "select" ? (this.select(null), !1) : (e === "ink" && (this.stroke = [[t.x, t.y]], this.drawStroke(t)), !0);
  }
  selection(t) {
    const e = this.words.get(t.page), s = this.user(t, t.x0, t.y0);
    if (!t.moved) {
      const i = H(e, s[0], s[1], 3);
      return i < 0 ? [] : [e[i]];
    }
    return R(e, s, this.user(t, t.x, t.y));
  }
  dragMove(t) {
    const e = this.state.view.tool;
    if (k(e)) this.previewBoxes(t, this.selection(t).map((s) => s.box));
    else if (e === "ink")
      this.stroke.push([t.x, t.y]), this.drawStroke(t);
    else if (y(e)) {
      const s = this.dims(t.page);
      s && this.previewBoxes(t, [T(s, this.host.viewport.scale, t.x0, t.y0, t.x, t.y)]);
    }
  }
  dragEnd(t) {
    const e = this.state.view.tool, s = this.dims(t.page), i = this.stroke;
    if (this.clearPreview(), !!s)
      if (k(e)) {
        const n = this.selection(t);
        if (!n.length) return this.host.announce(this.t("noText"));
        this.addMarkup(t.page, e, n);
      } else if (e === "note") {
        const [n, o] = this.user(t, t.x, t.y);
        this.state.setPendingNote({ page: t.page, x: n, y: o });
      } else if (e === "ink") {
        const n = X(i);
        n.length >= 2 && this.add(t.page, "ink", n.flatMap(([o, l]) => this.user(t, o, l)));
      } else y(e) && t.moved && Math.abs(t.x - t.x0) > 4 && Math.abs(t.y - t.y0) > 4 && this.add(t.page, e, T(s, this.host.viewport.scale, t.x0, t.y0, t.x, t.y));
  }
  addMarkup(t, e, s) {
    const i = G(s), n = U(s.map((l) => l.box));
    this.items.some((l) => l.page === t && l.subtype.toLowerCase() === e.toLowerCase() && l.rect.every((u, d) => Math.abs(u - n[d]) < 0.5)) || this.add(t, e, i, { contents: K(s) });
  }
  previewBoxes(t, e) {
    this.clearPreview();
    const s = this.dims(t.page);
    if (s)
      for (const i of e) {
        const n = D(i, s, this.host.viewport.scale), o = h("div", { class: "pdfe-an-preview", attrs: { "aria-hidden": "true" } });
        Object.assign(o.style, { left: `${n.left}px`, top: `${n.top}px`, width: `${n.width}px`, height: `${n.height}px` }), t.el.append(o), this.previews.push(o);
      }
  }
  drawStroke(t) {
    if (!this.strokeEl) {
      const e = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      e.setAttribute("class", "pdfe-an-stroke"), e.setAttribute("aria-hidden", "true"), this.strokeEl = document.createElementNS("http://www.w3.org/2000/svg", "polyline"), e.append(this.strokeEl), t.el.append(e), this.previews.push(e);
    }
    this.strokeEl.setAttribute("points", this.stroke.map(([e, s]) => `${e},${s}`).join(" "));
  }
  clearPreview() {
    for (const t of this.previews) t.remove();
    this.previews = [], this.strokeEl = null, this.stroke = [];
  }
  // ── Keyboard alternatives ─────────────────────────────────────────────
  currentPage() {
    const t = this.host.session(), e = this.host.viewport, s = e.scroller.scrollTop + e.scroller.clientHeight / 2, i = e.layout;
    let n = 0;
    for (let o = 0; o < i.tops.length; o++) i.tops[o] <= s && (n = o);
    return Math.min(n, (t?.pageCount ?? 1) - 1);
  }
  placeAtCentre() {
    const t = this.state.view.tool, e = this.currentPage(), s = this.dims(e);
    if (!(!s || !this.allowed))
      if (t === "note") {
        const [i, n] = g(s, s.widthPt / 2, s.heightPt / 2, 1);
        this.state.setPendingNote({ page: e, x: i, y: n });
      } else y(t) && this.add(e, t, _(s));
  }
  markMatch() {
    const t = this.state.view.tool, e = this.host.currentMatch();
    if (!k(t)) return;
    if (!e) return this.view.message(this.t("noMatch"));
    const s = this.words.get(e.page).filter((i) => i.box[0] < e.bounds[2] && i.box[2] > e.bounds[0] && i.box[1] < e.bounds[3] && i.box[3] > e.bounds[1]);
    if (!s.length) return this.view.message(this.t("noText"));
    this.addMarkup(e.page, t, s);
  }
  addNote(t) {
    const e = this.state.view.pendingNote;
    e && (this.state.setPendingNote(null), this.add(e.page, "note", [e.x, e.y], { contents: t.trim() }));
  }
}
function ht(a) {
  return a.addStyles(L), new st(a);
}
export {
  ht as create
};
