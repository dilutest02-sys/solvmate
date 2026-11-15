// Chunk: 04eumcijw9z_l.js
// Module IDs: 160476
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(473832), r = e.i(665399), i = e.i(951301), s = e.i(779476), o = e.i(82876), a = e.i(846448), u = e.i(878956), l = e.i(667908), c = e.i(553123), d = e.i(145340), f = e.i(544741), p = e.i(387592), h = e.i(719257), g = e.i(566806);
    let v = t.createContext(null), m = () => t.useContext(v), b = (0, d.createAttribute)("portal");
    function E(e = {}) { let { ref: a, container: u, componentProps: l = p.EMPTY_OBJECT, elementProps: c } = e, d = (0, i.useId)(), h = m(), g = h?.portalNode, [v, y] = t.useState(null), [S, T] = t.useState(null), w = (0, o.useStableCallback)(e => { if (null !== e) {
        T(e);
    } }), C = t.useRef(null); (0, s.useIsoLayoutEffect)(() => { if (null === u) {
        if (C.current) {
            (C.current = null, T(null), y(null));
        }
        return;
    } if (null == d)
        return; let e = (u && ((0, r.isNode)(u) ? u : u.current)) ?? g ?? document.body; if (null == e) {
        if (C.current) {
            (C.current = null, T(null), y(null));
        }
        return;
    } if (C.current !== e) {
        (C.current = e, T(null), y(e));
    } }, [u, g, d]); let R = (0, f.useRenderElement)("div", l, { ref: [a, w], props: [{ id: d, [b]: "" }, c] }); return { portalNode: S, portalSubtree: v && R ? n.createPortal(R, v) : null }; }
    let y = t.forwardRef(function (e, r) { let { children: i, container: s, className: o, render: d, renderGuards: f, ...p } = e, { portalNode: m, portalSubtree: b } = E({ container: s, ref: r, componentProps: e, elementProps: p }), y = t.useRef(null), S = t.useRef(null), T = t.useRef(null), w = t.useRef(null), [C, R] = t.useState(null), A = C?.modal, O = C?.open, I = "boolean" == typeof f ? f : !!C && !C.modal && C.open && !!m; t.useEffect(() => { if (m && !A)
        return m.addEventListener("focusin", e, true), m.addEventListener("focusout", e, true), () => { m.removeEventListener("focusin", e, true); m.removeEventListener("focusout", e, true); }; function e(e) { if (m && e.relatedTarget && (0, u.isOutsideEvent)(e)) {
        ("focusin" === e.type ? u.enableFocusInside : u.disableFocusInside)(m);
    } } }, [m, A]); t.useEffect(() => { if (m && !O) {
        (0, u.enableFocusInside)(m);
    } }, [O, m]); let x = t.useMemo(() => ({ beforeOutsideRef: y, afterOutsideRef: S, beforeInsideRef: T, afterInsideRef: w, portalNode: m, setFocusManagerState: R }), [m]); return (0, g.jsxs)(t.Fragment, { children: [b, (0, g.jsxs)(v.Provider, { value: x, children: [I && m && (0, g.jsx)(a.FocusGuard, { "data-type": "outside", ref: y, onFocus: e => { if ((0, u.isOutsideEvent)(e, m))
                            T.current?.focus();
                        else {
                            let e = C ? C.domReference : null, t = (0, u.getPreviousTabbable)(e);
                            t?.focus();
                        } } }), I && m && (0, g.jsx)("span", { "aria-owns": m.id, style: h.ownerVisuallyHidden }), m && n.createPortal(i, m), I && m && (0, g.jsx)(a.FocusGuard, { "data-type": "outside", ref: S, onFocus: e => { if ((0, u.isOutsideEvent)(e, m))
                            w.current?.focus();
                        else {
                            let t = C ? C.domReference : null, n = (0, u.getNextTabbable)(t);
                            n?.focus();
                            if (C?.closeOnFocusOut) {
                                C?.onOpenChange(false, (0, l.createChangeEventDetails)(c.REASONS.focusOut, e.nativeEvent));
                            }
                        } } })] })] }); });
    e.s(["FloatingPortal", 0, y, "useFloatingPortalNode", 0, E, "usePortalContext", 0, m]);
};
