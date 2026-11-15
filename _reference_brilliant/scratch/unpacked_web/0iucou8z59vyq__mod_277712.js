// Chunk: 0iucou8z59vyq.js
// Module IDs: 277712
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "removePathPrefix", { enumerable: true, get: function () { return n; } });
    let a = e.r(423624);
    function n(e, t) { if (!(0, a.pathHasPrefix)(e, t))
        return e; let r = e.slice(t.length); return r.startsWith("/") ? r : `/${r}`; }
};
