// Chunk: 1k1ptx2u6_6s8.js
// Module IDs: 660683
const moduleFactory = e => {
    "use strict";
    var t = e.i(338095), r = e.i(370923), n = e.i(861647), o = e.i(765401), a = e.i(164115);
    e.i(305826);
    var i = e.i(97693);
    let l = ["horiz-and-vert-lines", "linear-or-quadratic", "navigating-locally", "comparing-likelihood", "kinds-of-growth", "translating-points-2", "compound-speeds-ss-exp", "python-nesting-mixed-conditionals", "patterns-constant-6", "tappy-onboarding-tic", "initial-values", "coordinates-2", "the-fastest-gear", "combining-parts", "nesting-loops-tap-insight-ss-exp", "semantic-geometry", "variables-11", "connecting-gears", "wodb-equivalents", "grid-fill-freedoms", "shifting-terms-new", "venn-1e", "exponent-basics-1", "black-holes-2", "loop-w-logic-tappy-insight-ss-exp", "polygons-angles-3", "the-second-derivative-2", "what-is-an-infinite-sum-2", "range-based-buncher"];
    var s = e.i(849556), u = e.i(983455), c = e.i(798268), d = e.i(25403), f = e.i(468865), p = e.i(785389);
    let h = new Set(["authorization", "cookie", "proxy-authorization", "set-cookie", "x-csrftoken"]), m = /^http\.(request|response)\.header\.(authorization|cookie|proxy_authorization|set_cookie|x_csrftoken)(\.|$)/, _ = new Set(["http.query", "url.query"]), y = RegExp("(/(?:accept-bulk-subscription|accept-gift-subscription|account/confirm-email|account/password/reset/key|classroom/join-v2|join-group|phone-upload|supervision|v|verify-account)/#?)(?!\\[)[^/?#\\s]+", "g"), b = /(\/[^\s?]*)\?([^#\s]*)[^\s]*/g;
    function g(e) { return e.replace(b, (e, t, r) => { if ("//reactjs.org/docs/error-decoder.html" === t)
        return e; let n = (0, p.projectTelemetryQuery)(r); return n ? `${t}?${n}` : t; }).replace(y, `$1${f.REDACTED}`); }
    function E(e) { e.request && function (e) { ["cookies", "data"].forEach(t => Reflect.deleteProperty(e, t)); let t = "string" == typeof e.query_string ? (0, p.projectTelemetryQuery)(e.query_string) : ""; t ? Reflect.set(e, "query_string", t) : Reflect.deleteProperty(e, "query_string"); let { headers: r } = e; if (r) {
        Object.keys(r).forEach(e => { if (h.has(e.toLowerCase())) {
            Reflect.deleteProperty(r, e);
        } });
    } }(e.request); [e.contexts?.trace?.data, ...(e.spans ?? []).map(e => e.data), ...(e.breadcrumbs ?? []).map(e => e.data)].forEach(e => { if (e) {
        Object.keys(e).forEach(t => { if (_.has(t)) {
            let r = Reflect.get(e, t), n = "string" == typeof r ? (0, p.projectTelemetryQuery)(r) : "";
            n ? Reflect.set(e, t, n) : Reflect.deleteProperty(e, t);
        }
        else
            m.test(t) && Reflect.deleteProperty(e, t); });
    } }); [e.request, e.contexts, e.spans, e.breadcrumbs].forEach(e => { if (e) {
        (function e(t) { Object.entries(t).forEach(([r, n]) => { "string" == typeof n ? Reflect.set(t, r, g(n)) : "object" == typeof n && null !== n && e(n); }); })(e);
    } }); e.transaction && Reflect.set(e, "transaction", g(e.transaction)); e.exception?.values?.forEach(e => { if (e.value) {
        Reflect.set(e, "value", g(e.value));
    } }); return e; }
    globalThis._sentryRouteManifest = '{"isrRoutes":[],"dynamicRoutes":[],"staticRoutes":[]}';
    globalThis._sentryNextJsVersion = "16.3.0";
    let v = t.default.env.SENTRY_DSN || "https://be5ee8bcf3fc4600b1b45fda579e3422@o1307044.ingest.sentry.io/6611397", P = (0, d.parseSampleRate)("0.002", .025), R = t.default.env.VERCEL_ENV ?? t.default.env.NEXT_PUBLIC_VERCEL_ENV, S = ["brilliant-frontend.vercel.app", "brilliant.org"].includes(window.location.hostname) ? "production" : window.location.hostname.endsWith("localhost.blob.zone") ? "development" : window.location.hostname.endsWith(".blob.zone") ? "preview" : t.default.env.NEXT_PUBLIC_SENTRY_ENV ?? R ?? "development", j = new Set(["example_android_app"]), x = new Set([/Cannot read properties of undefined \(reading '(parentNode|setAttribute|childNodes|elm_event_node_ref|removeChild|replaceData)'\)/, /undefined is not an object \(evaluating '[a-zA-Z0-9]+(\.childNodes|\.parentNode|\.elm_event_node_ref|\.setAttribute|\[e]=a|\.\$)'\)/, "Cannot set properties of undefined (setting 'latex')", /(?:TypeError: )?[a-zA-Z0-9]+\.replaceData is not a function/]), w = new Map([["/courses/[courseSlug]/[chapterSlug]/practice/[practiceSlug]", x], ["/courses/[courseSlug]/[chapterSlug]/[lessonSlug]", x], ["/courses/[courseSlug]/[chapterSlug]/[lessonSlug]/[blockIndex]", x], ["/lesson/[lessonSlug]/[blockIndex]", x], ["/home", x], ["/courses/[courseSlug]", x], ["/courses/[courseSlug]/[chapterSlug]", x]]), O = ["app:///extensionServiceWorker.js", "app:///embed_script.js"];
    r.init({ attachStacktrace: true, denyUrls: ["injectCoinbaseWalletDappProvider.js", "cdn.cookielaw.org"], dsn: v, enabled: true, environment: S, ignoreErrors: ["Non-Error promise rejection captured", "Event `CustomEvent` (type=unhandledrejection) captured as promise rejection", "Unreachable hosts - your application id may be incorrect. If the error persists, contact support@algolia.com.", "Event `XMLHttpRequestProgressEvent` (type=error) captured as promise rejection", "Event `ProgressEvent` (type=error) captured as promise rejection", "Request timeout after 10000 milliseconds", "Request timeout after 2000 milliseconds", /Flags error response: status=.*/, s.AMPLITUDE_INVALID_JSON_RESPONSE_MESSAGE, "Failed to fetch", "Load failed", "NetworkError when attempting to fetch resource.", "The operation was aborted.", "signal is aborted without reason", /^Failed to execute 'removeChild' on 'Node':.*/, "cancelled", "An unknown error occurred.", "Can't find variable: globalThis", "Can't find variable: gmo", /TypeError: .*wsimtgo.*/, 'TypeError: can\'t redefine non-configurable property "ethereum"', 'TypeError: can\'t redefine non-configurable property "bitcoin"', "Cannot read properties of null (reading 'shadowRoot')", "Cannot read properties of undefined (reading 'M_ID')", "Invalid call to runtime.sendMessage(). Tab not found.", "Failed to read a named property 'KUC_windHandler' from 'Window'", "ReferenceError: Can't find variable: indexedDB", "AxiosError: Network Error", "AxiosError: timeout exceeded", "TypeError: Illegal constructor", "Can't find variable: EmptyRanges", "Error invoking post: Method not found", /^QuotaExceededError/, /Failed to execute '(querySelectorAll|querySelector)' on 'Document': '.*:has.*' is not a valid selector\./, "Invalid query", "Unexpected end of JSON input", "Unexpected token '<'", "Non-recoverable error. Do not retry.", "Internal Error. Retry with an exponential backoff."], integrations: [n.browserSessionIntegration(), o.graphqlClientIntegration({ endpoints: ["/graphql"] })], beforeSendSpan(e) { if (e.op?.startsWith("ui.interaction")) {
            let t = function (e) { if (e)
                try {
                    return document.querySelector(e)?.getAttribute("data-inp-name") ?? undefined;
                }
                catch { } }(e.description);
            if (t)
                return { ...e, description: t };
        } return e; }, tracesSampler: e => { if (P <= 0)
            return 0; if ((0, u.isFPSEvent)(e.name)) {
            let t = e.attributes?.isStaff ?? e.user?.isStaff ?? function () { try {
                let e = window.__APOLLO_CLIENT__;
                if (!e)
                    return false;
                let { cache: t } = e, r = t.readQuery({ query: i.GetCommonDataDocument });
                return r?.session?.activeUser?.isStaff ?? false;
            }
            catch {
                return false;
            } }(), r = e.attributes?.lessonSlug, n = r && "string" == typeof r && l.includes(r);
            if (t || n)
                return .2;
        } return ["/courses/[courseSlug]/[chapterSlug]/[lessonSlug]/[blockIndex]", "/courses/[courseSlug]/[chapterSlug]/[lessonSlug]", "/courses/[courseSlug]/[chapterSlug]/practice/[practiceSlug]"].includes(e.name) ? .075 : P; }, beforeSendTransaction: E, beforeSend(e, t) { let r, n; if ((0, c.isRrwebCrossOriginSecurityError)(e) || (r = e.exception?.values?.[0], n = r?.stacktrace?.frames, r?.value === "InvalidStateError: The object is in an invalid state." && n?.length === 1 && n[0].filename?.split(/[?#]/)[0] === `app://${window.location.pathname}`) || function (e) { let t = e.exception?.values?.[0]?.stacktrace?.frames; if (t?.some(e => e.function?.includes("RawProxy")))
            return true; let r = e.breadcrumbs?.findLast(e => "console" === e.category); return !!r?.message?.startsWith("ERROR FROM LUMENJET INTERNALS") && (undefined === e.timestamp || undefined === r.timestamp || e.timestamp - r.timestamp <= 1); }(e) || function (e) { if ("object" != typeof e || null === e || !("networkError" in e))
            return false; let { networkError: t } = e; return "object" == typeof t && null !== t && "statusCode" in t && "number" == typeof t.statusCode && 400 !== t.statusCode; }(t.originalException))
            return null; if (t.originalException && "object" == typeof t.originalException && "message" in t.originalException) {
            let r, { message: n } = t.originalException;
            if (e.transaction && function (e, t) { if (!e.transaction)
                return false; let r = w.get(e.transaction); return !!r && (r.has(t) || Array.from(r).some(e => e instanceof RegExp && "string" == typeof t && e.test(t))); }(e, n) || (r = e.exception?.values?.[0]?.stacktrace?.frames) && r.some(e => null != e.filename && O.some(t => e.filename?.includes(t))))
                return null;
            let o = e.request?.headers && "User-Agent" in e.request.headers ? e.request.headers["User-Agent"] : null;
            if (null !== o && j.has(o))
                return null;
        } E(e); e.user && (0, f.redactPiiFields)(e.user); e.extra && (0, f.redactPiiFields)(e.extra); e.contexts && (0, f.redactPiiFields)(e.contexts); e.breadcrumbs?.forEach(e => { if (e.data) {
            (0, f.redactPiiFields)(e.data);
        } }); e.exception?.values?.forEach(e => { e.stacktrace?.frames?.forEach(e => { if (e.vars) {
            (0, f.redactPiiFields)(e.vars);
        } }); }); return e; } });
    let T = a.captureRouterTransitionStart;
    e.s(["onRouterTransitionStart", 0, T], 660683);
};
