// Chunk: 13luznkw8jfga.js
// Module IDs: 719402, 185432
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(665399), r = e.i(82876), o = e.i(779476), i = e.i(732342), l = e.i(566030);
    let s = t.createContext(undefined);
    function u(e = false) { let n = t.useContext(s); if (undefined === n && !e)
        throw Error((0, l.default)(16)); return n; }
    e.s(["CompositeRootContext", 0, s, "useCompositeRootContext", 0, u], 185432);
    e.s(["useButton", 0, function (e = {}) { let { disabled: l = false, focusableWhenDisabled: s, tabIndex: a = 0, native: c = true } = e, f = t.useRef(null), d = undefined !== u(true), p = (0, r.useStableCallback)(() => { let e = f.current; return !!(e?.tagName === "A" && e?.href); }), { props: g } = function (e) { let { focusableWhenDisabled: n, disabled: r, composite: o = false, tabIndex: i = 0, isNativeButton: l } = e, s = o && false !== n, u = o && false === n; return { props: t.useMemo(() => { let e = { onKeyDown(e) { if (r && n && "Tab" !== e.key) {
                    e.preventDefault();
                } } }; o || (e.tabIndex = i, !l && r && (e.tabIndex = n ? i : -1)); (l && (n || s) || !l && r) && (e["aria-disabled"] = r); l && (!n || u) && (e.disabled = r); return e; }, [o, r, n, s, u, l, i]) }; }({ focusableWhenDisabled: s, disabled: l, composite: d, tabIndex: a, isNativeButton: c }), m = t.useCallback(() => { var e; let t = f.current; e = t; if ((0, n.isHTMLElement)(e) && "BUTTON" === e.tagName && d && l && undefined === g.disabled && t.disabled) {
            (t.disabled = false);
        } }, [l, g.disabled, d]); (0, o.useIsoLayoutEffect)(m, [m]); return { getButtonProps: t.useCallback((e = {}) => { let { onClick: t, onMouseDown: n, onKeyUp: r, onKeyDown: o, onPointerDown: s, ...u } = e, a = c ? "button" : undefined; return (0, i.mergeProps)({ type: a, onClick(e) { l ? e.preventDefault() : t?.(e); }, onMouseDown(e) { l || n?.(e); }, onKeyDown(e) { if (l || ((0, i.makeEventPreventable)(e), o?.(e)), e.baseUIHandlerPrevented)
                    return; let n = e.target === e.currentTarget && !c && !p() && !l, r = "Enter" === e.key, s = " " === e.key; if (n) {
                    ((s || r) && e.preventDefault(), r && t?.(e));
                } }, onKeyUp(e) { l || ((0, i.makeEventPreventable)(e), r?.(e)); if (!e.baseUIHandlerPrevented) {
                    (e.target !== e.currentTarget || c || l || " " !== e.key || t?.(e));
                } }, onPointerDown(e) { l ? e.preventDefault() : s?.(e); } }, c ? undefined : { role: "button" }, g, u); }, [l, g, c, p]), buttonRef: (0, r.useStableCallback)(e => { f.current = e; m(); }) }; }], 719402);
};
