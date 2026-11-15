// Chunk: 13luznkw8jfga.js
// Module IDs: 98269
const moduleFactory = e => {
    "use strict";
    var t = e.i(571056);
    function n() { return { callback: null, cleanup: null, refs: [] }; }
    function r(e, t) { if (e.refs = t, t.every(e => null == e)) {
        e.callback = null;
        return;
    } e.callback = n => { if (e.cleanup && (e.cleanup(), e.cleanup = null), null != n) {
        let r = Array(t.length).fill(null);
        for (let e = 0; e < t.length; e += 1) {
            let o = t[e];
            if (null != o)
                switch (typeof o) {
                    case "function": {
                        let t = o(n);
                        if ("function" == typeof t) {
                            (r[e] = t);
                        }
                        break;
                    }
                    case "object": o.current = n;
                }
        }
        e.cleanup = () => { for (let e = 0; e < t.length; e += 1) {
            let n = t[e];
            if (null != n)
                switch (typeof n) {
                    case "function": {
                        let t = r[e];
                        "function" == typeof t ? t() : n(null);
                        break;
                    }
                    case "object": n.current = null;
                }
        } };
    } }; }
    e.s(["useMergedRefs", 0, function (e, o, i, l) { var s, u, a, c, f; let d = (0, t.useRefWithInit)(n).current; s = d; u = e; a = o; c = i; f = l; (s.refs[0] !== u || s.refs[1] !== a || s.refs[2] !== c || s.refs[3] !== f) && r(d, [e, o, i, l]); return d.callback; }, "useMergedRefsN", 0, function (e) { var o, i; let l = (0, t.useRefWithInit)(n).current; o = l; i = e; (o.refs.length !== i.length || o.refs.some((e, t) => e !== i[t])) && r(l, e); return l.callback; }]);
};
