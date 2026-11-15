// Chunk: 0iucou8z59vyq.js
// Module IDs: 314375
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "denormalizePagePath", { enumerable: true, get: function () { return o; } });
    let a = e.r(181061), n = e.r(349938);
    function o(e) { let t = (0, n.normalizePathSep)(e); return t.startsWith("/index/") && !(0, a.isDynamicRoute)(t) ? t.slice(6) : "/index" !== t ? t : "/"; }
};
