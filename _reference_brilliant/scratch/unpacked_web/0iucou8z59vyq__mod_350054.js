// Chunk: 0iucou8z59vyq.js
// Module IDs: 350054
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "default", { enumerable: true, get: function () { return u; } });
    let a = e.r(858935), n = e.r(848718), o = e.r(393206), i = e.r(63527), s = e.r(874208), l = e.r(525234);
    function u(e, t, r, u, c, h) { let d, f = false, p = false, m = (0, l.parseRelativeUrl)(e), _ = (0, o.removeTrailingSlash)((0, i.normalizeLocalePath)((0, s.removeBasePath)(m.pathname), h).pathname), g = r => { let l = (0, a.getPathMatch)(r.source + "(/)?", { removeUnnamedParams: true, strict: true })(m.pathname); if ((r.has || r.missing) && l) {
        let e = (0, n.matchHas)({ headers: { host: document.location.hostname, "user-agent": navigator.userAgent }, cookies: document.cookie.split("; ").reduce((e, t) => { let [r, ...a] = t.split("="); e[r] = a.join("="); return e; }, {}) }, m.query, r.has, r.missing);
        e ? Object.assign(l, e) : l = false;
    } if (l) {
        if (!r.destination)
            return p = true, true;
        let a = (0, n.prepareDestination)({ appendParamsToQuery: true, destination: r.destination, params: l, query: u });
        if (m = a.parsedDestination, e = a.newUrl, Object.assign(u, a.parsedDestination.query), _ = (0, o.removeTrailingSlash)((0, i.normalizeLocalePath)((0, s.removeBasePath)(e), h).pathname), t.includes(_))
            return f = true, d = _, true;
        if ((d = c(_)) !== e && t.includes(d))
            return f = true, true;
    } }, y = false; for (let e = 0; e < r.beforeFiles.length; e++)
        g(r.beforeFiles[e]); if (!(f = t.includes(_))) {
        if (!y) {
            for (let e = 0; e < r.afterFiles.length; e++)
                if (g(r.afterFiles[e])) {
                    y = true;
                    break;
                }
        }
        if (y || (d = c(_), y = f = t.includes(d)), !y) {
            for (let e = 0; e < r.fallback.length; e++)
                if (g(r.fallback[e])) {
                    y = true;
                    break;
                }
        }
    } return { asPath: e, parsedAs: m, matchedPage: f, resolvedHref: d, externalDest: p }; }
};
