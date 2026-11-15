// Chunk: 1k1ptx2u6_6s8.js
// Module IDs: 281299
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { isRecoverableError: function () { return c; }, onRecoverableError: function () { return d; } };
    for (var o in n)
        Object.defineProperty(r, o, { enumerable: true, get: n[o] });
    let a = e.r(840769), i = e.r(129810), l = a._(e.r(828911)), s = e.r(479569), u = new WeakSet;
    function c(e) { return u.has(e); }
    let d = e => { let t = (0, l.default)(e) && "cause" in e ? e.cause : e; (0, i.isBailoutToCSRError)(t) || (0, s.reportGlobalError)(t); };
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
