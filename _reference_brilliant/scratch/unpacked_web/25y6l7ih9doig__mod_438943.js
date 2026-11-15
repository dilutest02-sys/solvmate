// Chunk: 25y6l7ih9doig.js
// Module IDs: 438943, 820004, 757871, 663095, 556597, 25403
const moduleFactory = e => {
    "use strict";
    let t;
    var n = e.i(536371), r = e.i(299565), i = e.i(224854), o = e.i(431632), s = e.i(47860), a = e.i(676335), u = e.i(564652), c = e.i(328114);
    let _ = 0;
    function E(e) { let n = Math.floor(1e3 * e); if (undefined !== t && n !== t) {
        (_ = 0);
    } let r = _; _++; t = n; return { key: "sentry.timestamp.sequence", value: { value: r, type: "integer" } }; }
    e.s(["getSequenceAttribute", 0, E], 820004);
    var l = e.i(186877), f = e.i(726802);
    function p(e, t) { return t ? (0, i.withScope)(t, () => { let n = (0, f.getActiveSpan)(), r = n ? (0, f.spanToTraceContext)(n) : (0, i.getTraceContextFromScope)(t); return [n ? (0, l.getDynamicSamplingContextFromSpan)(n) : (0, l.getDynamicSamplingContextFromScope)(e, t), r]; }) : [undefined, undefined]; }
    e.s(["_getTraceInfoFromScope", 0, p], 757871);
    var d = e.i(232444), T = e.i(625866), R = e.i(338095);
    function S() { return "u" > typeof __SENTRY_BROWSER_BUNDLE__ && !!__SENTRY_BROWSER_BUNDLE__; }
    e.s(["getSDKSource", 0, function () { return "npm"; }, "isBrowserBundle", 0, S], 663095);
    var m = e.i(689368);
    function I() { let e; return "u" > typeof window && (!(!S() && "[object process]" === Object.prototype.toString.call(undefined !== R.default ? R.default : 0)) || (e = m.GLOBAL_OBJ.process, e?.type === "renderer")); }
    function N(e, t, n, r = true) { !n || !r && t in e || (e[t] = n); }
    function A(e, t) { var n; let r = O(), i = (n = e, O().get(n)); undefined === i ? r.set(e, [t]) : i.length >= 1e3 ? (P(e, i), r.set(e, [t])) : r.set(e, [...i, t]); }
    function P(e, t) { var n, r, i, o, s; let a, u, c = t ?? (s = e, O().get(s)) ?? []; if (0 === c.length)
        return; let _ = e.getOptions(), E = (n = _._metadata, r = _.tunnel, i = e.getDsn(), o = e.getDataCollectionOptions().userInfo, a = {}, n?.sdk && (a.sdk = { name: n.sdk.name, version: n.sdk.version }), r && i && (a.dsn = (0, d.dsnToString)(i)), (0, T.createEnvelope)(a, [(u = o ? "auto" : "never", [{ type: "trace_metric", item_count: c.length, content_type: "application/vnd.sentry.items.trace-metric+json" }, { version: 2, ...I() && { ingest_settings: { infer_ip: u, infer_user_agent: u } }, items: c }])])); O().set(e, []); e.emit("flushMetrics"); e.sendEnvelope(E); }
    e.s(["isBrowser", 0, I], 556597);
    function O() { return (0, r.getGlobalSingleton)("clientToMetricBufferMap", () => new WeakMap); }
    e.s(["_INTERNAL_captureMetric", 0, function (e, t) { let r = t?.scope ?? (0, i.getCurrentScope)(), _ = t?.captureSerializedMetric ?? A, l = r?.getClient() ?? (0, i.getClient)(); if (!l) {
            if (o.DEBUG_BUILD) {
                s.debug.warn("No client available to capture metric.");
            }
            return;
        } let { _experiments: f, enableMetrics: d, beforeSendMetric: T } = l.getOptions(); if (!(d ?? f?.enableMetrics ?? true)) {
            if (o.DEBUG_BUILD) {
                s.debug.warn("metrics option not enabled, metric will not be captured.");
            }
            return;
        } let { user: R, attributes: S } = (0, a.getCombinedScopeData)((0, i.getIsolationScope)(), r), m = function (e, t, n) { let { release: r, environment: i } = t.getOptions(), o = { ...e.attributes }; N(o, "user.id", n.id, false); N(o, "user.email", n.email, false); N(o, "user.name", n.username, false); N(o, "sentry.release", r); N(o, "sentry.environment", i); let { name: s, version: a } = t.getSdkMetadata()?.sdk ?? {}; N(o, "sentry.sdk.name", s); N(o, "sentry.sdk.version", a); let u = t.getIntegrationByName("Replay"), c = u?.getReplayId(true); N(o, "sentry.replay_id", c); c && u?.getRecordingMode() === "buffer" && N(o, "sentry._internal.replay_is_buffering", true); return { ...e, attributes: o }; }(e, l, R); l.emit("processMetric", m); let I = T || f?.beforeSendMetric, P = I ? I(m) : m; if (!P) {
            if (o.DEBUG_BUILD) {
                s.debug.log("`beforeSendMetric` returned `null`, will not send metric.");
            }
            return;
        } let O = function (e, t, r, i) { let [, o] = p(t, r), s = (0, u._getSpanForScope)(r), a = s ? s.spanContext().traceId : o?.trace_id, _ = s ? s.spanContext().spanId : undefined, l = (0, c.timestampInSeconds)(), f = E(l); return { timestamp: l, trace_id: a ?? "", span_id: _, name: e.name, type: e.type, unit: e.unit, value: e.value, attributes: { ...(0, n.serializeAttributes)(i), ...(0, n.serializeAttributes)(e.attributes, "skip-undefined"), [f.key]: f.value } }; }(P, l, r, S); if (o.DEBUG_BUILD) {
            s.debug.log("[Metric]", O);
        } _(l, O); l.emit("afterCaptureMetric", P); }, "_INTERNAL_flushMetricsBuffer", 0, P], 438943);
    e.s(["parseSampleRate", 0, function (e, t) { if (e) {
            let t = parseFloat(e);
            if (!Number.isNaN(t))
                return t;
        } return t; }], 25403);
};
