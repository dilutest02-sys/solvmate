// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 423624
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "pathHasPrefix", { enumerable: true, get: function () { return a; } });
    let n = e.r(348176);
    function a(e, t) { if ("string" != typeof e)
        return false; let { pathname: r } = (0, n.parsePath)(e); return r === t || r.startsWith(t + "/"); }
};
