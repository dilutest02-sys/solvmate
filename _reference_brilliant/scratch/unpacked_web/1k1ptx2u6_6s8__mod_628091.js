// Chunk: 1k1ptx2u6_6s8.js
// Module IDs: 628091
const moduleFactory = (e, t, r) => {
    "use strict";
    var n = e.i(338095);
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "default", { enumerable: true, get: function () { return h; } });
    let o = e.r(840769), a = e.r(712722), i = e.r(609887), l = o._(e.r(492037)), s = e.r(562853), u = e.r(627132), c = e.r(525234), d = e.r(393206), f = e.r(931370);
    e.r(192082);
    let p = e.r(619445);
    class h {
        constructor(e, t) { this.routeLoader = (0, f.createRouteLoader)(t); this.buildId = e; this.assetPrefix = t; this.promisedSsgManifest = new Promise(e => { window.__SSG_MANIFEST ? e(window.__SSG_MANIFEST) : window.__SSG_MANIFEST_CB = () => { e(window.__SSG_MANIFEST); }; }); }
        getPageList() { return (0, f.getClientBuildManifest)().then(e => e.sortedPages); }
        getMiddleware() { if (n.default.env.__NEXT_MIDDLEWARE_MATCHERS) {
            let e = n.default.env.__NEXT_MIDDLEWARE_MATCHERS;
            window.__MIDDLEWARE_MATCHERS = e || undefined;
            return window.__MIDDLEWARE_MATCHERS;
        } if (window.__MIDDLEWARE_MATCHERS)
            return window.__MIDDLEWARE_MATCHERS; {
            let e = new Promise(e => { let t = self.__MIDDLEWARE_MATCHERS_CB; self.__MIDDLEWARE_MATCHERS_CB = () => { e(self.__MIDDLEWARE_MATCHERS); if (t) {
                t();
            } }; });
            return (0, p.resolvePromiseWithTimeout)(e, (0, f.markAssetError)(Object.defineProperty(Error("Failed to load client middleware manifest"), "__NEXT_ERROR_CODE", { value: "E980", enumerable: false, configurable: true })), undefined);
        } }
        getDataHref(e) { var t; let r, { asPath: n, href: o, locale: f } = e, { pathname: p, query: h, search: m } = (0, c.parseRelativeUrl)(o), { pathname: _ } = (0, c.parseRelativeUrl)(n), y = (0, d.removeTrailingSlash)(p); if ("/" !== y[0])
            throw Object.defineProperty(Error(`Route name should start with a "/", got "${y}"`), "__NEXT_ERROR_CODE", { value: "E303", enumerable: false, configurable: true }); t = e.skipInterpolation ? _ : (0, u.isDynamicRoute)(y) ? (0, i.interpolateAs)(p, _, h).result : y; r = (0, l.default)((0, d.removeTrailingSlash)((0, s.addLocale)(t, f)), ".json"); return (0, a.addBasePath)(`/_next/data/${this.buildId}${r}${m}`, true); }
        _isSsg(e) { return this.promisedSsgManifest.then(t => t.has(e)); }
        loadPage(e) { return this.routeLoader.loadRoute(e).then(e => { if ("component" in e)
            return { page: e.component, mod: e.exports, styleSheets: e.styles.map(e => ({ href: e.href, text: e.content })) }; throw e.error; }); }
        prefetch(e) { return this.routeLoader.prefetch(e); }
    }
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
