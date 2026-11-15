// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 63527
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "normalizeLocalePath", { enumerable: true, get: function () { return a; } });
    let n = new WeakMap;
    function a(e, t) { let r; if (!t)
        return { pathname: e }; let a = n.get(t); a || (a = t.map(e => e.toLowerCase()), n.set(t, a)); let o = e.split("/", 2); if (!o[1])
        return { pathname: e }; let i = o[1].toLowerCase(), u = a.indexOf(i); return u < 0 ? { pathname: e } : (r = t[u], { pathname: e = e.slice(r.length + 1) || "/", detectedLocale: r }); }
};
