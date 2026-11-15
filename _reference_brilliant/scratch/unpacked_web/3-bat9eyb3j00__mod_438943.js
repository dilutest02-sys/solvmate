// Chunk: 3-bat9eyb3j00.js
// Module IDs: 438943, 820004, 757871, 663095, 556597, 25403
const moduleFactory = e => {
    "use strict";
    let r;
    var t = e.i(536371), n = e.i(299565), u = e.i(224854), i = e.i(431632), o = e.i(47860), a = e.i(676335), c = e.i(564652), f = e.i(328114);
    let s = 0;
    function E(e) { let t = Math.floor(1e3 * e); if (undefined !== r && t !== r) {
        (s = 0);
    } let n = s; s++; r = t; return { key: "sentry.timestamp.sequence", value: { value: n, type: "integer" } }; }
    e.s(["getSequenceAttribute", 0, E], 820004);
    var _ = e.i(186877), l = e.i(726802);
    function d(e, r) { return r ? (0, u.withScope)(r, () => { let t = (0, l.getActiveSpan)(), n = t ? (0, l.spanToTraceContext)(t) : (0, u.getTraceContextFromScope)(r); return [t ? (0, _.getDynamicSamplingContextFromSpan)(t) : (0, _.getDynamicSamplingContextFromScope)(e, r), n]; }) : [undefined, undefined]; }
    e.s(["_getTraceInfoFromScope", 0, d], 757871);
    var p = e.i(232444), R = e.i(625866), T = e.i(338095);
    function S() { return "u" > typeof __SENTRY_BROWSER_BUNDLE__ && !!__SENTRY_BROWSER_BUNDLE__; }
    e.s(["getSDKSource", 0, function () { return "npm"; }, "isBrowserBundle", 0, S], 663095);
    var I = e.i(689368);
    function N() { let e; return "u" > typeof window && (!(!S() && "[object process]" === Object.prototype.toString.call(undefined !== T.default ? T.default : 0)) || (e = I.GLOBAL_OBJ.process, e?.type === "renderer")); }
    function A(e, r, t, n = true) { !t || !n && r in e || (e[r] = t); }
    function v(e, r) { var t; let n = m(), u = (t = e, m().get(t)); undefined === u ? n.set(e, [r]) : u.length >= 1e3 ? (O(e, u), n.set(e, [r])) : n.set(e, [...u, r]); }
    function O(e, r) { var t, n, u, i, o; let a, c, f = r ?? (o = e, m().get(o)) ?? []; if (0 === f.length)
        return; let s = e.getOptions(), E = (t = s._metadata, n = s.tunnel, u = e.getDsn(), i = e.getDataCollectionOptions().userInfo, a = {}, t?.sdk && (a.sdk = { name: t.sdk.name, version: t.sdk.version }), n && u && (a.dsn = (0, p.dsnToString)(u)), (0, R.createEnvelope)(a, [(c = i ? "auto" : "never", [{ type: "trace_metric", item_count: f.length, content_type: "application/vnd.sentry.items.trace-metric+json" }, { version: 2, ...N() && { ingest_settings: { infer_ip: c, infer_user_agent: c } }, items: f }])])); m().set(e, []); e.emit("flushMetrics"); e.sendEnvelope(E); }
    e.s(["isBrowser", 0, N], 556597);
    function m() { return (0, n.getGlobalSingleton)("clientToMetricBufferMap", () => new WeakMap); }
    e.s(["_INTERNAL_captureMetric", 0, function (e, r) { let n = r?.scope ?? (0, u.getCurrentScope)(), s = r?.captureSerializedMetric ?? v, _ = n?.getClient() ?? (0, u.getClient)(); if (!_) {
            if (i.DEBUG_BUILD) {
                o.debug.warn("No client available to capture metric.");
            }
            return;
        } let { _experiments: l, enableMetrics: p, beforeSendMetric: R } = _.getOptions(); if (!(p ?? l?.enableMetrics ?? true)) {
            if (i.DEBUG_BUILD) {
                o.debug.warn("metrics option not enabled, metric will not be captured.");
            }
            return;
        } let { user: T, attributes: S } = (0, a.getCombinedScopeData)((0, u.getIsolationScope)(), n), I = function (e, r, t) { let { release: n, environment: u } = r.getOptions(), i = { ...e.attributes }; A(i, "user.id", t.id, false); A(i, "user.email", t.email, false); A(i, "user.name", t.username, false); A(i, "sentry.release", n); A(i, "sentry.environment", u); let { name: o, version: a } = r.getSdkMetadata()?.sdk ?? {}; A(i, "sentry.sdk.name", o); A(i, "sentry.sdk.version", a); let c = r.getIntegrationByName("Replay"), f = c?.getReplayId(true); A(i, "sentry.replay_id", f); f && c?.getRecordingMode() === "buffer" && A(i, "sentry._internal.replay_is_buffering", true); return { ...e, attributes: i }; }(e, _, T); _.emit("processMetric", I); let N = R || l?.beforeSendMetric, O = N ? N(I) : I; if (!O) {
            if (i.DEBUG_BUILD) {
                o.debug.log("`beforeSendMetric` returned `null`, will not send metric.");
            }
            return;
        } let m = function (e, r, n, u) { let [, i] = d(r, n), o = (0, c._getSpanForScope)(n), a = o ? o.spanContext().traceId : i?.trace_id, s = o ? o.spanContext().spanId : undefined, _ = (0, f.timestampInSeconds)(), l = E(_); return { timestamp: _, trace_id: a ?? "", span_id: s, name: e.name, type: e.type, unit: e.unit, value: e.value, attributes: { ...(0, t.serializeAttributes)(u), ...(0, t.serializeAttributes)(e.attributes, "skip-undefined"), [l.key]: l.value } }; }(O, _, n, S); if (i.DEBUG_BUILD) {
            o.debug.log("[Metric]", m);
        } s(_, m); _.emit("afterCaptureMetric", O); }, "_INTERNAL_flushMetricsBuffer", 0, O], 438943);
    e.s(["parseSampleRate", 0, function (e, r) { if (e) {
            let r = parseFloat(e);
            if (!Number.isNaN(r))
                return r;
        } return r; }], 25403);
};
