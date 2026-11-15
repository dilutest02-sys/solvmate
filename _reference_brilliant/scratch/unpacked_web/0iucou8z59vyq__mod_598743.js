// Chunk: 0iucou8z59vyq.js
// Module IDs: 598743
const moduleFactory = (e, t, r) => {
    "use strict";
    let a;
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { createKey: function () { return Q; }, default: function () { return ee; }, matchesMiddleware: function () { return W; } };
    for (var o in n)
        Object.defineProperty(r, o, { enumerable: true, get: n[o] });
    let i = e.r(840769), s = e.r(127851), l = e.r(393206), u = e.r(931370), c = e.r(833579), h = s._(e.r(828911)), d = e.r(314375), f = e.r(63527), p = i._(e.r(267091)), m = e.r(636942), _ = e.r(627132), g = e.r(525234), y = e.r(426282), P = e.r(436932), b = e.r(364415), v = e.r(223079), E = e.r(310498), O = e.r(348176), R = e.r(562853), w = e.r(810921), j = e.r(874208), S = e.r(712722), L = e.r(354356), C = e.r(364508), T = e.r(805529), A = e.r(972345), x = e.r(731922), M = e.r(474502), I = e.r(976939), D = e.r(730485), N = e.r(180265), k = e.r(609887), B = e.r(214117), U = e.r(140267), $ = e.r(850290), H = e.r(438908);
    function q() { return Object.assign(Object.defineProperty(Error("Route Cancelled"), "__NEXT_ERROR_CODE", { value: "E315", enumerable: false, configurable: true }), { cancelled: true }); }
    async function W(e) { let t = await Promise.resolve(e.router.pageLoader.getMiddleware()); if (!t)
        return false; let { pathname: r } = (0, O.parsePath)(e.asPath), a = (0, L.hasBasePath)(r) ? (0, j.removeBasePath)(r) : r, n = (0, S.addBasePath)((0, R.addLocale)(a, e.locale)); return t.some(e => new RegExp(e.regexp).test(n)); }
    function F(e) { let t = (0, m.getLocationOrigin)(); return e.startsWith(t) ? e.substring(t.length) : e; }
    function X(e, t, r) { let [a, n] = (0, C.resolveHref)(e, t, true), o = (0, m.getLocationOrigin)(), i = a.startsWith(o), s = n && n.startsWith(o); a = F(a); n = n ? F(n) : n; let l = i ? a : (0, S.addBasePath)(a), u = r ? F((0, C.resolveHref)(e, r)) : n || a; return { url: l, as: s ? u : (0, S.addBasePath)(u) }; }
    function V(e, t) { let r = (0, l.removeTrailingSlash)((0, d.denormalizePagePath)(e)); return "/404" === r || "/_error" === r ? e : (t.includes(r) || t.some(t => { if ((0, _.isDynamicRoute)(t) && (0, P.getRouteRegex)(t).re.test(r))
        return e = t, true; }), (0, l.removeTrailingSlash)(e)); }
    async function z(e) { if (!await W(e) || !e.fetchData)
        return null; let t = await e.fetchData(), r = await function (e, t, r) { let n = { basePath: r.router.basePath, i18n: { locales: r.router.locales }, trailingSlash: true }, o = t.headers.get("x-nextjs-rewrite"), i = o || t.headers.get("x-nextjs-matched-path"), s = t.headers.get(U.MATCHED_PATH_HEADER); if (!s || i || s.includes("__next_data_catchall") || s.includes("/_error") || s.includes("/404") || (i = s), i) {
        if (i.startsWith("/")) {
            let t = (0, g.parseRelativeUrl)(i), s = (0, A.getNextPathnameInfo)(t.pathname, { nextConfig: n, parseData: true }), c = (0, l.removeTrailingSlash)(s.pathname);
            return Promise.all([r.router.pageLoader.getPageList(), (0, u.getClientBuildManifest)()]).then(([i, { __rewrites: l }]) => { let u = (0, R.addLocale)(s.pathname, s.locale); if ((0, _.isDynamicRoute)(u) || !o && i.includes((0, f.normalizeLocalePath)((0, j.removeBasePath)(u), r.router.locales).pathname)) {
                let r = (0, A.getNextPathnameInfo)((0, g.parseRelativeUrl)(e).pathname, { nextConfig: { basePath: n.basePath, trailingSlash: n.trailingSlash }, parseData: true });
                t.pathname = u = (0, S.addBasePath)(r.pathname);
            } {
                let e = a(u, i, l, t.query, e => V(e, i), r.router.locales);
                if (e.matchedPage) {
                    (t.pathname = e.parsedAs.pathname, u = t.pathname, Object.assign(t.query, e.parsedAs.query));
                }
            } let h = i.includes(c) ? c : V((0, f.normalizeLocalePath)((0, j.removeBasePath)(t.pathname), r.router.locales).pathname, i); if ((0, _.isDynamicRoute)(h)) {
                let e = (0, y.getRouteMatcher)((0, P.getRouteRegex)(h))(u);
                Object.assign(t.query, e || {});
            } return { type: "rewrite", parsedAs: t, resolvedHref: h }; });
        }
        let t = (0, O.parsePath)(e), s = (0, x.formatNextPathnameInfo)({ ...(0, A.getNextPathnameInfo)(t.pathname, { nextConfig: n, parseData: true }), defaultLocale: r.router.defaultLocale, buildId: "" });
        return Promise.resolve({ type: "redirect-external", destination: `${s}${t.query}${t.hash}` });
    } let c = t.headers.get("x-nextjs-redirect"); if (c) {
        if (c.startsWith("/")) {
            let e = (0, O.parsePath)(c), t = (0, x.formatNextPathnameInfo)({ ...(0, A.getNextPathnameInfo)(e.pathname, { nextConfig: n, parseData: true }), defaultLocale: r.router.defaultLocale, buildId: "" });
            return Promise.resolve({ type: "redirect-internal", newAs: `${t}${e.query}${e.hash}`, newUrl: `${t}${e.query}${e.hash}` });
        }
        return Promise.resolve({ type: "redirect-external", destination: c });
    } return Promise.resolve({ type: "next" }); }(t.dataHref, t.response, e); return { dataHref: t.dataHref, json: t.json, response: t.response, text: t.text, cacheKey: t.cacheKey, effect: r }; }
    a = e.r(350054).default;
    let G = Symbol("SSG_DATA_NOT_FOUND");
    function J(e) { try {
        return JSON.parse(e);
    }
    catch (e) {
        return null;
    } }
    function K({ dataHref: e, inflightCache: t, isPrefetch: r, hasMiddleware: a, isServerRender: n, parseJSON: o, persistCache: i, isBackground: s, unstable_skipClientCache: l }) { let { href: c } = new URL(e, window.location.href), h = (0, $.getDeploymentId)(), d = s => (function e(t, r, a) { return fetch(t, { credentials: "same-origin", method: a.method || "GET", headers: Object.assign({}, a.headers, { "x-nextjs-data": "1" }) }).then(n => !n.ok && r > 1 && n.status >= 500 ? e(t, r - 1, a) : n); })(e, n ? 3 : 1, { headers: Object.assign({}, r ? { purpose: "prefetch" } : {}, r && a ? { "x-middleware-prefetch": "1" } : {}, h ? { "x-deployment-id": h } : {}), method: s?.method ?? "GET" }).then(t => t.ok && s?.method === "HEAD" ? { dataHref: e, response: t, text: "", json: {}, cacheKey: c } : t.text().then(r => { if (!t.ok) {
        if (a && [301, 302, 307, 308].includes(t.status))
            return { dataHref: e, response: t, text: r, json: {}, cacheKey: c };
        if (404 === t.status && J(r)?.notFound)
            return { dataHref: e, json: { notFound: G }, response: t, text: r, cacheKey: c };
        let o = Object.defineProperty(Error("Failed to load static props"), "__NEXT_ERROR_CODE", { value: "E124", enumerable: false, configurable: true });
        throw n || (0, u.markAssetError)(o), o;
    } let i = t.headers.get(U.NEXT_NAV_DEPLOYMENT_ID_HEADER); if (null != i && i !== h) {
        let e = Object.defineProperty(Error("Loaded static props were from an outdated deployment, forcing a hard reload"), "__NEXT_ERROR_CODE", { value: "E989", enumerable: false, configurable: true });
        throw n || (0, u.markAssetError)(e), e;
    } return { dataHref: e, json: o ? J(r) : null, response: t, text: r, cacheKey: c }; })).then(e => (i && "no-cache" !== e.response.headers.get("x-middleware-cache") || delete t[c], e)).catch(e => { throw l || delete t[c], ("Failed to fetch" === e.message || "NetworkError when attempting to fetch resource." === e.message || "Load failed" === e.message) && (0, u.markAssetError)(e), e; }); return l && i ? d({}).then(e => ("no-cache" !== e.response.headers.get("x-middleware-cache") && (t[c] = Promise.resolve(e)), e)) : undefined !== t[c] ? t[c] : t[c] = d(s ? { method: "HEAD" } : {}); }
    function Q() { return Math.random().toString(36).slice(2, 10); }
    function Y({ url: e, router: t }) { if (e === (0, S.addBasePath)((0, R.addLocale)(t.asPath, t.locale)))
        throw Object.defineProperty(Error(`Invariant: attempted to hard navigate to the same URL ${e} ${location.href}`), "__NEXT_ERROR_CODE", { value: "E282", enumerable: false, configurable: true }); window.location.href = e; }
    let Z = ({ route: e, router: t }) => { let r = false, a = t.clc = () => { r = true; }; return () => { if (r) {
        let t = Object.defineProperty(Error(`Abort fetching component for route: "${e}"`), "__NEXT_ERROR_CODE", { value: "E483", enumerable: false, configurable: true });
        throw t.cancelled = true, t;
    } if (a === t.clc) {
        (t.clc = null);
    } }; };
    class ee {
        static { this.events = (0, p.default)(); }
        constructor(e, t, r, { initialProps: a, pageLoader: n, App: o, wrapApp: i, Component: s, err: u, subscription: c, isFallback: h, locale: d, locales: f, defaultLocale: p, domainLocales: y, isPreview: P }) { this.sdc = {}; this.sbc = {}; this.isFirstPopStateEvent = true; this._key = Q(); this.onPopState = e => { let t, { isFirstPopStateEvent: r } = this; this.isFirstPopStateEvent = false; let a = e.state; if (!a) {
            let { pathname: e, query: t } = this;
            this.changeState("replaceState", (0, v.formatWithValidation)({ pathname: (0, S.addBasePath)(e), query: t }), (0, m.getURL)());
            return;
        } if (a.__NA)
            return void window.location.reload(); if (!a.__N || r && this.locale === a.options.locale && a.as === this.asPath)
            return; let { url: n, as: o, options: i, key: s } = a; this._key = s; let { pathname: l } = (0, g.parseRelativeUrl)(n); this.isSsr && o === (0, S.addBasePath)(this.asPath) && l === (0, S.addBasePath)(this.pathname) || (!this._bps || this._bps(a)) && this.change("replaceState", n, o, Object.assign({}, i, { shallow: i.shallow && this._shallow, locale: i.locale || this.defaultLocale, _h: 0 }), t); }; const b = (0, l.removeTrailingSlash)(e); this.components = {}; if ("/_error" !== e) {
            (this.components[b] = { Component: s, initial: true, props: a, err: u, __N_SSG: a && a.__N_SSG, __N_SSP: a && a.__N_SSP });
        } this.components["/_app"] = { Component: o, styleSheets: [] }; this.events = ee.events; this.pageLoader = n; const O = (0, _.isDynamicRoute)(e) && self.__NEXT_DATA__.autoExport; if (this.basePath = "", this.sub = c, this.clc = null, this._wrapApp = i, this.isSsr = true, this.isLocaleDomain = false, this.isReady = !!(self.__NEXT_DATA__.gssp || self.__NEXT_DATA__.gip || self.__NEXT_DATA__.isExperimentalCompile || self.__NEXT_DATA__.appGip && !self.__NEXT_DATA__.gsp || !O && !self.location.search && 0), this.locales = f, this.defaultLocale = p, this.domainLocales = y, this.isLocaleDomain = !!(0, E.detectDomainLocale)(y, self.location.hostname), this.state = { route: b, pathname: e, query: t, asPath: O ? e : r, isPreview: !!P, locale: d, isFallback: h }, this._initialMatchesMiddlewarePromise = Promise.resolve(false), "u" > typeof window) {
            if (!r.startsWith("//")) {
                const a = { locale: d }, n = (0, m.getURL)();
                this._initialMatchesMiddlewarePromise = W({ router: this, locale: d, asPath: n }).then(o => (a._shouldResolveHref = r !== e, this.changeState("replaceState", o ? n : (0, v.formatWithValidation)({ pathname: (0, S.addBasePath)(e), query: t }), n, a), o));
            }
            window.addEventListener("popstate", this.onPopState);
        } }
        reload() { window.location.reload(); }
        back() { window.history.back(); }
        forward() { window.history.forward(); }
        push(e, t, r = {}) { if ((0, H.isJavaScriptURLString)(e.toString()) || t && (0, H.isJavaScriptURLString)(t.toString()))
            throw Object.defineProperty(Error("Next.js has blocked a javascript: URL as a security precaution."), "__NEXT_ERROR_CODE", { value: "E978", enumerable: false, configurable: true }); ({ url: e, as: t } = X(this, e, t)); return this.change("pushState", e, t, r); }
        replace(e, t, r = {}) { if ((0, H.isJavaScriptURLString)(e.toString()) || t && (0, H.isJavaScriptURLString)(t.toString()))
            throw Object.defineProperty(Error("Next.js has blocked a javascript: URL as a security precaution."), "__NEXT_ERROR_CODE", { value: "E978", enumerable: false, configurable: true }); ({ url: e, as: t } = X(this, e, t)); return this.change("replaceState", e, t, r); }
        async _bfl(t, r, a, n) { {
            if (!this._bfl_s && !this._bfl_d) {
                let r, o, { BloomFilter: i } = e.r(216229);
                try {
                    ({ __routerFilterStatic: r, __routerFilterDynamic: o } = await (0, u.getClientBuildManifest)());
                }
                catch (e) {
                    if (console.error(e), n)
                        return true;
                    Y({ url: (0, S.addBasePath)((0, R.addLocale)(t, a || this.locale, this.defaultLocale)), router: this });
                    return new Promise(() => { });
                }
                let s = { numItems: 0, errorRate: 1e-4, numBits: 0, numHashes: null, bitArray: [] };
                if (!r && s) {
                    (r = s);
                }
                let l = { numItems: 0, errorRate: 1e-4, numBits: 0, numHashes: null, bitArray: [] };
                if (!o && l) {
                    (o = l);
                }
                if (r?.numHashes) {
                    (this._bfl_s = new i(r.numItems, r.errorRate), this._bfl_s.import(r));
                }
                if (o?.numHashes) {
                    (this._bfl_d = new i(o.numItems, o.errorRate), this._bfl_d.import(o));
                }
            }
            let o = false, i = false;
            for (let { as: e, allowMatchCurrent: s } of [{ as: t }, { as: r }])
                if (e) {
                    let r = (0, l.removeTrailingSlash)(new URL(e, "http://n").pathname), u = (0, S.addBasePath)((0, R.addLocale)(r, a || this.locale));
                    if (s || r !== (0, l.removeTrailingSlash)(new URL(this.asPath, "http://n").pathname)) {
                        for (let e of (o = o || !!this._bfl_s?.contains(r) || !!this._bfl_s?.contains(u), [r, u])) {
                            let t = e.split("/");
                            for (let e = 0; !i && e < t.length + 1; e++) {
                                let r = t.slice(0, e).join("/");
                                if (r && this._bfl_d?.contains(r)) {
                                    i = true;
                                    break;
                                }
                            }
                        }
                        if (o || i) {
                            if (n)
                                return true;
                            Y({ url: (0, S.addBasePath)((0, R.addLocale)(t, a || this.locale, this.defaultLocale)), router: this });
                            return new Promise(() => { });
                        }
                    }
                }
        } return false; }
        async change(e, t, r, n, o) { let i, s; if (!(0, I.isLocalURL)(t))
            return Y({ url: t, router: this }), false; let d = 1 === n._h; d || n.shallow || await this._bfl(r, undefined, n.locale); let p = d || n._shouldResolveHref || (0, O.parsePath)(t).pathname === (0, O.parsePath)(r).pathname, C = { ...this.state }, T = true !== this.isReady; this.isReady = true; let A = this.isSsr; if (d || (this.isSsr = false), d && this.clc)
            return false; let x = C.locale; {
            C.locale = false === n.locale ? this.defaultLocale : n.locale || C.locale;
            if (undefined === n.locale) {
                (n.locale = C.locale);
            }
            let e = (0, g.parseRelativeUrl)((0, L.hasBasePath)(r) ? (0, j.removeBasePath)(r) : r), a = (0, f.normalizeLocalePath)(e.pathname, this.locales);
            if (a.detectedLocale) {
                (C.locale = a.detectedLocale, e.pathname = (0, S.addBasePath)(e.pathname), r = (0, v.formatWithValidation)(e), t = (0, S.addBasePath)((0, f.normalizeLocalePath)((0, L.hasBasePath)(t) ? (0, j.removeBasePath)(t) : t, this.locales).pathname));
            }
            let o = false;
            this.locales?.includes(C.locale) || (e.pathname = (0, R.addLocale)(e.pathname, C.locale), Y({ url: (0, v.formatWithValidation)(e), router: this }), o = true);
            let i = (0, E.detectDomainLocale)(this.domainLocales, undefined, C.locale);
            if (!o && i && this.isLocaleDomain && self.location.hostname !== i.domain) {
                let e = (0, j.removeBasePath)(r);
                Y({ url: `http${i.http ? "" : "s"}://${i.domain}${(0, S.addBasePath)(`${C.locale === i.defaultLocale ? "" : `/${C.locale}`}${"/" === e ? "" : e}` || "/")}`, router: this });
                o = true;
            }
            if (o)
                return new Promise(() => { });
        } if (m.ST) {
            performance.mark("routeChange");
        } let { shallow: D = false, scroll: B = true } = n, U = { shallow: D }; if (this._inFlightRoute && this.clc) {
            (A || ee.events.emit("routeChangeError", q(), this._inFlightRoute, U), this.clc(), this.clc = null);
        } r = (0, S.addBasePath)((0, R.addLocale)((0, L.hasBasePath)(r) ? (0, j.removeBasePath)(r) : r, n.locale, this.defaultLocale)); let $ = (0, w.removeLocale)((0, L.hasBasePath)(r) ? (0, j.removeBasePath)(r) : r, C.locale); this._inFlightRoute = r; let H = x !== C.locale; if (!d && this.onlyAHashChange($) && !H) {
            C.asPath = $;
            ee.events.emit("hashChangeStart", r, U);
            this.changeState(e, t, r, { ...n, scroll: false });
            if (B) {
                this.scrollToHash($);
            }
            try {
                await this.set(C, this.components[C.route], null);
            }
            catch (e) {
                throw (0, h.default)(e) && e.cancelled && ee.events.emit("routeChangeError", e, $, U), e;
            }
            ee.events.emit("hashChangeComplete", r, U);
            return true;
        } let F = (0, g.parseRelativeUrl)(t), { pathname: z, query: J } = F; try {
            [i, { __rewrites: s }] = await Promise.all([this.pageLoader.getPageList(), (0, u.getClientBuildManifest)(), this.pageLoader.getMiddleware()]);
        }
        catch (e) {
            Y({ url: r, router: this });
            return false;
        } this.urlIsNew($) || H || (e = "replaceState"); let K = r; z = z ? (0, l.removeTrailingSlash)((0, j.removeBasePath)(z)) : z; let Q = (0, l.removeTrailingSlash)(z), Z = r.startsWith("/") && (0, g.parseRelativeUrl)(r).pathname; if (this.components[z]?.__appRouter)
            return Y({ url: r, router: this }), new Promise(() => { }); let et = !!(Z && Q !== Z && (!(0, _.isDynamicRoute)(Q) || !(0, y.getRouteMatcher)((0, P.getRouteRegex)(Q))(Z))), er = !n.shallow && await W({ asPath: r, locale: C.locale, router: this }); if (d && er && (p = false), p && "/_error" !== z)
            if (n._shouldResolveHref = true, r.startsWith("/")) {
                let e = a((0, S.addBasePath)((0, R.addLocale)($, C.locale), true), i, s, J, e => V(e, i), this.locales);
                if (e.externalDest)
                    return Y({ url: r, router: this }), true;
                er || (K = e.asPath);
                if (e.matchedPage && e.resolvedHref) {
                    (z = e.resolvedHref, F.pathname = (0, S.addBasePath)(z), er || (t = (0, v.formatWithValidation)(F)));
                }
            }
            else
                F.pathname = V(z, i), F.pathname !== z && (z = F.pathname, F.pathname = (0, S.addBasePath)(z), er || (t = (0, v.formatWithValidation)(F))); if (!d && !n.shallow && this._bfl_d && (0, _.isDynamicRoute)(z)) {
            let e = (0, l.removeTrailingSlash)((0, g.parseRelativeUrl)($).pathname);
            if ((0, b.hasDynamicFilterCandidate)(z, e, e => !!this._bfl_d?.contains(e)))
                return Y({ url: r, router: this }), new Promise(() => { });
        } if (!(0, I.isLocalURL)(r))
            return Y({ url: r, router: this }), false; K = (0, w.removeLocale)((0, j.removeBasePath)(K), C.locale); Q = (0, l.removeTrailingSlash)(z); let ea = false; if ((0, _.isDynamicRoute)(Q)) {
            let e = (0, g.parseRelativeUrl)(K), a = e.pathname, n = (0, P.getRouteRegex)(Q);
            ea = (0, y.getRouteMatcher)(n)(a);
            let o = Q === a, i = o ? (0, k.interpolateAs)(Q, a, J) : {};
            if (ea && (!o || i.result))
                o ? r = (0, v.formatWithValidation)(Object.assign({}, e, { pathname: i.result, query: (0, N.omit)(J, i.params) })) : Object.assign(J, ea);
            else {
                let e = Object.keys(n.groups).filter(e => !J[e] && !n.groups[e].optional);
                if (e.length > 0 && !er)
                    throw Object.defineProperty(Error((o ? `The provided \`href\` (${t}) value is missing query values (${e.join(", ")}) to be interpolated properly. ` : `The provided \`as\` value (${a}) is incompatible with the \`href\` value (${Q}). `) + `Read more: https://nextjs.org/docs/messages/${o ? "href-interpolation-failed" : "incompatible-href-as"}`), "__NEXT_ERROR_CODE", { value: "E344", enumerable: false, configurable: true });
            }
        } d || ee.events.emit("routeChangeStart", r, U); let en = "/404" === this.pathname || "/_error" === this.pathname; try {
            let a = await this.getRouteInfo({ route: Q, pathname: z, query: J, as: r, resolvedAs: K, routeProps: U, locale: C.locale, isPreview: C.isPreview, hasMiddleware: er, unstable_skipClientCache: n.unstable_skipClientCache, isQueryUpdating: d && !this.isFallback, isMiddlewareRewrite: et });
            if (d || n.shallow || await this._bfl(r, "resolvedAs" in a ? a.resolvedAs : undefined, C.locale), "route" in a && er) {
                Q = z = a.route || Q;
                U.shallow || (J = Object.assign({}, a.query || {}, J));
                let e = (0, L.hasBasePath)(F.pathname) ? (0, j.removeBasePath)(F.pathname) : F.pathname;
                if (ea && z !== e && Object.keys(ea).forEach(e => { if (ea && J[e] === ea[e]) {
                    delete J[e];
                } }), (0, _.isDynamicRoute)(z)) {
                    let e = !U.shallow && a.resolvedAs ? a.resolvedAs : (0, S.addBasePath)((0, R.addLocale)(new URL(r, location.href).pathname, C.locale), true);
                    if ((0, L.hasBasePath)(e)) {
                        (e = (0, j.removeBasePath)(e));
                    }
                    {
                        let t = (0, f.normalizeLocalePath)(e, this.locales);
                        C.locale = t.detectedLocale || C.locale;
                        e = t.pathname;
                    }
                    let t = (0, P.getRouteRegex)(z), n = (0, y.getRouteMatcher)(t)(new URL(e, location.href).pathname);
                    if (n) {
                        Object.assign(J, n);
                    }
                }
            }
            if ("type" in a)
                if ("redirect-internal" === a.type)
                    return this.change(e, a.newUrl, a.newAs, n);
                else
                    return Y({ url: a.destination, router: this }), new Promise(() => { });
            let s = a.Component;
            if (s && s.unstable_scriptLoader && [].concat(s.unstable_scriptLoader()).forEach(e => { (0, c.handleClientScriptLoad)(e.props); }), (a.__N_SSG || a.__N_SSP) && a.props) {
                if (a.props.pageProps && a.props.pageProps.__N_REDIRECT) {
                    n.locale = false;
                    let t = a.props.pageProps.__N_REDIRECT;
                    if (t.startsWith("/") && false !== a.props.pageProps.__N_REDIRECT_BASE_PATH) {
                        let r = (0, g.parseRelativeUrl)(t);
                        r.pathname = V(r.pathname, i);
                        let { url: a, as: o } = X(this, t, t);
                        return this.change(e, a, o, n);
                    }
                    Y({ url: t, router: this });
                    return new Promise(() => { });
                }
                if (C.isPreview = !!a.props.__N_PREVIEW, a.props.notFound === G) {
                    let e;
                    try {
                        await this.fetchComponent("/404");
                        e = "/404";
                    }
                    catch (t) {
                        e = "/_error";
                    }
                    if (a = await this.getRouteInfo({ route: e, pathname: e, query: J, as: r, resolvedAs: K, routeProps: { shallow: false }, locale: C.locale, isPreview: C.isPreview, isNotFound: true }), "type" in a)
                        throw Object.defineProperty(Error("Unexpected middleware effect on /404"), "__NEXT_ERROR_CODE", { value: "E158", enumerable: false, configurable: true });
                }
            }
            if (d && "/_error" === this.pathname && self.__NEXT_DATA__.props?.pageProps?.statusCode === 500 && a.props?.pageProps) {
                (a.props.pageProps.statusCode = 500);
            }
            let l = n.shallow && C.route === (a.route ?? Q), u = n.scroll ?? (!d && !l), p = o ?? (u ? { x: 0, y: 0 } : null), m = { ...C, route: Q, pathname: z, query: J, asPath: $, isFallback: false };
            if (d && en) {
                if (a = await this.getRouteInfo({ route: this.pathname, pathname: this.pathname, query: J, as: r, resolvedAs: K, routeProps: { shallow: false }, locale: C.locale, isPreview: C.isPreview, isQueryUpdating: d && !this.isFallback }), "type" in a)
                    throw Object.defineProperty(Error(`Unexpected middleware effect on ${this.pathname}`), "__NEXT_ERROR_CODE", { value: "E225", enumerable: false, configurable: true });
                if ("/_error" === this.pathname && self.__NEXT_DATA__.props?.pageProps?.statusCode === 500 && a.props?.pageProps) {
                    (a.props.pageProps.statusCode = 500);
                }
                try {
                    await this.set(m, a, p);
                }
                catch (e) {
                    throw (0, h.default)(e) && e.cancelled && ee.events.emit("routeChangeError", e, $, U), e;
                }
                return true;
            }
            if (ee.events.emit("beforeHistoryChange", r, U), this.changeState(e, t, r, n), !(d && !p && !T && !H && (0, M.compareRouterStates)(m, this.state))) {
                try {
                    await this.set(m, a, p);
                }
                catch (e) {
                    if (e.cancelled)
                        a.error = a.error || e;
                    else
                        throw e;
                }
                if (a.error)
                    throw d || ee.events.emit("routeChangeError", a.error, $, U), a.error;
                if (C.locale) {
                    (document.documentElement.lang = C.locale);
                }
                d || ee.events.emit("routeChangeComplete", r, U);
                if (u && /#.+$/.test(r)) {
                    this.scrollToHash(r);
                }
            }
            return true;
        }
        catch (e) {
            if ((0, h.default)(e) && e.cancelled)
                return false;
            throw e;
        } }
        changeState(e, t, r, a = {}) { if (("pushState" !== e || (0, m.getURL)() !== r)) {
            (this._shallow = a.shallow, window.history[e]({ url: t, as: r, options: a, __N: true, key: this._key = "pushState" !== e ? this._key : Q() }, "", r));
        } }
        async handleRouteInfoError(e, t, r, a, n, o) { if (e.cancelled)
            throw e; if ((0, u.isAssetError)(e) || o)
            throw ee.events.emit("routeChangeError", e, a, n), Y({ url: a, router: this }), q(); console.error(e); try {
            let a, { page: n, styleSheets: o } = await this.fetchComponent("/_error"), i = { props: a, Component: n, styleSheets: o, err: e, error: e };
            if (!i.props)
                try {
                    i.props = await this.getInitialProps(n, { err: e, pathname: t, query: r });
                }
                catch (e) {
                    console.error("Error in error page `getInitialProps`: ", e);
                    i.props = {};
                }
            return i;
        }
        catch (e) {
            return this.handleRouteInfoError((0, h.default)(e) ? e : Object.defineProperty(Error(e + ""), "__NEXT_ERROR_CODE", { value: "E394", enumerable: false, configurable: true }), t, r, a, n, true);
        } }
        async getRouteInfo({ route: e, pathname: t, query: r, as: a, resolvedAs: n, routeProps: o, locale: i, hasMiddleware: s, isPreview: u, unstable_skipClientCache: c, isQueryUpdating: d, isMiddlewareRewrite: p, isNotFound: m }) { let _ = e; try {
            let e = this.components[_];
            if (o.shallow && e && this.route === _)
                return e;
            let h = Z({ route: _, router: this });
            if (s) {
                (e = undefined);
            }
            let g = !e || "initial" in e ? undefined : e, y = { dataHref: this.pageLoader.getDataHref({ href: (0, v.formatWithValidation)({ pathname: t, query: r }), skipInterpolation: true, asPath: m ? "/404" : n, locale: i }), hasMiddleware: true, isServerRender: this.isSsr, parseJSON: true, inflightCache: d ? this.sbc : this.sdc, persistCache: !u, isPrefetch: false, unstable_skipClientCache: c, isBackground: d }, P = d && !p ? null : await z({ fetchData: () => K(y), asPath: m ? "/404" : n, locale: i, router: this }).catch(e => { if (d)
                return null; throw e; });
            if (P && ("/_error" === t || "/404" === t) && (P.effect = undefined), d && (P ? P.json = self.__NEXT_DATA__.props : P = { json: self.__NEXT_DATA__.props }), h(), P?.effect?.type === "redirect-internal" || P?.effect?.type === "redirect-external")
                return P.effect;
            if (P?.effect?.type === "rewrite") {
                let a = (0, l.removeTrailingSlash)(P.effect.resolvedHref), i = await this.pageLoader.getPageList();
                if ((!d || i.includes(a)) && (_ = a, t = P.effect.resolvedHref, r = { ...r, ...P.effect.parsedAs.query }, n = (0, j.removeBasePath)((0, f.normalizeLocalePath)(P.effect.parsedAs.pathname, this.locales).pathname), e = this.components[_], o.shallow && e && this.route === _ && !s))
                    return { ...e, route: _ };
            }
            if ((0, T.isAPIRoute)(_))
                return Y({ url: a, router: this }), new Promise(() => { });
            let b = g || await this.fetchComponent(_).then(e => ({ Component: e.page, styleSheets: e.styleSheets, __N_SSG: e.mod.__N_SSG, __N_SSP: e.mod.__N_SSP })), E = P?.response?.headers.get("x-middleware-skip"), O = b.__N_SSG || b.__N_SSP;
            if (E && P?.dataHref) {
                delete this.sdc[P.dataHref];
            }
            let { props: R, cacheKey: w } = await this._getData(async () => { if (O) {
                if (P?.json && !E)
                    return { cacheKey: P.cacheKey, props: P.json };
                let e = P?.dataHref ? P.dataHref : this.pageLoader.getDataHref({ href: (0, v.formatWithValidation)({ pathname: t, query: r }), asPath: n, locale: i }), a = await K({ dataHref: e, isServerRender: this.isSsr, parseJSON: true, inflightCache: E ? {} : this.sdc, persistCache: !u, isPrefetch: false, unstable_skipClientCache: c });
                return { cacheKey: a.cacheKey, props: a.json || {} };
            } return { headers: {}, props: await this.getInitialProps(b.Component, { pathname: t, query: r, asPath: a, locale: i, locales: this.locales, defaultLocale: this.defaultLocale }) }; });
            b.__N_SSP && y.dataHref && w && delete this.sdc[w];
            this.isPreview || !b.__N_SSG || d || K(Object.assign({}, y, { isBackground: true, persistCache: false, inflightCache: this.sbc })).catch(() => { });
            R.pageProps = Object.assign({}, R.pageProps);
            b.props = R;
            b.route = _;
            b.query = r;
            b.resolvedAs = n;
            this.components[_] = b;
            return b;
        }
        catch (e) {
            return this.handleRouteInfoError((0, h.getProperError)(e), t, r, a, o);
        } }
        set(e, t, r) { this.state = e; return this.sub(t, this.components["/_app"].Component, r); }
        beforePopState(e) { this._bps = e; }
        onlyAHashChange(e) { if (!this.asPath)
            return false; let [t, r] = this.asPath.split("#", 2), [a, n] = e.split("#", 2); return !!n && t === a && r === n || t === a && r !== n; }
        scrollToHash(e) { let [, t = ""] = e.split("#", 2); (0, B.disableSmoothScrollDuringRouteTransition)(() => { if ("" === t || "top" === t)
            return void window.scrollTo(0, 0); let e = decodeURIComponent(t), r = document.getElementById(e); if (r)
            return void r.scrollIntoView(); let a = document.getElementsByName(e)[0]; if (a) {
            a.scrollIntoView();
        } }, { onlyHashChange: this.onlyAHashChange(e) }); }
        urlIsNew(e) { return this.asPath !== e; }
        async prefetch(e, t = e, r = {}) { if ("u" > typeof window && (0, D.isBot)(window.navigator.userAgent))
            return; let n = (0, g.parseRelativeUrl)(e), o = n.pathname, { pathname: i, query: s } = n, c = i; if (false === r.locale) {
            n.pathname = i = (0, f.normalizeLocalePath)(i, this.locales).pathname;
            e = (0, v.formatWithValidation)(n);
            let a = (0, g.parseRelativeUrl)(t), o = (0, f.normalizeLocalePath)(a.pathname, this.locales);
            a.pathname = o.pathname;
            r.locale = o.detectedLocale || this.defaultLocale;
            t = (0, v.formatWithValidation)(a);
        } let h = await this.pageLoader.getPageList(), d = t, p = undefined !== r.locale ? r.locale || undefined : this.locale, m = await W({ asPath: t, locale: p, router: this }); if (t.startsWith("/")) {
            let r;
            ({ __rewrites: r } = await (0, u.getClientBuildManifest)());
            let o = a((0, S.addBasePath)((0, R.addLocale)(t, this.locale), true), h, r, n.query, e => V(e, h), this.locales);
            if (o.externalDest)
                return;
            m || (d = (0, w.removeLocale)((0, j.removeBasePath)(o.asPath), this.locale));
            if (o.matchedPage && o.resolvedHref) {
                (n.pathname = i = o.resolvedHref, m || (e = (0, v.formatWithValidation)(n)));
            }
        } n.pathname = V(n.pathname, h); if ((0, _.isDynamicRoute)(n.pathname)) {
            (i = n.pathname, n.pathname = i, Object.assign(s, (0, y.getRouteMatcher)((0, P.getRouteRegex)(n.pathname))((0, O.parsePath)(t).pathname) || {}), m || (e = (0, v.formatWithValidation)(n)));
        } let b = await z({ fetchData: () => K({ dataHref: this.pageLoader.getDataHref({ href: (0, v.formatWithValidation)({ pathname: c, query: s }), skipInterpolation: true, asPath: d, locale: p }), hasMiddleware: true, isServerRender: false, parseJSON: true, inflightCache: this.sdc, persistCache: !this.isPreview, isPrefetch: true }), asPath: t, locale: p, router: this }); if (b?.effect.type === "rewrite" && (n.pathname = b.effect.resolvedHref, i = b.effect.resolvedHref, s = { ...s, ...b.effect.parsedAs.query }, d = b.effect.parsedAs.pathname, e = (0, v.formatWithValidation)(n)), b?.effect.type === "redirect-external")
            return; let E = (0, l.removeTrailingSlash)(i); if (await this._bfl(t, d, r.locale, true)) {
            (this.components[o] = { __appRouter: true });
        } await Promise.all([this.pageLoader._isSsg(E).then(t => !!t && K({ dataHref: b?.json ? b?.dataHref : this.pageLoader.getDataHref({ href: e, asPath: d, locale: p }), isServerRender: false, parseJSON: true, inflightCache: this.sdc, persistCache: !this.isPreview, isPrefetch: true, unstable_skipClientCache: r.unstable_skipClientCache || r.priority && true }).then(() => false).catch(() => false)), this.pageLoader[r.priority ? "loadPage" : "prefetch"](E)]); }
        async fetchComponent(e) { let t = Z({ route: e, router: this }); try {
            let r = await this.pageLoader.loadPage(e);
            t();
            return r;
        }
        catch (e) {
            throw t(), e;
        } }
        _getData(e) { let t = false, r = () => { t = true; }; this.clc = r; return e().then(e => { if (r === this.clc && (this.clc = null), t) {
            let e = Object.defineProperty(Error("Loading initial props cancelled"), "__NEXT_ERROR_CODE", { value: "E405", enumerable: false, configurable: true });
            throw e.cancelled = true, e;
        } return e; }); }
        getInitialProps(e, t) { let { Component: r } = this.components["/_app"], a = this._wrapApp(r); t.AppTree = a; return (0, m.loadGetInitialProps)(r, { AppTree: a, Component: e, router: this, ctx: t }); }
        get route() { return this.state.route; }
        get pathname() { return this.state.pathname; }
        get query() { return this.state.query; }
        get asPath() { return this.state.asPath; }
        get locale() { return this.state.locale; }
        get isFallback() { return this.state.isFallback; }
        get isPreview() { return this.state.isPreview; }
    }
};
