// Chunk: 0iucou8z59vyq.js
// Module IDs: 619445
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "resolvePromiseWithTimeout", { enumerable: true, get: function () { return n; } });
    let a = e.r(994962);
    function n(e, t, r) { return new Promise((r, n) => { let o = false; e.then(e => { o = true; r(e); }).catch(n); (0, a.requestIdleCallback)(() => setTimeout(() => { o || n(t); }, 3800)); }); }
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
