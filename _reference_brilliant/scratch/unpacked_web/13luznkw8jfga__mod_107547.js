// Chunk: 13luznkw8jfga.js
// Module IDs: 107547
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(269925), r = e.i(590065), o = e.i(387592), i = e.i(201735), l = e.i(338124), s = e.i(667908), u = e.i(553123);
    e.s(["useClick", 0, function (e, a = {}) { let c = "rootStore" in e ? e.rootStore : e, f = c.context.dataRef, { enabled: d = true, event: p = "click", toggle: g = true, ignoreMouse: m = false, stickIfOpen: v = true, touchOpenDelay: b = 0, reason: h = u.REASONS.triggerPress } = a, E = t.useRef(undefined), y = (0, n.useAnimationFrame)(), w = (0, r.useTimeout)(), R = t.useMemo(() => ({ onPointerDown(e) { E.current = e.pointerType; }, onMouseDown(e) { let t = E.current, n = e.nativeEvent, r = c.select("open"); if (0 !== e.button || "click" === p || (0, i.isMouseLikePointerType)(t, true) && m)
                return; let o = f.current.openEvent, u = o?.type, a = c.select("domReferenceElement") !== e.currentTarget, d = r && a || !(r && g && (!o || !v || "click" === u || "mousedown" === u)); if ((0, l.isTypeableElement)(n.target)) {
                let e = (0, s.createChangeEventDetails)(h, n, n.target);
                d && "touch" === t && b > 0 ? w.start(b, () => { c.setOpen(true, e); }) : c.setOpen(d, e);
                return;
            } let R = e.currentTarget; y.request(() => { let e = (0, s.createChangeEventDetails)(h, n, R); d && "touch" === t && b > 0 ? w.start(b, () => { c.setOpen(true, e); }) : c.setOpen(d, e); }); }, onClick(e) { if ("mousedown-only" === p)
                return; let t = E.current; if ("mousedown" === p && t) {
                E.current = undefined;
                return;
            } if ((0, i.isMouseLikePointerType)(t, true) && m)
                return; let n = c.select("open"), r = f.current.openEvent, o = c.select("domReferenceElement") !== e.currentTarget, l = n && o || !(n && g && (!r || !v || (0, i.isClickLikeEvent)(r))), u = (0, s.createChangeEventDetails)(h, e.nativeEvent, e.currentTarget); l && "touch" === t && b > 0 ? w.start(b, () => { c.setOpen(true, u); }) : c.setOpen(l, u); }, onKeyDown() { E.current = undefined; } }), [f, p, m, c, v, g, y, w, b, h]); return t.useMemo(() => d ? { reference: R } : o.EMPTY_OBJECT, [d, R]); }]);
};
