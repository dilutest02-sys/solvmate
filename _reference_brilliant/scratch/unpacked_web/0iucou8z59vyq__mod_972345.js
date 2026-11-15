// Chunk: 0iucou8z59vyq.js
// Module IDs: 972345
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "getNextPathnameInfo", { enumerable: true, get: function () { return i; } });
    let a = e.r(63527), n = e.r(277712), o = e.r(423624);
    function i(e, t) { let { basePath: r, i18n: i, trailingSlash: s } = t.nextConfig ?? {}, l = { pathname: e, trailingSlash: "/" !== e ? e.endsWith("/") : s }; if (r && (0, o.pathHasPrefix)(l.pathname, r)) {
        (l.pathname = (0, n.removePathPrefix)(l.pathname, r), l.basePath = r);
    } let u = l.pathname; if (l.pathname.startsWith("/_next/data/") && l.pathname.endsWith(".json")) {
        let e = l.pathname.replace(/^\/_next\/data\//, "").replace(/\.json$/, "").split("/");
        l.buildId = e[0];
        u = "index" !== e[1] ? `/${e.slice(1).join("/")}` : "/";
        if (true === t.parseData) {
            (l.pathname = u);
        }
    } if (i) {
        let e = t.i18nProvider ? t.i18nProvider.analyze(l.pathname) : (0, a.normalizeLocalePath)(l.pathname, i.locales);
        l.locale = e.detectedLocale;
        l.pathname = e.pathname ?? l.pathname;
        if (!e.detectedLocale && l.buildId && (e = t.i18nProvider ? t.i18nProvider.analyze(u) : (0, a.normalizeLocalePath)(u, i.locales)).detectedLocale) {
            (l.locale = e.detectedLocale);
        }
    } return l; }
};
