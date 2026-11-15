// Chunk: 34d99mlq_oi73.js
// Module IDs: 751010, 255371
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), i = e.i(341218), r = e.i(398318), n = e.i(82876), u = e.i(98269), l = e.i(890554), a = e.i(550972);
    let s = "data-composite-item-active";
    e.s(["ACTIVE_COMPOSITE_ITEM", 0, s], 255371);
    let o = [];
    var d = e.i(185432), c = e.i(544741), f = e.i(921624), v = e.i(387592), h = e.i(566806);
    e.s(["CompositeRoot", 0, function (e) { let { render: b, className: p, refs: C = v.EMPTY_ARRAY, props: g = v.EMPTY_ARRAY, state: I = v.EMPTY_OBJECT, stateAttributesMapping: R, highlightedIndex: m, onHighlightedIndexChange: O, orientation: E, dense: x, itemSizes: y, loopFocus: M, cols: T, enableHomeAndEndKeys: A, onMapChange: L, stopEventPropagation: _ = true, rootRef: N, disabledIndices: S, modifierKeys: k, highlightItemOnHover: P = false, tag: D = "div", ...F } = e, { props: V, highlightedIndex: W, onHighlightedIndexChange: w, elementsRef: K, onMapChange: G, relayKeyboardEvent: Y } = function (e) { let { itemSizes: i, cols: d = 1, loopFocus: c = true, dense: f = false, orientation: v = "both", direction: h, highlightedIndex: b, onHighlightedIndexChange: p, rootRef: C, enableHomeAndEndKeys: g = false, stopEventPropagation: I = false, disabledIndices: R, modifierKeys: m = o } = e, [O, E] = t.useState(0), x = d > 1, y = t.useRef(null), M = (0, u.useMergedRefs)(y, C), T = t.useRef([]), A = t.useRef(false), L = b ?? O, _ = (0, n.useStableCallback)((e, t = false) => { if ((p ?? E)(e), t) {
            let t = T.current[e];
            (0, l.scrollIntoViewIfNeeded)(y.current, t, h, v);
        } }), N = (0, n.useStableCallback)(e => { if (0 === e.size || A.current)
            return; A.current = true; let t = Array.from(e.keys()), i = t.find(e => e?.hasAttribute(s)) ?? null, r = i ? t.indexOf(i) : -1; if (-1 !== r) {
            _(r);
        } (0, l.scrollIntoViewIfNeeded)(y.current, i, h, v); }), S = t.useMemo(() => ({ "aria-orientation": "both" === v ? undefined : v, ref: M, onFocus(e) { if (y.current && (0, l.isNativeInput)(e.target)) {
                e.target.setSelectionRange(0, e.target.value.length ?? 0);
            } }, onKeyDown(e) { let t = g ? l.ALL_KEYS : l.ARROW_KEYS; if (!t.has(e.key) || function (e, t) { for (let i of l.MODIFIER_KEYS.values())
                if (!t.includes(i) && e.getModifierState(i))
                    return true; return false; }(e, m) || !y.current)
                return; let n = "rtl" === h, u = n ? l.ARROW_LEFT : l.ARROW_RIGHT, s = { horizontal: u, vertical: l.ARROW_DOWN, both: u }[v], o = n ? l.ARROW_RIGHT : l.ARROW_LEFT, b = { horizontal: o, vertical: l.ARROW_UP, both: o }[v]; if ((0, l.isNativeInput)(e.target) && !(0, r.isElementDisabled)(e.target)) {
                let t = e.target.selectionStart, i = e.target.selectionEnd, r = e.target.value ?? "";
                if (null == t || e.shiftKey || t !== i || e.key !== b && t < r.length || e.key !== s && t > 0)
                    return;
            } let p = L, C = (0, a.getMinListIndex)(T, R), O = (0, a.getMaxListIndex)(T, R); if (x) {
                let t = i || Array.from({ length: T.current.length }, () => ({ width: 1, height: 1 })), r = (0, a.createGridCellMap)(t, d, f), u = r.findIndex(e => null != e && !(0, a.isListIndexDisabled)(T, e, R)), s = r.reduce((e, t, i) => null == t || (0, a.isListIndexDisabled)(T, t, R) ? e : i, -1);
                p = r[(0, a.getGridNavigatedIndex)({ current: r.map(e => e ? T.current[e] : null) }, { event: e, orientation: v, loopFocus: c, cols: d, disabledIndices: (0, a.getGridCellIndices)([...R || T.current.map((e, t) => (0, a.isListIndexDisabled)(T, t) ? t : undefined), undefined], r), minIndex: u, maxIndex: s, prevIndex: (0, a.getGridCellIndexOfCorner)(L > O ? C : L, t, r, d, e.key === l.ARROW_DOWN ? "bl" : e.key === l.ARROW_RIGHT ? "tr" : "tl"), rtl: n })];
            } let E = { horizontal: [u], vertical: [l.ARROW_DOWN], both: [u, l.ARROW_DOWN] }[v], M = { horizontal: [o], vertical: [l.ARROW_UP], both: [o, l.ARROW_UP] }[v], A = x ? t : ({ horizontal: g ? l.HORIZONTAL_KEYS_WITH_EXTRA_KEYS : l.HORIZONTAL_KEYS, vertical: g ? l.VERTICAL_KEYS_WITH_EXTRA_KEYS : l.VERTICAL_KEYS, both: t })[v]; if (g) {
                (e.key === l.HOME ? p = C : e.key === l.END && (p = O));
            } if (p === L && (E.includes(e.key) || M.includes(e.key))) {
                (p = c && p === O && E.includes(e.key) ? C : c && p === C && M.includes(e.key) ? O : (0, a.findNonDisabledListIndex)(T, { startingIndex: p, decrement: M.includes(e.key), disabledIndices: R }));
            } p === L || (0, a.isIndexOutOfListBounds)(T, p) || (I && e.stopPropagation(), A.has(e.key) && e.preventDefault(), _(p, true), queueMicrotask(() => { T.current[p]?.focus(); })); } }), [d, f, h, R, T, g, L, x, i, c, M, m, _, v, I]); return t.useMemo(() => ({ props: S, highlightedIndex: L, onHighlightedIndexChange: _, elementsRef: T, disabledIndices: R, onMapChange: N, relayKeyboardEvent: S.onKeyDown }), [S, L, _, T, R, N]); }({ itemSizes: y, cols: T, loopFocus: M, dense: x, orientation: E, highlightedIndex: m, onHighlightedIndexChange: O, rootRef: N, stopEventPropagation: _, enableHomeAndEndKeys: A, direction: (0, f.useDirection)(), disabledIndices: S, modifierKeys: k }), B = (0, c.useRenderElement)(D, e, { state: I, ref: C, props: [V, ...g, F], stateAttributesMapping: R }), H = t.useMemo(() => ({ highlightedIndex: W, onHighlightedIndexChange: w, highlightItemOnHover: P, relayKeyboardEvent: Y }), [W, w, P, Y]); return (0, h.jsx)(d.CompositeRootContext.Provider, { value: H, children: (0, h.jsx)(i.CompositeList, { elementsRef: K, onMapChange: e => { L?.(e); G(e); }, children: B }) }); }], 751010);
};
