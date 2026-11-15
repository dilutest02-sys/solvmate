// Chunk: 17auhsmdahofr.js
// Module IDs: 749737
const moduleFactory = t => {
    "use strict";
    var e = t.i(531287), i = t.i(88221), s = t.i(487414), n = t.i(989813), r = t.i(532175), a = t.i(735748), o = t.i(799239), l = t.i(722869), u = t.i(352230);
    let h = (t, e) => !!e && (t === e || h(t, e.parentElement));
    var c = t.i(383782), d = t.i(80176), m = t.i(596818);
    let p = new WeakSet;
    function f(t) { return e => { if ("Enter" === e.key) {
        t(e);
    } }; }
    function g(t, e) { t.dispatchEvent(new PointerEvent("pointer" + e, { isPrimary: true, bubbles: true })); }
    function y(t) { return (0, c.isPrimaryPointer)(t) && !(0, u.isDragActive)(); }
    let v = new WeakSet;
    var x = t.i(831853), T = t.i(988950);
    function b(t, e, i) { let { props: s } = t; if (t.current instanceof HTMLButtonElement && t.current.disabled)
        return; if (t.animationState && s.whileTap) {
        t.animationState.setActive("whileTap", "Start" === i);
    } let n = s["onTap" + ("End" === i ? "" : i)]; if (n) {
        x.frame.postRender(() => n(e, (0, T.extractEventInfo)(e)));
    } }
    class S extends o.Feature {
        mount() { let { current: t } = this.node; if (!t)
            return; let { globalTapTarget: e, propagate: i } = this.node.props; this.unmount = function (t, e, i = {}) { let [s, n, r] = (0, d.setupGesture)(t, i), a = t => { let s = t.currentTarget; if (!y(t) || v.has(t))
            return; p.add(s); if (i.stopPropagation) {
            v.add(t);
        } let r = e(s, t), a = (t, e) => { window.removeEventListener("pointerup", o); window.removeEventListener("pointercancel", l); if (p.has(s)) {
            p.delete(s);
        } if (y(t) && "function" == typeof r) {
            r(t, { success: e });
        } }, o = t => { a(t, s === window || s === document || i.useGlobalTarget || h(s, t.target)); }, l = t => { a(t, false); }; window.addEventListener("pointerup", o, n); window.addEventListener("pointercancel", l, n); }; s.forEach(t => { (i.useGlobalTarget ? window : t).addEventListener("pointerdown", a, n); if ((0, l.isHTMLElement)(t)) {
            (t.addEventListener("focus", t => ((t, e) => { let i = t.currentTarget; if (!i)
                return; let s = f(() => { if (p.has(i))
                return; g(i, "down"); let t = f(() => { g(i, "up"); }); i.addEventListener("keyup", t, e); i.addEventListener("blur", () => g(i, "cancel"), e); }); i.addEventListener("keydown", s, e); i.addEventListener("blur", () => i.removeEventListener("keydown", s), e); })(t, n)), (0, m.isElementKeyboardAccessible)(t) || t.hasAttribute("tabindex") || (t.tabIndex = 0));
        } }); return r; }(t, (t, e) => (b(this.node, e, "Start"), (t, { success: e }) => b(this.node, t, e ? "End" : "Cancel")), { useGlobalTarget: e, stopPropagation: i?.tap === false }); }
        unmount() { }
    }
    var w = o;
    let P = new WeakMap, V = new WeakMap, M = t => { let e = P.get(t.target); if (e) {
        e(t);
    } }, A = t => { t.forEach(M); }, E = { some: 0, all: 1 };
    class C extends w.Feature {
        constructor() { super(...arguments); this.hasEnteredView = false; this.isInView = false; }
        startObserver() { var t; let e; this.stopObserver?.(); let { viewport: i = {} } = this.node.getProps(), { root: s, margin: n, amount: r = "some", once: a } = i, o = { root: s ? s.current : undefined, rootMargin: n, threshold: "number" == typeof r ? r : E[r] }, l = t => { let { isIntersecting: e } = t; if (this.isInView === e || (this.isInView = e, a && !e && this.hasEnteredView))
            return; if (e) {
            (this.hasEnteredView = true);
        } if (this.node.animationState) {
            this.node.animationState.setActive("whileInView", e);
        } let { onViewportEnter: i, onViewportLeave: s } = this.node.getProps(), n = e ? i : s; if (n) {
            n(t);
        } }; this.stopObserver = (t = this.node.current, e = function ({ root: t, ...e }) { let i = t || document; V.has(i) || V.set(i, {}); let s = V.get(i), n = JSON.stringify(e); s[n] || (s[n] = new IntersectionObserver(A, { root: t, ...e })); return s[n]; }(o), P.set(t, l), e.observe(t), () => { P.delete(t); e.unobserve(t); }); }
        mount() { this.startObserver(); }
        update() { if ("u" < typeof IntersectionObserver)
            return; let { props: t, prevProps: e } = this.node; if (["amount", "margin", "root"].some(function ({ viewport: t = {} }, { viewport: e = {} } = {}) { return i => t[i] !== e[i]; }(t, e))) {
            this.startObserver();
        } }
        unmount() { this.stopObserver?.(); this.hasEnteredView = false; this.isInView = false; }
    }
    let D = { inView: { Feature: C }, tap: { Feature: S }, focus: { Feature: a.FocusGesture }, hover: { Feature: r.HoverGesture } };
    var k = t.i(576010), R = t.i(946451);
    let L = { layout: { ProjectionNode: k.HTMLProjectionNode, MeasureLayout: R.MeasureLayout } }, B = { ...s.animations, ...D, ...n.drag, ...L }, F = (0, i.createMotionProxy)(B, e.createDomVisualElement);
    t.s(["motion", 0, F], 749737);
};
