// Chunk: 34d99mlq_oi73.js
// Module IDs: 341218
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), i = e.i(571056), r = e.i(82876), n = e.i(779476), u = e.i(802752), l = e.i(566806);
    function a() { return new Map; }
    function s() { return new Set; }
    function o(e, t) { let i = e.compareDocumentPosition(t); return i & Node.DOCUMENT_POSITION_FOLLOWING || i & Node.DOCUMENT_POSITION_CONTAINED_BY ? -1 : i & Node.DOCUMENT_POSITION_PRECEDING || i & Node.DOCUMENT_POSITION_CONTAINS ? 1 : 0; }
    e.s(["CompositeList", 0, function (e) { let { children: d, elementsRef: c, labelsRef: f, onMapChange: v } = e, h = (0, r.useStableCallback)(v), b = t.useRef(0), p = (0, i.useRefWithInit)(s).current, C = (0, i.useRefWithInit)(a).current, [g, I] = t.useState(0), R = t.useRef(g), m = (0, r.useStableCallback)((e, t) => { C.set(e, t ?? null); R.current += 1; I(R.current); }), O = (0, r.useStableCallback)(e => { C.delete(e); R.current += 1; I(R.current); }), E = t.useMemo(() => { let e = new Map; Array.from(C.keys()).filter(e => e.isConnected).sort(o).forEach((t, i) => { let r = C.get(t) ?? {}; e.set(t, { ...r, index: i }); }); return e; }, [C, g]); (0, n.useIsoLayoutEffect)(() => { if ("function" != typeof MutationObserver || 0 === E.size)
            return; let e = new MutationObserver(e => { let t = new Set, i = e => t.has(e) ? t.delete(e) : t.add(e); e.forEach(e => { e.removedNodes.forEach(i); e.addedNodes.forEach(i); }); if (0 === t.size) {
            (R.current += 1, I(R.current));
        } }); E.forEach((t, i) => { if (i.parentElement) {
            e.observe(i.parentElement, { childList: true });
        } }); return () => { e.disconnect(); }; }, [E]); (0, n.useIsoLayoutEffect)(() => { if (R.current === g) {
            (c.current.length !== E.size && (c.current.length = E.size), f && f.current.length !== E.size && (f.current.length = E.size), b.current = E.size);
        } h(E); }, [h, E, c, f, g]); (0, n.useIsoLayoutEffect)(() => () => { c.current = []; }, [c]); (0, n.useIsoLayoutEffect)(() => () => { if (f) {
            (f.current = []);
        } }, [f]); let x = (0, r.useStableCallback)(e => (p.add(e), () => { p.delete(e); })); (0, n.useIsoLayoutEffect)(() => { p.forEach(e => e(E)); }, [p, E]); let y = t.useMemo(() => ({ register: m, unregister: O, subscribeMapChange: x, elementsRef: c, labelsRef: f, nextIndexRef: b }), [m, O, x, c, f, b]); return (0, l.jsx)(u.CompositeListContext.Provider, { value: y, children: d }); }]);
};
