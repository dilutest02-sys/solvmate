// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 449207
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "addLocale", { enumerable: true, get: function () { return o; } });
    let n = e.r(160447), a = e.r(423624);
    function o(e, t, r, o) { if (!t || t === r)
        return e; let i = e.toLowerCase(); return !o && ((0, a.pathHasPrefix)(i, "/api") || (0, a.pathHasPrefix)(i, `/${t.toLowerCase()}`)) ? e : (0, n.addPathPrefix)(e, `/${t}`); }
};
