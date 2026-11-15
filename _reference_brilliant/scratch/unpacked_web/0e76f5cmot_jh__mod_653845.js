// Chunk: 0e76f5cmot_jh.js
// Module IDs: 653845
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "useMergedRef", { enumerable: true, get: function () { return n; } });
    let a = e.r(130197);
    function n(e, t) { let r = (0, a.useRef)(null), n = (0, a.useRef)(null); return (0, a.useCallback)(a => { if (null === a) {
        let e = r.current;
        if (e) {
            (r.current = null, e());
        }
        let t = n.current;
        if (t) {
            (n.current = null, t());
        }
    }
    else
        e && (r.current = o(e, a)), t && (n.current = o(t, a)); }, [e, t]); }
    function o(e, t) { if ("function" != typeof e)
        return e.current = t, () => { e.current = null; }; {
        let r = e(t);
        return "function" == typeof r ? r : () => e(null);
    } }
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
