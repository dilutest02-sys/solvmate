// Chunk: 34d99mlq_oi73.js
// Module IDs: 930558
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), i = e.i(779476), r = e.i(82876), n = e.i(571056), u = e.i(665399), l = e.i(387592), a = e.i(873821), s = e.i(732669);
    e.s(["useLabelableId", 0, function (e = {}) { let { id: o, implicit: d = false, controlRef: c } = e, { controlId: f, registerControlId: v } = (0, s.useLabelableContext)(), h = (0, a.useBaseUiId)(o), b = d ? f : undefined, p = (0, n.useRefWithInit)(() => Symbol("labelable-control")), C = t.useRef(false), g = t.useRef(null != o), I = (0, r.useStableCallback)(() => { if (C.current && v !== l.NOOP) {
            (C.current = false, v(p.current, undefined));
        } }); (0, i.useIsoLayoutEffect)(() => { let e; if (v !== l.NOOP) {
            if (d) {
                let t = c?.current;
                e = (0, u.isElement)(t) && null != t.closest("label") ? o ?? null : b ?? h;
            }
            else if (null != o)
                g.current = true, e = o;
            else {
                if (!g.current)
                    return void I();
                e = h;
            }
            if (undefined === e)
                return void I();
            C.current = true;
            v(p.current, e);
        } }, [o, c, b, v, d, h, p, I]); t.useEffect(() => I, [I]); return f ?? h; }]);
};
