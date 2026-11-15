// Chunk: 04eumcijw9z_l.js
// Module IDs: 979373
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(82876), r = e.i(842663);
    e.s(["useOpenChangeComplete", 0, function (e) { let { enabled: i = true, open: s, ref: o, onComplete: a } = e, u = (0, n.useStableCallback)(a), l = (0, r.useAnimationsFinished)(o, s, false); t.useEffect(() => { if (!i)
            return; let e = new AbortController; l(u, e.signal); return () => { e.abort(); }; }, [i, s, u, l]); }]);
};
