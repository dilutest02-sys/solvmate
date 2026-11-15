// Chunk: 0h1yep0_1co0y.js
// Module IDs: 391708, 690711, 296361, 178402, 785155, 940554
const moduleFactory = e => {
    "use strict";
    var t = e.i(738345);
    (I = j || (j = {})).unknown = "unknown";
    I.user = "user";
    I.organization = "organization";
    I.anonymous = "anonymous";
    (R = U || (U = {})).api = "api";
    R.query = "query";
    R.ingest = "ingest";
    class r {
        scope;
        type;
        value;
        remaining;
        reset;
        constructor(e = j.unknown, t = U.api, r = 0, n = -1, i = new Date) { this.scope = e; this.type = t; this.value = r; this.remaining = n; this.reset = i; }
    }
    function n(e, t, n, i, o) { let a = new r, s = e.headers.get(t.toLowerCase()) || j.unknown; a.scope = j[s]; let c = parseInt(e.headers.get(n.toLowerCase()) || "", 10); isNaN(c) || (a.value = c); let u = parseInt(e.headers.get(i.toLowerCase()) || "", 10); isNaN(u) || (a.remaining = u); let l = parseInt(e.headers.get(o.toLowerCase()) || "", 10); isNaN(l) || (a.reset = new Date(1e3 * l)); return a; }
    class i {
        config;
        constructor(e) { this.config = e; }
        async doReq(e, r, i = {}, a = {}, s = this.config.timeout, c = false) { let u = c ? e : `${this.config.baseUrl}${e}`, l = this._prepareSearchParams(a); if (l) {
            (u += `?${l.toString()}`);
        } let f = { ...this.config.headers, ...i.headers }, h = await (0, t.default)(fetch)(u, { retries: 1, retryDelay: function (e, t, r) { return 1e3 * Math.pow(2, e); }, retryOn: [503, 502, 504, 500], headers: f, method: r, body: i.body ? i.body : undefined, signal: AbortSignal.timeout(s), cache: "no-store" }); if (204 === h.status)
            return h; if (429 == h.status) {
            let e;
            return Promise.reject(new o((h.url?.endsWith("/ingest") ? (e = n(h, "", "X-IngestLimit-Limit", "X-IngestLimit-Remaining", "X-IngestLimit-Reset")).type = U.ingest : h.url?.endsWith("/query") || h.url?.endsWith("/_apl") ? (e = n(h, "", "X-QueryLimit-Limit", "X-QueryLimit-Remaining", "X-QueryLimit-Reset")).type = U.query : (e = n(h, "X-RateLimit-Scope", "X-RateLimit-Limit", "X-RateLimit-Remaining", "X-RateLimit-Reset")).type = U.api, e)));
        } return 401 === h.status ? Promise.reject(Error("forbidden")) : h.status >= 400 ? Promise.reject(Error((await h.json()).message)) : await h.json(); }
        post(e, t = {}, r = {}, n = this.config.timeout, i = false) { return this.doReq(e, "POST", t, r, n, i); }
        get(e, t = {}, r = {}, n = this.config.timeout, i = false) { return this.doReq(e, "GET", t, r, n, i); }
        put(e, t = {}, r = {}, n = this.config.timeout, i = false) { return this.doReq(e, "PUT", t, r, n, i); }
        delete(e, t = {}, r = {}, n = this.config.timeout, i = false) { return this.doReq(e, "DELETE", t, r, n, i); }
        _prepareSearchParams = e => { let t = new URLSearchParams, r = false; Object.keys(e).forEach(n => { if (e[n]) {
            (t.append(n, e[n]), r = true);
        } }); return r ? t : null; };
    }
    class o extends Error {
        limit;
        shortcircuit;
        message = "";
        constructor(e, t = false) { super(); this.limit = e; this.shortcircuit = t; Object.setPrototypeOf(this, o.prototype); const r = o.timeUntilReset(e); this.message = `${e.type} limit exceeded, try again in ${r.minutes}m${r.seconds}s`; if (e.type == U.api) {
            (this.message = `${e.scope} ` + this.message);
        } }
        static timeUntilReset(e) { let t = e.reset.getTime() - new Date().getTime(), r = Math.floor(t / 1e3 % 60), n = Math.floor(t / 1e3 / 60 % 60); return { total: t, minutes: n, seconds: r }; }
    }
    let a = "X-Axiom-Client";
    function s(e, t) { try {
        let r = new URL(e), n = r.pathname;
        if ("" === n || "/" === n)
            return r.pathname = t, r.toString();
        r.pathname = n.replace(/\/+$/, "");
        return r.toString();
    }
    catch {
        let r = e.replace(/\/+$/, "");
        return `${r}${t}`;
    } }
    let c = { "cloud.us-east-1.aws": "https://us-east-1.aws.edge.axiom.co", "cloud.eu-central-1.aws": "https://eu-central-1.aws.edge.axiom.co" };
    function u(e) { if (e && "null" !== e)
        return c[e.toLowerCase()]; }
    class l {
        client;
        clientOptions;
        constructor({ orgId: e = "", token: t, url: r, edge: n, edgeUrl: o, axiomClient: s, onError: c }) { t || console.warn("Missing Axiom token"); this.clientOptions = { orgId: e, token: t, url: r, edge: n, edgeUrl: o, axiomClient: s, onError: c }; const u = r ? r.replace(/\/+$/, "") : "https://api.axiom.co", l = { Accept: "application/json", "Content-Type": "application/json", Authorization: "Bearer " + t, [a]: f("axiom-js/1.8.0", s) }; if (e) {
            (l["X-Axiom-Org-Id"] = e);
        } this.client = new i({ baseUrl: u, headers: l, timeout: 2e4 }); }
        appendAxiomClient(e) { let t = this.client.config.headers; if (t[a]) {
            (t[a] = f(t[a], e));
        } }
    }
    function f(e, t) { let r = t?.trim().split(/\s+/).filter(Boolean) ?? []; if (0 === r.length)
        return e; let n = e.trim().split(/\s+/).filter(Boolean), i = new Set(n); for (let e of r)
        i.has(e) || (n.push(e), i.add(e)); return n.join(" "); }
    !function (e) { e.Service = class extends l {
        localPath = "/v2/annotations";
        list = e => this.client.get(this.localPath, {}, e);
        get = e => this.client.get(this.localPath + "/" + e);
        create = e => this.client.post(this.localPath, { body: JSON.stringify(e) });
        update = (e, t) => this.client.put(this.localPath + "/" + e, { body: JSON.stringify(t) });
        delete = e => this.client.delete(this.localPath + "/" + e);
    }; }(M || (M = {}));
    (function (e) { e.Service = class extends l {
        localPath = "/v2/dashboards";
        list = e => this.client.get(this.localPath, {}, e);
        get = e => this.client.get(`${this.localPath}/uid/${encodeURIComponent(e)}`);
    }; })(N || (N = {}));
    (function (e) { e.TimestampField = "_time"; e.Service = class extends l {
        localPath = "/v2/datasets";
        list = () => this.client.get(this.localPath);
        get = e => this.client.get(this.datasetPath(e));
        create = (e, t) => { let r = new URLSearchParams; if (t?.referrer) {
            r.set("referrer", t.referrer);
        } let n = r.toString(), i = n ? `${this.localPath}?${n}` : this.localPath; return this.client.post(i, { body: JSON.stringify(e) }); };
        update = (e, t) => this.client.put(this.datasetPath(e), { body: JSON.stringify(t) });
        delete = e => this.client.delete(this.datasetPath(e));
        trim = (e, t) => this.client.post(this.datasetPath(e) + "/trim", { body: JSON.stringify({ maxDuration: t }) });
        fields = e => this.client.get(this.datasetPath(e) + "/fields");
        mapFields = e => this.client.get(this.datasetPath(e) + "/mapfields");
        metrics = (e, t) => this.getMetricsInfo(`datasets/${encodeURIComponent(e)}/metrics`, t);
        metricTags = (e, t, r) => this.getMetricsInfo(`datasets/${encodeURIComponent(e)}/metrics/${encodeURIComponent(t)}/tags`, r);
        metricTagValues = (e, t, r, n) => this.getMetricsInfo(`datasets/${encodeURIComponent(e)}/metrics/${encodeURIComponent(t)}/tags/${encodeURIComponent(r)}/values`, n);
        metricDatasetTags = (e, t) => this.getMetricsInfo(`datasets/${encodeURIComponent(e)}/tags`, t);
        metricDatasetTagValues = (e, t, r) => this.getMetricsInfo(`datasets/${encodeURIComponent(e)}/tags/${encodeURIComponent(t)}/values`, r);
        datasetPath = e => this.localPath + "/" + encodeURIComponent(e);
        getMetricsInfo = async (e, t) => { let r = t.accept ? { headers: { Accept: t.accept } } : {}; return this.client.get(function (e, t, r, n) { if (t?.edgeUrl)
            return s(t.edgeUrl, r); if (t?.edge)
            return `https://${t.edge}${r}`; let i = u(t?.edgeDeployment); if (i)
            return s(i, r); var o = t?.edgeDeployment; if (!(!o || "null" === o || u(o)))
            throw Error(`Unsupported edgeDeployment "${o}". Pass edgeUrl or edge to route ${n} to that deployment.`); if (e.edgeUrl)
            return s(e.edgeUrl, r); if (e.edge)
            return `https://${e.edge}${r}`; throw Error(`${n} must be routed to an Axiom edge deployment. Set edge, edgeUrl, or edgeDeployment.`); }(this.clientOptions, t, `/v1/query/metrics/info/${e.replace(/^\/+/, "")}`, "metrics metadata requests"), r, { start: t.start, end: t.end }, undefined, true); };
    }; })(B || (B = {}));
    (function (e) { e.Service = class extends l {
        localPath = "/v2/monitors";
        list = () => this.client.get(this.localPath);
        get = e => this.client.get(this.localPath + "/" + e);
        create = e => this.client.post(this.localPath, { body: JSON.stringify(e) });
        update = (e, t) => this.client.put(this.localPath + "/" + e, { body: JSON.stringify(t) });
        delete = e => this.client.delete(this.localPath + "/" + e);
    }; })(q || (q = {}));
    (function (e) { e.Service = class extends l {
        localPath = "/v2/apl-starred-queries";
        list = e => this.client.get(this.localPath, {}, e);
        get = e => this.client.get(`${this.localPath}/${encodeURIComponent(e)}`);
    }; })(F || (F = {}));
    (function (e) { e.Service = class extends l {
        localPath = "/v2/users";
        current = () => this.client.get("/v2/user");
        list = () => this.client.get(this.localPath);
        get = e => this.client.get(`${this.localPath}/${encodeURIComponent(e)}`);
    }; })(V || (V = {}));
    BigInt.prototype.toJSON = function () { return this.toString(); };
    (A = W || (W = {})).JSON = "application/json";
    A.NDJSON = "application/x-ndjson";
    A.CSV = "text/csv";
    (k = G || (G = {})).Auto = "auto";
    k.Identity = "";
    k.GZIP = "gzip";
    ($ = X || (X = {})).Count = "count";
    $.Distinct = "distinct";
    $.Sum = "sum";
    $.Avg = "avg";
    $.Min = "min";
    $.Max = "max";
    $.Topk = "topk";
    $.Percentiles = "percentiles";
    $.Histogram = "histogram";
    $.Variance = "variance";
    $.Stdev = "stdev";
    $.ArgMin = "argmin";
    $.ArgMax = "argmax";
    $.MakeSet = "makeset";
    $.MakeSetIf = "makesetif";
    $.CountIf = "countif";
    $.CountDistinctIf = "distinctif";
    (D = z || (z = {})).And = "and";
    D.Or = "or";
    D.Not = "not";
    D.Equal = "==";
    D.NotEqual = "!=";
    D.Exists = "exists";
    D.NotExists = "not-exists";
    D.GreaterThan = ">";
    D.GreaterThanOrEqualTo = ">=";
    D.LessThan = "<";
    D.LessThanOrEqualTo = "<=";
    D.Gt = "gt";
    D.Gte = "gte";
    D.Lt = "lt";
    D.Lte = "lte";
    D.StartsWith = "starts-with";
    D.NotStartsWith = "not-starts-with";
    D.EndsWith = "ends-with";
    D.NotEndsWith = "not-ends-with";
    D.Contains = "contains";
    D.NotContains = "not-contains";
    D.Regexp = "regexp";
    D.NotRegexp = "not-regexp";
    let h = e => "process" in globalThis ? globalThis.process.env[e] : undefined, p = h("NEXT_PUBLIC_VERCEL") || h("VERCEL"), d = "true" == h("NETLIFY"), m = h("NODE_ENV"), g = h("REGION") || undefined, y = "u" > typeof self && undefined !== globalThis.WorkerGlobalScope && self instanceof WorkerGlobalScope, v = "u" > typeof window || y, b = !!globalThis.EdgeRuntime, w = [e => (p ? (e.vercel = { environment: h("VERCEL_ENV") ?? m, region: h("VERCEL_REGION"), deploymentId: h("VERCEL_DEPLOYMENT_ID"), deploymentUrl: h("NEXT_PUBLIC_VERCEL_URL"), project: h("NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL"), source: e.source }, e.git = { commit: h("NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA"), repo: h("NEXT_PUBLIC_VERCEL_GIT_REPO_SLUG"), ref: h("NEXT_PUBLIC_VERCEL_GIT_COMMIT_REF") }) : d ? e.netlify = { environment: m, region: b ? h("DENO_REGION") : h("AWS_REGION"), siteId: h("SITE_ID"), buildId: h("BUILD_ID"), context: h("CONTEXT"), deploymentUrl: h("DEPLOYMENT_URL"), deploymentId: b ? h("DENO_DEPLOYMENT_ID") : h("NETLIFY_DEPLOYMENT_ID"), source: e.source } : e.platform = { environment: m, region: g, source: e.source }, e)], _ = Symbol.for("logging.event"), E = { debug: 0, info: 1, warn: 2, error: 3, off: 100 }, P = { debug: "debug", info: "info", warn: "warn", error: "error", off: "off" };
    class S {
        constructor(e) { this.initConfig = e; undefined != this.initConfig.logLevel ? this.logLevel = E[this.initConfig.logLevel] : this.logLevel = E.info; this.config = { ...e }; this.config.overrideDefaultFormatters || (this.config.formatters = [...w, ...this.config.formatters ?? []]); }
        initConfig;
        children = [];
        logLevel = E.debug;
        config;
        raw(e) { this.config.transports.forEach(t => t.log([e])); }
        appendAxiomClient = e => { this.config.transports.forEach(t => t.appendAxiomClient?.(e)); };
        debug = (e, t = {}) => { this.log(P.debug, e, t); };
        info = (e, t = {}) => { this.log(P.info, e, t); };
        warn = (e, t = {}) => { this.log(P.warn, e, t); };
        error = (e, t = {}) => { this.log(P.error, e, t); };
        with = e => { let { [_]: t, ...r } = this.config.args ?? {}, { [_]: n, ...i } = e, o = { ...t ?? {}, ...n ?? {} }, a = new S({ ...this.config, args: { ...r, ...i, [_]: o } }); this.children.push(a); return a; };
        _transformEvent = (e, t, r = {}) => { let n = {}, i = this.config.args ?? {}; if (this.config.args && _ in this.config.args) {
            let { [_]: e, ...t } = this.config.args ?? {};
            n = { ...e ?? {} };
            i = t;
        } let o = { level: P[e].toString(), message: t, _time: new Date(Date.now()).toISOString(), fields: i, "@app": { "axiom-logging-version": "0.3.0" }, source: v ? "browser-log" : "server-log" }; if (n && "object" == typeof n && Object.assign(o, n), r instanceof Error && (o.fields = { ...o.fields, message: r.message, stack: r.stack, name: r.name }), "object" == typeof r && null !== r) {
            let { [_]: e, ...t } = r, n = JSON.parse(JSON.stringify(t, T));
            if (e && "object" == typeof e && null !== e) {
                Object.assign(o, e);
            }
            if (Object.keys(n).length > 0) {
                (o.fields = { ...o.fields, ...n });
            }
        }
        else
            Array.isArray(r) && (o.fields = { ...o.fields, args: r }); return this.config.formatters && this.config.formatters.length > 0 ? this.config.formatters.reduce((e, t) => t(e), o) : o; };
        log = (e, t, r = {}) => { this.config.transports.forEach(n => n.log([this._transformEvent(e, t, r)])); };
        flush = async () => { let e = [...this.config.transports.map(e => e.flush()), ...this.children.map(e => e.flush())]; await Promise.allSettled(e); };
    }
    function T(e, t) { return t instanceof Error ? { ...t, name: t.name, message: t.message, stack: t.stack } : t; }
    e.s(["EVENT", 0, _, "LogLevel", 0, P, "LogLevelValue", 0, E, "Logger", 0, S], 690711);
    e.s([], 391708);
    let L = "0.3.0", C = `axiom-react/${L}`, O = e => ({ ...e, "@app": { ...e["@app"], "react-axiom-version": L } });
    var x = e.i(130197);
    e.s(["createUseLogger", 0, function (e) { if (!e)
            throw Error("A logger must be provided to create useLogger"); e.config && !e.config.formatters?.includes(O) && (e.config.formatters = [...e.config.formatters ?? [], O]); e.appendAxiomClient?.(C); return () => { let [t, r] = (0, x.useState)("u" > typeof window ? window.location.pathname : ""); (0, x.useEffect)(() => { let e = () => { r(window.location.pathname); }; window.addEventListener("popstate", e); window.addEventListener("pushState", e); window.addEventListener("replaceState", e); return () => { window.removeEventListener("popstate", e); window.removeEventListener("pushState", e); window.removeEventListener("replaceState", e); }; }, []); (0, x.useEffect)(() => () => { if (e) {
            e.flush();
        } }, [t]); return e; }; }], 296361);
    var I, R, A, k, $, D, j, U, M, N, B, q, F, V, W, G, X, z, Q, J, H, Y, Z, K = -1, ee = function (e) { addEventListener("pageshow", function (t) { if (t.persisted) {
        (K = t.timeStamp, e(t));
    } }, true); }, et = function () { var e = self.performance && performance.getEntriesByType && performance.getEntriesByType("navigation")[0]; if (e && e.responseStart > 0 && e.responseStart < performance.now())
        return e; }, er = function () { var e = et(); return e && e.activationStart || 0; }, en = function (e, t) { var r = et(), n = "navigate"; K >= 0 ? n = "back-forward-cache" : r && (document.prerendering || er() > 0 ? n = "prerender" : document.wasDiscarded ? n = "restore" : r.type && (n = r.type.replace(/_/g, "-"))); return { name: e, value: undefined === t ? -1 : t, rating: "good", delta: 0, entries: [], id: "v4-".concat(Date.now(), "-").concat(Math.floor(0x82f79cd8fff * Math.random()) + 1e12), navigationType: n }; }, ei = function (e, t, r) { try {
        if (PerformanceObserver.supportedEntryTypes.includes(e)) {
            var n = new PerformanceObserver(function (e) { Promise.resolve().then(function () { t(e.getEntries()); }); });
            n.observe(Object.assign({ type: e, buffered: true }, r || {}));
            return n;
        }
    }
    catch (e) { } }, eo = function (e, t, r, n) { var i, o; return function (a) { var s; if (t.value >= 0 && (a || n) && ((o = t.value - (i || 0)) || undefined === i)) {
        (i = t.value, t.delta = o, s = t.value, t.rating = s > r[1] ? "poor" : s > r[0] ? "needs-improvement" : "good", e(t));
    } }; }, ea = function (e) { requestAnimationFrame(function () { return requestAnimationFrame(function () { return e(); }); }); }, es = function (e) { document.addEventListener("visibilitychange", function () { if ("hidden" === document.visibilityState) {
        e();
    } }); }, ec = function (e) { var t = false; return function () { t || (e(), t = true); }; }, eu = -1, el = function () { return "hidden" !== document.visibilityState || document.prerendering ? 1 / 0 : 0; }, ef = function (e) { if ("hidden" === document.visibilityState && eu > -1) {
        (eu = "visibilitychange" === e.type ? e.timeStamp : 0, ep());
    } }, eh = function () { addEventListener("visibilitychange", ef, true); addEventListener("prerenderingchange", ef, true); }, ep = function () { removeEventListener("visibilitychange", ef, true); removeEventListener("prerenderingchange", ef, true); }, ed = function () { eu < 0 && (eu = el(), eh(), ee(function () { setTimeout(function () { eu = el(); eh(); }, 0); })); return { get firstHiddenTime() { return eu; } }; }, em = function (e) { document.prerendering ? addEventListener("prerenderingchange", function () { return e(); }, true) : e(); }, eg = [1800, 3e3], ey = function (e, t) { t = t || {}; em(function () { var r, n = ed(), i = en("FCP"), o = ei("paint", function (e) { e.forEach(function (e) { if ("first-contentful-paint" === e.name) {
        (o.disconnect(), e.startTime < n.firstHiddenTime && (i.value = Math.max(e.startTime - er(), 0), i.entries.push(e), r(true)));
    } }); }); if (o) {
        (r = eo(e, i, eg, t.reportAllChanges), ee(function (n) { r = eo(e, i = en("FCP"), eg, t.reportAllChanges); ea(function () { i.value = performance.now() - n.timeStamp; r(true); }); }));
    } }); }, ev = [.1, .25], eb = function (e, t) { t = t || {}; ey(ec(function () { var r, n = en("CLS", 0), i = 0, o = [], a = function (e) { e.forEach(function (e) { if (!e.hadRecentInput) {
        var t = o[0], r = o[o.length - 1];
        i && e.startTime - r.startTime < 1e3 && e.startTime - t.startTime < 5e3 ? (i += e.value, o.push(e)) : (i = e.value, o = [e]);
    } }); if (i > n.value) {
        (n.value = i, n.entries = o, r());
    } }, s = ei("layout-shift", a); if (s) {
        (r = eo(e, n, ev, t.reportAllChanges), es(function () { a(s.takeRecords()); r(true); }), ee(function () { i = 0; r = eo(e, n = en("CLS", 0), ev, t.reportAllChanges); ea(function () { return r(); }); }), setTimeout(r, 0));
    } })); }, ew = 0, e_ = 1 / 0, eE = 0, eP = function (e) { e.forEach(function (e) { if (e.interactionId) {
        (e_ = Math.min(e_, e.interactionId), ew = (eE = Math.max(eE, e.interactionId)) ? (eE - e_) / 7 + 1 : 0);
    } }); }, eS = function () { return Q ? ew : performance.interactionCount || 0; }, eT = function () { "interactionCount" in performance || Q || (Q = ei("event", eP, { type: "event", buffered: true, durationThreshold: 0 })); }, eL = [], eC = new Map, eO = 0, ex = function () { var e = Math.min(eL.length - 1, Math.floor((eS() - eO) / 50)); return eL[e]; }, eI = [], eR = function (e) { if (eI.forEach(function (t) { return t(e); }), e.interactionId || "first-input" === e.entryType) {
        var t = eL[eL.length - 1], r = eC.get(e.interactionId);
        if (r || eL.length < 10 || e.duration > t.latency) {
            if (r)
                e.duration > r.latency ? (r.entries = [e], r.latency = e.duration) : e.duration === r.latency && e.startTime === r.entries[0].startTime && r.entries.push(e);
            else {
                var n = { id: e.interactionId, latency: e.duration, entries: [e] };
                eC.set(n.id, n);
                eL.push(n);
            }
            eL.sort(function (e, t) { return t.latency - e.latency; });
            if (eL.length > 10) {
                eL.splice(10).forEach(function (e) { return eC.delete(e.id); });
            }
        }
    } }, eA = function (e) { var t = self.requestIdleCallback || self.setTimeout, r = -1; e = ec(e); "hidden" === document.visibilityState ? e() : (r = t(e), es(e)); return r; }, ek = [200, 500], e$ = function (e, t) { if ("PerformanceEventTiming" in self && "interactionId" in PerformanceEventTiming.prototype) {
        (t = t || {}, em(function () { eT(); var r, n, i = en("INP"), o = function (e) { eA(function () { e.forEach(eR); var t = ex(); if (t && t.latency !== i.value) {
            (i.value = t.latency, i.entries = t.entries, n());
        } }); }, a = ei("event", o, { durationThreshold: null != (r = t.durationThreshold) ? r : 40 }); n = eo(e, i, ek, t.reportAllChanges); if (a) {
            (a.observe({ type: "first-input", buffered: true }), es(function () { o(a.takeRecords()); n(true); }), ee(function () { eO = eS(); eL.length = 0; eC.clear(); n = eo(e, i = en("INP"), ek, t.reportAllChanges); }));
        } }));
    } }, eD = [2500, 4e3], ej = {}, eU = function (e, t) { t = t || {}; em(function () { var r, n = ed(), i = en("LCP"), o = function (e) { t.reportAllChanges || (e = e.slice(-1)); e.forEach(function (e) { if (e.startTime < n.firstHiddenTime) {
        (i.value = Math.max(e.startTime - er(), 0), i.entries = [e], r());
    } }); }, a = ei("largest-contentful-paint", o); if (a) {
        r = eo(e, i, eD, t.reportAllChanges);
        var s = ec(function () { ej[i.id] || (o(a.takeRecords()), a.disconnect(), ej[i.id] = true, r(true)); });
        ["keydown", "click"].forEach(function (e) { addEventListener(e, function () { return eA(s); }, { once: true, capture: true }); });
        es(s);
        ee(function (n) { r = eo(e, i = en("LCP"), eD, t.reportAllChanges); ea(function () { i.value = performance.now() - n.timeStamp; ej[i.id] = true; r(true); }); });
    } }); }, eM = [800, 1800], eN = function e(t) { document.prerendering ? em(function () { return e(t); }) : "complete" !== document.readyState ? addEventListener("load", function () { return e(t); }, true) : setTimeout(t, 0); }, eB = function (e, t) { t = t || {}; var r = en("TTFB"), n = eo(e, r, eM, t.reportAllChanges); eN(function () { var i = et(); if (i) {
        (r.value = Math.max(i.responseStart - er(), 0), r.entries = [i], n(true), ee(function () { (n = eo(e, r = en("TTFB", 0), eM, t.reportAllChanges))(true); }));
    } }); }, eq = { passive: true, capture: true }, eF = new Date, eV = function (e, t) { J || (J = t, H = e, Y = new Date, eX(removeEventListener), eW()); }, eW = function () { if (H >= 0 && H < Y - eF) {
        var e = { entryType: "first-input", name: J.type, target: J.target, cancelable: J.cancelable, startTime: J.timeStamp, processingStart: J.timeStamp + H };
        Z.forEach(function (t) { t(e); });
        Z = [];
    } }, eG = function (e) { if (e.cancelable) {
        var t, r, n, i = (e.timeStamp > 1e12 ? new Date : performance.now()) - e.timeStamp;
        "pointerdown" == e.type ? (t = function () { eV(i, e); n(); }, r = function () { n(); }, n = function () { removeEventListener("pointerup", t, eq); removeEventListener("pointercancel", r, eq); }, addEventListener("pointerup", t, eq), addEventListener("pointercancel", r, eq)) : eV(i, e);
    } }, eX = function (e) { ["mousedown", "keydown", "touchstart", "pointerdown"].forEach(function (t) { return e(t, eG, eq); }); }, ez = [100, 300], eQ = function (e, t) { t = t || {}; em(function () { var r, n = ed(), i = en("FID"), o = function (e) { if (e.startTime < n.firstHiddenTime) {
        (i.value = e.processingStart - e.startTime, i.entries.push(e), r(true));
    } }, a = function (e) { e.forEach(o); }, s = ei("first-input", a); r = eo(e, i, ez, t.reportAllChanges); if (s) {
        (es(ec(function () { a(s.takeRecords()); s.disconnect(); })), ee(function () { r = eo(e, i = en("FID"), ez, t.reportAllChanges); Z = []; H = -1; J = null; eX(addEventListener); Z.push(o); eW(); }));
    } }); };
    function eJ(e, t) { let r = x.useRef(e), n = x.useRef(t); x.useEffect(() => { let e = () => { n.current(); }; eb(r.current); eQ(r.current); eU(r.current); e$(r.current); ey(r.current); eB(r.current); document.addEventListener("visibilitychange", e); return () => { document.removeEventListener("visibilitychange", e); }; }, []); }
    let eH = e => ({ webVital: e, _time: new Date().getTime(), source: "web-vital", path: window.location.pathname });
    e.s(["createWebVitalsComponent", 0, e => { let t = t => { e.raw(eH(t)); }, r = () => { e.flush(); }; return () => (eJ(t, r), x.createElement(x.Fragment, null)); }, "transformWebVitalsMetric", 0, eH, "useReportWebVitals", 0, eJ], 178402);
    e.s([], 785155);
    var eY = e.i(425594), eZ = e.i(681677);
    let eK = eZ.z.looseObject({ source: eZ.z.string() });
    eZ.z.array(eK).max(100);
    function e0(e) { let t = 0; for (let r = 0; r < e.length; r += 1) {
        let n = e.codePointAt(r);
        if (undefined === n)
            break;
        n <= 127 ? t += 1 : n <= 2047 ? t += 2 : n <= 65535 ? t += 3 : (t += 4, r += 1);
    } return t; }
    e.s(["BufferedProxyTransport", 0, class {
            consecutiveFailures = 0;
            fetchImplementation;
            flushIntervalMs;
            logLevel;
            maxBatchBytes;
            maxBatchEvents;
            maxQueuedEvents;
            maxRetryIntervalMs;
            url;
            events = [];
            flushPromise;
            flushRequested = false;
            pendingByteLength = 0;
            queueLimitReported = false;
            timer;
            constructor(e) { this.fetchImplementation = e.fetchImplementation ?? ((e, t) => fetch(e, t)); this.flushIntervalMs = e.flushIntervalMs ?? 2e3; this.logLevel = e.logLevel ?? P.info; this.maxBatchBytes = e.maxBatchBytes ?? 92160; this.maxBatchEvents = e.maxBatchEvents ?? 100; this.maxQueuedEvents = e.maxQueuedEvents ?? 1e3; this.maxRetryIntervalMs = e.maxRetryIntervalMs ?? 3e4; this.url = e.url; }
            log = e => { if (e.filter(e => { var t; return E[(t = e.level) === P.debug || t === P.info || t === P.warn || t === P.error || t === P.off ? e.level : P.info] >= E[this.logLevel]; }).forEach(e => { try {
                let t = JSON.stringify(e);
                if (undefined === t)
                    return;
                let r = e0(t);
                this.events.push({ byteLength: r, serialized: t });
                this.pendingByteLength += r;
            }
            catch (e) {
                eY.captureException(e);
            } }), this.enforceQueueLimit(), 0 !== this.events.length) {
                if (this.shouldFlushImmediately() && 0 === this.consecutiveFailures)
                    return void this.flush().catch(e => { eY.captureException(e); });
                this.scheduleFlush();
            } };
            flush = () => (this.flushRequested = true, this.clearTimer(), this.flushPromise || (this.flushPromise = this.flushRequestedBatches().finally(() => { this.flushPromise = undefined; if (this.events.length > 0) {
                this.scheduleFlush();
            } })), this.flushPromise);
            clearTimer() { if (this.timer) {
                (clearTimeout(this.timer), this.timer = undefined);
            } }
            scheduleFlush() { this.timer || (this.timer = setTimeout(() => { this.timer = undefined; this.flush().catch(e => { eY.captureException(e); }); }, this.getFlushDelay())); }
            async flushRequestedBatches() { if (!this.flushRequested)
                return; this.flushRequested = false; let e = this.consecutiveFailures > 0; if (!await this.flushEventCount(this.events.length)) {
                this.consecutiveFailures += 1;
                this.clearTimer();
                this.flushRequested = false;
                return;
            } this.consecutiveFailures = 0; this.queueLimitReported = false; e && (this.clearTimer(), this.flushRequested = this.shouldFlushImmediately()); return this.flushRequestedBatches(); }
            async flushEventCount(e) { if (e <= 0)
                return true; let t = this.takeBatch(e), r = await this.sendBatch(t); return r.length > 0 ? (this.prependEvents(r), false) : this.flushEventCount(e - t.length); }
            getFlushDelay() { let e = 2 ** Math.min(this.consecutiveFailures, 10); return Math.min(this.flushIntervalMs * e, this.maxRetryIntervalMs); }
            shouldFlushImmediately() { return this.events.length >= this.maxBatchEvents || this.pendingByteLength >= this.maxBatchBytes; }
            takeBatch(e) { let t = [], r = 2, n = Math.min(e, this.maxBatchEvents); for (; t.length < n;) {
                let e = this.events[0];
                if (!e)
                    break;
                let n = +(0 !== t.length);
                if (t.length > 0 && r + n + e.byteLength > this.maxBatchBytes)
                    break;
                this.events.shift();
                this.pendingByteLength -= e.byteLength;
                t.push(e);
                r += n + e.byteLength;
            } return t; }
            prependEvents(e) { this.events.unshift(...e); this.pendingByteLength += e.reduce((e, t) => e + t.byteLength, 0); }
            enforceQueueLimit() { let e = this.events.length - this.maxQueuedEvents; if (e <= 0)
                return; let t = this.events.splice(0, e); this.pendingByteLength -= t.reduce((e, t) => e + t.byteLength, 0); this.queueLimitReported || (eY.captureMessage("Dropping oldest Axiom log events because the queue is full", { extra: { droppedEventCount: t.length, maxQueuedEvents: this.maxQueuedEvents }, level: "warning" }), this.queueLimitReported = true); }
            async sendBatch(e) { let t, r = `[${e.map(e => e.serialized).join(",")}]`; try {
                t = await this.fetchImplementation(this.url, { body: r, headers: { "Content-Type": "application/json" }, method: "POST" });
            }
            catch {
                return e;
            } if (t.ok)
                return []; if (413 !== t.status)
                return e; if (1 === e.length)
                return eY.captureMessage("Dropping Axiom log event rejected as too large", { extra: { requestByteLength: e0(r) }, level: "warning" }), []; let n = Math.ceil(e.length / 2), i = e.slice(0, n), o = e.slice(n), a = await this.sendBatch(i); return a.length > 0 ? [...a, ...o] : this.sendBatch(o); }
        }], 940554);
};
