// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 348176
const moduleFactory = (e, t, r) => {
    "use strict";
    function n(e) { let t = e.indexOf("#"), r = e.indexOf("?"), n = r > -1 && (t < 0 || r < t); return n || t > -1 ? { pathname: e.substring(0, n ? r : t), query: n ? e.substring(r, t > -1 ? t : undefined) : "", hash: t > -1 ? e.slice(t) : "" } : { pathname: e, query: "", hash: "" }; }
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "parsePath", { enumerable: true, get: function () { return n; } });
};
