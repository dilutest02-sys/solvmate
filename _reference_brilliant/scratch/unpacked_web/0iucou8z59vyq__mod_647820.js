// Chunk: 0iucou8z59vyq.js
// Module IDs: 647820
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var a = { Router: function () { return s.default; }, createRouter: function () { return g; }, default: function () { return m; }, makePublicRouterInstance: function () { return y; }, useRouter: function () { return _; }, withRouter: function () { return c.default; } };
    for (var n in a)
        Object.defineProperty(r, n, { enumerable: true, get: a[n] });
    let o = e.r(840769), i = o._(e.r(130197)), s = o._(e.r(598743)), l = e.r(579939), u = o._(e.r(828911)), c = o._(e.r(340270)), h = { router: null, readyCallbacks: [], ready(e) { if (this.router)
            return e(); if ("u" > typeof window) {
            this.readyCallbacks.push(e);
        } } }, d = ["pathname", "route", "query", "asPath", "components", "isFallback", "basePath", "locale", "locales", "defaultLocale", "isReady", "isPreview", "isLocaleDomain", "domainLocales"], f = ["push", "replace", "reload", "back", "prefetch", "beforePopState"];
    function p() { if (!h.router)
        throw Object.defineProperty(Error('No router instance found.\nYou should only use "next/router" on the client side of your app.\n'), "__NEXT_ERROR_CODE", { value: "E1044", enumerable: false, configurable: true }); return h.router; }
    Object.defineProperty(h, "events", { get: () => s.default.events });
    d.forEach(e => { Object.defineProperty(h, e, { get: () => p()[e] }); });
    f.forEach(e => { h[e] = (...t) => p()[e](...t); });
    ["routeChangeStart", "beforeHistoryChange", "routeChangeComplete", "routeChangeError", "hashChangeStart", "hashChangeComplete"].forEach(e => {
        h.ready(() => {
            s.default.events.on(e, (...t) => {
                let r = `on${e.charAt(0).toUpperCase()}${e.substring(1)}`;
                if (h[r])
                    try {
                        h[r](...t);
                    }
                    catch (e) {
                        console.error(`Error when running the Router event: ${r}`);
                        console.error((0, u.default)(e) ? `${e.message}
${e.stack}` : e + "");
                    }
            });
        });
    });
    let m = h;
    function _() { let e = i.default.useContext(l.RouterContext); if (!e)
        throw Object.defineProperty(Error("NextRouter was not mounted. https://nextjs.org/docs/messages/next-router-not-mounted"), "__NEXT_ERROR_CODE", { value: "E509", enumerable: false, configurable: true }); return e; }
    function g(...e) { h.router = new s.default(...e); h.readyCallbacks.forEach(e => e()); h.readyCallbacks = []; return h.router; }
    function y(e) { let t = {}; for (let r of d) {
        if ("object" == typeof e[r]) {
            t[r] = Object.assign(Array.isArray(e[r]) ? [] : {}, e[r]);
            continue;
        }
        t[r] = e[r];
    } t.events = s.default.events; f.forEach(r => { t[r] = (...t) => e[r](...t); }); return t; }
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
