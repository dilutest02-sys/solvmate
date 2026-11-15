// Chunk: 1k1ptx2u6_6s8.js
// Module IDs: 271350
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { REDIRECT_ERROR_CODE: function () { return i; }, isRedirectError: function () { return l; } };
    for (var o in n)
        Object.defineProperty(r, o, { enumerable: true, get: n[o] });
    let a = e.r(478856), i = "NEXT_REDIRECT";
    function l(e) { if ("object" != typeof e || null === e || !("digest" in e) || "string" != typeof e.digest)
        return false; let t = e.digest.split(";"), [r, n] = t, o = t.slice(2, -2).join(";"), l = Number(t.at(-2)); return r === i && ("replace" === n || "push" === n) && "string" == typeof o && !isNaN(l) && l in a.RedirectStatusCode; }
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
