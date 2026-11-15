// Chunk: 1k1ptx2u6_6s8.js
// Module IDs: 126021
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { HTTPAccessErrorStatus: function () { return a; }, HTTP_ERROR_FALLBACK_ERROR_CODE: function () { return l; }, getAccessFallbackErrorTypeByStatus: function () { return c; }, getAccessFallbackHTTPStatus: function () { return u; }, isHTTPAccessFallbackError: function () { return s; } };
    for (var o in n)
        Object.defineProperty(r, o, { enumerable: true, get: n[o] });
    let a = { NOT_FOUND: 404, FORBIDDEN: 403, UNAUTHORIZED: 401 }, i = new Set(Object.values(a)), l = "NEXT_HTTP_ERROR_FALLBACK";
    function s(e) { if ("object" != typeof e || null === e || !("digest" in e) || "string" != typeof e.digest)
        return false; let [t, r] = e.digest.split(";"); return t === l && i.has(Number(r)); }
    function u(e) { return Number(e.digest.split(";")[1]); }
    function c(e) { switch (e) {
        case 401: return "unauthorized";
        case 403: return "forbidden";
        case 404: return "not-found";
        default: return;
    } }
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
