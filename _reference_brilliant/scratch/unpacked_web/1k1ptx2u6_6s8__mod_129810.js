// Chunk: 1k1ptx2u6_6s8.js
// Module IDs: 129810
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { BailoutToCSRError: function () { return i; }, isBailoutToCSRError: function () { return l; } };
    for (var o in n)
        Object.defineProperty(r, o, { enumerable: true, get: n[o] });
    let a = "BAILOUT_TO_CLIENT_SIDE_RENDERING";
    class i extends Error {
        constructor(e) { super(`Bail out to client-side rendering: ${e}`); this.reason = e; this.digest = a; }
    }
    function l(e) { return "object" == typeof e && null !== e && "digest" in e && e.digest === a; }
};
