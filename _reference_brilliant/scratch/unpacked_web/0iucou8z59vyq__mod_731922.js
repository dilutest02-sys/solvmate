// Chunk: 0iucou8z59vyq.js
// Module IDs: 731922
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "formatNextPathnameInfo", { enumerable: true, get: function () { return s; } });
    let a = e.r(393206), n = e.r(160447), o = e.r(133792), i = e.r(449207);
    function s(e) { let t = (0, i.addLocale)(e.pathname, e.locale, e.buildId ? undefined : e.defaultLocale, e.ignorePrefix); (e.buildId || !e.trailingSlash) && (t = (0, a.removeTrailingSlash)(t)); e.buildId && (t = (0, o.addPathSuffix)((0, n.addPathPrefix)(t, `/_next/data/${e.buildId}`), "/" === e.pathname ? "index.json" : ".json")); t = (0, n.addPathPrefix)(t, e.basePath); return !e.buildId && e.trailingSlash ? t.endsWith("/") ? t : (0, o.addPathSuffix)(t, "/") : (0, a.removeTrailingSlash)(t); }
};
