var u = Object.defineProperty;
var l = (n, e, t) => e in n ? u(n, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : n[e] = t;
var r = (n, e, t) => l(n, typeof e != "symbol" ? e + "" : e, t);
class y {
  constructor(e, t) {
    r(this, "enabled", !1);
    r(this, "drag", null);
    r(this, "down", (e) => {
      if (!this.enabled || e.button !== 0 || this.drag) return;
      const t = e.target;
      if (t?.closest?.("[data-pdfe-nodraw]")) return;
      const o = t?.closest?.("[data-page]");
      if (!o) return;
      const [s, i] = this.local(e, o), a = { page: Number(o.getAttribute("data-page")), el: o, x0: s, y0: i, x: s, y: i, moved: !1 };
      this.handlers.start?.(a, e) !== !1 && (e.preventDefault(), this.drag = a, window.addEventListener("pointermove", this.move), window.addEventListener("pointerup", this.up), window.addEventListener("keydown", this.key, !0));
    });
    r(this, "move", (e) => {
      const t = this.drag;
      t && ([t.x, t.y] = this.local(e, t.el), t.moved = t.moved || Math.hypot(t.x - t.x0, t.y - t.y0) > 4, this.handlers.move?.(t));
    });
    r(this, "up", (e) => {
      const t = this.drag;
      t && ([t.x, t.y] = this.local(e, t.el), t.moved = t.moved || Math.hypot(t.x - t.x0, t.y - t.y0) > 4, this.stop(), this.handlers.end?.(t));
    });
    r(this, "key", (e) => {
      e.key === "Escape" && (e.stopPropagation(), this.abort());
    });
    this.scroller = e, this.handlers = t, e.addEventListener("pointerdown", this.down);
  }
  get dragging() {
    return this.drag !== null;
  }
  /** Stop any drag in progress (calls `cancel`). */
  abort() {
    this.drag && (this.stop(), this.handlers.cancel?.());
  }
  destroy() {
    this.stop(), this.scroller.removeEventListener("pointerdown", this.down);
  }
  local(e, t) {
    const o = t.getBoundingClientRect();
    return [Math.max(0, Math.min(e.clientX - o.left, o.width)), Math.max(0, Math.min(e.clientY - o.top, o.height))];
  }
  stop() {
    this.drag = null, !(typeof window > "u") && (window.removeEventListener("pointermove", this.move), window.removeEventListener("pointerup", this.up), window.removeEventListener("keydown", this.key, !0));
  }
}
const f = 0.82, p = 0.22;
function x(n) {
  const e = [];
  for (const t of n) {
    if (!t.text.trim() || !(t.width > 0)) continue;
    const o = t.height > 0 ? t.height : t.fontSize || 10;
    e.push({ text: t.text, box: [t.x, t.y - p * o, t.x + t.width, t.y + f * o] });
  }
  return e;
}
function g(n, e, t) {
  const o = e < n[0] ? n[0] - e : e > n[2] ? e - n[2] : 0, s = t < n[1] ? n[1] - t : t > n[3] ? t - n[3] : 0;
  return Math.hypot(o, s);
}
function d(n, e, t, o = 2) {
  let s = -1, i = o;
  return n.forEach((a, c) => {
    const h = g(a.box, e, t);
    h <= i && (s = c, i = h);
  }), s;
}
function E(n, e, t, o = 6) {
  const s = d(n, e[0], e[1], o), i = d(n, t[0], t[1], o);
  return s < 0 || i < 0 ? [] : n.slice(Math.min(s, i), Math.max(s, i) + 1);
}
function M(n, e) {
  return n.filter((t) => t.box[0] < e[2] && t.box[2] > e[0] && t.box[1] < e[3] && t.box[3] > e[1]);
}
function m(n) {
  return n.reduce(
    (e, t) => [Math.min(e[0], t[0]), Math.min(e[1], t[1]), Math.max(e[2], t[2]), Math.max(e[3], t[3])],
    [1 / 0, 1 / 0, -1 / 0, -1 / 0]
  );
}
function w(n) {
  const e = [];
  for (const t of n) {
    const o = e[e.length - 1], s = t.box[3] - t.box[1];
    o && Math.abs(o[1] - t.box[1]) < s * 0.5 ? e[e.length - 1] = m([o, t.box]) : e.push([...t.box]);
  }
  return e;
}
function L(n) {
  return w(n).flatMap((e) => [e[0], e[3], e[2], e[3], e[0], e[1], e[2], e[1]]);
}
function C(n) {
  return n.map((e) => e.text).join(" ");
}
class I {
  constructor(e) {
    r(this, "pages", /* @__PURE__ */ new Map());
    this.extract = e;
  }
  get(e) {
    let t = this.pages.get(e);
    if (!t) {
      try {
        t = x(this.extract(e));
      } catch {
        t = [];
      }
      this.pages.set(e, t);
    }
    return t;
  }
  clear() {
    this.pages.clear();
  }
}
export {
  y as P,
  I as W,
  E as a,
  M as b,
  w as l,
  L as q,
  C as t,
  m as u,
  d as w
};
