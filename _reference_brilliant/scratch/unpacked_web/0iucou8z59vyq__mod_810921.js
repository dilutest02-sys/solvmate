// Chunk: 0iucou8z59vyq.js
// Module IDs: 810921
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "removeLocale", { enumerable: true, get: function () { return n; } });
    let a = e.r(348176);
    function n(e, t) { {
        let { pathname: r } = (0, a.parsePath)(e), n = r.toLowerCase(), o = t?.toLowerCase();
        return t && (n.startsWith(`/${o}/`) || n === `/${o}`) ? `${r.length === t.length + 1 ? "/" : ""}${e.slice(t.length + 1)}` : e;
    } }
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
