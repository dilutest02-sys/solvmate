// Chunk: 04eumcijw9z_l.js
// Module IDs: 25226
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(665399), r = e.i(590065), i = e.i(82876), s = e.i(327123), o = e.i(338124), a = e.i(201735), u = e.i(646605), l = e.i(399294), c = e.i(667908), d = e.i(553123), f = e.i(145340);
    let p = { intentional: "onClick", sloppy: "onPointerDown" };
    e.s(["useDismiss", 0, function (e, h = {}) { let g = "rootStore" in e ? e.rootStore : e, v = g.useState("open"), m = g.useState("floatingElement"), b = g.useState("referenceElement"), E = g.useState("domReferenceElement"), { onOpenChange: y, dataRef: S } = g.context, { enabled: T = true, escapeKey: w = true, outsidePress: C = true, outsidePressEvent: R = "sloppy", referencePress: A = false, referencePressEvent: O = "sloppy", ancestorScroll: I = false, bubbles: x, externalTree: k } = h, L = (0, l.useFloatingTree)(k), D = (0, i.useStableCallback)("function" == typeof C ? C : () => false), P = "function" == typeof C ? D : C, N = t.useRef(false), { escapeKey: M, outsidePress: F } = { escapeKey: "boolean" == typeof x ? x : x?.escapeKey ?? false, outsidePress: "boolean" == typeof x ? x : x?.outsidePress ?? true }, _ = t.useRef(null), W = (0, r.useTimeout)(), j = (0, r.useTimeout)(), V = (0, i.useStableCallback)(() => { j.clear(); S.current.insideReactTree = false; }), K = t.useRef(false), H = t.useRef(""), q = (0, i.useStableCallback)(e => { H.current = e.pointerType; }), B = (0, i.useStableCallback)(() => { let e = H.current, t = "function" == typeof R ? R() : R; return "string" == typeof t ? t : t["pen" !== e && e ? e : "mouse"]; }), U = (0, i.useStableCallback)(e => { if (!v || !T || !w || "Escape" !== e.key || K.current)
            return; let t = S.current.floatingContext?.nodeId, n = L ? (0, u.getNodeChildren)(L.nodesRef.current, t) : []; if (!M && n.length > 0) {
            let e = true;
            if (n.forEach(t => { if (t.context?.open && !t.context.dataRef.current.__escapeKeyBubbles) {
                (e = false);
            } }), !e)
                return;
        } let r = (0, a.isReactEvent)(e) ? e.nativeEvent : e, i = (0, c.createChangeEventDetails)(d.REASONS.escapeKey, r); g.setOpen(false, i); M || i.isPropagationAllowed || e.stopPropagation(); }), z = (0, i.useStableCallback)(e => { let t = B(); return "intentional" === t && "click" !== e.type || "sloppy" === t && "click" === e.type; }), Y = (0, i.useStableCallback)(() => { S.current.insideReactTree = true; j.start(0, V); }), $ = (0, i.useStableCallback)((e, t = false) => { if (z(e) || S.current.insideReactTree)
            return void V(); if ("intentional" === B() && t || "function" == typeof P && !P(e))
            return; let r = (0, o.getTarget)(e), i = `[${(0, f.createAttribute)("inert")}]`, a = (0, s.ownerDocument)(g.select("floatingElement")).querySelectorAll(i), l = g.context.triggerElements; if (r && (l.hasElement(r) || l.hasMatchingElement(e => (0, o.contains)(e, r))))
            return; let p = (0, n.isElement)(r) ? r : null; for (; p && !(0, n.isLastTraversableNode)(p);) {
            let e = (0, n.getParentNode)(p);
            if ((0, n.isLastTraversableNode)(e) || !(0, n.isElement)(e))
                break;
            p = e;
        } if (a.length && (0, n.isElement)(r) && !(0, o.isRootElement)(r) && !(0, o.contains)(r, g.select("floatingElement")) && Array.from(a).every(e => !(0, o.contains)(p, e)))
            return; if ((0, n.isHTMLElement)(r) && !("touches" in e)) {
            let t = (0, n.isLastTraversableNode)(r), i = (0, n.getComputedStyle)(r), s = /auto|scroll/, o = t || s.test(i.overflowX), a = t || s.test(i.overflowY), u = o && r.clientWidth > 0 && r.scrollWidth > r.clientWidth, l = a && r.clientHeight > 0 && r.scrollHeight > r.clientHeight, c = "rtl" === i.direction, d = l && (c ? e.offsetX <= r.offsetWidth - r.clientWidth : e.offsetX > r.clientWidth), f = u && e.offsetY > r.clientHeight;
            if (d || f)
                return;
        } let h = S.current.floatingContext?.nodeId, v = L && (0, u.getNodeChildren)(L.nodesRef.current, h).some(t => (0, o.isEventTargetWithin)(e, t.context?.elements.floating)); if ((0, o.isEventTargetWithin)(e, g.select("floatingElement")) || (0, o.isEventTargetWithin)(e, g.select("domReferenceElement")) || v)
            return; let m = L ? (0, u.getNodeChildren)(L.nodesRef.current, h) : []; if (m.length > 0) {
            let e = true;
            if (m.forEach(t => { if (t.context?.open && !t.context.dataRef.current.__outsidePressBubbles) {
                (e = false);
            } }), !e)
                return;
        } g.setOpen(false, (0, c.createChangeEventDetails)(d.REASONS.outsidePress, e)); V(); }), X = (0, i.useStableCallback)(e => { "sloppy" !== B() || "touch" === e.pointerType || !g.select("open") || !T || (0, o.isEventTargetWithin)(e, g.select("floatingElement")) || (0, o.isEventTargetWithin)(e, g.select("domReferenceElement")) || $(e); }), G = (0, i.useStableCallback)(e => { if ("sloppy" !== B() || !g.select("open") || !T || (0, o.isEventTargetWithin)(e, g.select("floatingElement")) || (0, o.isEventTargetWithin)(e, g.select("domReferenceElement")))
            return; let t = e.touches[0]; if (t) {
            (_.current = { startTime: Date.now(), startX: t.clientX, startY: t.clientY, dismissOnTouchEnd: false, dismissOnMouseDown: true }, W.start(1e3, () => { if (_.current) {
                (_.current.dismissOnTouchEnd = false, _.current.dismissOnMouseDown = false);
            } }));
        } }), J = (0, i.useStableCallback)(e => { let t = (0, o.getTarget)(e); t?.addEventListener(e.type, function n() { G(e); t?.removeEventListener(e.type, n); }); }), Q = (0, i.useStableCallback)(e => { let t = N.current; if (N.current = false, W.clear(), "mousedown" === e.type && _.current && !_.current.dismissOnMouseDown)
            return; let n = (0, o.getTarget)(e); n?.addEventListener(e.type, function r() { "pointerdown" === e.type ? X(e) : $(e, t); n?.removeEventListener(e.type, r); }); }), Z = (0, i.useStableCallback)(e => { if ("sloppy" !== B() || !_.current || (0, o.isEventTargetWithin)(e, g.select("floatingElement")) || (0, o.isEventTargetWithin)(e, g.select("domReferenceElement")))
            return; let t = e.touches[0]; if (!t)
            return; let n = Math.abs(t.clientX - _.current.startX), r = Math.abs(t.clientY - _.current.startY), i = Math.sqrt(n * n + r * r); if (i > 5) {
            (_.current.dismissOnTouchEnd = true);
        } if (i > 10) {
            ($(e), W.clear(), _.current = null);
        } }), ee = (0, i.useStableCallback)(e => { let t = (0, o.getTarget)(e); t?.addEventListener(e.type, function n() { Z(e); t?.removeEventListener(e.type, n); }); }), et = (0, i.useStableCallback)(e => { "sloppy" !== B() || !_.current || (0, o.isEventTargetWithin)(e, g.select("floatingElement")) || (0, o.isEventTargetWithin)(e, g.select("domReferenceElement")) || (_.current.dismissOnTouchEnd && $(e), W.clear(), _.current = null); }), en = (0, i.useStableCallback)(e => { let t = (0, o.getTarget)(e); t?.addEventListener(e.type, function n() { et(e); t?.removeEventListener(e.type, n); }); }); t.useEffect(() => { if (!v || !T)
            return; S.current.__escapeKeyBubbles = M; S.current.__outsidePressBubbles = F; let e = new r.Timeout; function t(e) { g.setOpen(false, (0, c.createChangeEventDetails)(d.REASONS.none, e)); } function i() { e.clear(); K.current = true; } function o() { e.start(5 * !!(0, n.isWebKit)(), () => { K.current = false; }); } let a = (0, s.ownerDocument)(m); a.addEventListener("pointerdown", q, true); if (w) {
            (a.addEventListener("keydown", U), a.addEventListener("compositionstart", i), a.addEventListener("compositionend", o));
        } if (P) {
            (a.addEventListener("click", Q, true), a.addEventListener("pointerdown", Q, true), a.addEventListener("touchstart", J, true), a.addEventListener("touchmove", ee, true), a.addEventListener("touchend", en, true), a.addEventListener("mousedown", Q, true));
        } let u = []; I && ((0, n.isElement)(E) && (u = (0, n.getOverflowAncestors)(E)), (0, n.isElement)(m) && (u = u.concat((0, n.getOverflowAncestors)(m))), !(0, n.isElement)(b) && b && b.contextElement && (u = u.concat((0, n.getOverflowAncestors)(b.contextElement)))); (u = u.filter(e => e !== a.defaultView?.visualViewport)).forEach(e => { e.addEventListener("scroll", t, { passive: true }); }); return () => { a.removeEventListener("pointerdown", q, true); if (w) {
            (a.removeEventListener("keydown", U), a.removeEventListener("compositionstart", i), a.removeEventListener("compositionend", o));
        } if (P) {
            (a.removeEventListener("click", Q, true), a.removeEventListener("pointerdown", Q, true), a.removeEventListener("touchstart", J, true), a.removeEventListener("touchmove", ee, true), a.removeEventListener("touchend", en, true), a.removeEventListener("mousedown", Q, true));
        } u.forEach(e => { e.removeEventListener("scroll", t); }); e.clear(); N.current = false; }; }, [S, m, b, E, w, P, v, y, I, T, M, F, U, $, Q, X, J, ee, en, q, g]); t.useEffect(V, [P, V]); let er = t.useMemo(() => ({ onKeyDown: U, ...A && { [p[O]]: e => { g.setOpen(false, (0, c.createChangeEventDetails)(d.REASONS.triggerPress, e.nativeEvent)); }, ..."intentional" !== O && { onClick(e) { g.setOpen(false, (0, c.createChangeEventDetails)(d.REASONS.triggerPress, e.nativeEvent)); } } } }), [U, g, A, O]), ei = (0, i.useStableCallback)(e => { let t = (0, o.getTarget)(e.nativeEvent); if ((0, o.contains)(g.select("floatingElement"), t) && 0 === e.button) {
            (N.current = true);
        } }), es = (0, i.useStableCallback)(e => { if (v && T && 0 === e.button) {
            (N.current = true);
        } }), eo = t.useMemo(() => ({ onKeyDown: U, onPointerDown: ei, onMouseDown: ei, onMouseUp: ei, onClickCapture: Y, onMouseDownCapture(e) { Y(); es(e); }, onPointerDownCapture(e) { Y(); es(e); }, onMouseUpCapture: Y, onTouchEndCapture: Y, onTouchMoveCapture: Y }), [U, ei, Y, es]); return t.useMemo(() => T ? { reference: er, floating: eo, trigger: er } : {}, [T, er, eo]); }]);
};
