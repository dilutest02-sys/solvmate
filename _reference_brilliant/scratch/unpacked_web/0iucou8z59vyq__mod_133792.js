// Chunk: 0iucou8z59vyq.js
// Module IDs: 133792
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "addPathSuffix", { enumerable: true, get: function () { return n; } });
    let a = e.r(348176);
    function n(e, t) { if (!e.startsWith("/") || !t)
        return e; let { pathname: r, query: n, hash: o } = (0, a.parsePath)(e); return `${r}${t}${n}${o}`; }
};
