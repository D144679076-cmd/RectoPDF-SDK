var y = Object.defineProperty;
var x = (r, t, e) => t in r ? y(r, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : r[t] = e;
var i = (r, t, e) => x(r, typeof t != "symbol" ? t + "" : t, e);
import { a as w, c as M } from "./aux-i18n-BfNY3Zi-.js";
import { h as n, c as u, p as C, P as A } from "./index-CwcHvb5Y.js";
import { W as P, P as T, w as B, a as R, l as S, t as m, b as f } from "./words-C41XvBFk.js";
const E = '.pdfe-btn-danger{border:none;background:#b91c1c;color:#fff}.pdfe-btn-danger:hover:not(:disabled){background:#991b1b}.pdfe-redact-history{display:flex;gap:6px}.pdfe-redact-history .pdfe-btn{flex:1;padding:0 6px}.pdfe-redact-item{display:flex;gap:6px;align-items:center;justify-content:space-between;font-size:12px;padding:4px 0;border-bottom:1px solid var(--_border-soft)}.pdfe-redact-item-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.pdfe-redact-item .pdfe-btn{height:28px;padding:0 8px}.pdfe-redact-mark{position:absolute;background:#b91c1c47;border:2px dashed #B91C1C;pointer-events:none}.pdfe-redact-dialog{max-width:440px}.pdfe-redact-ack{display:flex;gap:8px;align-items:center;font-size:13px}.pdfe-scroll[data-redact-on]:not([data-redact-on=""]) .pdfe-page{cursor:crosshair}';
function L(r) {
  return new Promise((t) => {
    const e = `pdfe-rd-${Math.random().toString(36).slice(2, 8)}`, s = n("input", { attrs: { type: "checkbox", "data-testid": "redact-ack" } }), a = n("button", { class: "pdfe-btn pdfe-btn-ghost", text: r.cancel, attrs: { type: "button", "data-testid": "redact-cancel" } }), d = n("button", { class: "pdfe-btn pdfe-btn-danger", text: r.confirm, attrs: { type: "button", disabled: !0, "data-testid": "redact-confirm" } });
    s.addEventListener("change", () => d.disabled = !s.checked);
    const o = (g) => {
      p.remove(), r.returnFocus?.focus(), t(g);
    };
    a.addEventListener("click", () => o(!1)), d.addEventListener("click", () => {
      s.checked && o(!0);
    });
    const h = n(
      "div",
      {
        class: "pdfe-dialog pdfe-redact-dialog",
        attrs: { role: "alertdialog", "aria-modal": "true", "aria-labelledby": `${e}-t`, "aria-describedby": `${e}-d`, "data-testid": "redact-dialog" },
        on: {
          keydown: (g) => {
            const c = g;
            if (c.key === "Escape")
              c.stopPropagation(), o(!1);
            else if (c.key === "Tab") {
              const l = [s, a, d].filter((k) => !k.disabled), b = h.getRootNode().activeElement, v = l.indexOf(b);
              c.preventDefault(), l[(v + (c.shiftKey ? l.length - 1 : 1)) % l.length].focus();
            }
          }
        }
      },
      n("h2", { text: r.title, attrs: { id: `${e}-t` } }),
      n("div", { attrs: { id: `${e}-d` } }, n("p", { text: r.body }), n("p", { text: r.notes })),
      n("label", { class: "pdfe-redact-ack" }, s, r.ack),
      n("div", { class: "pdfe-dialog-actions" }, a, d)
    ), p = n("div", { class: "pdfe-modal" }, h);
    r.host.append(p), a.focus();
  });
}
class H {
  constructor() {
    i(this, "list", []);
    i(this, "undoStack", []);
    i(this, "redoStack", []);
    i(this, "next", 1);
    i(this, "listeners", /* @__PURE__ */ new Set());
  }
  get marks() {
    return this.list;
  }
  get canUndo() {
    return this.undoStack.length > 0;
  }
  get canRedo() {
    return this.redoStack.length > 0;
  }
  subscribe(t) {
    return this.listeners.add(t), () => this.listeners.delete(t);
  }
  commit(t) {
    this.undoStack.push(this.list), this.redoStack = [], this.list = t, this.emit();
  }
  emit() {
    for (const t of [...this.listeners]) t();
  }
  /** Add one or more marks as a single undo step; returns the new ids. */
  add(t) {
    const e = t.filter((s) => s.box[2] - s.box[0] > 0.5 && s.box[3] - s.box[1] > 0.5).map((s) => ({ ...s, id: this.next++ }));
    return e.length ? (this.commit([...this.list, ...e]), e.map((s) => s.id)) : [];
  }
  remove(t) {
    return this.list.some((e) => e.id === t) ? (this.commit(this.list.filter((e) => e.id !== t)), !0) : !1;
  }
  undo() {
    const t = this.undoStack.pop();
    return t ? (this.redoStack.push(this.list), this.list = t, this.emit(), !0) : !1;
  }
  redo() {
    const t = this.redoStack.pop();
    return t ? (this.undoStack.push(this.list), this.list = t, this.emit(), !0) : !1;
  }
  /** Forget everything (new document, or after applying). */
  reset() {
    this.list = [], this.undoStack = [], this.redoStack = [], this.emit();
  }
  /** Marks grouped by page, ascending. */
  byPage() {
    const t = /* @__PURE__ */ new Map();
    for (const e of [...this.list].sort((s, a) => s.page - a.page)) t.set(e.page, [...t.get(e.page) ?? [], e]);
    return t;
  }
}
function N(r, t) {
  return r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1];
}
class $ {
  constructor(t, e) {
    i(this, "el");
    i(this, "upsell");
    i(this, "body");
    i(this, "modeBtns", /* @__PURE__ */ new Map());
    i(this, "hint");
    i(this, "match");
    i(this, "centre");
    i(this, "msg");
    i(this, "undoBtn");
    i(this, "redoBtn");
    i(this, "title");
    i(this, "list");
    i(this, "applyBtn");
    i(this, "help");
    this.t = t, this.cb = e, this.upsell = n("p", { class: "pdfe-upsell", text: t("upsell"), attrs: { "data-testid": "redact-upsell" } });
    const s = n("div", { class: "pdfe-an-tools", attrs: { role: "group", "aria-label": t("modeLabel") } });
    for (const a of ["text", "area"]) {
      const d = n("button", {
        class: "pdfe-btn pdfe-btn-ghost",
        text: t(a === "text" ? "modeText" : "modeArea"),
        attrs: { type: "button", "aria-pressed": "false", "data-redact-mode": a },
        on: { click: () => e.onMode(a) }
      });
      this.modeBtns.set(a, d), s.append(d);
    }
    this.hint = n("p", { class: "pdfe-hint" }), this.match = n("button", { class: "pdfe-btn pdfe-btn-ghost", text: t("markMatch"), attrs: { type: "button", "data-testid": "redact-match" }, on: { click: () => e.onMatch() } }), this.centre = n("button", { class: "pdfe-btn pdfe-btn-ghost", text: t("atCentre"), attrs: { type: "button", "data-testid": "redact-centre" }, on: { click: () => e.onCentre() } }), this.msg = n("p", { class: "pdfe-hint", attrs: { role: "status", "aria-live": "polite", "data-testid": "redact-msg" } }), this.undoBtn = n("button", { class: "pdfe-btn pdfe-btn-ghost", text: t("undoMark"), attrs: { type: "button", disabled: !0, "data-testid": "redact-undo" }, on: { click: () => e.onUndo() } }), this.redoBtn = n("button", { class: "pdfe-btn pdfe-btn-ghost", text: t("redoMark"), attrs: { type: "button", disabled: !0, "data-testid": "redact-redo" }, on: { click: () => e.onRedo() } }), this.title = n("h4"), this.list = n("ul", { class: "pdfe-an-list", attrs: { "aria-label": t("listLabel"), "data-testid": "redact-list" } }), this.applyBtn = n("button", { class: "pdfe-btn pdfe-btn-danger", text: t("apply"), attrs: { type: "button", disabled: !0, "data-testid": "redact-apply" } }), this.applyBtn.addEventListener("click", () => e.onApply(this.applyBtn)), this.help = n("p", { class: "pdfe-hint", text: t("applyHelp") }), this.body = n(
      "div",
      { class: "pdfe-an-body" },
      n("p", { class: "pdfe-hint", text: t("intro"), attrs: { "data-testid": "redact-intro" } }),
      s,
      this.hint,
      n("div", { class: "pdfe-an-quick" }, this.match, this.centre, this.msg),
      n("div", { class: "pdfe-redact-history" }, this.undoBtn, this.redoBtn),
      n("section", { class: "pdfe-an-comments" }, this.title, this.list),
      this.applyBtn,
      this.help
    ), this.el = n("div", { class: "pdfe-annot pdfe-redact", attrs: { "data-testid": "redact-panel" } }, n("h3", { text: t("title") }), this.upsell, this.body), this.setMarks([]);
  }
  setAvailability(t) {
    this.upsell.hidden = t !== "upsell", t === "encrypted" ? this.upsell.textContent = this.t("encrypted") : this.upsell.textContent = this.t("upsell"), this.upsell.hidden = t === "ok", this.body.hidden = t !== "ok";
  }
  setMode(t) {
    for (const [e, s] of this.modeBtns) s.setAttribute("aria-pressed", String(e === t));
    this.hint.textContent = this.t(t === "text" ? "hintText" : "hintArea"), this.match.hidden = t !== "text", this.centre.hidden = t !== "area";
  }
  message(t) {
    this.msg.textContent = t;
  }
  setHistory(t, e) {
    this.undoBtn.disabled = !t, this.redoBtn.disabled = !e;
  }
  setMarks(t) {
    if (this.title.textContent = this.t("listTitle", { n: t.length }), this.applyBtn.disabled = t.length === 0, !t.length) {
      this.list.replaceChildren(n("li", { class: "pdfe-hint", text: this.t("listEmpty") }));
      return;
    }
    this.list.replaceChildren(
      ...t.map(
        (e, s) => n(
          "li",
          { class: "pdfe-redact-item", attrs: { "data-testid": "redact-item" } },
          n(
            "span",
            { class: "pdfe-redact-item-text" },
            n("strong", { text: this.t("itemPage", { n: e.page + 1 }) }),
            ` · ${e.text || this.t("itemArea")}`
          ),
          n("button", {
            class: "pdfe-btn pdfe-btn-ghost",
            text: this.t("remove"),
            attrs: { type: "button", "aria-label": this.t("removeItem", { i: s + 1 }) },
            on: { click: () => this.cb.onRemove(e.id) }
          })
        )
      )
    );
  }
}
const D = {
  title: "Redact",
  upsell: "Redaction is part of the Pro plan. Permanently remove text and images from PDFs with a Pro licence.",
  intro: "Mark the areas to remove, review the list, then apply. Applying permanently deletes the covered text, images and drawings from the file.",
  modeLabel: "Mark by",
  modeText: "Select text",
  modeArea: "Draw area",
  hintText: "Click a word or drag across text to mark it. Without a pointer: search for the text and use the button below.",
  hintArea: "Press and drag on the page to mark a rectangle, or use the button below to place one in the centre.",
  markMatch: "Mark current search match",
  atCentre: "Mark an area at centre of page",
  noMatch: "Search for the text first (Ctrl+F), then press Enter to select a match.",
  noText: "No text found there.",
  undoMark: "Undo mark",
  redoMark: "Redo mark",
  listTitle: "Marked areas ({n})",
  listLabel: "Areas marked for redaction",
  listEmpty: "Nothing marked yet.",
  itemPage: "Page {n}",
  itemArea: "Area",
  remove: "Remove",
  removeItem: "Remove mark {i}",
  apply: "Apply redactions…",
  applyHelp: "Marks can be undone until you apply. After applying, the change is permanent and Undo no longer restores the removed content.",
  encrypted: "Password-protected files cannot be redacted here. Save an unprotected copy first.",
  markLabel: "Redaction mark {i} on page {n}",
  dlgTitle: "Permanently redact {n} areas?",
  dlgTitleOne: "Permanently redact 1 area?",
  dlgBody: "The text, images and drawings under every marked area will be removed from the file and replaced with black boxes. This cannot be undone, and the removed content cannot be recovered.",
  dlgNotes: "Annotations under the marked areas are deleted too. Document properties, bookmarks and attachments are not changed. If a line of text is only partly covered, the whole text run it belongs to is removed.",
  dlgAck: "I understand this is permanent",
  dlgCancel: "Cancel",
  dlgApply: "Redact permanently",
  loader: "Applying redactions…",
  done: "Redactions applied: {n} areas. The removed content is gone for good; Undo cannot bring it back.",
  failed: "Redaction failed: {msg}",
  markedAnnounce: "Marked area on page {n}",
  removedAnnounce: "Mark removed"
}, I = {
  title: "Che giấu",
  upsell: "Che giấu thuộc gói Pro. Xóa vĩnh viễn chữ và hình ảnh khỏi PDF với giấy phép Pro.",
  intro: "Đánh dấu các vùng cần xóa, xem lại danh sách rồi áp dụng. Khi áp dụng, chữ, hình ảnh và nét vẽ nằm dưới vùng đó bị xóa vĩnh viễn khỏi tệp.",
  modeLabel: "Cách đánh dấu",
  modeText: "Chọn chữ",
  modeArea: "Vẽ vùng",
  hintText: "Bấm vào một từ hoặc kéo qua đoạn chữ để đánh dấu. Không dùng chuột: tìm đoạn chữ rồi bấm nút bên dưới.",
  hintArea: "Nhấn và kéo trên trang để đánh dấu một hình chữ nhật, hoặc dùng nút bên dưới để đặt một vùng ở giữa trang.",
  markMatch: "Đánh dấu kết quả tìm kiếm hiện tại",
  atCentre: "Đánh dấu một vùng ở giữa trang",
  noMatch: "Hãy tìm đoạn chữ trước (Ctrl+F), rồi nhấn Enter để chọn một kết quả.",
  noText: "Không có chữ ở đó.",
  undoMark: "Hoàn tác đánh dấu",
  redoMark: "Làm lại đánh dấu",
  listTitle: "Vùng đã đánh dấu ({n})",
  listLabel: "Các vùng được đánh dấu để che giấu",
  listEmpty: "Chưa đánh dấu gì.",
  itemPage: "Trang {n}",
  itemArea: "Vùng",
  remove: "Bỏ",
  removeItem: "Bỏ đánh dấu {i}",
  apply: "Áp dụng che giấu…",
  applyHelp: "Có thể hoàn tác các đánh dấu cho đến khi áp dụng. Sau khi áp dụng, thay đổi là vĩnh viễn và Hoàn tác không khôi phục được nội dung đã xóa.",
  encrypted: "Không thể che giấu tệp có mật khẩu ở đây. Hãy lưu một bản không mật khẩu trước.",
  markLabel: "Vùng che giấu {i} ở trang {n}",
  dlgTitle: "Che giấu vĩnh viễn {n} vùng?",
  dlgTitleOne: "Che giấu vĩnh viễn 1 vùng?",
  dlgBody: "Chữ, hình ảnh và nét vẽ dưới mỗi vùng đã đánh dấu sẽ bị xóa khỏi tệp và thay bằng ô đen. Không thể hoàn tác, và không thể khôi phục nội dung đã xóa.",
  dlgNotes: "Các chú thích nằm dưới vùng đánh dấu cũng bị xóa. Thuộc tính tài liệu, dấu trang và tệp đính kèm không thay đổi. Nếu một dòng chữ chỉ bị phủ một phần, toàn bộ đoạn chữ chứa nó sẽ bị xóa.",
  dlgAck: "Tôi hiểu đây là thay đổi vĩnh viễn",
  dlgCancel: "Hủy",
  dlgApply: "Che giấu vĩnh viễn",
  loader: "Đang áp dụng che giấu…",
  done: "Đã che giấu {n} vùng. Nội dung bị xóa không thể lấy lại; Hoàn tác cũng không khôi phục được.",
  failed: "Che giấu không thành công: {msg}",
  markedAnnounce: "Đã đánh dấu một vùng ở trang {n}",
  removedAnnounce: "Đã bỏ đánh dấu"
};
class O {
  constructor(t) {
    i(this, "panel");
    i(this, "marks", new H());
    i(this, "t");
    i(this, "view");
    i(this, "drag");
    i(this, "words");
    i(this, "mode", "text");
    i(this, "active", !1);
    i(this, "overlays", []);
    i(this, "previews", []);
    i(this, "busy", !1);
    this.host = t, this.t = w(D, I, t.lang, t.overrides), this.view = new $(this.t, {
      onMode: (e) => this.setMode(e),
      onMatch: () => this.markMatch(),
      onCentre: () => this.markCentre(),
      onUndo: () => this.history("undo"),
      onRedo: () => this.history("redo"),
      onRemove: (e) => {
        this.marks.remove(e), this.host.announce(this.t("removedAnnounce"));
      },
      onApply: (e) => void this.apply(e)
    }), this.panel = this.view.el, this.words = new P((e) => t.session()?.textSpans(e) ?? []), this.drag = new T(t.viewport.scroller, {
      move: (e) => this.dragMove(e),
      end: (e) => this.dragEnd(e),
      cancel: () => this.clearPreview()
    }), this.marks.subscribe(() => this.refresh()), this.setMode("text"), this.refresh();
  }
  get availability() {
    return this.host.tier() === "Free" ? "upsell" : this.host.session()?.encrypted ? "encrypted" : "ok";
  }
  setMode(t) {
    this.mode = t, this.view.setMode(t), this.view.message("");
  }
  refresh() {
    this.view.setMarks(this.marks.marks), this.view.setHistory(this.marks.canUndo, this.marks.canRedo), this.paint();
  }
  // ── Feature ───────────────────────────────────────────────────────────
  setActive(t) {
    this.active = t, this.view.setAvailability(this.availability), this.drag.enabled = t && this.availability === "ok", this.host.viewport.scroller.dataset.redactOn = t ? this.mode : "", t || this.clearPreview();
  }
  documentChanged() {
    this.words.clear(), this.marks.reset(), this.view.setAvailability(this.availability), this.drag.enabled = this.active && this.availability === "ok";
  }
  scaleChanged() {
    this.paint();
  }
  historyChanged() {
    this.words.clear();
  }
  history(t) {
    return t === "undo" ? this.marks.undo() : this.marks.redo();
  }
  flush() {
  }
  dispose() {
    this.drag.destroy(), this.clearPreview();
    for (const t of this.overlays) t.remove();
  }
  // ── Marking ───────────────────────────────────────────────────────────
  dims(t) {
    return this.host.session()?.sizes[t];
  }
  user(t, e, s) {
    const a = this.dims(t.page);
    return a ? u(a, e, s, this.host.viewport.scale) : [0, 0];
  }
  selected(t) {
    const e = this.words.get(t.page), s = this.user(t, t.x0, t.y0);
    if (!t.moved) {
      const a = B(e, s[0], s[1], 3);
      return a < 0 ? [] : [e[a]];
    }
    return R(e, s, this.user(t, t.x, t.y));
  }
  areaBox(t) {
    const [e, s] = this.user(t, t.x0, t.y0), [a, d] = this.user(t, t.x, t.y);
    return [Math.min(e, a), Math.min(s, d), Math.max(e, a), Math.max(s, d)];
  }
  dragMove(t) {
    this.clearPreview();
    const e = this.mode === "text" ? this.selected(t).map((s) => s.box) : [this.areaBox(t)];
    this.draw(t.el, t.page, e, "pdfe-an-preview", this.previews);
  }
  dragEnd(t) {
    if (this.clearPreview(), this.mode === "text") {
      const e = this.selected(t);
      if (!e.length) return this.host.announce(this.t("noText"));
      this.addWords(t.page, e);
    } else t.moved && this.addArea(t.page, this.areaBox(t));
  }
  addWords(t, e) {
    this.marks.add(S(e).map((s) => ({ page: t, box: s, text: m(e.filter((a) => a.box[1] < s[3] && a.box[3] > s[1])) }))), this.host.announce(this.t("markedAnnounce", { n: t + 1 }));
  }
  addArea(t, e) {
    const s = m(f(this.words.get(t), e));
    this.marks.add([{ page: t, box: e, text: s }]), this.host.announce(this.t("markedAnnounce", { n: t + 1 }));
  }
  markMatch() {
    const t = this.host.currentMatch();
    if (!t) return this.view.message(this.t("noMatch"));
    const e = f(this.words.get(t.page), t.bounds);
    if (!e.length) return this.view.message(this.t("noText"));
    this.view.message(""), this.addWords(t.page, e);
  }
  markCentre() {
    const t = this.host.viewport, e = t.scroller.scrollTop + t.scroller.clientHeight / 2;
    let s = 0;
    t.layout.tops.forEach((h, p) => {
      h <= e && (s = p);
    });
    const a = this.dims(s);
    if (!a) return;
    const [d, o] = u(a, a.widthPt / 2, a.heightPt / 2, 1);
    this.addArea(s, [d - 80, o - 12, d + 80, o + 12]);
  }
  // ── Drawing ───────────────────────────────────────────────────────────
  draw(t, e, s, a, d, o) {
    const h = this.dims(e);
    h && s.forEach((p, g) => {
      const c = C(p, h, this.host.viewport.scale), l = n("div", { class: a, attrs: o ? { role: "img", "aria-label": o(g), "data-testid": "redact-mark" } : { "aria-hidden": "true" } });
      Object.assign(l.style, { left: `${c.left}px`, top: `${c.top}px`, width: `${c.width}px`, height: `${c.height}px` }), t.append(l), d.push(l);
    });
  }
  paint() {
    for (const e of this.overlays) e.remove();
    this.overlays = [];
    let t = 0;
    for (const e of this.marks.marks) {
      const s = this.host.viewport.pageEl(e.page);
      s && this.draw(s, e.page, [e.box], "pdfe-redact-mark", this.overlays, () => this.t("markLabel", { i: ++t, n: e.page + 1 }));
    }
  }
  clearPreview() {
    for (const t of this.previews) t.remove();
    this.previews = [];
  }
  // ── Apply ─────────────────────────────────────────────────────────────
  async apply(t) {
    const e = [...this.marks.marks], s = this.host.session();
    if (!s || !e.length || this.busy) return;
    const a = e.length;
    if (await L({
      host: this.host.root,
      title: a === 1 ? this.t("dlgTitleOne") : this.t("dlgTitle", { n: a }),
      body: this.t("dlgBody"),
      notes: this.t("dlgNotes"),
      ack: this.t("dlgAck"),
      cancel: this.t("dlgCancel"),
      confirm: this.t("dlgApply"),
      returnFocus: t
    })) {
      this.busy = !0, this.host.busy.begin("redact", this.t("loader"));
      try {
        this.host.flushText(), await new Promise((h) => setTimeout(h, 0));
        const o = U(s.save(), e);
        this.marks.reset(), await this.host.replaceDocument(o), this.host.announce(this.t("done", { n: a })), this.view.message(this.t("done", { n: a }));
      } catch (o) {
        const h = this.t("failed", { msg: o instanceof Error ? o.message : String(o) });
        this.view.message(h), this.host.announce(h), this.host.onError(o);
      } finally {
        this.busy = !1, this.host.busy.end("redact");
      }
    }
  }
}
function U(r, t) {
  const e = A.open(r);
  try {
    const s = /* @__PURE__ */ new Map();
    for (const a of t) s.set(a.page, [...s.get(a.page) ?? [], a]);
    for (const [a, d] of s)
      for (const o of e.listMarkup(a))
        d.some((h) => N(o.rect, h.box)) && e.deleteMarkup(a, o.id);
    for (const a of t) e.addRedact(a.page, a.box[0], a.box[1], a.box[2] - a.box[0], a.box[3] - a.box[1]);
    return e.applyRedactions(), e.save();
  } finally {
    e.free();
  }
}
function q(r) {
  return r.addStyles(M), r.addStyles(E), new O(r);
}
export {
  q as create
};
