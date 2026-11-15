// Chunk: 34d99mlq_oi73.js
// Module IDs: 619531
const moduleFactory = e => {
    "use strict";
    var t, i = e.i(130197), r = e.i(779476), n = e.i(802752);
    let u = ((t = {})[t.None = 0] = "None", t[t.GuessFromOrder = 1] = "GuessFromOrder", t);
    e.s(["IndexGuessBehavior", 0, u, "useCompositeListItem", 0, function (e = {}) { let { label: t, metadata: l, textRef: a, indexGuessBehavior: s, index: o } = e, { register: d, unregister: c, subscribeMapChange: f, elementsRef: v, labelsRef: h, nextIndexRef: b } = (0, n.useCompositeListContext)(), p = i.useRef(-1), [C, g] = i.useState(o ?? (s === u.GuessFromOrder ? () => { if (-1 === p.current) {
            let e = b.current;
            b.current += 1;
            p.current = e;
        } return p.current; } : -1)), I = i.useRef(null), R = i.useCallback(e => { if (I.current = e, -1 !== C && null !== e && (v.current[C] = e, h)) {
            let i = undefined !== t;
            h.current[C] = i ? t : a?.current?.textContent ?? e.textContent;
        } }, [C, v, h, t, a]); (0, r.useIsoLayoutEffect)(() => { if (null != o)
            return; let e = I.current; if (e)
            return d(e, l), () => { c(e); }; }, [o, d, c, l]); (0, r.useIsoLayoutEffect)(() => { if (null == o)
            return f(e => { let t = I.current ? e.get(I.current)?.index : null; if (null != t) {
                g(t);
            } }); }, [o, f, g]); return i.useMemo(() => ({ ref: R, index: C }), [C, R]); }]);
};
