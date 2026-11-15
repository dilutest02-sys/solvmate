// Chunk: 0e76f5cmot_jh.js
// Module IDs: 527158
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "getDomainLocale", { enumerable: true, get: function () { return n; } });
    let a = e.r(368304);
    function n(t, r, n, o) { {
        let i = e.r(887213).normalizeLocalePath, l = e.r(310498).detectDomainLocale, s = r || i(t, n).detectedLocale, u = l(o, undefined, s);
        if (u) {
            let e = `http${u.http ? "" : "s"}://`, r = s === u.defaultLocale ? "" : `/${s}`;
            return `${e}${u.domain}${(0, a.normalizePathTrailingSlash)(`${r}${t}`)}`;
        }
        return false;
    } }
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
