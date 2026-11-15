// Chunk: 34d99mlq_oi73.js
// Module IDs: 750260
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), i = e.i(98269), r = e.i(185432), n = e.i(619531);
    e.s(["useCompositeItem", 0, function (e = {}) { let { highlightItemOnHover: u, highlightedIndex: l, onHighlightedIndexChange: a } = (0, r.useCompositeRootContext)(), { ref: s, index: o } = (0, n.useCompositeListItem)(e), d = l === o, c = t.useRef(null), f = (0, i.useMergedRefs)(s, c); return { compositeProps: t.useMemo(() => ({ tabIndex: d ? 0 : -1, onFocus() { a(o); }, onMouseMove() { let e = c.current; if (!u || !e)
                    return; let t = e.hasAttribute("disabled") || "true" === e.ariaDisabled; d || t || e.focus(); } }), [d, a, o, u]), compositeRef: f, index: o }; }]);
};
