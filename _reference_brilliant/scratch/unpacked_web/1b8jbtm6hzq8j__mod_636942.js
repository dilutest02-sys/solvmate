// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 636942
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { DecodeError: function () { return E; }, MiddlewareNotFoundError: function () { return P; }, MissingStaticPage: function () { return y; }, NormalizeError: function () { return g; }, PageNotFoundError: function () { return R; }, SP: function () { return m; }, ST: function () { return _; }, WEB_VITALS: function () { return o; }, execOnce: function () { return i; }, getDisplayName: function () { return f; }, getLocationOrigin: function () { return s; }, getURL: function () { return l; }, isAbsoluteUrl: function () { return c; }, isResSent: function () { return p; }, loadGetInitialProps: function () { return h; }, normalizeRepeatedSlashes: function () { return d; }, stringifyError: function () { return b; } };
    for (var a in n)
        Object.defineProperty(r, a, { enumerable: true, get: n[a] });
    let o = ["CLS", "FCP", "FID", "INP", "LCP", "TTFB"];
    function i(e) { let t, r = false; return (...n) => (r || (r = true, t = e(...n)), t); }
    let u = /^[a-zA-Z][a-zA-Z\d+\-.]*?:/, c = e => { let t = e.charCodeAt(0); return !!(t >= 65 && t <= 90 || t >= 97 && t <= 122) && u.test(e); };
    function s() { let { protocol: e, hostname: t, port: r } = window.location; return `${e}//${t}${r ? ":" + r : ""}`; }
    function l() { let { href: e } = window.location, t = s(); return e.substring(t.length); }
    function f(e) { return "string" == typeof e ? e : e.displayName || e.name || "Unknown"; }
    function p(e) { return e.finished || e.headersSent; }
    function d(e) { let t = e.split("?"); return t[0].replace(/\\/g, "/").replace(/\/\/+/g, "/") + (t[1] ? `?${t.slice(1).join("?")}` : ""); }
    async function h(e, t) { let r = t.res || t.ctx && t.ctx.res; if (!e.getInitialProps)
        return t.ctx && t.Component ? { pageProps: await h(t.Component, t.ctx) } : {}; let n = await e.getInitialProps(t); if (r && p(r))
        return n; if (!n)
        throw Object.defineProperty(Error(`"${f(e)}.getInitialProps()" should resolve to an object. But found "${n}" instead.`), "__NEXT_ERROR_CODE", { value: "E1025", enumerable: false, configurable: true }); return n; }
    let m = "u" > typeof performance, _ = m && ["mark", "measure", "getEntriesByName"].every(e => "function" == typeof performance[e]);
    class E extends Error {
    }
    class g extends Error {
    }
    class R extends Error {
        constructor(e) { super(); this.code = "ENOENT"; this.name = "PageNotFoundError"; this.message = `Cannot find module for page: ${e}`; }
    }
    class y extends Error {
        constructor(e, t) { super(); this.message = `Failed to load static file for page: ${e} ${t}`; }
    }
    class P extends Error {
        constructor() { super(); this.code = "ENOENT"; this.message = "Cannot find the middleware module"; }
    }
    function b(e) { return JSON.stringify({ message: e.message, stack: e.stack }); }
};
