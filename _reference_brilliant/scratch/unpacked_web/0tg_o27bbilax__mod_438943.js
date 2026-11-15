// Chunk: 0tg_o27bbilax.js
// Module IDs: 438943, 820004, 757871, 663095, 556597, 25403
const moduleFactory = e => {
    "use strict";
    let t;
    var r = e.i(536371), n = e.i(299565), u = e.i(224854), o = e.i(431632), i = e.i(47860), a = e.i(676335), s = e.i(564652), c = e.i(328114);
    let f = 0;
    function l(e) { let r = Math.floor(1e3 * e); if (undefined !== t && r !== t) {
        (f = 0);
    } let n = f; f++; t = r; return { key: "sentry.timestamp.sequence", value: { value: n, type: "integer" } }; }
    e.s(["getSequenceAttribute", 0, l], 820004);
    var E = e.i(186877), _ = e.i(726802);
    function d(e, t) { return t ? (0, u.withScope)(t, () => { let r = (0, _.getActiveSpan)(), n = r ? (0, _.spanToTraceContext)(r) : (0, u.getTraceContextFromScope)(t); return [r ? (0, E.getDynamicSamplingContextFromSpan)(r) : (0, E.getDynamicSamplingContextFromScope)(e, t), n]; }) : [undefined, undefined]; }
    e.s(["_getTraceInfoFromScope", 0, d], 757871);
    var p = e.i(232444), S = e.i(625866), R = e.i(338095);
    function T() { return "u" > typeof __SENTRY_BROWSER_BUNDLE__ && !!__SENTRY_BROWSER_BUNDLE__; }
    e.s(["getSDKSource", 0, function () { return "npm"; }, "isBrowserBundle", 0, T], 663095);
    var m = e.i(689368);
    function I() { let e; return "u" > typeof window && (!(!T() && "[object process]" === Object.prototype.toString.call(undefined !== R.default ? R.default : 0)) || (e = m.GLOBAL_OBJ.process, e?.type === "renderer")); }
    function g(e, t, r, n = true) { !r || !n && t in e || (e[t] = r); }
    function N(e, t) { var r; let n = A(), u = (r = e, A().get(r)); undefined === u ? n.set(e, [t]) : u.length >= 1e3 ? (v(e, u), n.set(e, [t])) : n.set(e, [...u, t]); }
    function v(e, t) { var r, n, u, o, i; let a, s, c = t ?? (i = e, A().get(i)) ?? []; if (0 === c.length)
        return; let f = e.getOptions(), l = (r = f._metadata, n = f.tunnel, u = e.getDsn(), o = e.getDataCollectionOptions().userInfo, a = {}, r?.sdk && (a.sdk = { name: r.sdk.name, version: r.sdk.version }), n && u && (a.dsn = (0, p.dsnToString)(u)), (0, S.createEnvelope)(a, [(s = o ? "auto" : "never", [{ type: "trace_metric", item_count: c.length, content_type: "application/vnd.sentry.items.trace-metric+json" }, { version: 2, ...I() && { ingest_settings: { infer_ip: s, infer_user_agent: s } }, items: c }])])); A().set(e, []); e.emit("flushMetrics"); e.sendEnvelope(l); }
    e.s(["isBrowser", 0, I], 556597);
    function A() { return (0, n.getGlobalSingleton)("clientToMetricBufferMap", () => new WeakMap); }
    e.s(["_INTERNAL_captureMetric", 0, function (e, t) { let n = t?.scope ?? (0, u.getCurrentScope)(), f = t?.captureSerializedMetric ?? N, E = n?.getClient() ?? (0, u.getClient)(); if (!E) {
            if (o.DEBUG_BUILD) {
                i.debug.warn("No client available to capture metric.");
            }
            return;
        } let { _experiments: _, enableMetrics: p, beforeSendMetric: S } = E.getOptions(); if (!(p ?? _?.enableMetrics ?? true)) {
            if (o.DEBUG_BUILD) {
                i.debug.warn("metrics option not enabled, metric will not be captured.");
            }
            return;
        } let { user: R, attributes: T } = (0, a.getCombinedScopeData)((0, u.getIsolationScope)(), n), m = function (e, t, r) { let { release: n, environment: u } = t.getOptions(), o = { ...e.attributes }; g(o, "user.id", r.id, false); g(o, "user.email", r.email, false); g(o, "user.name", r.username, false); g(o, "sentry.release", n); g(o, "sentry.environment", u); let { name: i, version: a } = t.getSdkMetadata()?.sdk ?? {}; g(o, "sentry.sdk.name", i); g(o, "sentry.sdk.version", a); let s = t.getIntegrationByName("Replay"), c = s?.getReplayId(true); g(o, "sentry.replay_id", c); c && s?.getRecordingMode() === "buffer" && g(o, "sentry._internal.replay_is_buffering", true); return { ...e, attributes: o }; }(e, E, R); E.emit("processMetric", m); let I = S || _?.beforeSendMetric, v = I ? I(m) : m; if (!v) {
            if (o.DEBUG_BUILD) {
                i.debug.log("`beforeSendMetric` returned `null`, will not send metric.");
            }
            return;
        } let A = function (e, t, n, u) { let [, o] = d(t, n), i = (0, s._getSpanForScope)(n), a = i ? i.spanContext().traceId : o?.trace_id, f = i ? i.spanContext().spanId : undefined, E = (0, c.timestampInSeconds)(), _ = l(E); return { timestamp: E, trace_id: a ?? "", span_id: f, name: e.name, type: e.type, unit: e.unit, value: e.value, attributes: { ...(0, r.serializeAttributes)(u), ...(0, r.serializeAttributes)(e.attributes, "skip-undefined"), [_.key]: _.value } }; }(v, E, n, T); if (o.DEBUG_BUILD) {
            i.debug.log("[Metric]", A);
        } f(E, A); E.emit("afterCaptureMetric", v); }, "_INTERNAL_flushMetricsBuffer", 0, v], 438943);
    e.s(["parseSampleRate", 0, function (e, t) { if (e) {
            let t = parseFloat(e);
            if (!Number.isNaN(t))
                return t;
        } return t; }], 25403);
};
