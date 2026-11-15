// Chunk: 0gcsg2lnty846.js
// Module IDs: 277080
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(665399), r = e.i(405668), o = e.i(82876), i = e.i(779476), a = e.i(327123), s = e.i(338124), u = e.i(201735), l = e.i(550972), c = e.i(399294), d = e.i(667908), p = e.i(553123), f = e.i(380189), g = e.i(771704);
    function v(e, t, n) { switch (e) {
        case "vertical": return t;
        case "horizontal": return n;
        default: return t || n;
    } }
    function m(e, t) { return v(t, e === g.ARROW_UP || e === g.ARROW_DOWN, e === g.ARROW_LEFT || e === g.ARROW_RIGHT); }
    function R(e, t, n) { return v(t, e === g.ARROW_DOWN, n ? e === g.ARROW_LEFT : e === g.ARROW_RIGHT) || "Enter" === e || " " === e || "" === e; }
    e.s(["useListNavigation", 0, function (e, E) { let S = "rootStore" in e ? e.rootStore : e, b = S.useState("open"), h = S.useState("floatingElement"), y = S.useState("domReferenceElement"), x = S.context.dataRef, { listRef: I, activeIndex: C, onNavigate: O = () => { }, enabled: T = true, selectedIndex: M = null, allowEscape: k = false, loopFocus: w = false, nested: A = false, rtl: P = false, virtual: N = false, focusItemOnOpen: L = "auto", focusItemOnHover: D = true, openOnArrowKeyDown: F = true, disabledIndices: U, orientation: H = "vertical", parentOrientation: B, cols: _ = 1, id: W, resetOnPointerLeave: j = true, externalTree: G } = E, K = (0, s.getFloatingFocusElement)(h), V = (0, r.useValueAsRef)(K), Y = (0, c.useFloatingParentNodeId)(), q = (0, c.useFloatingTree)(G); (0, i.useIsoLayoutEffect)(() => { x.current.orientation = H; }, [x, H]); let $ = (0, s.isTypeableCombobox)(y), z = t.useRef(L), J = t.useRef(M ?? -1), X = t.useRef(null), Q = t.useRef(true), Z = (0, o.useStableCallback)(e => { O(-1 === J.current ? null : J.current, e); }), ee = t.useRef(Z), et = t.useRef(!!h), en = t.useRef(b), er = t.useRef(false), eo = t.useRef(false), ei = (0, r.useValueAsRef)(U), ea = (0, r.useValueAsRef)(b), es = (0, r.useValueAsRef)(M), eu = (0, r.useValueAsRef)(j), el = (0, o.useStableCallback)(() => { function e(e) { N ? q?.events.emit("virtualfocus", e) : (0, f.enqueueFocus)(e, { sync: er.current, preventScroll: true }); } let t = I.current[J.current], n = eo.current; if (t) {
            e(t);
        } (er.current ? e => e() : requestAnimationFrame)(() => { let r = I.current[J.current] || t; !r || (t || e(r), ed && (n || !Q.current) && r.scrollIntoView?.({ block: "nearest", inline: "nearest" })); }); }); (0, i.useIsoLayoutEffect)(() => { if (T) {
            (b && h ? (J.current = M ?? -1, z.current && null != M && (eo.current = true, Z())) : et.current && (J.current = -1, ee.current()));
        } }, [T, b, h, M, Z]); (0, i.useIsoLayoutEffect)(() => { if (T) {
            if (!b) {
                er.current = false;
                return;
            }
            if (h)
                if (null == C) {
                    if (er.current = false, null != es.current)
                        return;
                    if (et.current && (J.current = -1, el()), (!en.current || !et.current) && z.current && (null != X.current || true === z.current && null == X.current)) {
                        let e = 0, t = () => { null == I.current[0] ? (e < 2 && (e ? requestAnimationFrame : queueMicrotask)(t), e += 1) : (J.current = null == X.current || R(X.current, H, P) || A ? (0, l.getMinListIndex)(I) : (0, l.getMaxListIndex)(I), X.current = null, Z()); };
                        t();
                    }
                }
                else
                    (0, l.isIndexOutOfListBounds)(I, C) || (J.current = C, el(), eo.current = false);
        } }, [T, b, h, C, es, A, I, H, P, Z, el, ei]); (0, i.useIsoLayoutEffect)(() => { if (!T || h || !q || N || !et.current)
            return; let e = q.nodesRef.current, t = e.find(e => e.id === Y)?.context?.elements.floating, n = (0, s.activeElement)((0, a.ownerDocument)(h)), r = e.some(e => e.context && (0, s.contains)(e.context.elements.floating, n)); if (t && !r && Q.current) {
            t.focus({ preventScroll: true });
        } }, [T, h, q, Y, N]); (0, i.useIsoLayoutEffect)(() => { ee.current = Z; en.current = b; et.current = !!h; }); (0, i.useIsoLayoutEffect)(() => { b || (X.current = null, z.current = L); }, [b, L]); let ec = null != C, ed = t.useMemo(() => { function e(e) { if (!ea.current)
            return; let t = I.current.indexOf(e.currentTarget); if (-1 !== t && J.current !== t) {
            (J.current = t, Z(e));
        } } return { onFocus(t) { er.current = true; e(t); }, onClick: ({ currentTarget: e }) => e.focus({ preventScroll: true }), onMouseMove(t) { er.current = true; eo.current = false; if (D) {
                e(t);
            } }, onPointerLeave(e) { if (!ea.current || !Q.current || "touch" === e.pointerType)
                return; er.current = true; let t = e.relatedTarget; !D || I.current.includes(t) || eu.current && ((0, f.enqueueFocus)(null, { sync: true }), J.current = -1, Z(e), N || V.current?.focus({ preventScroll: true })); } }; }, [ea, V, D, I, Z, eu, N]), ep = t.useCallback(() => B ?? q?.nodesRef.current.find(e => e.id === Y)?.context?.dataRef?.current.orientation, [Y, q, B]), ef = (0, o.useStableCallback)(e => { var t; let r, o; if (Q.current = false, er.current = true, 229 === e.which || !ea.current && e.currentTarget === V.current)
            return; if (A && (t = e.key, r = P ? t === g.ARROW_RIGHT : t === g.ARROW_LEFT, o = t === g.ARROW_UP, "both" === H || "horizontal" === H && _ && _ > 1 ? "Escape" === t : v(H, r, o))) {
            m(e.key, ep()) || (0, u.stopEvent)(e);
            S.setOpen(false, (0, d.createChangeEventDetails)(p.REASONS.listNavigation, e.nativeEvent));
            if ((0, n.isHTMLElement)(y)) {
                (N ? q?.events.emit("virtualfocus", y) : y.focus());
            }
            return;
        } let i = J.current, a = (0, l.getMinListIndex)(I, U), c = (0, l.getMaxListIndex)(I, U); if ($ || ("Home" === e.key && ((0, u.stopEvent)(e), J.current = a, Z(e)), "End" === e.key && ((0, u.stopEvent)(e), J.current = c, Z(e))), _ > 1) {
            let t = Array.from({ length: I.current.length }, () => ({ width: 1, height: 1 })), n = (0, l.createGridCellMap)(t, _, false), r = n.findIndex(e => null != e && !(0, l.isListIndexDisabled)(I, e, U)), o = n.reduce((e, t, n) => null == t || (0, l.isListIndexDisabled)(I, t, U) ? e : n, -1), i = n[(0, l.getGridNavigatedIndex)({ current: n.map(e => null != e ? I.current[e] : null) }, { event: e, orientation: H, loopFocus: w, rtl: P, cols: _, disabledIndices: (0, l.getGridCellIndices)([...("function" != typeof U ? U : null) || I.current.map((e, t) => (0, l.isListIndexDisabled)(I, t, U) ? t : undefined), undefined], n), minIndex: r, maxIndex: o, prevIndex: (0, l.getGridCellIndexOfCorner)(J.current > c ? a : J.current, t, n, _, e.key === g.ARROW_DOWN ? "bl" : e.key === (P ? g.ARROW_LEFT : g.ARROW_RIGHT) ? "tr" : "tl"), stopEvent: true })];
            if (null != i && (J.current = i, Z(e)), "both" === H)
                return;
        } if (m(e.key, H)) {
            if ((0, u.stopEvent)(e), b && !N && (0, s.activeElement)(e.currentTarget.ownerDocument) === e.currentTarget) {
                J.current = R(e.key, H, P) ? a : c;
                Z(e);
                return;
            }
            R(e.key, H, P) ? w ? i >= c ? k && i !== I.current.length ? J.current = -1 : (er.current = false, J.current = a) : J.current = (0, l.findNonDisabledListIndex)(I, { startingIndex: i, disabledIndices: U }) : J.current = Math.min(c, (0, l.findNonDisabledListIndex)(I, { startingIndex: i, disabledIndices: U })) : w ? i <= a ? k && -1 !== i ? J.current = I.current.length : (er.current = false, J.current = c) : J.current = (0, l.findNonDisabledListIndex)(I, { startingIndex: i, decrement: true, disabledIndices: U }) : J.current = Math.max(a, (0, l.findNonDisabledListIndex)(I, { startingIndex: i, decrement: true, disabledIndices: U }));
            if ((0, l.isIndexOutOfListBounds)(I, J.current)) {
                (J.current = -1);
            }
            Z(e);
        } }), eg = t.useMemo(() => N && b && ec && { "aria-activedescendant": `${W}-${C}` }, [N, b, ec, W, C]), ev = t.useMemo(() => ({ "aria-orientation": "both" === H ? undefined : H, ...!$ ? eg : {}, onKeyDown(e) { if ("Tab" === e.key && e.shiftKey && b && !N) {
                let t = (0, s.getTarget)(e.nativeEvent);
                if (t && !(0, s.contains)(V.current, t))
                    return;
                (0, u.stopEvent)(e);
                S.setOpen(false, (0, d.createChangeEventDetails)(p.REASONS.focusOut, e.nativeEvent));
                if ((0, n.isHTMLElement)(y)) {
                    y.focus();
                }
                return;
            } ef(e); }, onPointerMove() { Q.current = true; } }), [eg, ef, V, H, $, S, b, N, y]), em = t.useMemo(() => { function e(e) { if ("auto" === L && (0, u.isVirtualClick)(e.nativeEvent)) {
            (z.current = !N);
        } } function t(e) { z.current = L; if ("auto" === L && (0, u.isVirtualPointerEvent)(e.nativeEvent)) {
            (z.current = true);
        } } return { onKeyDown(e) { var t, n; let r = S.select("open"); Q.current = false; let o = e.key.startsWith("Arrow"), i = (t = e.key, n = ep(), v(n, P ? t === g.ARROW_LEFT : t === g.ARROW_RIGHT, t === g.ARROW_DOWN)), a = m(e.key, H), s = (A ? i : a) || "Enter" === e.key || "" === e.key.trim(); if (N && r)
                return ef(e); if (r || F || !o) {
                if (s) {
                    let t = m(e.key, ep());
                    X.current = A && t ? null : e.key;
                }
                if (A) {
                    if (i) {
                        ((0, u.stopEvent)(e), r ? (J.current = (0, l.getMinListIndex)(I, ei.current), Z(e)) : S.setOpen(true, (0, d.createChangeEventDetails)(p.REASONS.listNavigation, e.nativeEvent, e.currentTarget)));
                    }
                    return;
                }
                if (a) {
                    (null != es.current && (J.current = es.current), (0, u.stopEvent)(e), !r && F ? S.setOpen(true, (0, d.createChangeEventDetails)(p.REASONS.listNavigation, e.nativeEvent, e.currentTarget)) : ef(e), r && Z(e));
                }
            } }, onFocus(e) { if (S.select("open") && !N) {
                (J.current = -1, Z(e));
            } }, onPointerDown: t, onPointerEnter: t, onMouseDown: e, onClick: e }; }, [ef, ei, L, I, A, Z, S, F, H, ep, P, es, N]), eR = t.useMemo(() => ({ ...eg, ...em }), [eg, em]); return t.useMemo(() => T ? { reference: eR, floating: ev, item: ed, trigger: em } : {}, [T, eR, ev, em, ed]); }]);
};
