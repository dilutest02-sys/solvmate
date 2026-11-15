// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 368304
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "normalizePathTrailingSlash", { enumerable: true, get: function () { return o; } });
    let n = e.r(393206), a = e.r(348176), o = e => { if (47 !== e.charCodeAt(0))
        return e; let { pathname: t, query: r, hash: o } = (0, a.parsePath)(e); return /\.[^/]+\/?$/.test(t) ? `${(0, n.removeTrailingSlash)(t)}${r}${o}` : t.endsWith("/") ? `${t}${r}${o}` : `${t}/${r}${o}`; };
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
