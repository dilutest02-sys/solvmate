// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 160447
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "addPathPrefix", { enumerable: true, get: function () { return a; } });
    let n = e.r(348176);
    function a(e, t) { if (!e.startsWith("/") || !t)
        return e; let { pathname: r, query: a, hash: o } = (0, n.parsePath)(e); return `${t}${r}${a}${o}`; }
};
