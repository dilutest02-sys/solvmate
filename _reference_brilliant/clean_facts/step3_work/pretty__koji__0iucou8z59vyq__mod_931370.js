// Chunk: 0iucou8z59vyq.js
// Module IDs: 931370
const moduleFactory = (e, t, r) => {
    "use strict";
    let a;
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { createRouteLoader: function () { return y; }, getClientBuildManifest: function () { return _; }, isAssetError: function () { return p; }, markAssetError: function () { return f; } };
    for (var o in n)
        Object.defineProperty(r, o, { enumerable: true, get: n[o] });
    e.r(840769);
    e.r(492037);
    let i = e.r(665052);
    let s = e.r(994962);
    let l = e.r(850290);
    let u = e.r(749410);
    let c = e.r(619445);
    function h(e, t, r) {
        let a;
        let n = t.get(e);
        if (n)
            return "future" in n ? n.future : Promise.resolve(n);
        let o = new Promise(e => { a = e; });
        t.set(e, { resolve: a, future: o });
        return r ? r().then(e => (a(e), e)).catch(r => { throw t.delete(e), r; }) : o;
    }
    let d = Symbol("ASSET_LOAD_ERROR");
    function f(e) { return Object.defineProperty(e, d, {}); }
    function p(e) { return e && d in e; }
    let m = function (e) {
        try {
            e = document.createElement("link");
            return !!window.MSInputMethodContext && !!document.documentMode || e.relList.supports("prefetch");
        }
        catch {
            return false;
        }
    }();
    function _() {
        if (self.__BUILD_MANIFEST)
            return Promise.resolve(self.__BUILD_MANIFEST);
        let e = new Promise(e => {
            let t = self.__BUILD_MANIFEST_CB;
            self.__BUILD_MANIFEST_CB = () => {
                e(self.__BUILD_MANIFEST);
                if (t) {
                    t();
                }
            };
        });
        return (0, c.resolvePromiseWithTimeout)(e, f(Object.defineProperty(Error("Failed to load client build manifest"), "__NEXT_ERROR_CODE", { value: "E273", enumerable: false, configurable: true })), a);
    }
    function g(e, t) {
        return _().then(r => {
            if (!(t in r))
                throw f(Object.defineProperty(Error(`Failed to lookup route: ${t}`), "__NEXT_ERROR_CODE", { value: "E446", enumerable: false, configurable: true }));
            let a = r[t].map(t => e + "/_next/" + (0, u.encodeURIPath)(t));
            return { scripts: a.filter(e => e.endsWith(".js")).map(e => (0, i.__unsafeCreateTrustedScriptURL)(e) + (0, l.getAssetTokenQuery)()), css: a.filter(e => e.endsWith(".css")).map(e => e + (0, l.getAssetTokenQuery)()) };
        });
    }
    function y(e) {
        let t = new Map;
        let r = new Map;
        let n = new Map;
        let o = new Map;
        function i(e) {
            {
                var t;
                let a = r.get(e.toString());
                return a ? a : document.querySelector(`script[src^="${e}"]`) ? Promise.resolve() : (r.set(e.toString(), a = new Promise((r, a) => { (t = document.createElement("script")).onload = r; t.onerror = () => a(f(Object.defineProperty(Error(`Failed to load script: ${e}`), "__NEXT_ERROR_CODE", { value: "E74", enumerable: false, configurable: true }))); t.crossOrigin = undefined; t.src = e; document.body.appendChild(t); })), a);
            }
        }
        function l(e) {
            let t = n.get(e);
            t || n.set(e, t = fetch(e, { credentials: "same-origin" }).then(t => {
                if (!t.ok)
                    throw Object.defineProperty(Error(`Failed to load stylesheet: ${e}`), "__NEXT_ERROR_CODE", { value: "E189", enumerable: false, configurable: true });
                return t.text().then(t => ({ href: e, content: t }));
            }).catch(e => { throw f(e); }));
            return t;
        }
        return { whenEntrypoint: e => h(e, t), onEntrypoint(e, r) { (r ? Promise.resolve().then(() => r()).then(e => ({ component: e && e.default || e, exports: e }), e => ({ error: e })) : Promise.resolve(undefined)).then(r => { let a = t.get(e); a && "resolve" in a ? r && (t.set(e, r), a.resolve(r)) : (r ? t.set(e, r) : t.delete(e), o.delete(e)); }); }, loadRoute(r, n) {
                return h(r, o, () => {
                    let o;
                    return (0, c.resolvePromiseWithTimeout)(g(e, r).then(({ scripts: e, css: a }) => Promise.all([t.has(r) ? [] : Promise.all(e.map(i)).then(e => e), Promise.all(a.map(l))])).then(e => this.whenEntrypoint(r).then(t => ({ entrypoint: t, styles: e[1] }))), f(Object.defineProperty(Error(`Route did not complete loading: ${r}`), "__NEXT_ERROR_CODE", { value: "E12", enumerable: false, configurable: true })), a).then(({ entrypoint: e, styles: t }) => { let r = Object.assign({ styles: t }, e); return "error" in e ? e : r; }).catch(e => {
                        if (n)
                            throw e;
                        return { error: e };
                    }).finally(() => o?.());
                });
            }, prefetch(t) {
                let r;
                return (r = navigator.connection) && (r.saveData || /2g/.test(r.effectiveType)) ? Promise.resolve() : g(e, t).then(e => Promise.all(m ? e.scripts.map(e => {
                    var t;
                    var r;
                    var a;
                    t = e.toString();
                    r = "script";
                    return new Promise((e, n) => {
                        let o = `
      link[rel="prefetch"][href^="${t}"],
      link[rel="preload"][href^="${t}"],
      script[src^="${t}"]`;
                        if (document.querySelector(o))
                            return e();
                        a = document.createElement("link");
                        if (r) {
                            (a.as = r);
                        }
                        a.rel = "prefetch";
                        a.crossOrigin = undefined;
                        a.onload = e;
                        a.onerror = () => n(f(Object.defineProperty(Error(`Failed to prefetch: ${t}`), "__NEXT_ERROR_CODE", { value: "E268", enumerable: false, configurable: true })));
                        a.href = t;
                        document.head.appendChild(a);
                    });
                }) : [])).then(() => { (0, s.requestIdleCallback)(() => this.loadRoute(t, true).catch(() => { })); }).catch(() => { });
            } };
    }
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
