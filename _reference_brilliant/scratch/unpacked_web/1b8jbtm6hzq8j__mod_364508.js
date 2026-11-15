// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 364508
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "resolveHref", { enumerable: true, get: function () { return d; } });
    let n = e.r(719161), a = e.r(223079), o = e.r(180265), i = e.r(636942), u = e.r(368304), c = e.r(976939), s = e.r(181061), l = e.r(609887), f = e.r(436932), p = e.r(426282);
    function d(e, t, r) { let d, h = "string" == typeof t ? t : (0, a.formatWithValidation)(t), m = h.match(/^[a-z][a-z0-9+.-]*:\/\//i), _ = m ? h.slice(m[0].length) : h; if ((_.split("?", 1)[0] || "").match(/(\/\/|\\)/)) {
        console.error(`Invalid href '${h}' passed to next/router in page: '${e.pathname}'. Repeated forward-slashes (//) or backslashes \\ are not valid in the href.`);
        let t = (0, i.normalizeRepeatedSlashes)(_);
        h = (m ? m[0] : "") + t;
    } if (!(0, c.isLocalURL)(h))
        return r ? [h] : h; try {
        let t = h.startsWith("#") ? e.asPath : e.pathname;
        if (h.startsWith("?") && (t = e.asPath, (0, s.isDynamicRoute)(e.pathname))) {
            t = e.pathname;
            let r = (0, f.getRouteRegex)(e.pathname);
            (0, p.getRouteMatcher)(r)(e.asPath) || (t = e.asPath);
        }
        d = new URL(t, "http://n");
    }
    catch (e) {
        d = new URL("/", "http://n");
    } try {
        let e = new URL(h, d);
        e.pathname = (0, u.normalizePathTrailingSlash)(e.pathname);
        let t = "";
        if ((0, s.isDynamicRoute)(e.pathname) && e.searchParams && r) {
            let r = (0, n.searchParamsToUrlQuery)(e.searchParams), { result: i, params: u } = (0, l.interpolateAs)(e.pathname, e.pathname, r);
            if (i) {
                (t = (0, a.formatWithValidation)({ pathname: i, hash: e.hash, query: (0, o.omit)(r, u) }));
            }
        }
        let i = e.origin === d.origin ? e.href.slice(e.origin.length) : e.href;
        return r ? [i, t || i] : i;
    }
    catch (e) {
        return r ? [h] : h;
    } }
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
