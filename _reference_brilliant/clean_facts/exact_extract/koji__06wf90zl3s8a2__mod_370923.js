// Chunk: 06wf90zl3s8a2.js
// Module IDs: 370923, 434538, 374453, 322320, 217600, 620059, 663869, 802445, 171178, 709279, 75425, 736407, 296848, 744991, 638379, 596740, 391127, 511892, 594401, 21395, 294302, 439722, 772977, 366695, 715291, 345817, 805781, 861647, 620604, 734450, 622647, 727960, 993582, 548342, 631436, 437829, 387403, 595929, 255348, 905812, 777568, 556596, 421799, 821254, 555724, 592404, 426938, 295009, 260516, 995592, 164115, 547005, 360936, 765401
const moduleFactory = e => {
    "use strict";
    let t;
    let n;
    let r;
    let a;
    let i;
    let o;
    let s;
    let l;
    let u;
    let c;
    let p;
    let d;
    let f;
    var g = e.i(338095);
    var m = e.i(47860);
    var h = e.i(689368);
    var _ = e.i(624088);
    function T(e, t, n = [t], r = "npm") { let a = (e._metadata = e._metadata || {}).sdk = e._metadata.sdk || {}; a.name || (a.name = `sentry.javascript.${t}`, a.packages = n.map(e => ({ name: `${r}:@sentry/${e}`, version: _.SDK_VERSION })), a.version = _.SDK_VERSION); }
    var E = e.i(425594);
    var S = e.i(224854);
    var v = e.i(431632);
    let y = [];
    function b(e) {
        let t;
        let n;
        let r = e.defaultIntegrations || [];
        let a = e.integrations;
        if (r.forEach(e => { e.isDefaultInstance = true; }), Array.isArray(a))
            t = [...r, ...a];
        else if ("function" == typeof a) {
            let e = a(r);
            t = Array.isArray(e) ? e : [e];
        }
        else
            t = r;
        n = {};
        t.forEach(e => { let { name: t } = e; let r = n[t]; r && !r.isDefaultInstance && e.isDefaultInstance || (n[t] = e); });
        return Object.values(n);
    }
    function I(e, t) {
        let n = {};
        t.forEach(t => {
            if (t?.beforeSetup) {
                t.beforeSetup(e);
            }
        });
        t.forEach(t => {
            if (t) {
                R(e, t, n);
            }
        });
        return n;
    }
    function N(e, t) {
        for (let n of t)
            n?.afterAllSetup && n.afterAllSetup(e);
    }
    function R(e, t, n) {
        if (n[t.name]) {
            if (v.DEBUG_BUILD) {
                m.debug.log(`Integration skipped because it was already installed: ${t.name}`);
            }
            return;
        }
        if (n[t.name] = t, y.includes(t.name) || "function" != typeof t.setupOnce || (t.setupOnce(), y.push(t.name)), t.setup && "function" == typeof t.setup && t.setup(e), "function" == typeof t.preprocessEvent) {
            let n = t.preprocessEvent.bind(t);
            e.on("preprocessEvent", (t, r) => n(t, r, e));
        }
        if ("function" == typeof t.processEvent) {
            let n = t.processEvent.bind(t);
            let r = Object.assign((t, r) => n(t, r, e), { id: t.name });
            e.addEventProcessor(r);
        }
        ["processSpan", "processSegmentSpan"].forEach(n => {
            let r = t[n];
            if ("function" == typeof r) {
                e.on(n, n => r.call(t, n, e));
            }
        });
        if (v.DEBUG_BUILD) {
            m.debug.log(`Integration installed: ${t.name}`);
        }
    }
    function A(e) { return e; }
    function O(e) {
        let t = [];
        if (e.message) {
            t.push(e.message);
        }
        try {
            let n = e.exception.values[e.exception.values.length - 1];
            if (n?.value) {
                (t.push(n.value), n.type && t.push(`${n.type}: ${n.value}`));
            }
        }
        catch { }
        return t;
    }
    e.s(["addIntegration", 0, function (e) {
            let t = (0, S.getClient)();
            if (!t) {
                if (v.DEBUG_BUILD) {
                    m.debug.warn(`Cannot add integration "${e.name}" because no SDK Client is available.`);
                }
                return;
            }
            t.addIntegration(e);
        }, "afterSetupIntegrations", 0, N, "defineIntegration", 0, A, "getIntegrationsToSetup", 0, b, "setupIntegration", 0, R, "setupIntegrations", 0, I], 434538);
    var w = e.i(510088);
    var C = e.i(919785);
    let U = [/^Script error\.?$/, /^Javascript error: Script error\.? on line 0$/, /^ResizeObserver loop completed with undelivered notifications.$/, /^Cannot redefine property: googletag$/, /^Can't find variable: gmo$/, /^undefined is not an object \(evaluating 'a\.[A-Z]'\)$/, /can't redefine non-configurable property "solana"/, /vv\(\)\.getRestrictions is not a function/, /Can't find variable: _AutofillCallbackHandler/, /Object Not Found Matching Id:\d+, MethodName:simulateEvent/, /^Java exception was raised during method invocation$/];
    let L = A((e = {}) => {
        let t;
        return { name: "EventFilters", setup(n) { t = x(e, n.getOptions()); }, processEvent: (n, r, a) => (t || (t = x(e, a.getOptions())), !function (e, t) {
                if (e.type) {
                    if ("transaction" === e.type && function (e, t) {
                        if (!t?.length)
                            return false;
                        let n = e.transaction;
                        return !!n && (0, C.stringMatchesSomePattern)(n, t);
                    }(e, t.ignoreTransactions))
                        return v.DEBUG_BUILD && m.debug.warn(`Event dropped due to being matched by \`ignoreTransactions\` option.
Event: ${(0, w.getEventDescription)(e)}`), true;
                }
                else {
                    var n;
                    var r;
                    var a;
                    if (n = e, r = t.ignoreErrors, r?.length && O(n).some(e => (0, C.stringMatchesSomePattern)(e, r)))
                        return v.DEBUG_BUILD && m.debug.warn(`Event dropped due to being matched by \`ignoreErrors\` option.
Event: ${(0, w.getEventDescription)(e)}`), true;
                    if (a = e, a.exception?.values?.length && !a.message && !a.exception.values.some(e => e.stacktrace || e.type && "Error" !== e.type || e.value))
                        return v.DEBUG_BUILD && m.debug.warn(`Event dropped due to not having an error message, error type or stacktrace.
Event: ${(0, w.getEventDescription)(e)}`), true;
                    if (function (e, t) {
                        if (!t?.length)
                            return false;
                        let n = P(e);
                        return !!n && (0, C.stringMatchesSomePattern)(n, t);
                    }(e, t.denyUrls))
                        return v.DEBUG_BUILD && m.debug.warn(`Event dropped due to being matched by \`denyUrls\` option.
Event: ${(0, w.getEventDescription)(e)}.
Url: ${P(e)}`), true;
                    if (!function (e, t) {
                        if (!t?.length)
                            return true;
                        let n = P(e);
                        return !n || (0, C.stringMatchesSomePattern)(n, t);
                    }(e, t.allowUrls))
                        return v.DEBUG_BUILD && m.debug.warn(`Event dropped due to not being matched by \`allowUrls\` option.
Event: ${(0, w.getEventDescription)(e)}.
Url: ${P(e)}`), true;
                }
                return false;
            }(n, t) ? n : null) };
    });
    let B = A((e = {}) => ({ ...L(e), name: "InboundFilters" }));
    function x(e = {}, t = {}) { return { allowUrls: [...e.allowUrls || [], ...t.allowUrls || []], denyUrls: [...e.denyUrls || [], ...t.denyUrls || []], ignoreErrors: [...e.ignoreErrors || [], ...t.ignoreErrors || [], ...e.disableErrorDefaults ? [] : U], ignoreTransactions: [...e.ignoreTransactions || [], ...t.ignoreTransactions || []] }; }
    function P(e) {
        try {
            let t = [...e.exception?.values ?? []].reverse().find(e => e.mechanism?.parent_id === undefined && e.stacktrace?.frames?.length);
            let n = t?.stacktrace?.frames;
            return n ? function (e = []) {
                for (let t = e.length - 1; t >= 0; t--) {
                    let n = e[t];
                    if (n && "<anonymous>" !== n.filename && "[native code]" !== n.filename)
                        return n.filename || null;
                }
                return null;
            }(n) : null;
        }
        catch {
            v.DEBUG_BUILD && m.debug.error(`Cannot extract url for event ${(0, w.getEventDescription)(e)}`);
            return null;
        }
    }
    e.s(["eventFiltersIntegration", 0, L, "inboundFiltersIntegration", 0, B], 374453);
    var D = e.i(473124);
    let k = new WeakMap;
    let M = A(() => ({ name: "FunctionToString", setupOnce() {
            let e = Function.prototype.toString;
            try {
                Function.prototype.toString = function (...t) {
                    let n;
                    let r = (0, D.getOriginalFunction)(this);
                    try {
                        if (k.has((0, S.getClient)()) && undefined !== r) {
                            (n = r);
                        }
                    }
                    catch { }
                    return e.apply(n ?? this, t);
                };
            }
            catch { }
        }, setup(e) { k.set(e, true); } }));
    e.s(["functionToStringIntegration", 0, M], 322320);
    var $ = e.i(568706);
    var F = e.i(726802);
    let G = A(() => ({ name: "ConversationId", setup(e) {
            e.on("spanStart", e => {
                let t = (0, S.getCurrentScope)().getScopeData();
                let n = (0, S.getIsolationScope)().getScopeData();
                let r = t.conversationId || n.conversationId;
                if (r) {
                    let { op: t, data: n, description: a } = (0, F.spanToJSON)(e);
                    if (!t?.startsWith("gen_ai.") && !n["ai.operationId"] && !a?.startsWith("ai."))
                        return;
                    e.setAttribute($.GEN_AI_CONVERSATION_ID_ATTRIBUTE, r);
                }
            });
        } }));
    var q = e.i(932065);
    let j = A(() => {
        let e;
        return { name: "Dedupe", processEvent(t) {
                if (t.type)
                    return t;
                try {
                    var n;
                    var r;
                    var a;
                    var i;
                    var o;
                    var s;
                    let l;
                    let u;
                    let c;
                    let p;
                    if (n = t, (r = e) && (a = n, i = r, l = a.message, u = i.message, (l || u) && (!l || u) && (l || !u) && l === u && H(a, i) && Y(a, i) && 1 || (o = n, s = r, c = W(s), p = W(o), c && p && c.type === p.type && c.value === p.value && H(o, s) && Y(o, s))))
                        return v.DEBUG_BUILD && m.debug.warn("Event dropped due to being a duplicate of previously captured event."), null;
                }
                catch { }
                return e = t;
            } };
    });
    function Y(e, t) {
        let n = (0, q.getFramesFromEvent)(e);
        let r = (0, q.getFramesFromEvent)(t);
        if (!n && !r)
            return true;
        if (n && !r || !n && r || r.length !== n.length)
            return false;
        for (let e = 0; e < r.length; e++) {
            let t = r[e];
            let a = n[e];
            if (t.filename !== a.filename || t.lineno !== a.lineno || t.colno !== a.colno || t.function !== a.function)
                return false;
        }
        return true;
    }
    function H(e, t) {
        let n = e.fingerprint;
        let r = t.fingerprint;
        if (!n && !r)
            return true;
        if (n && !r || !n && r)
            return false;
        try {
            return n.join("") === r.join("");
        }
        catch {
            return false;
        }
    }
    function W(e) { return e.exception?.values?.[0]; }
    e.s(["dedupeIntegration", 0, j], 217600);
    var J = e.i(908843);
    function z(e, t) {
        if (true === t.debug) {
            (v.DEBUG_BUILD ? m.debug.enable() : (0, m.consoleSandbox)(() => { console.warn("[Sentry] Cannot initialize SDK with `debug` option using a non-debug bundle."); }));
        }
        (0, S.getCurrentScope)().update(t.initialScope);
        let n = new e(t);
        V(n);
        n.init();
        return n;
    }
    function V(e) { (0, S.getCurrentScope)().setClient(e); }
    e.s(["initAndBind", 0, z, "setCurrentClient", 0, V], 620059);
    var K = e.i(232444);
    function X(e) { let t = e.protocol ? `${e.protocol}:` : ""; let n = e.port ? `:${e.port}` : ""; return `${t}//${e.host}${n}${e.path ? `/${e.path}` : ""}/api/`; }
    function Q(e, t, n) { let r; return t || `${X(e)}${e.projectId}/envelope/?${r = { sentry_version: "7" }, e.publicKey && (r.sentry_key = e.publicKey), n && (r.sentry_client = `${n.name}/${n.version}`), new URLSearchParams(r).toString()}`; }
    e.s(["getEnvelopeEndpointWithUrlEncodedAuth", 0, Q, "getReportDialogEndpoint", 0, function (e, t) {
            let n = (0, K.makeDsn)(e);
            if (!n)
                return "";
            let r = `${X(n)}embed/error-page/`;
            let a = `dsn=${(0, K.dsnToString)(n)}`;
            for (let e in t)
                if ("dsn" !== e && "onClose" !== e)
                    if ("user" === e) {
                        let e = t.user;
                        if (!e)
                            continue;
                        if (e.name) {
                            (a += `&name=${encodeURIComponent(e.name)}`);
                        }
                        if (e.email) {
                            (a += `&email=${encodeURIComponent(e.email)}`);
                        }
                    }
                    else
                        a += `&${encodeURIComponent(e)}=${encodeURIComponent(t[e])}`;
            return `${r}?${a}`;
        }], 663869);
    var Z = e.i(112599);
    var ee = e.i(637663);
    var et = e.i(536371);
    var en = e.i(299565);
    var er = e.i(732532);
    var ea = e.i(676335);
    var ei = e.i(564652);
    var eo = e.i(328114);
    var es = e.i(820004);
    var el = e.i(757871);
    let eu = { trace: 1, debug: 5, info: 9, warn: 13, error: 17, fatal: 21 };
    var ec = e.i(625866);
    var ep = e.i(556597);
    function ed(e, t, n, r = true) {
        if (n && (!e[t] || r)) {
            (e[t] = n);
        }
    }
    function ef(e, t) { var n; let r = em(); let a = (n = e, em().get(n)); undefined === a ? r.set(e, [t]) : a.length >= 100 ? (eg(e, a), r.set(e, [t])) : r.set(e, [...a, t]); }
    function eg(e, t) {
        var n;
        var r;
        var a;
        var i;
        var o;
        let s;
        let l;
        let u = t ?? (o = e, em().get(o)) ?? [];
        if (0 === u.length)
            return;
        let c = e.getOptions();
        let p = (n = c._metadata, r = c.tunnel, a = e.getDsn(), i = e.getDataCollectionOptions().userInfo, s = {}, n?.sdk && (s.sdk = { name: n.sdk.name, version: n.sdk.version }), r && a && (s.dsn = (0, K.dsnToString)(a)), (0, ec.createEnvelope)(s, [(l = i ? "auto" : "never", [{ type: "log", item_count: u.length, content_type: "application/vnd.sentry.items.log+json" }, { version: 2, ...(0, ep.isBrowser)() && { ingest_settings: { infer_ip: l, infer_user_agent: l } }, items: u }])]));
        em().set(e, []);
        e.emit("flushLogs");
        e.sendEnvelope(p);
    }
    function em() { return (0, en.getGlobalSingleton)("clientToLogBufferMap", () => new WeakMap); }
    function eh(e) { let t = Object(e); let n = t.isWellFormed; let r = t.toWellFormed; return "function" == typeof n && "function" == typeof r ? n.call(e) ? e : r.call(e) : e; }
    e.s(["_INTERNAL_captureLog", 0, function (e, t = (0, S.getCurrentScope)(), n = ef) {
            let r = t?.getClient() ?? (0, S.getClient)();
            if (!r) {
                if (v.DEBUG_BUILD) {
                    m.debug.warn("No client available to capture log.");
                }
                return;
            }
            let { release: a, environment: i, enableLogs: o = false, beforeSendLog: s } = r.getOptions();
            if (!o) {
                if (v.DEBUG_BUILD) {
                    m.debug.warn("logging option not enabled, log will not be captured.");
                }
                return;
            }
            let [, l] = (0, el._getTraceInfoFromScope)(r, t);
            let u = { ...e.attributes };
            let { user: { id: c, email: p, username: d }, attributes: f = {} } = (0, ea.getCombinedScopeData)((0, S.getIsolationScope)(), t);
            ed(u, "user.id", c, false);
            ed(u, "user.email", p, false);
            ed(u, "user.name", d, false);
            ed(u, "sentry.release", a);
            ed(u, "sentry.environment", i);
            let { name: g, version: h } = r.getSdkMetadata()?.sdk ?? {};
            ed(u, "sentry.sdk.name", g);
            ed(u, "sentry.sdk.version", h);
            let _ = r.getIntegrationByName("Replay");
            let T = _?.getReplayId(true);
            ed(u, "sentry.replay_id", T);
            if (T && _?.getRecordingMode() === "buffer") {
                ed(u, "sentry._internal.replay_is_buffering", true);
            }
            let E = e.message;
            if ((0, er.isParameterizedString)(E)) {
                let { __sentry_template_string__: e, __sentry_template_values__: t = [] } = E;
                if (t?.length) {
                    (u["sentry.message.template"] = e);
                }
                t.forEach((e, t) => { u[`sentry.message.parameter.${t}`] = e; });
            }
            let y = (0, ei._getSpanForScope)(t);
            ed(u, "sentry.trace.parent_span_id", y?.spanContext().spanId);
            let b = { ...e, attributes: u };
            r.emit("beforeCaptureLog", b);
            let I = s ? (0, m.consoleSandbox)(() => s(b)) : b;
            if (!I) {
                r.recordDroppedEvent("before_send", "log_item", 1);
                if (v.DEBUG_BUILD) {
                    m.debug.warn("beforeSendLog returned null, log will not be captured.");
                }
                return;
            }
            let { level: N, message: R, attributes: A = {}, severityNumber: O } = I;
            let w = (0, eo.timestampInSeconds)();
            let C = (0, es.getSequenceAttribute)(w);
            n(r, { timestamp: w, level: N, body: eh(String(R)), trace_id: l?.trace_id, severity_number: O ?? eu[N], attributes: function (e) {
                    let t = {};
                    for (let [n, r] of Object.entries(e)) {
                        let e = eh(n);
                        "string" === r.type ? t[e] = { ...r, value: eh(r.value) } : t[e] = r;
                    }
                    return t;
                }({ ...(0, et.serializeAttributes)(f), ...(0, et.serializeAttributes)(A, true), [C.key]: C.value }) });
            r.emit("afterCaptureLog", I);
        }, "_INTERNAL_flushLogsBuffer", 0, eg], 802445);
    var e_ = e.i(438943);
    var eT = e.i(796394);
    var eE = e.i(186877);
    var eS = e.i(985074);
    var ev = e.i(164942);
    var ey = e.i(173916);
    var eb = e.i(198845);
    let eI = Symbol.for("SentryBufferFullError");
    function eN(e = 100) {
        let t = new Set;
        return { get $() { return Array.from(t); }, add: function (n) {
                if (!(t.size < e))
                    return (0, ey.rejectedSyncPromise)(eI);
                let r = n();
                t.add(r);
                r.then(() => { t.delete(r); }, () => { t.delete(r); });
                return r;
            }, drain: function (e) {
                if (!t.size)
                    return (0, ey.resolvedSyncPromise)(true);
                let n = Promise.allSettled(Array.from(t)).then(() => true);
                return e ? Promise.race([n, new Promise(t => (0, eb.safeUnref)(setTimeout(() => t(false), e)))]) : n;
            } };
    }
    var eR = e.i(978085);
    function eA(e, t = (0, eR.safeDateNow)()) {
        let n = parseInt(`${e}`, 10);
        if (!isNaN(n))
            return 1e3 * n;
        let r = Date.parse(`${e}`);
        return isNaN(r) ? 6e4 : r - t;
    }
    function eO(e, t, n = (0, eR.safeDateNow)()) { return (e[t] || e.all || 0) > n; }
    function ew(e, { statusCode: t, headers: n }, r = (0, eR.safeDateNow)()) {
        let a = { ...e };
        let i = n?.["x-sentry-rate-limits"];
        let o = n?.["retry-after"];
        if (i)
            for (let e of i.trim().split(",")) {
                let [t, n, , , i] = e.split(":", 5);
                let o = parseInt(t, 10);
                let s = (isNaN(o) ? 60 : o) * 1e3;
                if (n)
                    for (let e of n.split(";"))
                        "metric_bucket" === e ? (!i || i.split(";").includes("custom")) && (a[e] = r + s) : a[e] = r + s;
                else
                    a.all = r + s;
            }
        else
            o ? a.all = r + eA(o, r) : 429 === t && (a.all = r + 6e4);
        return a;
    }
    function eC(e, t, n = eN(e.bufferSize || 64)) {
        let r = {};
        return { send: function (a) {
                let i = [];
                if ((0, ec.forEachEnvelopeItem)(a, (t, n) => { let a = (0, ec.envelopeItemTypeToDataCategory)(n); eO(r, a) ? e.recordDroppedEvent("ratelimit_backoff", a) : i.push(t); }), 0 === i.length)
                    return Promise.resolve({});
                let o = (0, ec.createEnvelope)(a[0], i);
                let s = t => {
                    if ((0, ec.envelopeContainsItemType)(o, ["client_report"])) {
                        if (v.DEBUG_BUILD) {
                            m.debug.warn(`Dropping client report. Will not send outcomes (reason: ${t}).`);
                        }
                        return;
                    }
                    (0, ec.forEachEnvelopeItem)(o, (n, r) => { e.recordDroppedEvent(t, (0, ec.envelopeItemTypeToDataCategory)(r)); });
                };
                return n.add(() => t({ body: (0, ec.serializeEnvelope)(o) }).then(e => (413 === e.statusCode ? (v.DEBUG_BUILD && m.debug.error("Sentry responded with status code 413. Envelope was discarded due to exceeding size limits."), s("send_error")) : (v.DEBUG_BUILD && undefined !== e.statusCode && (e.statusCode < 200 || e.statusCode >= 300) && m.debug.warn(`Sentry responded with status code ${e.statusCode} to sent event.`), r = ew(r, e)), e), e => { throw s("network_error"), v.DEBUG_BUILD && m.debug.error("Encountered error running transport request:", e), e; })).then(e => e, e => {
                    if (e === eI)
                        return v.DEBUG_BUILD && m.debug.error("Skipped sending event because buffer is full."), s("queue_overflow"), Promise.resolve({});
                    throw e;
                });
            }, flush: e => n.drain(e) };
    }
    e.s(["isRateLimited", 0, eO, "parseRetryAfterHeader", 0, eA, "updateRateLimits", 0, ew], 171178);
    e.s(["DEFAULT_TRANSPORT_BUFFER_SIZE", 0, 64, "createTransport", 0, eC], 709279);
    var eU = e.i(23640);
    var eL = e.i(232235);
    var eB = e.i(470616);
    var ex = e.i(251091);
    var eP = e.i(777527);
    let eD = { userInfo: true, cookies: true, httpHeaders: { request: true, response: true }, httpBodies: ["incomingRequest", "outgoingRequest", "incomingResponse", "outgoingResponse"], urlQueryParams: true, graphQL: { document: true, variables: true }, genAI: { inputs: true, outputs: true }, databaseQueryData: true, stackFrameVariables: true, frameContextLines: 5 };
    let ek = "Not capturing exception because it's already been captured.";
    let eM = "Discarded session because of missing or non-string release";
    let e$ = Symbol.for("SentryInternalError");
    let eF = Symbol.for("SentryDoNotSendEventError");
    function eG(e) { return { message: e, [e$]: true }; }
    function eq(e) { return { message: e, [eF]: true }; }
    function ej(e) { return (0, er.isObjectLike)(e) && e$ in e; }
    function eY(e) { return (0, er.isObjectLike)(e) && eF in e; }
    function eH(e, t, n, r, a) {
        let i;
        let o = 0;
        let s = false;
        e.on(n, () => { o = 0; clearTimeout(i); s = false; });
        e.on(t, t => {
            if ((o += r(t)) >= 8e5)
                a(e);
            else if (!s) {
                let t = e.getOptions()._flushInterval ?? 5e3;
                if (t > 0) {
                    (s = true, i = (0, eb.safeUnref)(setTimeout(() => { a(e); }, t)));
                }
            }
        });
        e.on("flush", () => { a(e); });
    }
    class eW {
        constructor(e) {
            if (this._options = e, this._integrations = {}, this._numProcessing = 0, this._outcomes = {}, this._hooks = {}, this._eventProcessors = [], this._promiseBuffer = eN(e.transportOptions?.bufferSize ?? 64), this._dataCollection = function (e) { let t = null != e.dataCollection ? eD : (0, eP.defaultPiiToCollectionOptions)(e.sendDefaultPii); let n = e.dataCollection ?? {}; return { userInfo: n.userInfo ?? t.userInfo, cookies: n.cookies ?? t.cookies, httpHeaders: { request: n.httpHeaders?.request ?? t.httpHeaders.request, response: n.httpHeaders?.response ?? t.httpHeaders.response }, httpBodies: n.httpBodies ?? t.httpBodies, urlQueryParams: n.urlQueryParams ?? n.queryParams ?? t.urlQueryParams, graphQL: { document: n.graphQL?.document ?? t.graphQL.document, variables: n.graphQL?.variables ?? t.graphQL.variables }, genAI: { inputs: n.genAI?.inputs ?? t.genAI.inputs, outputs: n.genAI?.outputs ?? t.genAI.outputs }, databaseQueryData: n.databaseQueryData ?? t.databaseQueryData, stackFrameVariables: n.stackFrameVariables ?? t.stackFrameVariables, frameContextLines: n.frameContextLines ?? t.frameContextLines }; }(e), e.dsn ? this._dsn = (0, K.makeDsn)(e.dsn) : v.DEBUG_BUILD && m.debug.warn("No DSN provided, client will not send events."), this._dsn) {
                const t = Q(this._dsn, e.tunnel, e._metadata ? e._metadata.sdk : undefined);
                this._transport = e.transport({ tunnel: this._options.tunnel, recordDroppedEvent: this.recordDroppedEvent.bind(this), ...e.transportOptions, url: t });
            }
            this._options.enableLogs = this._options.enableLogs ?? this._options._experiments?.enableLogs;
            if (this._options.enableLogs) {
                eH(this, "afterCaptureLog", "flushLogs", eX, eg);
            }
            if ((this._options.enableMetrics ?? this._options._experiments?.enableMetrics ?? true)) {
                eH(this, "afterCaptureMetric", "flushMetrics", eK, e_._INTERNAL_flushMetricsBuffer);
            }
        }
        captureException(e, t, n) {
            let r = (0, w.uuid4)();
            if ((0, w.checkOrSetAlreadyCaught)(e))
                return v.DEBUG_BUILD && m.debug.log(ek), r;
            let a = { event_id: r, ...t };
            this._process(() => this.eventFromException(e, a).then(e => this._captureEvent(e, a, n)).then(e => e), "error");
            return a.event_id;
        }
        captureMessage(e, t, n, r) { let a = { event_id: (0, w.uuid4)(), ...n }; let i = (0, er.isParameterizedString)(e) ? e : String(e); let o = (0, er.isPrimitive)(e); let s = o ? this.eventFromMessage(i, t, a) : this.eventFromException(e, a); this._process(() => s.then(e => this._captureEvent(e, a, r)), o ? "unknown" : "error"); return a.event_id; }
        captureEvent(e, t, n) {
            let r = (0, w.uuid4)();
            if (t?.originalException && (0, w.checkOrSetAlreadyCaught)(t.originalException))
                return v.DEBUG_BUILD && m.debug.log(ek), r;
            let a = { event_id: r, ...t };
            let i = e.sdkProcessingMetadata || {};
            let o = i.capturedSpanScope;
            let s = i.capturedSpanIsolationScope;
            let l = eJ(e.type);
            this._process(() => this._captureEvent(e, a, o || n, s), l);
            return a.event_id;
        }
        captureSession(e) { this.sendSession(e); (0, eT.updateSession)(e, { init: false }); }
        getDsn() { return this._dsn; }
        getOptions() { return this._options; }
        getDataCollectionOptions() { return this._dataCollection; }
        getSdkMetadata() { return this._options._metadata; }
        getTransport() { return this._transport; }
        async flush(e) {
            let t = this._transport;
            if (this.emit("flush"), !t)
                return true;
            let n = await this._isClientDoneProcessing(e);
            let r = await t.flush(e);
            return n && r;
        }
        async close(e) { let t = await this.flush(e); this.getOptions().enabled = false; this.emit("close"); return t; }
        getEventProcessors() { return this._eventProcessors; }
        addEventProcessor(e) { this._eventProcessors.push(e); }
        init() {
            if ((this._isEnabled() || this._options.integrations.some(({ name: e }) => e.startsWith("Spotlight")))) {
                this._setupIntegrations();
            }
        }
        getIntegrationByName(e) { return this._integrations[e]; }
        getIntegrationNames() { return Object.keys(this._integrations); }
        addIntegration(e) {
            let t = this._integrations[e.name];
            if (!t && e.beforeSetup) {
                e.beforeSetup(this);
            }
            R(this, e, this._integrations);
            t || N(this, [e]);
        }
        sendEvent(e, t = {}) {
            this.emit("beforeSendEvent", e, t);
            let n = function (e, t) {
                if ("transaction" !== e.type || !e.spans?.length || !e.sdkProcessingMetadata?.hasGenAiSpans || false === t.getOptions().streamGenAiSpans || (0, ev.hasSpanStreamingEnabled)(t))
                    return;
                let n = [];
                let r = [];
                for (let t of e.spans)
                    t.op?.startsWith("gen_ai.") ? n.push(function (e) { let t = { trace_id: e.trace_id, span_id: e.span_id, parent_span_id: e.parent_span_id, name: e.description || "", start_timestamp: e.start_timestamp, end_timestamp: e.timestamp || e.start_timestamp, status: e.status && "ok" !== e.status && "cancelled" !== e.status ? "error" : "ok", is_segment: false, attributes: { ...e.data }, links: e.links }; return (0, F.streamedSpanJsonToSerializedSpan)(t); }(t)) : r.push(t);
                if (0 === n.length)
                    return;
                e.spans = r;
                let a = t.getDataCollectionOptions().userInfo ? "auto" : "never";
                return [{ type: "span", item_count: n.length, content_type: "application/vnd.sentry.items.span.v2+json" }, { version: 2, ...(0, ep.isBrowser)() && { ingest_settings: { infer_ip: a, infer_user_agent: a } }, items: n }];
            }(e, this);
            let r = (0, ee.createEventEnvelope)(e, this._dsn, this._options._metadata, this._options.tunnel);
            for (let e of t.attachments || [])
                r = (0, ec.addItemToEnvelope)(r, (0, ec.createAttachmentEnvelopeItem)(e));
            if (n) {
                (r = (0, ec.addItemToEnvelope)(r, n));
            }
            this.sendEnvelope(r).then(t => this.emit("afterSendEvent", e, t));
        }
        sendSession(e) {
            let { release: t, environment: n = Z.DEFAULT_ENVIRONMENT } = this._options;
            if ("aggregates" in e) {
                let r = e.attrs || {};
                if (!r.release && !t) {
                    if (v.DEBUG_BUILD) {
                        m.debug.warn(eM);
                    }
                    return;
                }
                r.release = r.release || t;
                r.environment = r.environment || n;
                e.attrs = r;
            }
            else {
                if (!e.release && !t) {
                    if (v.DEBUG_BUILD) {
                        m.debug.warn(eM);
                    }
                    return;
                }
                e.release = e.release || t;
                e.environment = e.environment || n;
            }
            this.emit("beforeSendSession", e);
            let r = (0, ee.createSessionEnvelope)(e, this._dsn, this._options._metadata, this._options.tunnel);
            this.sendEnvelope(r);
        }
        recordDroppedEvent(e, t, n = 1) {
            if (this._options.sendClientReports) {
                let r = `${e}:${t}`;
                if (v.DEBUG_BUILD) {
                    m.debug.log(`Recording outcome: "${r}"${n > 1 ? ` (${n} times)` : ""}`);
                }
                this._outcomes[r] = (this._outcomes[r] || 0) + n;
            }
        }
        on(e, t) { let n = this._hooks[e] = this._hooks[e] || new Set; let r = (...e) => t(...e); n.add(r); return () => { n.delete(r); }; }
        emit(e, ...t) {
            let n = this._hooks[e];
            if (n) {
                n.forEach(e => e(...t));
            }
        }
        async sendEnvelope(e) {
            if (this.emit("beforeEnvelope", e), this._isEnabled() && this._transport)
                try {
                    return await this._transport.send(e);
                }
                catch (e) {
                    v.DEBUG_BUILD && m.debug.error("Error while sending envelope:", e);
                    return {};
                }
            v.DEBUG_BUILD && m.debug.error("Transport disabled");
            return {};
        }
        registerCleanup(e) { }
        dispose() { }
        _setupIntegrations() { let { integrations: e } = this._options; this._integrations = I(this, e); N(this, e); }
        _updateSessionFromEvent(e, t) {
            let n = "fatal" === t.level;
            let r = false;
            let a = t.exception?.values;
            if (a) {
                for (let e of (r = true, n = false, a))
                    if (e.mechanism?.handled === false) {
                        n = true;
                        break;
                    }
            }
            let i = "ok" === e.status;
            if ((i && 0 === e.errors || i && n)) {
                ((0, eT.updateSession)(e, { ...n && { status: "crashed" }, errors: e.errors || Number(r || n) }), this.captureSession(e));
            }
        }
        async _isClientDoneProcessing(e) {
            let t = 0;
            for (; !e || t < e;) {
                if (await new Promise(e => setTimeout(e, 1)), !this._numProcessing)
                    return true;
                t++;
            }
            return false;
        }
        _isEnabled() { return false !== this.getOptions().enabled && undefined !== this._transport; }
        _prepareEvent(e, t, n, r) { let a = this.getOptions(); let i = this.getIntegrationNames(); !t.integrations && i.length && (t.integrations = i); this.emit("preprocessEvent", e, t); e.type || r.setLastEventId(e.event_id || t.event_id); return (0, eB.prepareEvent)(a, e, t, n, this, r).then(e => (null === e || (this.emit("postprocessEvent", e, t), e.contexts = { trace: { ...e.contexts?.trace, ...(0, S.getTraceContextFromScope)(n) }, ...e.contexts }, e.sdkProcessingMetadata = { dynamicSamplingContext: (0, eE.getDynamicSamplingContextFromScope)(this, n), ...e.sdkProcessingMetadata }), e)); }
        _captureEvent(e, t = {}, n = (0, S.getCurrentScope)(), r = (0, S.getIsolationScope)()) {
            v.DEBUG_BUILD && ez(e) && m.debug.log(`Captured error event \`${O(e)[0] || "<unknown>"}\``);
            return this._processEvent(e, t, n, r).then(e => e.event_id, e => {
                if (v.DEBUG_BUILD) {
                    (eY(e) ? m.debug.log(e.message) : ej(e) ? m.debug.warn(e.message) : m.debug.warn(e));
                }
            });
        }
        _processEvent(e, t, n, r) {
            let a = this.getOptions();
            let { sampleRate: i } = a;
            let o = eV(e);
            let s = ez(e);
            let l = e.type || "error";
            let u = `before send for type \`${l}\``;
            let c = undefined === i ? undefined : (0, eL.parseSampleRate)(i);
            if (s && "number" == typeof c && (0, eR.safeMathRandom)() > c)
                return this.recordDroppedEvent("sample_rate", "error"), (0, ey.rejectedSyncPromise)(eq(`Discarding event because it's not included in the random sample (sampling rate = ${i})`));
            let p = eJ(e.type);
            return this._prepareEvent(e, t, n, r).then(e => {
                if (null === e)
                    throw this.recordDroppedEvent("event_processor", p), eq("An event processor returned `null`, will not send event.");
                return t.data?.__sentry__ === true ? e : function (e, t) {
                    let n = `${t} must return \`null\` or a valid event.`;
                    if ((0, er.isThenable)(e))
                        return e.then(e => {
                            if (!(0, er.isPlainObject)(e) && null !== e)
                                throw eG(n);
                            return e;
                        }, e => { throw eG(`${t} rejected with ${e}`); });
                    if (!(0, er.isPlainObject)(e) && null !== e)
                        throw eG(n);
                    return e;
                }(function (e, t, n, r) {
                    let { beforeSend: a, beforeSendTransaction: i, ignoreSpans: o } = t;
                    let s = !(0, eS.isStreamedBeforeSendSpanCallback)(t.beforeSendSpan) && t.beforeSendSpan;
                    let l = n;
                    if (ez(l) && a)
                        return a(l, r);
                    if (eV(l)) {
                        if (s || o) {
                            let t = function (e) { let { trace_id: t, parent_span_id: n, span_id: r, status: a, origin: i, data: o, op: s } = e.contexts?.trace ?? {}; return { data: o ?? {}, description: e.transaction, op: s, parent_span_id: n, span_id: r ?? "", start_timestamp: e.start_timestamp ?? 0, status: a, timestamp: e.timestamp, trace_id: t ?? "", origin: i, profile_id: o?.[$.SEMANTIC_ATTRIBUTE_PROFILE_ID], exclusive_time: o?.[$.SEMANTIC_ATTRIBUTE_EXCLUSIVE_TIME], measurements: e.measurements, is_segment: true }; }(l);
                            if (o?.length && (0, ex.shouldIgnoreSpan)({ description: t.description, op: t.op, attributes: t.data }, o))
                                return null;
                            if (s) {
                                let e = s(t);
                                if (e)
                                    l = (0, eU.merge)(n, { type: "transaction", timestamp: e.timestamp, start_timestamp: e.start_timestamp, transaction: e.description, contexts: { trace: { trace_id: e.trace_id, span_id: e.span_id, parent_span_id: e.parent_span_id, op: e.op, status: e.status, origin: e.origin, data: { ...e.data, ...e.profile_id && { [$.SEMANTIC_ATTRIBUTE_PROFILE_ID]: e.profile_id }, ...e.exclusive_time && { [$.SEMANTIC_ATTRIBUTE_EXCLUSIVE_TIME]: e.exclusive_time } } } }, measurements: e.measurements });
                                else
                                    (0, F.showSpanDropWarning)();
                            }
                            if (l.spans) {
                                let t = [];
                                let n = l.spans;
                                for (let e of n) {
                                    if (o?.length && (0, ex.shouldIgnoreSpan)({ description: e.description, op: e.op, attributes: e.data }, o)) {
                                        (0, ex.reparentChildSpans)(n, e);
                                        continue;
                                    }
                                    if (s) {
                                        let n = s(e);
                                        n ? t.push(n) : ((0, F.showSpanDropWarning)(), t.push(e));
                                    }
                                    else
                                        t.push(e);
                                }
                                let r = l.spans.length - t.length;
                                if (r) {
                                    e.recordDroppedEvent("before_send", "span", r);
                                }
                                l.spans = t;
                            }
                        }
                        if (i) {
                            if (l.spans) {
                                let e = l.spans.length;
                                l.sdkProcessingMetadata = { ...n.sdkProcessingMetadata, spanCountBeforeProcessing: e };
                            }
                            return i(l, r);
                        }
                    }
                    return l;
                }(this, a, e, t), u);
            }).then(a => {
                if (null === a) {
                    if (this.recordDroppedEvent("before_send", p), o) {
                        let t = 1 + (e.spans || []).length;
                        this.recordDroppedEvent("before_send", "span", t);
                    }
                    throw eq(`${u} returned \`null\`, will not send event.`);
                }
                let i = n.getSession() || r.getSession();
                if (s && i && this._updateSessionFromEvent(i, a), o) {
                    let e = (a.sdkProcessingMetadata?.spanCountBeforeProcessing || 0) - (a.spans ? a.spans.length : 0);
                    if (e > 0) {
                        this.recordDroppedEvent("before_send", "span", e);
                    }
                }
                let l = a.transaction_info;
                o && l && a.transaction !== e.transaction && (a.transaction_info = { ...l, source: "custom" });
                this.sendEvent(a, t);
                return a;
            }).then(null, e => {
                if (eY(e) || ej(e))
                    throw e;
                throw this.captureException(e, { mechanism: { handled: false, type: "internal" }, data: { __sentry__: true }, originalException: e }), eG(`Event processing pipeline threw an error, original event will not be sent. Details have been sent as a new event.
Reason: ${e}`);
            });
        }
        _process(e, t) { this._numProcessing++; this._promiseBuffer.add(e).then(e => (this._numProcessing--, e), e => (this._numProcessing--, e === eI && this.recordDroppedEvent("queue_overflow", t), e)); }
        _clearOutcomes() { let e = this._outcomes; this._outcomes = {}; return Object.entries(e).map(([e, t]) => { let [n, r] = e.split(":"); return { reason: n, category: r, quantity: t }; }); }
        _flushOutcomes() {
            var e;
            let t;
            if (v.DEBUG_BUILD) {
                m.debug.log("Flushing outcomes...");
            }
            let n = this._clearOutcomes();
            if (0 === n.length) {
                if (v.DEBUG_BUILD) {
                    m.debug.log("No outcomes to send");
                }
                return;
            }
            if (!this._dsn) {
                if (v.DEBUG_BUILD) {
                    m.debug.log("No dsn provided, will not send outcomes");
                }
                return;
            }
            if (v.DEBUG_BUILD) {
                m.debug.log("Sending outcomes:", n);
            }
            let r = (e = this._options.tunnel && (0, K.dsnToString)(this._dsn), t = [{ type: "client_report" }, { timestamp: (0, eo.dateTimestampInSeconds)(), discarded_events: n }], (0, ec.createEnvelope)(e ? { dsn: e } : {}, [t]));
            this.sendEnvelope(r);
        }
    }
    function eJ(e) { return "replay_event" === e ? "replay" : e || "error"; }
    function ez(e) { return undefined === e.type; }
    function eV(e) { return "transaction" === e.type; }
    function eK(e) { let t = 0; e.name && (t += 2 * e.name.length); return (t += 8) + eQ(e.attributes); }
    function eX(e) { let t = 0; e.message && (t += 2 * e.message.length); return t + eQ(e.attributes); }
    function eQ(e) {
        if (!e)
            return 0;
        let t = 0;
        Object.values(e).forEach(e => { Array.isArray(e) ? t += e.length * eZ(e[0]) : (0, er.isPrimitive)(e) ? t += eZ(e) : t += 100; });
        return t;
    }
    function eZ(e) { return "string" == typeof e ? 2 * e.length : "number" == typeof e ? 8 : 4 * ("boolean" == typeof e); }
    var e0 = e.i(663095);
    function e1(e) { "aggregates" in e ? e.attrs?.ip_address === undefined && (e.attrs = { ...e.attrs, ip_address: "{{auto}}" }) : undefined === e.ipAddress && (e.ipAddress = "{{auto}}"); }
    function e2(e) { return (0, er.isError)(e) && "__sentry_fetch_url_host__" in e && "string" == typeof e.__sentry_fetch_url_host__ ? `${e.message} (${e.__sentry_fetch_url_host__})` : e.message; }
    function e4(e, t) { var n; var r; let a; let i; let o = e5(e, t); let s = { type: (n = t, !(a = n?.name) && e9(n) ? n.message && Array.isArray(n.message) && 2 == n.message.length ? n.message[0] : "WebAssembly.Exception" : a), value: (r = t, i = r?.message, e9(r) ? Array.isArray(r.message) && 2 == r.message.length ? r.message[1] : "wasm exception" : i ? i.error && "string" == typeof i.error.message ? e2(i.error) : e2(r) : "No error message") }; o.length && (s.stacktrace = { frames: o }); undefined === s.type && "" === s.value && (s.value = "Unrecoverable error caught"); return s; }
    function e3(e, t) { return { exception: { values: [e4(e, t)] } }; }
    function e5(e, t) {
        var n;
        var r;
        let a = t.stacktrace || t.stack || "";
        let i = (n = t) && e6.test(n.message) ? 1 : 0;
        let o = "number" == typeof (r = t).framesToPop ? r.framesToPop : 0;
        try {
            return e(a, i, o);
        }
        catch { }
        return [];
    }
    let e6 = /Minified React error #\d+;/i;
    function e9(e) { return "u" > typeof WebAssembly && undefined !== WebAssembly.Exception && e instanceof WebAssembly.Exception; }
    function e7(e, t, n, r) { let a = te(e, t, n?.syntheticException || undefined, r); (0, w.addExceptionMechanism)(a); a.level = "error"; n?.event_id && (a.event_id = n.event_id); return (0, ey.resolvedSyncPromise)(a); }
    function e8(e, t, n = "info", r, a) { let i = tt(e, t, r?.syntheticException || undefined, a); i.level = n; r?.event_id && (i.event_id = r.event_id); return (0, ey.resolvedSyncPromise)(i); }
    function te(e, t, n, r, a) {
        let i;
        if ((0, er.isErrorEvent)(t) && t.error)
            return e3(e, t.error);
        if ((0, er.isDOMError)(t) || (0, er.isDOMException)(t)) {
            if ("stack" in t) {
                i = e3(e, t);
                let a = i.exception?.values?.[0];
                if (r && n && a && !a.stacktrace) {
                    let t = e5(e, n);
                    if (t.length) {
                        (a.stacktrace = { frames: t }, (0, w.addExceptionMechanism)(i, { synthetic: true }));
                    }
                }
            }
            else {
                let a = t.name || ((0, er.isDOMError)(t) ? "DOMError" : "DOMException");
                let o = t.message ? `${a}: ${t.message}` : a;
                i = tt(e, o, n, r);
                (0, w.addExceptionTypeValue)(i, o);
            }
            "code" in t && (i.tags = { ...i.tags, "DOMException.code": `${t.code}` });
            return i;
        }
        return (0, er.isError)(t) ? e3(e, t) : ((0, er.isPlainObject)(t) || (0, er.isEvent)(t) ? i = function (e, t, n, r) {
            let a = (0, S.getClient)();
            let i = a?.getOptions().normalizeDepth;
            let o = Object.values(t).find(e => e instanceof Error);
            let s = { __serialized__: (0, J.normalizeToSize)(t, i) };
            if (o)
                return { exception: { values: [e4(e, o)] }, extra: s };
            let l = { exception: { values: [{ type: (0, er.isEvent)(t) ? t.constructor.name : r ? "UnhandledRejection" : "Error", value: function (e, { isUnhandledRejection: t }) {
                                let n = (0, D.extractExceptionKeysForMessage)(e);
                                let r = t ? "promise rejection" : "exception";
                                if ((0, er.isErrorEvent)(e))
                                    return `Event \`ErrorEvent\` captured as ${r} with message \`${e.message}\``;
                                if ((0, er.isEvent)(e)) {
                                    let t = function (e) {
                                        try {
                                            let t = Object.getPrototypeOf(e);
                                            return t ? t.constructor.name : undefined;
                                        }
                                        catch { }
                                    }(e);
                                    return `Event \`${t}\` (type=${e.type}) captured as ${r}`;
                                }
                                return `Object captured as ${r} with keys: ${n}`;
                            }(t, { isUnhandledRejection: r }) }] }, extra: s };
            if (n) {
                let t = e5(e, n);
                if (t.length) {
                    (l.exception.values[0].stacktrace = { frames: t });
                }
            }
            return l;
        }(e, t, n, a) : (i = tt(e, t, n, r), (0, w.addExceptionTypeValue)(i, `${t}`, undefined)), (0, w.addExceptionMechanism)(i, { synthetic: true }), i);
    }
    function tt(e, t, n, r) {
        let a = {};
        if (r && n) {
            let r = e5(e, n);
            if (r.length) {
                (a.exception = { values: [{ value: t, stacktrace: { frames: r } }] });
            }
            (0, w.addExceptionMechanism)(a, { synthetic: true });
        }
        if ((0, er.isParameterizedString)(t)) {
            let { __sentry_template_string__: e, __sentry_template_values__: n } = t;
            a.logentry = { message: e, params: n };
            return a;
        }
        a.message = t;
        return a;
    }
    e.s(["eventFromException", 0, e7, "eventFromMessage", 0, e8, "eventFromUnknownInput", 0, te, "exceptionFromError", 0, e4], 75425);
    let tn = h.GLOBAL_OBJ;
    function tr() {
        try {
            return tn.document.location.href;
        }
        catch {
            return "";
        }
    }
    function ta(e, t = 5) {
        if (!tn.HTMLElement)
            return null;
        let n = e;
        for (let e = 0; e < t && n; e++) {
            if (n instanceof HTMLElement) {
                if (n.dataset.sentryComponent)
                    return n.dataset.sentryComponent;
                if (n.dataset.sentryElement)
                    return n.dataset.sentryElement;
            }
            n = n.parentNode;
        }
        return null;
    }
    e.s(["getComponentName", 0, ta, "getLocationHref", 0, tr], 736407);
    let ti = h.GLOBAL_OBJ;
    let to = 0;
    function ts() { return to > 0; }
    function tl(e, t = {}) {
        if ("function" != typeof e)
            return e;
        try {
            if (Object.prototype.hasOwnProperty.call(e, "__sentry_wrapped__")) {
                let t = e.__sentry_wrapped__;
                if ("function" == typeof t)
                    return t;
                return e;
            }
            if ((0, D.getOriginalFunction)(e))
                return e;
        }
        catch {
            return e;
        }
        let n = function (...n) {
            h.GLOBAL_OBJ._sentryWrappedDepth = (h.GLOBAL_OBJ._sentryWrappedDepth || 0) + 1;
            try {
                let r = n.map(e => tl(e, t));
                return e.apply(this, r);
            }
            catch (e) {
                throw to++, setTimeout(() => { to--; }), (0, S.withScope)(r => { r.addEventProcessor(e => (t.mechanism && ((0, w.addExceptionTypeValue)(e, undefined, undefined), (0, w.addExceptionMechanism)(e, t.mechanism)), e.extra = { ...e.extra, arguments: n }, e)); (0, E.captureException)(e); }), e;
            }
            finally {
                h.GLOBAL_OBJ._sentryWrappedDepth = (h.GLOBAL_OBJ._sentryWrappedDepth || 0) - 1;
            }
        };
        try {
            for (let t in e)
                Object.prototype.hasOwnProperty.call(e, t) && (n[t] = e[t]);
        }
        catch { }
        (0, D.markFunctionWrapped)(n, e);
        (0, D.addNonEnumerableProperty)(e, "__sentry_wrapped__", n);
        try {
            if (Object.getOwnPropertyDescriptor(n, "name").configurable) {
                Object.defineProperty(n, "name", { get: () => e.name });
            }
        }
        catch { }
        return n;
    }
    function tu() { let e = tr(); let { referrer: t } = ti.document || {}; let { userAgent: n } = ti.navigator || {}; return { url: e, headers: { ...t && { Referer: t }, ...n && { "User-Agent": n } } }; }
    e.s(["WINDOW", 0, ti, "getHttpRequestData", 0, tu, "shouldIgnoreOnError", 0, ts, "wrap", 0, tl], 296848);
    class tc extends eW {
        constructor(e) {
            const t = function (e) { return { release: "string" == typeof __SENTRY_RELEASE__ ? __SENTRY_RELEASE__ : ti.SENTRY_RELEASE?.id, sendClientReports: true, parentSpanIsAlwaysRootSpan: true, ...e }; }(e);
            T(t, "browser", ["browser"], ti.SENTRY_SDK_SOURCE || (0, e0.getSDKSource)());
            super(t);
            const { userInfo: n } = this.getDataCollectionOptions();
            if (t._metadata?.sdk) {
                (t._metadata.sdk.settings = { infer_ip: n ? "auto" : "never", ...t._metadata.sdk.settings });
            }
            const { sendClientReports: r } = this._options;
            if (ti.document) {
                ti.document.addEventListener("visibilitychange", () => {
                    if ("hidden" === ti.document.visibilityState) {
                        (r && this._flushOutcomes(), queueMicrotask(() => { this.flush(); }));
                    }
                });
            }
            if (n) {
                this.on("beforeSendSession", e1);
            }
        }
        eventFromException(e, t) { return e7(this._options.stackParser, e, t, this._options.attachStacktrace); }
        eventFromMessage(e, t = "info", n) { return e8(this._options.stackParser, e, t, n, this._options.attachStacktrace); }
        _prepareEvent(e, t, n, r) { e.platform = e.platform || "javascript"; return super._prepareEvent(e, t, n, r); }
    }
    e.s(["BrowserClient", 0, tc], 744991);
    let tp = {};
    let td = {};
    function tf(e, t) {
        tp[e] = tp[e] || [];
        tp[e].push(t);
        return () => {
            let n = tp[e];
            if (n) {
                let e = n.indexOf(t);
                if (-1 !== e) {
                    n.splice(e, 1);
                }
            }
        };
    }
    function tg(e, t) {
        if (!td[e]) {
            td[e] = true;
            try {
                t();
            }
            catch (t) {
                if (v.DEBUG_BUILD) {
                    m.debug.error(`Error while instrumenting ${e}`, t);
                }
            }
        }
    }
    function tm(e, t) {
        let n = e && tp[e];
        if (n)
            for (let r of n)
                try {
                    r(t);
                }
                catch (t) {
                    if (v.DEBUG_BUILD) {
                        m.debug.error(`Error while triggering instrumentation handler.
Type: ${e}
Name: ${(0, q.getFunctionName)(r)}
Error:`, t);
                    }
                }
    }
    let th = new Set([]);
    function t_(e) { let t = "console"; let n = tf(t, e); tg(t, tE); return n; }
    let tT = new Set;
    function tE() {
        if ("console" in h.GLOBAL_OBJ) {
            m.CONSOLE_LEVELS.forEach(function (e) {
                if (!tT.has(e) && e in h.GLOBAL_OBJ.console) {
                    (tT.add(e), (0, D.fill)(h.GLOBAL_OBJ.console, e, function (t) {
                        m.originalConsoleMethods[e] = t;
                        return function (...t) {
                            let n = t[0];
                            let r = m.originalConsoleMethods[e];
                            let a = th.size && "string" == typeof n && (0, C.stringMatchesSomePattern)(n, th);
                            a || tm("console", { args: t, level: e });
                            if ((!a || v.DEBUG_BUILD && m.debug.isEnabled())) {
                                r?.apply(h.GLOBAL_OBJ.console, t);
                            }
                        };
                    }));
                }
            });
        }
    }
    e.s(["addConsoleInstrumentationHandler", 0, t_], 638379);
    let tS = h.GLOBAL_OBJ;
    function tv() { return "history" in tS && !!tS.history; }
    function ty(e) { return e && /^function\s+\w+\(\)\s+\{\s+\[native code\]\s+\}$/.test(e.toString()); }
    function tb() {
        if ("string" == typeof EdgeRuntime)
            return true;
        if (!function () {
            if (!("fetch" in tS))
                return false;
            try {
                new Headers;
                new Request("data:,");
                new Response;
                return true;
            }
            catch {
                return false;
            }
        }())
            return false;
        if (ty(tS.fetch))
            return true;
        let e = false;
        let t = tS.document;
        if (t && "function" == typeof t.createElement)
            try {
                let n = t.createElement("iframe");
                n.hidden = true;
                t.head.appendChild(n);
                if (n.contentWindow?.fetch) {
                    (e = ty(n.contentWindow.fetch));
                }
                t.head.removeChild(n);
            }
            catch (e) {
                if (v.DEBUG_BUILD) {
                    m.debug.warn("Could not create sandbox iframe for pure fetch check, bailing to window.fetch: ", e);
                }
            }
        return e;
    }
    function tI(e, t) { let n = "fetch"; let r = tf(n, e); tg(n, () => tR(undefined, t)); return r; }
    function tN(e) { let t = "fetch-body-resolved"; let n = tf(t, e); tg(t, () => tR(tO)); return n; }
    function tR(e, t = false) {
        if ((!t || tb())) {
            (0, D.fill)(h.GLOBAL_OBJ, "fetch", function (t) {
                return function (...n) {
                    let r = Error();
                    let { method: a, url: i } = function (e) {
                        if (0 === e.length)
                            return { method: "GET", url: "" };
                        if (2 === e.length) {
                            let [t, n] = e;
                            return { url: tC(t), method: tw(n, "method") ? String(n.method).toUpperCase() : (0, er.isRequest)(t) && tw(t, "method") ? String(t.method).toUpperCase() : "GET" };
                        }
                        let t = e[0];
                        return { url: tC(t), method: tw(t, "method") ? String(t.method).toUpperCase() : "GET" };
                    }(n);
                    let o = { args: n, fetchData: { method: a, url: i }, startTimestamp: 1e3 * (0, eo.timestampInSeconds)(), virtualError: r, headers: function (e) {
                            let [t, n] = e;
                            try {
                                if ("object" == typeof n && null !== n && "headers" in n && n.headers)
                                    return new Headers(n.headers);
                                if ((0, er.isRequest)(t))
                                    return new Headers(t.headers);
                            }
                            catch { }
                        }(n) };
                    e || tm("fetch", { ...o });
                    return t.apply(h.GLOBAL_OBJ, n).then(async (t) => (e ? e(t) : tm("fetch", { ...o, endTimestamp: 1e3 * (0, eo.timestampInSeconds)(), response: t }), t), e => {
                        tm("fetch", { ...o, endTimestamp: 1e3 * (0, eo.timestampInSeconds)(), error: e });
                        if ((0, er.isError)(e) && undefined === e.stack) {
                            (e.stack = r.stack, (0, D.addNonEnumerableProperty)(e, "framesToPop", 1));
                        }
                        let t = (0, S.getClient)();
                        let n = t?.getOptions().enhanceFetchErrorMessages ?? "always";
                        if (false !== n && e instanceof TypeError && ("Failed to fetch" === e.message || "Load failed" === e.message || "NetworkError when attempting to fetch resource." === e.message))
                            try {
                                let t = new URL(o.fetchData.url).host;
                                "always" === n ? e.message = `${e.message} (${t})` : (0, D.addNonEnumerableProperty)(e, "__sentry_fetch_url_host__", t);
                            }
                            catch { }
                        throw e;
                    });
                };
            });
        }
    }
    async function tA(e, t) {
        if (e?.body) {
            let n = e.body;
            let r = n.getReader();
            let a = setTimeout(() => { n.cancel().then(null, () => { }); }, 9e4);
            let i = true;
            for (; i;) {
                let e;
                try {
                    e = setTimeout(() => { n.cancel().then(null, () => { }); }, 5e3);
                    let { done: a } = await r.read();
                    clearTimeout(e);
                    if (a) {
                        (t(), i = false);
                    }
                }
                catch {
                    i = false;
                }
                finally {
                    clearTimeout(e);
                }
            }
            clearTimeout(a);
            r.releaseLock();
            n.cancel().then(null, () => { });
        }
    }
    function tO(e) {
        let t;
        try {
            t = e.clone();
        }
        catch {
            return;
        }
        tA(t, () => { tm("fetch-body-resolved", { endTimestamp: 1e3 * (0, eo.timestampInSeconds)(), response: e }); });
    }
    function tw(e, t) { return (0, er.isObjectLike)(e) && !!e[t]; }
    function tC(e) { return "string" == typeof e ? e : e ? tw(e, "url") ? e.url : e.toString ? e.toString() : "" : ""; }
    function tU(e) { return "warn" === e ? "warning" : ["fatal", "error", "warning", "log", "info", "debug"].includes(e) ? e : "log"; }
    e.s(["isNativeFunction", 0, ty, "supportsHistory", 0, tv, "supportsNativeFetch", 0, tb, "supportsReportingObserver", 0, function () { return "ReportingObserver" in tS; }], 596740);
    e.s(["addFetchEndInstrumentationHandler", 0, tN, "addFetchInstrumentationHandler", 0, tI], 391127);
    e.s(["severityLevelFromString", 0, tU], 511892);
    var tL = e.i(309919);
    function tB(e) {
        if (undefined !== e)
            return e >= 400 && e < 500 ? "warning" : e >= 500 ? "error" : undefined;
    }
    let tx = "graphql.document";
    let tP = "http.url";
    let tD = "sentry.sdk.name";
    let tk = "sentry.sdk.version";
    let tM = "sentry.segment.id";
    let t$ = "sentry.segment.name";
    let tF = "sentry.trace_lifecycle";
    let tG = "sentry.transaction";
    let tq = "url.full";
    let tj = "url.path";
    let tY = "url.template";
    function tH(e) { return "isRelative" in e; }
    function tW(e, t) {
        let n = 0 >= e.indexOf("://") && 0 !== e.indexOf("//");
        let r = t ?? (n ? "thismessage:/" : undefined);
        try {
            if ("canParse" in URL && !URL.canParse(e, r))
                return;
            let t = new URL(e, r);
            if (n)
                return { isRelative: n, pathname: t.pathname, search: t.search, hash: t.hash };
            return t;
        }
        catch { }
    }
    function tJ(e) {
        if (tH(e))
            return e.pathname;
        let t = new URL(e);
        t.search = "";
        t.hash = "";
        ["80", "443"].includes(t.port) && (t.port = "");
        t.password && (t.password = "%filtered%");
        t.username && (t.username = "%filtered%");
        return t.toString();
    }
    function tz(e) {
        if (!e)
            return {};
        let t = e.match(/^(([^:/?#]+):)?(\/\/([^/?#]*))?([^?#]*)(\?([^#]*))?(#(.*))?$/);
        if (!t)
            return {};
        let n = t[6] || "";
        let r = t[8] || "";
        return { host: t[4], path: t[5], protocol: t[2], search: n, hash: r, relative: t[5] + n + r };
    }
    function tV(e) { return e.split(/[?#]/, 1)[0]; }
    function tK(e, t = true) {
        if (e.startsWith("data:")) {
            let n = e.match(/^data:([^;,]+)/);
            let r = n ? n[1] : "text/plain";
            let a = e.includes(";base64,");
            let i = e.indexOf(",");
            let o = "";
            if (t && -1 !== i) {
                let t = e.slice(i + 1);
                o = t.length > 10 ? `${t.slice(0, 10)}... [truncated]` : t;
            }
            return `data:${r}${a ? ",base64" : ""}${o ? `,${o}` : ""}`;
        }
        return e;
    }
    e.s(["GRAPHQL_DOCUMENT", 0, tx, "HTTP_URL", 0, tP, "PARAMS_KEY_BASE", 0, "params", "SENTRY_SDK_NAME", 0, tD, "SENTRY_SDK_VERSION", 0, tk, "SENTRY_SEGMENT_ID", 0, tM, "SENTRY_SEGMENT_NAME", 0, t$, "SENTRY_TRACE_LIFECYCLE", 0, tF, "SENTRY_TRANSACTION", 0, tG, "URL_FULL", 0, tq, "URL_PATH", 0, tj, "URL_PATH_PARAMETER_KEY_BASE", 0, "url.path.parameter", "URL_TEMPLATE", 0, tY], 594401);
    e.s(["getSanitizedUrlStringFromUrlObject", 0, tJ, "isURLObjectRelative", 0, tH, "parseStringToURLObject", 0, tW, "parseUrl", 0, tz, "stripDataUrlContent", 0, tK, "stripUrlQueryAndFragment", 0, tV], 21395);
    let tX = h.GLOBAL_OBJ;
    function tQ(e) { tf("dom", e); tg("dom", tZ); }
    function tZ() {
        if (!tX.document)
            return;
        let e = tm.bind(null, "dom");
        let t = t0(e, true);
        tX.document.addEventListener("click", t, false);
        tX.document.addEventListener("keypress", t, false);
        ["EventTarget", "Node"].forEach(t => {
            let n = tX[t]?.prototype;
            if (n?.hasOwnProperty?.("addEventListener")) {
                ((0, D.fill)(n, "addEventListener", function (t) {
                    return function (n, r, a) {
                        if ("click" === n || "keypress" == n)
                            try {
                                let r = this.__sentry_instrumentation_handlers__ = this.__sentry_instrumentation_handlers__ || {};
                                let i = r[n] = r[n] || { refCount: 0 };
                                if (!i.handler) {
                                    let r = t0(e);
                                    i.handler = r;
                                    t.call(this, n, r, a);
                                }
                                i.refCount++;
                            }
                            catch { }
                        return t.call(this, n, r, a);
                    };
                }), (0, D.fill)(n, "removeEventListener", function (e) {
                    return function (t, n, r) {
                        if ("click" === t || "keypress" == t)
                            try {
                                let n = this.__sentry_instrumentation_handlers__ || {};
                                let a = n[t];
                                if (a) {
                                    (a.refCount--, a.refCount <= 0 && (e.call(this, t, a.handler, r), a.handler = undefined, delete n[t]), 0 === Object.keys(n).length && delete this.__sentry_instrumentation_handlers__);
                                }
                            }
                            catch { }
                        return e.call(this, t, n, r);
                    };
                }));
            }
        });
    }
    function t0(e, a = false) {
        return i => {
            var o;
            if (!i || i._sentryCaptured)
                return;
            let s = function (e) {
                try {
                    return e.target;
                }
                catch {
                    return null;
                }
            }(i);
            if (o = i.type, "keypress" === o && (!s?.tagName || "INPUT" !== s.tagName && "TEXTAREA" !== s.tagName && !s.isContentEditable && 1))
                return;
            (0, D.addNonEnumerableProperty)(i, "_sentryCaptured", true);
            if (s && !s._sentryId) {
                (0, D.addNonEnumerableProperty)(s, "_sentryId", (0, w.uuid4)());
            }
            let l = "keypress" === i.type ? "input" : i.type;
            if (!function (e) {
                if (e.type !== n)
                    return false;
                try {
                    if (!e.target || e.target._sentryId !== r)
                        return false;
                }
                catch { }
                return true;
            }(i)) {
                (e({ event: i, name: l, global: a }), n = i.type, r = s ? s._sentryId : undefined);
            }
            clearTimeout(t);
            t = tX.setTimeout(() => { r = undefined; n = undefined; }, 1e3);
        };
    }
    e.s(["addClickKeypressInstrumentationHandler", 0, tQ], 294302);
    let t1 = "__sentry_xhr_v3__";
    function t2(e) { tf("xhr", e); tg("xhr", t4); }
    function t4() {
        if (!tX.XMLHttpRequest)
            return;
        let e = XMLHttpRequest.prototype;
        e.open = new Proxy(e.open, { apply(e, t, n) {
                let r = Error();
                let a = 1e3 * (0, eo.timestampInSeconds)();
                let i = (0, er.isString)(n[0]) ? n[0].toUpperCase() : undefined;
                let o = function (e) {
                    if ((0, er.isString)(e))
                        return e;
                    try {
                        return e.toString();
                    }
                    catch { }
                }(n[1]);
                if (!i || !o)
                    return e.apply(t, n);
                t[t1] = { method: i, url: o, request_headers: {} };
                if ("POST" === i && o.match(/sentry_key/)) {
                    (t.__sentry_own_request__ = true);
                }
                let s = () => {
                    let e = t[t1];
                    if (e && 4 === t.readyState) {
                        try {
                            e.status_code = t.status;
                        }
                        catch { }
                        tm("xhr", { endTimestamp: 1e3 * (0, eo.timestampInSeconds)(), startTimestamp: a, xhr: t, virtualError: r });
                        t.removeEventListener("readystatechange", s);
                    }
                };
                "onreadystatechange" in t && "function" == typeof t.onreadystatechange ? t.onreadystatechange = new Proxy(t.onreadystatechange, { apply: (e, t, n) => (s(), e.apply(t, n)) }) : t.addEventListener("readystatechange", s);
                t.setRequestHeader = new Proxy(t.setRequestHeader, { apply(e, t, n) { let [r, a] = n; let i = t[t1]; i && (0, er.isString)(r) && (0, er.isString)(a) && (i.request_headers[r.toLowerCase()] = a); return e.apply(t, n); } });
                return e.apply(t, n);
            } });
        e.send = new Proxy(e.send, { apply(e, t, n) { let r = t[t1]; r && (undefined !== n[0] && (r.body = n[0]), tm("xhr", { startTimestamp: 1e3 * (0, eo.timestampInSeconds)(), xhr: t })); return e.apply(t, n); } });
    }
    function t3(e) { let t = "history"; tf(t, e); tg(t, t5); }
    function t5() {
        function e(e) {
            return function (...t) {
                let n = t.length > 2 ? t[2] : undefined;
                if (n) {
                    let r = a;
                    let i = function (e) {
                        try {
                            return new URL(e, tX.location.origin).toString();
                        }
                        catch {
                            return e;
                        }
                    }(String(n));
                    if (a = i, r === i)
                        return e.apply(this, t);
                    tm("history", { from: r, to: i });
                }
                return e.apply(this, t);
            };
        }
        tX.addEventListener("popstate", () => { let e = tX.location.href; let t = a; a = e; t === e || tm("history", { from: t, to: e }); });
        if (tv()) {
            ((0, D.fill)(tX.history, "pushState", e), (0, D.fill)(tX.history, "replaceState", e));
        }
    }
    e.s(["SENTRY_XHR_DATA_KEY", 0, t1, "addXhrInstrumentationHandler", 0, t2], 439722);
    e.s(["addHistoryInstrumentationHandler", 0, t3], 772977);
    let t6 = {};
    try {
        if ("u" > typeof Node) {
            (t6.parentNode = Object.getOwnPropertyDescriptor(Node.prototype, "parentNode").get);
        }
        if ("u" > typeof Element) {
            (t6.tagName = Object.getOwnPropertyDescriptor(Element.prototype, "tagName").get, t6.id = Object.getOwnPropertyDescriptor(Element.prototype, "id").get, t6.className = Object.getOwnPropertyDescriptor(Element.prototype, "className").get, t6.getAttribute = Element.prototype.getAttribute);
        }
        if ("u" > typeof HTMLElement) {
            (t6.dataset = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "dataset").get);
        }
    }
    catch { }
    function t9(e, t, n) {
        let r = t6[t];
        if (r)
            try {
                return r.call(e, n);
            }
            catch { }
        let a = e[t];
        return "function" == typeof a ? a.call(e, n) : a;
    }
    function t7(e, t = {}) {
        if (!e)
            return "<unknown>";
        try {
            let n;
            let r = e;
            let a = [];
            let i = 0;
            let o = 0;
            let s = Array.isArray(t) ? t : t.keyAttrs;
            let l = !Array.isArray(t) && t.maxStringLength || 80;
            for (; r && i++ < 5 && (n = function (e, t) {
                let n = [];
                let r = t9(e, "tagName");
                if (!r)
                    return "";
                if ("u" > typeof HTMLElement && e instanceof HTMLElement) {
                    let t = t9(e, "dataset");
                    if (t) {
                        if (t.sentryComponent)
                            return t.sentryComponent;
                        if (t.sentryElement)
                            return t.sentryElement;
                    }
                }
                n.push(r.toLowerCase());
                let a = t?.length ? t.filter(t => t9(e, "getAttribute", t)).map(t => [t, t9(e, "getAttribute", t)]) : null;
                if (a?.length)
                    a.forEach(e => { n.push(`[${e[0]}="${e[1]}"]`); });
                else {
                    let t = t9(e, "id");
                    if (t) {
                        n.push(`#${t}`);
                    }
                    let r = t9(e, "className");
                    if (r && (0, er.isString)(r))
                        for (let e of r.split(/\s+/))
                            n.push(`.${e}`);
                }
                for (let t of ["aria-label", "type", "name", "title", "alt"]) {
                    let r = t9(e, "getAttribute", t);
                    if (r) {
                        n.push(`[${t}="${r}"]`);
                    }
                }
                return n.join("");
            }(r, s), "html" !== n && (!(i > 1) || !(o + 3 * a.length + n.length >= l)));)
                a.push(n), o += n.length, r = t9(r, "parentNode");
            return a.reverse().join(" > ");
        }
        catch {
            return "<unknown>";
        }
    }
    e.s(["htmlTreeAsString", 0, t7], 366695);
    let t8 = "u" < typeof __SENTRY_DEBUG__ || __SENTRY_DEBUG__;
    e.s(["DEBUG_BUILD", 0, t8], 715291);
    let ne = A((e = {}) => {
        let t = { console: true, dom: true, fetch: true, history: true, sentry: true, xhr: true, ...e };
        return { name: "Breadcrumbs", setup(e) {
                var n;
                var r;
                var a;
                var i;
                var o;
                var s;
                var l;
                if (t.console) {
                    t_((n = e, function (e) {
                        if ((0, S.getClient)() !== n)
                            return;
                        let t = { category: "console", data: { arguments: e.args, logger: "console" }, level: tU(e.level), message: (0, C.safeJoin)(e.args, " ") };
                        if ("assert" === e.level)
                            if (false !== e.args[0])
                                return;
                            else
                                t.message = `Assertion failed: ${(0, C.safeJoin)(e.args.slice(1), " ") || "console.assert"}`, t.data.arguments = e.args.slice(1);
                        (0, tL.addBreadcrumb)(t, { input: e.args, level: e.level });
                    }));
                }
                if (t.dom) {
                    tQ((r = e, a = t.dom, function (e) {
                        let t;
                        let n;
                        if ((0, S.getClient)() !== r)
                            return;
                        let i = "object" == typeof a ? a.serializeAttribute : undefined;
                        let o = "object" == typeof a && "number" == typeof a.maxStringLength ? a.maxStringLength : undefined;
                        if (o && o > 1024) {
                            (t8 && m.debug.warn(`\`dom.maxStringLength\` cannot exceed 1024, but a value of ${o} was configured. Sentry will use 1024 instead.`), o = 1024);
                        }
                        if ("string" == typeof i) {
                            (i = [i]);
                        }
                        try {
                            var s;
                            let r = e.event;
                            let a = (s = r) && s.target ? r.target : r;
                            t = t7(a, { keyAttrs: i, maxStringLength: o });
                            n = ta(a);
                        }
                        catch {
                            t = "<unknown>";
                        }
                        if (0 === t.length)
                            return;
                        let l = { category: `ui.${e.name}`, message: t };
                        if (n) {
                            (l.data = { "ui.component_name": n });
                        }
                        (0, tL.addBreadcrumb)(l, { event: e.event, name: e.name, global: e.global });
                    }));
                }
                if (t.xhr) {
                    t2((i = e, function (e) {
                        if ((0, S.getClient)() !== i)
                            return;
                        let { startTimestamp: t, endTimestamp: n } = e;
                        let r = e.xhr[t1];
                        if (!t || !n || !r)
                            return;
                        let { method: a, url: o, status_code: s, body: l } = r;
                        let u = { xhr: e.xhr, input: l, startTimestamp: t, endTimestamp: n };
                        let c = { category: "xhr", data: { method: a, url: o, status_code: s }, type: "http", level: tB(s) };
                        i.emit("beforeOutgoingRequestBreadcrumb", c, u);
                        (0, tL.addBreadcrumb)(c, u);
                    }));
                }
                if (t.fetch) {
                    tI((o = e, function (e) {
                        if ((0, S.getClient)() !== o)
                            return;
                        let { startTimestamp: t, endTimestamp: n } = e;
                        if (n && (!e.fetchData.url.match(/sentry_key/) || "POST" !== e.fetchData.method))
                            if (e.error) {
                                let r = { data: e.error, input: e.args, startTimestamp: t, endTimestamp: n };
                                let a = { category: "fetch", data: e.fetchData, level: "error", type: "http" };
                                o.emit("beforeOutgoingRequestBreadcrumb", a, r);
                                (0, tL.addBreadcrumb)(a, r);
                            }
                            else {
                                let r = e.response;
                                let a = { ...e.fetchData, status_code: r?.status };
                                let i = { input: e.args, response: r, startTimestamp: t, endTimestamp: n };
                                let s = { category: "fetch", data: a, type: "http", level: tB(a.status_code) };
                                o.emit("beforeOutgoingRequestBreadcrumb", s, i);
                                (0, tL.addBreadcrumb)(s, i);
                            }
                    }));
                }
                if (t.history) {
                    t3((s = e, function (e) {
                        if ((0, S.getClient)() !== s)
                            return;
                        let t = e.from;
                        let n = e.to;
                        let r = tz(ti.location.href);
                        let a = t ? tz(t) : undefined;
                        let i = tz(n);
                        a?.path || (a = r);
                        if (r.protocol === i.protocol && r.host === i.host) {
                            (n = i.relative);
                        }
                        if (r.protocol === a.protocol && r.host === a.host) {
                            (t = a.relative);
                        }
                        (0, tL.addBreadcrumb)({ category: "navigation", data: { from: t, to: n } });
                    }));
                }
                if (t.sentry) {
                    e.on("beforeSendEvent", (l = e, function (e) {
                        if ((0, S.getClient)() === l) {
                            (0, tL.addBreadcrumb)({ category: `sentry.${"transaction" === e.type ? "transaction" : "event"}`, event_id: e.event_id, level: e.level, message: (0, w.getEventDescription)(e) }, { event: e });
                        }
                    }));
                }
            } };
    });
    e.s(["breadcrumbsIntegration", 0, ne], 345817);
    let nt = "EventTarget,Window,Node,ApplicationCache,AudioTrackList,BroadcastChannel,ChannelMergerNode,CryptoOperation,EventSource,FileReader,HTMLUnknownElement,IDBDatabase,IDBRequest,IDBTransaction,KeyOperation,MediaController,MessagePort,ModalWindow,Notification,SVGElementInstance,Screen,SharedWorker,TextTrack,TextTrackCue,TextTrackList,WebSocket,WebSocketWorker,Worker,XMLHttpRequest,XMLHttpRequestEventTarget,XMLHttpRequestUpload".split(",");
    let nn = A((e = {}) => {
        let t = { XMLHttpRequest: true, eventTarget: true, requestAnimationFrame: true, setInterval: true, setTimeout: true, unregisterOriginalCallbacks: false, ...e };
        return { name: "BrowserApiErrors", setupOnce() {
                if (t.setTimeout) {
                    (0, D.fill)(ti, "setTimeout", nr);
                }
                if (t.setInterval) {
                    (0, D.fill)(ti, "setInterval", nr);
                }
                if (t.requestAnimationFrame) {
                    (0, D.fill)(ti, "requestAnimationFrame", na);
                }
                if (t.XMLHttpRequest && "XMLHttpRequest" in ti) {
                    (0, D.fill)(XMLHttpRequest.prototype, "send", ni);
                }
                let e = t.eventTarget;
                if (e) {
                    (Array.isArray(e) ? e : nt).forEach(e => {
                        var n;
                        var r;
                        let a;
                        n = e;
                        r = t;
                        a = ti[n]?.prototype;
                        return void (a?.hasOwnProperty?.("addEventListener") && ((0, D.fill)(a, "addEventListener", function (e) {
                            return function (t, a, i) {
                                var o;
                                var s;
                                var l;
                                var u;
                                try {
                                    o = a;
                                    if ("function" == typeof o.handleEvent) {
                                        (a.handleEvent = tl(a.handleEvent, { mechanism: { data: { handler: (0, q.getFunctionName)(a), target: n }, handled: false, type: "auto.browser.browserapierrors.handleEvent" } }));
                                    }
                                }
                                catch { }
                                r.unregisterOriginalCallbacks && (s = this, l = t, u = a, s && "object" == typeof s && "removeEventListener" in s && "function" == typeof s.removeEventListener && s.removeEventListener(l, u));
                                return e.apply(this, [t, tl(a, { mechanism: { data: { handler: (0, q.getFunctionName)(a), target: n }, handled: false, type: "auto.browser.browserapierrors.addEventListener" } }), i]);
                            };
                        }), (0, D.fill)(a, "removeEventListener", function (e) {
                            return function (t, n, r) {
                                try {
                                    if (Object.prototype.hasOwnProperty.call(n, "__sentry_wrapped__")) {
                                        let a = n.__sentry_wrapped__;
                                        if (a) {
                                            e.call(this, t, a, r);
                                        }
                                    }
                                }
                                catch { }
                                return e.call(this, t, n, r);
                            };
                        })));
                    });
                }
            } };
    });
    function nr(e) { return function (...t) { let n = t[0]; t[0] = tl(n, { mechanism: { handled: false, type: `auto.browser.browserapierrors.${(0, q.getFunctionName)(e)}` } }); return e.apply(this, t); }; }
    function na(e) { return function (t) { return e.apply(this, [tl(t, { mechanism: { data: { handler: (0, q.getFunctionName)(e) }, handled: false, type: "auto.browser.browserapierrors.requestAnimationFrame" } })]); }; }
    function ni(e) {
        return function (...t) {
            let n = this;
            ["onload", "onerror", "onprogress", "onreadystatechange"].forEach(e => {
                if (e in n && "function" == typeof n[e]) {
                    (0, D.fill)(n, e, function (t) { let n = { mechanism: { data: { handler: (0, q.getFunctionName)(t) }, handled: false, type: `auto.browser.browserapierrors.xhr.${e}` } }; let r = (0, D.getOriginalFunction)(t); r && (n.mechanism.data.handler = (0, q.getFunctionName)(r)); return tl(t, n); });
                }
            });
            return e.apply(this, t);
        };
    }
    function no(e, t, n) {
        if (tX.document) {
            tX.addEventListener(e, t, n);
        }
    }
    function ns(e, t, n) {
        if (tX.document) {
            tX.removeEventListener(e, t, n);
        }
    }
    e.s(["browserApiErrorsIntegration", 0, nn], 805781);
    let nl = e => { let t = false; return () => { t || (e(), t = true); }; };
    let nu = e => { let t = tX.requestIdleCallback || tX.setTimeout; tX.document?.visibilityState === "hidden" ? e() : (no("visibilitychange", e = nl(e), { once: true, capture: true }), no("pagehide", e, { once: true, capture: true }), t(() => { e(); ns("visibilitychange", e, { capture: true }); ns("pagehide", e, { capture: true }); })); };
    let nc = A((e = {}) => {
        let t = e.lifecycle ?? "route";
        return { name: "BrowserSession", setupOnce() {
                if (undefined === ti.document) {
                    if (t8) {
                        m.debug.warn("Using the `browserSessionIntegration` in non-browser environments is not supported.");
                    }
                    return;
                }
                (0, E.startSession)({ ignoreDuration: true });
                let e = false;
                nu(() => { e || ((0, E.captureSession)(), e = true); });
                let n = (0, S.getIsolationScope)();
                let r = n.getUser();
                n.addScopeListener(t => {
                    let n = t.getUser();
                    if ((r?.id !== n?.id || r?.ip_address !== n?.ip_address)) {
                        (r = n, e && (0, E.captureSession)());
                    }
                });
                if ("route" === t) {
                    t3(({ from: t, to: n }) => {
                        if (t !== n) {
                            ((0, E.startSession)({ ignoreDuration: true }), (0, E.captureSession)(), e = true);
                        }
                    });
                }
            } };
    });
    e.s(["browserSessionIntegration", 0, nc], 861647);
    var np = e.i(446291);
    function nd(e, t) { let n = e.attributes ?? (e.attributes = {}); Object.entries(t).forEach(([e, t]) => { null == t || e in n || (n[e] = t); }); }
    e.s(["captureSpan", 0, function (e, t) {
            var n;
            var r;
            let a;
            let i;
            let o = (0, F.spanToStreamedSpanJSON)(e);
            let s = (0, F.INTERNAL_getSegmentSpan)(e);
            let l = (0, F.spanToStreamedSpanJSON)(s);
            let { isolationScope: u, scope: c } = (0, np.getCapturedScopesOnSpan)(e);
            let p = (0, ea.getCombinedScopeData)(u, c);
            !function (e, t, n, r) { let a = n.getSdkMetadata(); let { release: i, environment: o } = n.getOptions(); nd(e, { [tF]: "stream", [t$]: t.name, [tM]: t.span_id, [tD]: a?.sdk?.name, [tk]: a?.sdk?.version, [$.SEMANTIC_ATTRIBUTE_SENTRY_RELEASE]: i, [$.SEMANTIC_ATTRIBUTE_SENTRY_ENVIRONMENT]: o || Z.DEFAULT_ENVIRONMENT, [$.SEMANTIC_ATTRIBUTE_USER_ID]: r.user?.id, [$.SEMANTIC_ATTRIBUTE_USER_EMAIL]: r.user?.email, [$.SEMANTIC_ATTRIBUTE_USER_IP_ADDRESS]: r.user?.ip_address, [$.SEMANTIC_ATTRIBUTE_USER_USERNAME]: r.user?.username, ...r.attributes }); }(o, l, t, p);
            let d = e.kind;
            t.emit("preprocessSpan", o, { spanKind: d });
            if (o.is_segment) {
                (nd(o, function (e) {
                    let t = {};
                    let { response: n, profile: r, cloud_resource: a, culture: i, state: o } = e;
                    if (n && (null != n.status_code && (t["http.response.status_code"] = n.status_code), null != n.body_size && (t["http.response.body.size"] = n.body_size)), r && (r.profile_id && (t["sentry.profile_id"] = r.profile_id), r.profiler_id && (t["sentry.profiler_id"] = r.profiler_id)), a)
                        for (let [e, n] of Object.entries(a))
                            null != n && (t[e] = n);
                    if (i) {
                        (i.locale && (t["culture.locale"] = i.locale), i.timezone && (t["culture.timezone"] = i.timezone));
                    }
                    if (o?.state && "string" == typeof o.state.type) {
                        (t["state.type"] = o.state.type);
                    }
                    let s = e.angular;
                    if (s) {
                        let e = s.version;
                        if (("string" == typeof e || "number" == typeof e)) {
                            (t["angular.version"] = e);
                        }
                    }
                    let l = e.react;
                    if (l) {
                        let e = l.version;
                        if (("string" == typeof e || "number" == typeof e)) {
                            (t["react.version"] = e);
                        }
                    }
                    return t;
                }(p.contexts)), n = o, (a = t.getIntegrationNames()).length && nd(n, { [$.SEMANTIC_ATTRIBUTE_SENTRY_SDK_INTEGRATIONS]: a }), t.emit("processSegmentSpan", o));
            }
            t.emit("processSpan", o);
            let { beforeSendSpan: f } = t.getOptions();
            let g = f && (0, eS.isStreamedBeforeSendSpanCallback)(f) ? (i = f(r = o)) || ((0, F.showSpanDropWarning)(), r) : o;
            let m = g.attributes?.[$.SEMANTIC_ATTRIBUTE_SENTRY_SOURCE];
            o.is_segment && m && nd(g, { "sentry.segment.name.source": m });
            return { ...(0, F.streamedSpanJsonToSerializedSpan)(g), _segmentSpan: s };
        }, "safeSetSpanJSONAttributes", 0, nd], 620604);
    let nf = A(() => ({ name: "CultureContext", preprocessEvent(e) {
            let t = ng();
            if (t) {
                (e.contexts = { ...e.contexts, culture: { ...t, ...e.contexts?.culture } });
            }
        }, processSegmentSpan(e) {
            let t = ng();
            if (t) {
                nd(e, { "culture.locale": t.locale, "culture.timezone": t.timezone, "culture.calendar": t.calendar });
            }
        } }));
    function ng() {
        try {
            let e = ti.Intl;
            if (!e)
                return;
            let t = e.DateTimeFormat().resolvedOptions();
            return { locale: t.locale, timezone: t.timeZone, calendar: t.calendar };
        }
        catch {
            return;
        }
    }
    e.s(["cultureContextIntegration", 0, nf], 734450);
    let nm = null;
    function nh(e) { let t = "error"; tf(t, e); tg(t, n_); }
    function n_() { nm = h.GLOBAL_OBJ.onerror; h.GLOBAL_OBJ.onerror = function (e, t, n, r, a) { tm("error", { column: r, error: a, line: n, msg: e, url: t }); return !!nm && nm.apply(this, arguments); }; h.GLOBAL_OBJ.onerror.__SENTRY_INSTRUMENTED__ = true; }
    let nT = null;
    function nE(e) { let t = "unhandledrejection"; tf(t, e); tg(t, nS); }
    function nS() { nT = h.GLOBAL_OBJ.onunhandledrejection; h.GLOBAL_OBJ.onunhandledrejection = function (e) { tm("unhandledrejection", e); return !nT || nT.apply(this, arguments); }; h.GLOBAL_OBJ.onunhandledrejection.__SENTRY_INSTRUMENTED__ = true; }
    let nv = A((e = {}) => {
        let t = { onerror: true, onunhandledrejection: true, ...e };
        return { name: "GlobalHandlers", setupOnce() { Error.stackTraceLimit = 50; }, setup(e) {
                var n;
                var r;
                if (t.onerror) {
                    (n = e, nh(e => {
                        var t;
                        var r;
                        var a;
                        var i;
                        let o;
                        let s;
                        let l;
                        let u;
                        let c;
                        let { stackParser: p, attachStacktrace: d } = nN();
                        if ((0, S.getClient)() !== n || ts())
                            return;
                        let { msg: f, url: g, line: m, column: h, error: _ } = e;
                        let T = (t = te(p, _ || f, undefined, d, false), r = g, a = m, i = h, 0 === (c = (u = (l = (s = (o = t.exception = t.exception || {}).values = o.values || [])[0] = s[0] || {}).stacktrace = l.stacktrace || {}).frames = u.frames || []).length && c.push({ colno: i, lineno: a, filename: function (e) {
                                if ((0, er.isString)(e) && 0 !== e.length)
                                    return e.startsWith("data:") ? `<${tK(e, false)}>` : e;
                            }(r) ?? tr(), function: q.UNKNOWN_FUNCTION, in_app: true }), t);
                        T.level = "error";
                        (0, E.captureEvent)(T, { originalException: _, mechanism: { handled: false, type: "auto.browser.global_handlers.onerror" } });
                    }), nI("onerror"));
                }
                if (t.onunhandledrejection) {
                    (r = e, nE(e => {
                        let { stackParser: t, attachStacktrace: n } = nN();
                        if ((0, S.getClient)() !== r || ts())
                            return;
                        let a = ny(e);
                        let i = (0, er.isPrimitive)(a) ? nb(a) : te(t, a, undefined, n, true);
                        i.level = "error";
                        (0, E.captureEvent)(i, { originalException: a, mechanism: { handled: false, type: "auto.browser.global_handlers.onunhandledrejection" } });
                    }), nI("onunhandledrejection"));
                }
            } };
    });
    function ny(e) {
        if ((0, er.isPrimitive)(e))
            return e;
        try {
            if ("reason" in e)
                return e.reason;
            if ("detail" in e && "reason" in e.detail)
                return e.detail.reason;
        }
        catch { }
        return e;
    }
    function nb(e) { return { exception: { values: [{ type: "UnhandledRejection", value: `Non-Error promise rejection captured with value: ${String(e)}` }] } }; }
    function nI(e) {
        if (t8) {
            m.debug.log(`Global Handler attached: ${e}`);
        }
    }
    function nN() { let e = (0, S.getClient)(); return e?.getOptions() || { stackParser: () => [], attachStacktrace: false }; }
    e.s(["_eventFromRejectionWithPrimitive", 0, nb, "_getUnhandledRejectionError", 0, ny, "globalHandlersIntegration", 0, nv], 622647);
    let nR = A(() => ({ name: "HttpContext", preprocessEvent(e) {
            if (!ti.navigator && !ti.location && !ti.document)
                return;
            let t = tu();
            let n = { ...t.headers, ...e.request?.headers };
            e.request = { ...t, ...e.request, headers: n };
        }, processSegmentSpan(e) {
            let t = e.attributes?.[$.SEMANTIC_ATTRIBUTE_SENTRY_OP];
            if (!ti.navigator && !ti.location && !ti.document)
                return;
            let n = tu();
            nd(e, { [tq]: "http.client" !== t ? n.url : undefined, "http.request.header.user_agent": n.headers["User-Agent"], "http.request.header.referer": n.headers.Referer });
        } }));
    function nA(e) { return Array.isArray(e.errors); }
    function nO(e, t, n) { e.mechanism = { handled: true, type: "auto.core.linked_errors", ...nA(n) && { is_exception_group: true }, ...e.mechanism, exception_id: t }; }
    function nw(e, t, n, r) { e.mechanism = { handled: true, ...e.mechanism, type: "chained", source: t, exception_id: n, parent_id: r }; }
    e.s(["httpContextIntegration", 0, nR], 727960);
    let nC = A((e = {}) => {
        let t = e.limit || 5;
        let n = e.key || "cause";
        return { name: "LinkedErrors", preprocessEvent(e, r, a) {
                !function (e, t, n, r, a, i) {
                    if (!a.exception?.values || !i || !(0, er.isInstanceOf)(i.originalException, Error))
                        return;
                    let o = a.exception.values.length > 0 ? a.exception.values[a.exception.values.length - 1] : undefined;
                    if (o) {
                        (a.exception.values = function e(t, n, r, a, i, o, s, l) {
                            if (o.length >= r + 1)
                                return o;
                            let u = [...o];
                            if ((0, er.isInstanceOf)(a[i], Error)) {
                                nO(s, l, a);
                                let o = t(n, a[i]);
                                let c = u.length;
                                nw(o, i, c, l);
                                u = e(t, n, r, a[i], i, [o, ...u], o, c);
                            }
                            nA(a) && a.errors.forEach((o, c) => {
                                if ((0, er.isInstanceOf)(o, Error)) {
                                    nO(s, l, a);
                                    let p = t(n, o);
                                    let d = u.length;
                                    nw(p, `errors[${c}]`, d, l);
                                    u = e(t, n, r, o, i, [p, ...u], p, d);
                                }
                            });
                            return u;
                        }(e, t, r, i.originalException, n, a.exception.values, o, 0));
                    }
                }(e4, a.getOptions().stackParser, n, t, e, r);
            } };
    });
    function nU(e, t, n, r) { let a = { filename: e, function: "<anonymous>" === t ? q.UNKNOWN_FUNCTION : t, in_app: true }; undefined !== n && (a.lineno = n); undefined !== r && (a.colno = r); return a; }
    e.s(["linkedErrorsIntegration", 0, nC], 993582);
    let nL = /^\s*at (\S+?)(?::(\d+))(?::(\d+))\s*$/i;
    let nB = /^\s*at (?:(.+?\)(?: \[.+\])?|.*?) ?\((?:address at )?)?(?:async )?((?:<anonymous>|[-a-z]+:|.*bundle|\/)?.*?)(?::(\d+))?(?::(\d+))?\)?\s*$/i;
    let nx = /\((\S*)(?::(\d+))(?::(\d+))\)/;
    let nP = /at (.+?) ?\(data:(.+?),/;
    let nD = [30, e => {
            let t = e.match(nP);
            if (t)
                return { filename: `<data:${t[2]}>`, function: t[1] };
            let n = nL.exec(e);
            if (n) {
                let [, e, t, r] = n;
                return nU(e, q.UNKNOWN_FUNCTION, +t, +r);
            }
            let r = nB.exec(e);
            if (r) {
                if (r[2]?.indexOf("eval") === 0) {
                    let e = nx.exec(r[2]);
                    if (e) {
                        (r[2] = e[1], r[3] = e[2], r[4] = e[3]);
                    }
                }
                let [e, t] = nz(r[1] || q.UNKNOWN_FUNCTION, r[2]);
                return nU(t, e, r[3] ? +r[3] : undefined, r[4] ? +r[4] : undefined);
            }
        }];
    let nk = /^\s*(.*?)(?:\((.*?)\))?(?:^|@)?((?:[-a-z]+)?:\/.*?|\[native code\]|[^@]*(?:bundle|\d+\.js)|\/[\w\-. /=]+)(?::(\d+))?(?::(\d+))?\s*$/i;
    let nM = /(\S+) line (\d+)(?: > eval line \d+)* > eval/i;
    let n$ = [50, e => {
            let t = nk.exec(e);
            if (t) {
                if (t[3] && t[3].indexOf(" > eval") > -1) {
                    let e = nM.exec(t[3]);
                    if (e) {
                        (t[1] = t[1] || "eval", t[3] = e[1], t[4] = e[2], t[5] = "");
                    }
                }
                let e = t[3];
                let n = t[1] || q.UNKNOWN_FUNCTION;
                [n, e] = nz(n, e);
                return nU(e, n, t[4] ? +t[4] : undefined, t[5] ? +t[5] : undefined);
            }
        }];
    let nF = /^\s*at (?:((?:\[object object\])?.+) )?\(?((?:[-a-z]+):.*?):(\d+)(?::(\d+))?\)?\s*$/i;
    let nG = [40, e => { let t = nF.exec(e); return t ? nU(t[2], t[1] || q.UNKNOWN_FUNCTION, +t[3], t[4] ? +t[4] : undefined) : undefined; }];
    let nq = / line (\d+).*script (?:in )?(\S+)(?:: in function (\S+))?$/i;
    let nj = [10, e => { let t = nq.exec(e); return t ? nU(t[2], t[3] || q.UNKNOWN_FUNCTION, +t[1]) : undefined; }];
    let nY = / line (\d+), column (\d+)\s*(?:in (?:<anonymous function: ([^>]+)>|([^)]+))\(.*\))? in (.*):\s*$/i;
    let nH = [20, e => { let t = nY.exec(e); return t ? nU(t[5], t[3] || t[4] || q.UNKNOWN_FUNCTION, +t[1], +t[2]) : undefined; }];
    let nW = [nD, n$];
    let nJ = (0, q.createStackParser)(...nW);
    let nz = (e, t) => { let n = -1 !== e.indexOf("safari-extension"); let r = -1 !== e.indexOf("safari-web-extension"); return n || r ? [-1 !== e.indexOf("@") ? e.split("@")[0] : q.UNKNOWN_FUNCTION, n ? `safari-extension:${t}` : `safari-web-extension:${t}`] : [e, t]; };
    e.s(["chromeStackLineParser", 0, nD, "defaultStackLineParsers", 0, nW, "defaultStackParser", 0, nJ, "geckoStackLineParser", 0, n$, "opera10StackLineParser", 0, nj, "opera11StackLineParser", 0, nH, "winjsStackLineParser", 0, nG], 548342);
    let nV = "u" < typeof __SENTRY_DEBUG__ || __SENTRY_DEBUG__;
    let nK = {};
    function nX(e) {
        let t = nK[e];
        if (t)
            return t;
        let n = tX[e];
        if (ty(n))
            return nK[e] = n.bind(tX);
        let r = tX.document;
        if (r && "function" == typeof r.createElement)
            try {
                let t = r.createElement("iframe");
                t.hidden = true;
                r.head.appendChild(t);
                let a = t.contentWindow;
                if (a?.[e]) {
                    (n = a[e]);
                }
                r.head.removeChild(t);
            }
            catch (t) {
                if (nV) {
                    m.debug.warn(`Could not create sandbox iframe for ${e} check, bailing to window.${e}: `, t);
                }
            }
        return n ? nK[e] = n.bind(tX) : n;
    }
    function nQ(e) { nK[e] = undefined; }
    function nZ(e, t = nX("fetch")) {
        let n = 0;
        let r = 0;
        async function a(a) {
            let i = a.body.length;
            n += i;
            r++;
            let o = { body: a.body, method: "POST", referrerPolicy: "strict-origin", headers: e.headers, keepalive: n <= 6e4 && r < 15, ...e.fetchOptions };
            try {
                let n = await t(e.url, o);
                return { statusCode: n.status, headers: { "x-sentry-rate-limits": n.headers.get("X-Sentry-Rate-Limits"), "retry-after": n.headers.get("Retry-After") } };
            }
            catch (e) {
                throw nQ("fetch"), e;
            }
            finally {
                n -= i;
                r--;
            }
        }
        return eC(e, a, eN(e.bufferSize || 40));
    }
    e.s(["clearCachedImplementation", 0, nQ, "getNativeImplementation", 0, nX, "setTimeout", 0, function (...e) { return nX("setTimeout")(...e); }], 631436);
    e.s(["makeFetchTransport", 0, nZ], 437829);
    let n0 = /^HTML(\w*)Element$/;
    function n1(e) {
        if ("u" > typeof window && e === window)
            return "[Window]";
        if ("u" > typeof document && e === document)
            return "[Document]";
        if (function (e) {
            if ("u" < typeof Element)
                return false;
            try {
                return e instanceof Element;
            }
            catch {
                return false;
            }
        }(e)) {
            let t;
            let n = (t = Object.getPrototypeOf(e), t?.constructor ? t.constructor.name : "null prototype");
            if (n0.test(n))
                return `[HTMLElement: ${t7(e)}]`;
        }
    }
    function n2(e) { return [B(), M(), G(), nn(), ne(), nv(), nC(), j(), nR(), nf(), nc()]; }
    function n4(e = {}) {
        let t = !e.skipBrowserExtensionCheck && !!function () {
            if (undefined === ti.window || ti.nw)
                return false;
            let e = ti.chrome || ti.browser;
            if (!e?.runtime?.id)
                return false;
            let t = tr();
            return !(ti === ti.top && /^(?:chrome-extension|moz-extension|ms-browser-extension|safari-web-extension):\/\//.test(t));
        }() && (t8 && (0, m.consoleSandbox)(() => { console.error("[Sentry] You cannot use Sentry.init() in a browser extension, see: https://docs.sentry.io/platforms/javascript/best-practices/browser-extensions/"); }), true);
        let n = null == e.defaultIntegrations ? n2() : e.defaultIntegrations;
        let r = { ...e, enabled: !t && e.enabled, stackParser: (0, q.stackParserFromStackParserOptions)(e.stackParser || nJ), integrations: b({ integrations: e.integrations, defaultIntegrations: n }), transport: e.transport || nZ };
        (0, J.setNormalizeStringifier)(n1);
        return z(tc, r);
    }
    e.s(["normalizeStringifyValue", 0, n1], 387403);
    e.s(["forceLoad", 0, function () { }, "getDefaultIntegrations", 0, n2, "init", 0, n4, "onLoad", 0, function (e) { e(); }], 595929);
    var n3 = e.i(130197);
    function n5(e) { let t = { ...e }; T(t, "react"); (0, E.setContext)("react", { version: n3.version }); let n = n4(t); (0, J.setNormalizeStringifier)(n6); return n; }
    function n6(e) { return (0, er.isPlainObject)(e) && "nativeEvent" in e && "preventDefault" in e && "stopPropagation" in e ? "[SyntheticEvent]" : n1(e); }
    e.s(["init", 0, n5], 255348);
    var n9 = e.i(140253);
    function n7(e) { return (0, er.isError)(e) && "string" == typeof e.digest && e.digest.startsWith("NEXT_REDIRECT;"); }
    e.s(["isNotFoundNavigationError", 0, function (e) { return (0, er.isError)(e) && ["NEXT_NOT_FOUND", "NEXT_HTTP_ERROR_FALLBACK;404"].includes(e.digest); }, "isRedirectNavigationError", 0, n7], 905812);
    var n8 = e.i(495135);
    var re = e.i(447747);
    var rt = e.i(860022);
    var rn = e.i(839341);
    var rr = e.i(257261);
    let ra = { idleTimeout: 1e3, finalTimeout: 3e4, childSpanTimeout: 15e3 };
    function ri(e, t = {}) {
        var n;
        let r;
        let a;
        let i = new Map;
        let o = false;
        let s = "externalFinish";
        let l = !t.disableAutoFinish;
        let u = [];
        let { idleTimeout: c = ra.idleTimeout, finalTimeout: p = ra.finalTimeout, childSpanTimeout: d = ra.childSpanTimeout, beforeSpanEnd: f, trimIdleSpanEndTimestamp: g = true } = t;
        let h = (0, S.getClient)();
        let _ = (0, S.getCurrentScope)();
        if (!h || !(0, n8.hasSpansEnabled)()) {
            let e = new re.SentryNonRecordingSpan({ traceId: _.getPropagationContext().traceId });
            (0, np.setCapturedScopesOnSpan)(e, _, (0, S.getIsolationScope)());
            return e;
        }
        let T = (0, F.getActiveSpan)();
        let E = (n = e, r = (0, rr.startInactiveSpan)(n), (0, ei._setSpanForScope)((0, S.getCurrentScope)(), r), v.DEBUG_BUILD && m.debug.log("[Tracing] Started span is an idle span"), r);
        function y() {
            if (a) {
                (clearTimeout(a), a = undefined);
            }
        }
        function b(e) {
            y();
            a = setTimeout(() => {
                if (!o && 0 === i.size && l) {
                    (s = "idleTimeout", E.end(e));
                }
            }, c);
        }
        function I(e) {
            a = setTimeout(() => {
                if (!o && l) {
                    (s = "heartbeatFailed", E.end(e));
                }
            }, d);
        }
        function N(e) {
            o = true;
            i.clear();
            u.forEach(e => e());
            (0, ei._setSpanForScope)(_, T);
            let t = (0, F.spanToJSON)(E);
            let { start_timestamp: n } = t;
            if (!n)
                return;
            t.data[$.SEMANTIC_ATTRIBUTE_SENTRY_IDLE_SPAN_FINISH_REASON] || E.setAttribute($.SEMANTIC_ATTRIBUTE_SENTRY_IDLE_SPAN_FINISH_REASON, s);
            let r = t.status;
            r && "unknown" !== r || E.setStatus({ code: rn.SPAN_STATUS_OK });
            m.debug.log(`[Tracing] Idle span "${t.op}" finished`);
            let a = (0, F.getSpanDescendants)(E).filter(e => e !== E);
            let l = 0;
            a.forEach(t => {
                if (t.isRecording()) {
                    (t.setStatus({ code: rn.SPAN_STATUS_ERROR, message: "cancelled" }), t.end(e), v.DEBUG_BUILD && m.debug.log("[Tracing] Cancelling span since span ended early", JSON.stringify(t, undefined, 2)));
                }
                let { timestamp: n = 0, start_timestamp: r = 0 } = (0, F.spanToJSON)(t);
                let a = r <= e;
                let i = n - r <= (p + c) / 1e3;
                if (v.DEBUG_BUILD) {
                    let e = JSON.stringify(t, undefined, 2);
                    a ? i || m.debug.log("[Tracing] Discarding span since it finished after idle span final timeout", e) : m.debug.log("[Tracing] Discarding span since it happened after idle span was finished", e);
                }
                if ((!i || !a)) {
                    ((0, F.removeChildSpanFromSpan)(E, t), l++);
                }
            });
            if (l > 0) {
                E.setAttribute("sentry.idle_span_discarded_spans", l);
            }
        }
        E.end = new Proxy(E.end, { apply(e, t, n) {
                if (f && f(E), (0, re.spanIsNonRecordingSpan)(t))
                    return;
                let [r, ...a] = n;
                let i = r || (0, eo.timestampInSeconds)();
                let o = (0, F.spanTimeInputToSeconds)(i);
                let s = (0, F.getSpanDescendants)(E).filter(e => e !== E);
                let l = (0, F.spanToJSON)(E);
                if (!s.length || !g)
                    return N(o), Reflect.apply(e, t, [o, ...a]);
                let u = h.getOptions().ignoreSpans;
                let c = s?.reduce((e, t) => { let n = (0, F.spanToJSON)(t); return !n.timestamp || u && (0, ex.shouldIgnoreSpan)({ description: n.description, op: n.op, attributes: n.data }, u) ? e : e ? Math.max(e, n.timestamp) : n.timestamp; }, undefined);
                let d = l.start_timestamp;
                let m = Math.min(d ? d + p / 1e3 : 1 / 0, Math.max(d || -1 / 0, Math.min(o, c || 1 / 0)));
                N(m);
                return Reflect.apply(e, t, [m, ...a]);
            } });
        u.push(h.on("spanStart", e => {
            var t;
            if (!(o || e === E || (0, F.spanToJSON)(e).timestamp || e instanceof rt.SentrySpan && e.isStandaloneSpan()) && (0, F.getSpanDescendants)(E).includes(e)) {
                (t = e.spanContext().spanId, y(), i.set(t, true), I((0, eo.timestampInSeconds)() + d / 1e3));
            }
        }));
        u.push(h.on("spanEnd", e => {
            if (!o) {
                var t;
                t = e.spanContext().spanId;
                if (i.has(t)) {
                    i.delete(t);
                }
                if (0 === i.size) {
                    b((0, eo.timestampInSeconds)() + c / 1e3);
                }
            }
        }));
        u.push(h.on("idleSpanEnableAutoFinish", e => {
            if (e === E) {
                (l = true, b(), i.size && I());
            }
        }));
        t.disableAutoFinish || b();
        setTimeout(() => { o || (E.setStatus({ code: rn.SPAN_STATUS_ERROR, message: "deadline_exceeded" }), s = "finalTimeout", E.end()); }, p);
        return E;
    }
    let ro = false;
    function rs() {
        ro || (ro = true, nh(e), nE(e));
        function e() {
            let e = (0, F.getActiveSpan)();
            let t = e && (0, F.getRootSpan)(e);
            if (t) {
                let e = "internal_error";
                if (v.DEBUG_BUILD) {
                    m.debug.log(`[Tracing] Root span: ${e} -> Global error occurred`);
                }
                t.setStatus({ code: rn.SPAN_STATUS_ERROR, message: e });
            }
        }
    }
    e.s(["registerSpanErrorInstrumentation", 0, rs], 777568);
    var rl = e.i(684862);
    var ru = e.i(719167);
    var rc = e.i(533608);
    let rp = (e, t, n, r) => {
        let a;
        let i;
        return o => {
            if (t.value >= 0 && (o || r) && ((i = t.value - (a ?? 0)) || undefined === a)) {
                var s;
                a = t.value;
                t.delta = i;
                s = t.value;
                t.rating = s > n[1] ? "poor" : s > n[0] ? "needs-improvement" : "good";
                e(t);
            }
        };
    };
    let rd = (e = true) => {
        let t = tX.performance?.getEntriesByType?.("navigation")[0];
        if (!e || t && t.responseStart > 0 && t.responseStart < performance.now())
            return t;
    };
    let rf = () => { let e = rd(); return e?.activationStart ?? 0; };
    let rg = -1;
    let rm = new Set;
    let rh = e => {
        if (("pagehide" === e.type || tX.document?.visibilityState === "hidden") && rg > -1) {
            if ("visibilitychange" === e.type || "pagehide" === e.type)
                for (let e of rm)
                    e();
            isFinite(rg) || (rg = "visibilitychange" === e.type ? e.timeStamp : 0, ns("prerenderingchange", rh, true));
        }
    };
    let r_ = () => {
        if (tX.document && rg < 0) {
            let e = rf();
            rg = (tX.document.prerendering ? undefined : globalThis.performance.getEntriesByType("visibility-state").filter(t => "hidden" === t.name && t.startTime > e)[0]?.startTime) ?? (tX.document?.visibilityState !== "hidden" || tX.document?.prerendering ? 1 / 0 : 0);
            no("visibilitychange", rh, true);
            no("pagehide", rh, true);
            no("prerenderingchange", rh, true);
        }
        return { get firstHiddenTime() { return rg; }, onHidden(e) { rm.add(e); } };
    };
    let rT = (e, t = -1) => { let n = rd(); let r = "navigate"; n && (tX.document?.prerendering || rf() > 0 ? r = "prerender" : tX.document?.wasDiscarded ? r = "restore" : n.type && (r = n.type.replace(/_/g, "-"))); return { name: e, value: t, rating: "good", delta: 0, entries: [], id: `v5-${Date.now()}-${Math.floor(Math.random() * (9e12 - 1)) + 1e12}`, navigationType: r }; };
    let rE = new WeakMap;
    function rS(e, t) {
        try {
            rE.get(e) || rE.set(e, new t);
            return rE.get(e);
        }
        catch (e) {
            return new t;
        }
    }
    class rv {
        constructor() { this._sessionValue = 0; this._sessionEntries = []; }
        _processEntry(e) {
            if (e.hadRecentInput)
                return;
            let t = this._sessionEntries[0];
            let n = this._sessionEntries[this._sessionEntries.length - 1];
            this._sessionValue && t && n && e.startTime - n.startTime < 1e3 && e.startTime - t.startTime < 5e3 ? (this._sessionValue += e.value, this._sessionEntries.push(e)) : (this._sessionValue = e.value, this._sessionEntries = [e]);
            this._onAfterProcessingUnexpectedShift?.(e);
        }
    }
    let ry = (e, t, n = {}) => {
        try {
            if (PerformanceObserver.supportedEntryTypes.includes(e)) {
                let r = new PerformanceObserver(e => { Promise.resolve().then(() => { t(e.getEntries()); }); });
                r.observe({ type: e, buffered: true, ...n });
                return r;
            }
        }
        catch { }
    };
    let rb = e => { tX.document?.prerendering ? addEventListener("prerenderingchange", () => e(), true) : e(); };
    let rI = [1800, 3e3];
    let rN = [.1, .25];
    let rR = 0;
    let rA = 1 / 0;
    let rO = 0;
    let rw = e => {
        e.forEach(e => {
            if (e.interactionId) {
                (rA = Math.min(rA, e.interactionId), rR = (rO = Math.max(rO, e.interactionId)) ? (rO - rA) / 7 + 1 : 0);
            }
        });
    };
    let rC = () => i ? rR : performance.interactionCount || 0;
    let rU = 0;
    class rL {
        constructor() { this._longestInteractionList = []; this._longestInteractionMap = new Map; }
        _resetInteractions() { rU = rC(); this._longestInteractionList.length = 0; this._longestInteractionMap.clear(); }
        _estimateP98LongestInteraction() { let e = Math.min(this._longestInteractionList.length - 1, Math.floor((rC() - rU) / 50)); return this._longestInteractionList[e]; }
        _processEntry(e) {
            if (this._onBeforeProcessingEntry?.(e), !(e.interactionId || "first-input" === e.entryType))
                return;
            let t = this._longestInteractionList.at(-1);
            let n = this._longestInteractionMap.get(e.interactionId);
            if (n || this._longestInteractionList.length < 10 || e.duration > t._latency) {
                if (n ? e.duration > n._latency ? (n.entries = [e], n._latency = e.duration) : e.duration === n._latency && e.startTime === n.entries[0].startTime && n.entries.push(e) : (n = { id: e.interactionId, entries: [e], _latency: e.duration }, this._longestInteractionMap.set(n.id, n), this._longestInteractionList.push(n)), this._longestInteractionList.sort((e, t) => t._latency - e._latency), this._longestInteractionList.length > 10)
                    for (let e of this._longestInteractionList.splice(10))
                        this._longestInteractionMap.delete(e.id);
                this._onAfterProcessingINPCandidate?.(n);
            }
        }
    }
    let rB = [200, 500];
    class rx {
        _processEntry(e) { this._onBeforeProcessingEntry?.(e); }
    }
    let rP = [2500, 4e3];
    let rD = [800, 1800];
    let rk = e => { tX.document?.prerendering ? rb(() => rk(e)) : tX.document?.readyState !== "complete" ? addEventListener("load", () => rk(e), true) : setTimeout(e); };
    let rM = {};
    let r$ = {};
    function rF(e, t = false) { return rK("cls", e, rW, o, t); }
    function rG(e, t = false) { return rK("lcp", e, rJ, s, t); }
    function rq(e) { return rK("ttfb", e, rz, l); }
    function rj(e) { return rK("inp", e, rV, u); }
    function rY(e, t) { var n; let r; rX(e, t); r$[e] || (r = {}, "event" === (n = e) && (r.durationThreshold = 0), ry(n, e => { rH(n, { entries: e }); }, r), r$[e] = true); return rQ(e, t); }
    function rH(e, t) {
        let n = rM[e];
        if (n?.length)
            for (let r of n)
                try {
                    r(t);
                }
                catch (t) {
                    if (nV) {
                        m.debug.error(`Error while triggering instrumentation handler.
Type: ${e}
Name: ${(0, q.getFunctionName)(r)}
Error:`, t);
                    }
                }
    }
    function rW() {
        return ((e, t = {}) => {
            ((e, t = {}) => {
                rb(() => {
                    let n;
                    let r = r_();
                    let a = rT("FCP");
                    let i = ry("paint", e => {
                        for (let t of e)
                            "first-contentful-paint" === t.name && (i.disconnect(), t.startTime < r.firstHiddenTime && (a.value = Math.max(t.startTime - rf(), 0), a.entries.push(t), n(true)));
                    });
                    if (i) {
                        (n = rp(e, a, rI, t.reportAllChanges));
                    }
                });
            })(nl(() => {
                let n;
                let r = rT("CLS", 0);
                let a = r_();
                let i = rS(t, rv);
                let o = e => {
                    for (let t of e)
                        i._processEntry(t);
                    if (i._sessionValue > r.value) {
                        (r.value = i._sessionValue, r.entries = i._sessionEntries, n());
                    }
                };
                let s = ry("layout-shift", o);
                if (s) {
                    (n = rp(e, r, rN, t.reportAllChanges), a.onHidden(() => { o(s.takeRecords()); n(true); }), tX?.setTimeout?.(n));
                }
            }));
        })(e => { rH("cls", { metric: e }); o = e; }, { reportAllChanges: true });
    }
    function rJ() {
        return ((e, t = {}) => {
            rb(() => {
                let n;
                let r = r_();
                let a = rT("LCP");
                let i = rS(t, rx);
                let o = e => {
                    for (let o of (t.reportAllChanges || (e = e.slice(-1)), e))
                        i._processEntry(o), o.startTime < r.firstHiddenTime && (a.value = Math.max(o.startTime - rf(), 0), a.entries = [o], n());
                };
                let s = ry("largest-contentful-paint", o);
                if (s) {
                    n = rp(e, a, rP, t.reportAllChanges);
                    let r = nl(() => { o(s.takeRecords()); s.disconnect(); n(true); });
                    let i = e => {
                        if (e.isTrusted) {
                            (nu(r), ns(e.type, i, { capture: true }));
                        }
                    };
                    for (let e of ["keydown", "click", "visibilitychange"])
                        no(e, i, { capture: true });
                }
            });
        })(e => { rH("lcp", { metric: e }); s = e; }, { reportAllChanges: true });
    }
    function rz() {
        return ((e, t = {}) => {
            let n = rT("TTFB");
            let r = rp(e, n, rD, t.reportAllChanges);
            rk(() => {
                let e = rd();
                if (e) {
                    (n.value = Math.max(e.responseStart - rf(), 0), n.entries = [e], r(true));
                }
            });
        })(e => { rH("ttfb", { metric: e }); l = e; });
    }
    function rV() {
        return ((e, t = {}) => {
            if (!(globalThis.PerformanceEventTiming && "interactionId" in PerformanceEventTiming.prototype))
                return;
            let n = r_();
            rb(() => {
                let r;
                "interactionCount" in performance || i || (i = ry("event", rw, { type: "event", buffered: true, durationThreshold: 0 }));
                let a = rT("INP");
                let o = rS(t, rL);
                let s = e => {
                    nu(() => {
                        for (let t of e)
                            o._processEntry(t);
                        let t = o._estimateP98LongestInteraction();
                        if (t && t._latency !== a.value) {
                            (a.value = t._latency, a.entries = t.entries, r());
                        }
                    });
                };
                let l = ry("event", s, { durationThreshold: t.durationThreshold ?? 40 });
                r = rp(e, a, rB, t.reportAllChanges);
                if (l) {
                    (l.observe({ type: "first-input", buffered: true }), n.onHidden(() => { s(l.takeRecords()); r(true); }));
                }
            });
        })(e => { rH("inp", { metric: e }); u = e; });
    }
    function rK(e, t, n, r, a = false) { let i; rX(e, t); r$[e] || (i = n(), r$[e] = true); r && t({ metric: r }); return rQ(e, t, a ? i : undefined); }
    function rX(e, t) { rM[e] = rM[e] || []; rM[e].push(t); }
    function rQ(e, t, n) {
        return () => {
            if (n) {
                n();
            }
            let r = rM[e];
            if (!r)
                return;
            let a = r.indexOf(t);
            if (-1 !== a) {
                r.splice(a, 1);
            }
        };
    }
    function rZ(e) { return "duration" in e; }
    function r0(e) { return "number" == typeof e && isFinite(e); }
    function r1(e, t, n, { ...r }) { let a = (0, F.spanToJSON)(e).start_timestamp; a && a > t && "function" == typeof e.updateStartTime && e.updateStartTime(t); return (0, rr.withActiveSpan)(e, () => { let e = (0, rr.startInactiveSpan)({ startTime: t, ...r }); e && e.end(n); return e; }); }
    function r2(e) {
        let t;
        let n = (0, S.getClient)();
        if (!n)
            return;
        let { name: r, transaction: a, attributes: i, startTime: o } = e;
        let { release: s, environment: l } = n.getOptions();
        let { userInfo: u } = n.getDataCollectionOptions();
        let c = n.getIntegrationByName("Replay");
        let p = c?.getReplayId();
        let d = (0, S.getCurrentScope)();
        let f = d.getUser();
        let g = undefined !== f ? f.email || f.id || f.ip_address : undefined;
        try {
            t = d.getScopeData().contexts.profile.profile_id;
        }
        catch { }
        let m = { release: s, environment: l, user: g || undefined, profile_id: t || undefined, replay_id: p || undefined, transaction: a, "user_agent.original": tX.navigator?.userAgent, "client.address": u ? "{{auto}}" : undefined, ...i };
        return (0, rr.startInactiveSpan)({ name: r, attributes: m, startTime: o, experimental: { standalone: true } });
    }
    function r4() { return tX.addEventListener && tX.performance; }
    function r3(e) { return e / 1e3; }
    function r5(e) {
        let t = "unknown";
        let n = "unknown";
        let r = "";
        for (let a of e) {
            if ("/" === a) {
                [t, n] = e.split("/");
                break;
            }
            if (!isNaN(Number(a))) {
                t = "h" === r ? "http" : r;
                n = e.split(r)[1];
                break;
            }
            r += a;
        }
        r === e && (t = r);
        return { name: t, version: n };
    }
    function r6(e) {
        try {
            return PerformanceObserver.supportedEntryTypes.includes(e);
        }
        catch {
            return false;
        }
    }
    function r9(e, t) {
        let n;
        let r;
        let a = false;
        function i(e) {
            if (!a && r) {
                t(e, r.spanContext().spanId, r);
            }
            a = true;
        }
        no("visibilitychange", n = e => {
            if (("pagehide" === e.type || tX.document?.visibilityState === "hidden")) {
                (() => { i("pagehide"); })();
            }
        }, { capture: true, once: true });
        no("pagehide", n, { capture: true, once: true });
        let o = e.on("beforeStartNavigationSpan", (e, t) => { t?.isRedirect || (i("navigation"), o(), s()); });
        let s = e.on("afterStartPageLoadSpan", e => { r = e; s(); });
    }
    function r7(e) { return null != e && e > 0 && e <= 6e4; }
    function r8(e) { return e ? (((0, eo.browserPerformanceTimeOrigin)() || performance.timeOrigin) + e) / 1e3 : e; }
    function ae(e) {
        let t = {};
        if (undefined != e.nextHopProtocol) {
            let { name: n, version: r } = r5(e.nextHopProtocol);
            t["network.protocol.version"] = r;
            t["network.protocol.name"] = n;
        }
        return (0, eo.browserPerformanceTimeOrigin)() || r4()?.timeOrigin ? Object.fromEntries(Object.entries({ ...t, "http.request.redirect_start": r8(e.redirectStart), "http.request.redirect_end": r8(e.redirectEnd), "http.request.worker_start": r8(e.workerStart), "http.request.fetch_start": r8(e.fetchStart), "http.request.domain_lookup_start": r8(e.domainLookupStart), "http.request.domain_lookup_end": r8(e.domainLookupEnd), "http.request.connect_start": r8(e.connectStart), "http.request.secure_connection_start": r8(e.secureConnectionStart), "http.request.connection_end": r8(e.connectEnd), "http.request.request_start": r8(e.requestStart), "http.request.response_start": r8(e.responseStart), "http.request.response_end": r8(e.responseEnd), "http.request.time_to_first_byte": null != e.responseStart ? e.responseStart / 1e3 : undefined }).filter(([, e]) => null != e)) : t;
    }
    e.s(["addClsInstrumentationHandler", 0, rF, "addInpInstrumentationHandler", 0, rj, "addLcpInstrumentationHandler", 0, rG, "addPerformanceInstrumentationHandler", 0, rY, "addTtfbInstrumentationHandler", 0, rq, "isPerformanceEventTiming", 0, rZ], 556596);
    e.s(["extractNetworkProtocol", 0, r5, "getBrowserPerformanceAPI", 0, r4, "isMeasurementValue", 0, r0, "listenForWebVitalReportEvents", 0, r9, "msToSec", 0, r3, "startAndEndSpan", 0, r1, "startStandaloneWebVitalSpan", 0, r2, "supportsWebVital", 0, r6], 421799);
    let at = 0;
    let an = {};
    function ar() { c = undefined; p = undefined; an = {}; }
    function aa(e, t, n, r, a = n) {
        var i;
        let o = t["secureConnection" === (i = n) ? "connectEnd" : "fetch" === i ? "domainLookupStart" : `${i}End`];
        let s = t[`${n}Start`];
        if (s && o) {
            r1(e, r + r3(s), r + r3(o), { op: `browser.${a}`, name: t.name, attributes: { [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.ui.browser.metrics", ..."redirect" === n && null != t.redirectCount ? { "http.redirect_count": t.redirectCount } : {} } });
        }
    }
    let ai = new WeakMap;
    let ao = new WeakMap;
    let as = ["text/event-stream", "application/x-ndjson", "application/stream+json"];
    let al = A(() => ({ name: "FetchStreamPerformance", setup() {
            tN(e => {
                if (e.response) {
                    let t = ai.get(e.response);
                    if (t && e.endTimestamp) {
                        t.end(e.endTimestamp);
                        let n = ao.get(e.response);
                        if (n) {
                            clearTimeout(n);
                        }
                    }
                }
            });
            tI(e => {
                if (e.endTimestamp && e.response) {
                    let t = e.response.headers?.get("content-type") || "";
                    if (e.response.headers?.get("content-length") || !as.some(e => t.startsWith(e)))
                        return;
                    let n = e.fetchData?.url || "";
                    let r = e.fetchData?.method || "GET";
                    let a = tW(n);
                    let i = n.startsWith("data:") ? tK(n) : a ? tJ(a) : n;
                    let o = (0, rr.startInactiveSpan)({ name: `${r} ${i}`, startTime: e.endTimestamp, attributes: { url: tK(n), "http.method": r, type: "fetch", [$.SEMANTIC_ATTRIBUTE_SENTRY_OP]: "http.client.stream", [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.http.browser.stream" } });
                    ai.set(e.response, o);
                    let s = setTimeout(() => {
                        if (o.isRecording()) {
                            o.end();
                        }
                    }, 9e4);
                    ao.set(e.response, s);
                }
            });
        } }));
    e.s(["fetchStreamPerformanceIntegration", 0, al], 821254);
    let au = [];
    let ac = new Map;
    let ap = new Map;
    let ad = { click: "click", pointerdown: "click", pointerup: "click", mousedown: "click", mouseup: "click", touchstart: "click", touchend: "click", mouseover: "hover", mouseout: "hover", mouseenter: "hover", mouseleave: "hover", pointerover: "hover", pointerout: "hover", pointerenter: "hover", pointerleave: "hover", dragstart: "drag", dragend: "drag", drag: "drag", dragenter: "drag", dragleave: "drag", dragover: "drag", drop: "drag", keydown: "press", keyup: "press", keypress: "press", input: "press" };
    let af = ({ metric: e }) => {
        if (undefined == e.value)
            return;
        let t = r3(e.value);
        if (t > 60)
            return;
        let n = e.entries.find(t => t.duration === e.value && ad[t.name]);
        if (!n)
            return;
        let { interactionId: r } = n;
        let a = ad[n.name];
        let i = r3((0, eo.browserPerformanceTimeOrigin)() + n.startTime);
        let o = (0, F.getActiveSpan)();
        let s = o ? (0, F.getRootSpan)(o) : undefined;
        let l = null != r ? ac.get(r) : undefined;
        let u = l?.span || s;
        let c = u ? (0, F.spanToJSON)(u).description : (0, S.getCurrentScope)().getScopeData().transactionName;
        let p = r2({ name: l?.elementName || t7(n.target), transaction: c, attributes: { [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.http.browser.inp", [$.SEMANTIC_ATTRIBUTE_SENTRY_OP]: `ui.interaction.${a}`, [$.SEMANTIC_ATTRIBUTE_EXCLUSIVE_TIME]: n.duration }, startTime: i });
        if (p) {
            (p.addEvent("inp", { [$.SEMANTIC_ATTRIBUTE_SENTRY_MEASUREMENT_UNIT]: "millisecond", [$.SEMANTIC_ATTRIBUTE_SENTRY_MEASUREMENT_VALUE]: e.value }), p.end(i + t));
        }
    };
    function ag(e) {
        let { name: t, op: n, origin: r, metricName: a, value: i, attributes: o, parentSpan: s, reportEvent: l, startTime: u, endTime: c } = e;
        let p = (0, S.getCurrentScope)().getScopeData().transactionName;
        let d = { [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: r, [$.SEMANTIC_ATTRIBUTE_SENTRY_OP]: n, [$.SEMANTIC_ATTRIBUTE_EXCLUSIVE_TIME]: 0, [`browser.web_vital.${a}.value`]: i, [tG]: p, [t$]: p, "user_agent.original": tX.navigator?.userAgent, ...o };
        if (s && (0, F.spanToStreamedSpanJSON)(s).attributes?.[$.SEMANTIC_ATTRIBUTE_SENTRY_OP] === "pageload") {
            (d["sentry.pageload.span_id"] = s.spanContext().spanId);
        }
        if (l) {
            (d[`browser.web_vital.${a}.report_event`] = l);
        }
        let f = (0, rr.startInactiveSpan)({ name: t, attributes: d, startTime: u, parentSpan: s });
        if (f) {
            f.end(c ?? u);
        }
    }
    let am = "WebVitals";
    let ah = A((e = {}) => {
        let t = new Set(e.ignore ?? []);
        return { name: am, setup(n) {
                let r = (0, ev.hasSpanStreamingEnabled)(n);
                let { enableStandaloneClsSpans: a, enableStandaloneLcpSpans: i } = e._experiments ?? {};
                let o = r || t.has("cls") ? undefined : a || false;
                let s = r || t.has("lcp") ? undefined : i || false;
                let l = function ({ recordClsStandaloneSpans: e, recordLcpStandaloneSpans: t, client: n }) {
                    let r = r4();
                    if (r && (0, eo.browserPerformanceTimeOrigin)()) {
                        if (r.mark) {
                            tX.performance.mark("sentry-tracing-init");
                        }
                        let a = t ? function (e) {
                            let t;
                            let n = 0;
                            if (!r6("largest-contentful-paint"))
                                return;
                            let r = rG(({ metric: e }) => {
                                let r = e.entries[e.entries.length - 1];
                                if (r && r7(e.value)) {
                                    (n = e.value, t = r);
                                }
                            }, true);
                            r9(e, (e, a) => {
                                (function (e, t, n, r) {
                                    if (!r7(e))
                                        return;
                                    if (nV) {
                                        m.debug.log(`Sending LCP span (${e})`);
                                    }
                                    let a = r3(((0, eo.browserPerformanceTimeOrigin)() || 0) + (t?.startTime || 0));
                                    let i = (0, S.getCurrentScope)().getScopeData().transactionName;
                                    let o = t ? t7(t.element) : "Largest contentful paint";
                                    let s = { [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.http.browser.lcp", [$.SEMANTIC_ATTRIBUTE_SENTRY_OP]: "ui.webvital.lcp", [$.SEMANTIC_ATTRIBUTE_EXCLUSIVE_TIME]: 0, "sentry.pageload.span_id": n, "sentry.report_event": r };
                                    if (t) {
                                        (t.element && (s["lcp.element"] = t7(t.element)), t.id && (s["lcp.id"] = t.id), t.url && (s["lcp.url"] = t.url), null != t.loadTime && (s["lcp.loadTime"] = t.loadTime), null != t.renderTime && (s["lcp.renderTime"] = t.renderTime), null != t.size && (s["lcp.size"] = t.size));
                                    }
                                    let l = r2({ name: o, transaction: i, attributes: s, startTime: a });
                                    if (l) {
                                        (l.addEvent("lcp", { [$.SEMANTIC_ATTRIBUTE_SENTRY_MEASUREMENT_UNIT]: "millisecond", [$.SEMANTIC_ATTRIBUTE_SENTRY_MEASUREMENT_VALUE]: e }), l.end(a));
                                    }
                                })(n, t, a, e);
                                r();
                            });
                        }(n) : false === t ? rG(({ metric: e }) => {
                            let t = e.entries[e.entries.length - 1];
                            if (t && r7(e.value)) {
                                (an.lcp = { value: e.value, unit: "millisecond" }, c = t);
                            }
                        }, true) : undefined;
                        let i = e ? function (e) {
                            let t;
                            let n = 0;
                            if (!r6("layout-shift"))
                                return;
                            let r = rF(({ metric: e }) => {
                                let r = e.entries[e.entries.length - 1];
                                if (r) {
                                    (n = e.value, t = r);
                                }
                            }, true);
                            r9(e, (e, a) => {
                                var i;
                                var o;
                                var s;
                                var l;
                                let u;
                                let c;
                                let p;
                                let d;
                                let f;
                                i = n;
                                o = t;
                                s = a;
                                l = e;
                                if (nV) {
                                    m.debug.log(`Sending CLS span (${i})`);
                                }
                                u = o ? r3(((0, eo.browserPerformanceTimeOrigin)() || 0) + o.startTime) : (0, eo.timestampInSeconds)();
                                c = (0, S.getCurrentScope)().getScopeData().transactionName;
                                p = o ? t7(o.sources[0]?.node) : "Layout shift";
                                d = { [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.http.browser.cls", [$.SEMANTIC_ATTRIBUTE_SENTRY_OP]: "ui.webvital.cls", [$.SEMANTIC_ATTRIBUTE_EXCLUSIVE_TIME]: 0, "sentry.pageload.span_id": s, "sentry.report_event": l };
                                if (o?.sources) {
                                    o.sources.forEach((e, t) => { d[`cls.source.${t + 1}`] = t7(e.node); });
                                }
                                if ((f = r2({ name: p, transaction: c, attributes: d, startTime: u }))) {
                                    (f.addEvent("cls", { [$.SEMANTIC_ATTRIBUTE_SENTRY_MEASUREMENT_UNIT]: "", [$.SEMANTIC_ATTRIBUTE_SENTRY_MEASUREMENT_VALUE]: i }), f.end(u));
                                }
                                r();
                            });
                        }(n) : false === e ? rF(({ metric: e }) => {
                            let t = e.entries[e.entries.length - 1];
                            if (t) {
                                (an.cls = { value: e.value, unit: "" }, p = t);
                            }
                        }, true) : undefined;
                        let o = rq(({ metric: e }) => {
                            if (e.entries[e.entries.length - 1]) {
                                (an.ttfb = { value: e.value, unit: "millisecond" });
                            }
                        });
                        let s = rY("paint", ({ entries: e }) => {
                            let t = r_();
                            for (let n of e) {
                                let e = n.startTime < t.firstHiddenTime;
                                if ("first-paint" === n.name && e) {
                                    (an.fp = { value: n.startTime, unit: "millisecond" });
                                }
                                if ("first-contentful-paint" === n.name && e) {
                                    (an.fcp = { value: n.startTime, unit: "millisecond" });
                                }
                            }
                        });
                        return () => { o(); s(); a?.(); i?.(); };
                    }
                    return () => undefined;
                }({ recordClsStandaloneSpans: o, recordLcpStandaloneSpans: s, client: n });
                let u = new WeakSet;
                n.on("afterStartPageLoadSpan", e => { u.add(e); });
                n.on("spanEnd", e => {
                    if (u.delete(e)) {
                        (l(), function (e, t) {
                            let n = (0, eo.browserPerformanceTimeOrigin)();
                            if (!r4()?.getEntries || !n)
                                return ar();
                            let { spanStreamingEnabled: r, recordClsOnPageloadSpan: a, recordLcpOnPageloadSpan: i } = t;
                            let o = r3(n);
                            if ("pageload" === (0, F.spanToJSON)(e).op) {
                                if (function (e) {
                                    let t = rd(false);
                                    if (!t)
                                        return;
                                    let { responseStart: n, requestStart: r } = t;
                                    if (r <= n) {
                                        (e["ttfb.requestTime"] = { value: n - r, unit: "millisecond" });
                                    }
                                }(an), r) {
                                    let t = (t, n, r) => {
                                        let a = r ?? `browser.web_vital.${t}.value`;
                                        e.setAttribute(a, n);
                                        if (nV) {
                                            m.debug.log("Setting web vital attribute", { [a]: n }, "on pageload span");
                                        }
                                    };
                                    ["ttfb", "fp", "fcp"].forEach(e => {
                                        if (an[e]) {
                                            t(e, an[e].value);
                                        }
                                    });
                                    if (an["ttfb.requestTime"]) {
                                        t("ttfb.requestTime", an["ttfb.requestTime"].value, "browser.web_vital.ttfb.request_time");
                                    }
                                }
                                else {
                                    var s;
                                    var l;
                                    a || delete an.cls;
                                    i || delete an.lcp;
                                    Object.entries(an).forEach(([t, n]) => { (0, rc.setMeasurement)(t, n.value, n.unit, e); });
                                    s = e;
                                    l = t;
                                    if (c && l.recordLcpOnPageloadSpan) {
                                        (c.element && s.setAttribute("lcp.element", t7(c.element)), c.id && s.setAttribute("lcp.id", c.id), c.url && s.setAttribute("lcp.url", c.url.trim().slice(0, 200)), null != c.loadTime && s.setAttribute("lcp.loadTime", c.loadTime), null != c.renderTime && s.setAttribute("lcp.renderTime", c.renderTime), s.setAttribute("lcp.size", c.size));
                                    }
                                    if (p?.sources && l.recordClsOnPageloadSpan) {
                                        p.sources.forEach((e, t) => s.setAttribute(`cls.source.${t + 1}`, t7(e.node)));
                                    }
                                }
                                e.setAttribute(r ? "browser.performance.time_origin" : "performance.timeOrigin", o);
                                e.setAttribute(r ? "browser.performance.navigation.activation_start" : "performance.activationStart", rf());
                            }
                            ar();
                        }(e, { recordClsOnPageloadSpan: false === o, recordLcpOnPageloadSpan: false === s, spanStreamingEnabled: r }));
                    }
                });
                r ? (t.has("lcp") || function (e) {
                    let t;
                    let n = 0;
                    if (!r6("largest-contentful-paint"))
                        return;
                    let r = rG(({ metric: e }) => {
                        let r = e.entries[e.entries.length - 1];
                        if (r && r7(e.value)) {
                            (n = e.value, t = r);
                        }
                    }, true);
                    r9(e, (e, a, i) => {
                        (function (e, t, n, r) {
                            if (!r7(e))
                                return;
                            if (nV) {
                                m.debug.log(`Sending LCP span (${e})`);
                            }
                            let a = (0, eo.browserPerformanceTimeOrigin)() || 0;
                            let i = r3(a);
                            let o = r3(a + (t?.startTime || 0));
                            let s = t ? t7(t.element) : "Largest contentful paint";
                            let l = {};
                            if (t?.element) {
                                (l["browser.web_vital.lcp.element"] = t7(t.element));
                            }
                            if (t?.id) {
                                (l["browser.web_vital.lcp.id"] = t.id);
                            }
                            if (t?.url) {
                                (l["browser.web_vital.lcp.url"] = t.url);
                            }
                            if (t?.loadTime != null) {
                                (l["browser.web_vital.lcp.load_time"] = t.loadTime);
                            }
                            if (t?.renderTime != null) {
                                (l["browser.web_vital.lcp.render_time"] = t.renderTime);
                            }
                            if (t?.size != null) {
                                (l["browser.web_vital.lcp.size"] = t.size);
                            }
                            ag({ name: s, op: "ui.webvital.lcp", origin: "auto.http.browser.lcp", metricName: "lcp", value: e, attributes: l, parentSpan: n, reportEvent: r, startTime: i, endTime: o });
                        })(n, t, i, e);
                        r();
                    });
                }(n), t.has("cls") || function (e) {
                    let t;
                    let n = 0;
                    if (!r6("layout-shift"))
                        return;
                    let r = rF(({ metric: e }) => {
                        let r = e.entries[e.entries.length - 1];
                        if (r) {
                            (n = e.value, t = r);
                        }
                    }, true);
                    r9(e, (e, a, i) => {
                        var o;
                        var s;
                        var l;
                        var u;
                        let c;
                        let p;
                        let d;
                        o = n;
                        s = t;
                        l = i;
                        u = e;
                        if (nV) {
                            m.debug.log(`Sending CLS span (${o})`);
                        }
                        c = s ? r3(((0, eo.browserPerformanceTimeOrigin)() || 0) + s.startTime) : (0, eo.timestampInSeconds)();
                        p = s ? t7(s.sources[0]?.node) : "Layout shift";
                        d = {};
                        if (s?.sources) {
                            s.sources.forEach((e, t) => { d[`browser.web_vital.cls.source.${t + 1}`] = t7(e.node); });
                        }
                        ag({ name: p, op: "ui.webvital.cls", origin: "auto.http.browser.cls", metricName: "cls", value: o, attributes: d, parentSpan: l, reportEvent: u, startTime: c });
                        r();
                    });
                }(n), !t.has("inp") && r4() && (0, eo.browserPerformanceTimeOrigin)() && rj(({ metric: e }) => {
                    var t;
                    var n;
                    var r;
                    let a;
                    let i;
                    let o;
                    let s;
                    let l;
                    let u;
                    let c;
                    let p;
                    if (null == e.value || r3(e.value) > 60)
                        return;
                    let d = e.entries.find(t => t.duration === e.value && ad[t.name]);
                    if (d) {
                        (t = e.value, n = d, nV && m.debug.log(`Sending INP span (${t})`), a = r3((0, eo.browserPerformanceTimeOrigin)() + n.startTime), i = r3(t), o = ad[n.name], s = null != (r = n.interactionId) ? ac.get(r) : undefined, u = (l = (0, F.getActiveSpan)()) ? (0, F.getRootSpan)(l) : undefined, p = (c = s?.span || u) ? (0, F.spanToStreamedSpanJSON)(c).name : (0, S.getCurrentScope)().getScopeData().transactionName, ag({ name: s?.elementName || t7(n.target), op: `ui.interaction.${o}`, origin: "auto.http.browser.inp", metricName: "inp", value: t, attributes: { [$.SEMANTIC_ATTRIBUTE_EXCLUSIVE_TIME]: n.duration, [tG]: p, [t$]: p }, startTime: a, endTime: a + i, parentSpan: c }));
                    }
                })) : t.has("inp") || function () {
                    if (r4() && (0, eo.browserPerformanceTimeOrigin)()) {
                        let e = rj(af);
                        () => { e(); };
                    }
                }();
            }, afterAllSetup() {
                t.has("inp") || function () {
                    let e = Object.keys(ad);
                    function t(e) {
                        let t = e.target;
                        if (!t)
                            return;
                        let n = t7(t);
                        let r = Math.round(e.timeStamp);
                        if (ap.set(r, n), ap.size > 50) {
                            let e = ap.keys().next().value;
                            if (undefined !== e) {
                                ap.delete(e);
                            }
                        }
                    }
                    if ((0, ep.isBrowser)()) {
                        e.forEach(e => { tX.addEventListener(e, t, { capture: true, passive: true }); });
                    }
                    let n = ({ entries: e }) => {
                        let t = (0, F.getActiveSpan)();
                        let n = t && (0, F.getRootSpan)(t);
                        e.forEach(e => {
                            if (!rZ(e))
                                return;
                            let t = e.interactionId;
                            if (null == t || ac.has(t))
                                return;
                            let r = e.target ? t7(e.target) : function (e) {
                                let t = Math.round(e.startTime);
                                let n = ap.get(t);
                                if (!n)
                                    for (let e = -5; e <= 5; e++) {
                                        let r = ap.get(t + e);
                                        if (r) {
                                            n = r;
                                            break;
                                        }
                                    }
                                return n || "<unknown>";
                            }(e);
                            if (au.length > 10) {
                                let e = au.shift();
                                ac.delete(e);
                            }
                            au.push(t);
                            ac.set(t, { span: n, elementName: r });
                        });
                    };
                    rY("event", n);
                    rY("first-input", n);
                }();
            } };
    });
    e.s(["WEB_VITALS_INTEGRATION_NAME", 0, am, "webVitalsIntegration", 0, ah], 555724);
    let a_ = "sentry_previous_trace";
    function aT(e) { return 1 === e.traceFlags; }
    var aE = e.i(976959);
    var aS = e.i(750302);
    function av(e = {}) {
        let t = e.client || (0, S.getClient)();
        if (!(0, E.isEnabled)() || !t)
            return {};
        let n = (0, en.getMainCarrier)();
        let r = (0, aS.getAsyncContextStrategy)(n);
        if (r.getTraceData)
            return r.getTraceData(e);
        let a = e.scope || (0, S.getCurrentScope)();
        let i = e.span || (0, F.getActiveSpan)();
        let o = (0, re.spanIsNonRecordingSpan)(i) && !(0, n8.hasSpansEnabled)(t.getOptions());
        if (!i && (0, S.hasExternalPropagationContext)())
            return {};
        let s = i && !o ? (0, F.spanToTraceHeader)(i) : function (e) { let { traceId: t, sampled: n, propagationSpanId: r } = e.getPropagationContext(); return (0, ru.generateSentryTraceHeader)(t, r, n); }(a);
        let l = i ? (0, eE.getDynamicSamplingContextFromSpan)(i) : (0, eE.getDynamicSamplingContextFromScope)(t, a);
        let u = (0, aE.dynamicSamplingContextToSentryBaggageHeader)(l);
        if (!ru.TRACEPARENT_REGEXP.test(s))
            return m.debug.warn("Invalid sentry-trace data. Cannot generate trace data"), {};
        let c = { "sentry-trace": s, baggage: u };
        e.propagateTraceparent && (c.traceparent = i && !o ? (0, F.spanToTraceparentHeader)(i) : function (e) { let { traceId: t, sampled: n, propagationSpanId: r } = e.getPropagationContext(); return (0, ru.generateTraceparentHeader)(t, r, n); }(a));
        return c;
    }
    function ay(e) { return "string" == typeof e && e.split(",").some(e => e.trim().startsWith(aE.SENTRY_BAGGAGE_KEY_PREFIX)); }
    function ab(e, t, n, r) { let a = { url: tK(e), type: "fetch", "http.method": n, [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: r, [$.SEMANTIC_ATTRIBUTE_SENTRY_OP]: "http.client" }; t && (tH(t) || (a[tP] = tK(t.href), a[tq] = tK(t.href), a["server.address"] = t.host), t.search && (a["http.query"] = t.search), t.hash && (a["http.fragment"] = t.hash)); return a; }
    e.s(["getTraceData", 0, av], 592404);
    let aI = Symbol.for("sentry__originalRequestBody");
    function aN(e) { return new URLSearchParams(e).toString(); }
    function aR(e, t = m.debug) {
        try {
            if ("string" == typeof e)
                return [e];
            if (e instanceof URLSearchParams)
                return [e.toString()];
            if (e instanceof FormData)
                return [aN(e)];
            if (!e)
                return [undefined];
        }
        catch (n) {
            nV && t.error(n, "Failed to serialize body", e);
            return [undefined, "BODY_PARSE_ERROR"];
        }
        nV && t.log("Skipping network body because of body type", e);
        return [undefined, "UNPARSEABLE_BODY_TYPE"];
    }
    function aA(e = []) {
        if (e.length >= 2 && e[1] && "object" == typeof e[1] && "body" in e[1])
            return e[1].body;
        if (e.length >= 1 && e[0] instanceof Request) {
            let t = e[0][aI];
            if (undefined !== t)
                return t;
        }
    }
    function aO(e) {
        let t;
        try {
            t = e.getAllResponseHeaders();
        }
        catch (t) {
            nV && m.debug.error(t, "Failed to get xhr response headers", e);
            return {};
        }
        return t ? t.split("\r\n").reduce((e, t) => { let [n, r] = t.split(": "); r && (e[n.toLowerCase()] = r); return e; }, {}) : {};
    }
    function aw(e) {
        try {
            return new URL(e, ti.location.origin).href;
        }
        catch {
            return;
        }
    }
    function aC(e) {
        try {
            return new Headers(e);
        }
        catch {
            return;
        }
    }
    e.s(["getBodyString", 0, aR, "getFetchRequestArgBody", 0, aA, "parseXhrResponseHeaders", 0, aO, "serializeFormData", 0, aN], 426938);
    let aU = { traceFetch: true, traceXHR: true, enableHTTPTimings: true, trackFetchStreamPerformance: false };
    function aL(e, t) {
        let { traceFetch: n, traceXHR: r, shouldCreateSpanForRequest: a, enableHTTPTimings: i, tracePropagationTargets: o, onRequestSpanStart: s, onRequestSpanEnd: l } = { ...aU, ...t };
        let u = "function" == typeof a ? a : e => true;
        let c = e => (function (e, t) {
            let n = tr();
            if (n) {
                let r;
                let a;
                try {
                    r = new URL(e, n);
                    a = new URL(n).origin;
                }
                catch {
                    return false;
                }
                let i = r.origin === a;
                return t ? (0, C.stringMatchesSomePattern)(r.toString(), t) || i && (0, C.stringMatchesSomePattern)(r.pathname, t) : i;
            }
            {
                let n = !!e.match(/^\/(?!\/)/);
                return t ? (0, C.stringMatchesSomePattern)(e, t) : n;
            }
        })(e, o);
        let p = {};
        let d = e.getOptions().propagateTraceparent;
        if (n) {
            tI(t => {
                let n = function (e, t, n, r, a) {
                    if (!e.fetchData)
                        return;
                    let { method: i, url: o } = e.fetchData;
                    let s = (0, n8.hasSpansEnabled)() && t(o);
                    if (e.endTimestamp) {
                        var l;
                        var u;
                        var c;
                        let t;
                        let n = e.fetchData.__span;
                        if (!n)
                            return;
                        let i = r[n];
                        if (i) {
                            (s && (function (e, t) {
                                if (t.response) {
                                    (0, rn.setHttpStatus)(e, t.response.status);
                                    let n = t.response?.headers?.get("content-length");
                                    if (n) {
                                        let t = parseInt(n);
                                        if (t > 0) {
                                            e.setAttribute("http.response_content_length", t);
                                        }
                                    }
                                }
                                else
                                    t.error && e.setStatus({ code: rn.SPAN_STATUS_ERROR, message: "internal_error" });
                                e.end();
                            }(i, e), l = i, u = e, t = "object" == typeof (c = a) && null !== c ? c.onRequestSpanEnd : undefined, t?.(l, { headers: u.response?.headers, error: u.error })), delete r[n]);
                        }
                        return;
                    }
                    let { spanOrigin: p = "auto.http.browser", propagateTraceparent: d = false } = "object" == typeof a ? a : { spanOrigin: a };
                    let f = (0, S.getClient)();
                    let g = !!(0, F.getActiveSpan)();
                    let m = g || !!f && (0, ev.hasSpanStreamingEnabled)(f);
                    let h = s && m ? (0, rr.startInactiveSpan)(function (e, t, n) {
                        if (e.startsWith("data:")) {
                            let r = tK(e);
                            return { name: `${t} ${r}`, attributes: ab(e, undefined, t, n) };
                        }
                        let r = tW(e);
                        let a = r ? tJ(r) : e;
                        return { name: `${t} ${a}`, attributes: ab(e, r, t, n) };
                    }(o, i, p)) : new re.SentryNonRecordingSpan;
                    let _ = (0, rr.spanIsIgnored)(h) && g ? undefined : h;
                    if (s && !m && f?.recordDroppedEvent("no_parent_span", "span"), e.fetchData.__span = h.spanContext().spanId, r[h.spanContext().spanId] = h, n(e.fetchData.url)) {
                        let t = e.args[0];
                        let n = { ...e.args[1] || {} };
                        let r = function (e, t, n, r) {
                            var a;
                            var i;
                            let o = av({ span: n, propagateTraceparent: r });
                            let s = o["sentry-trace"];
                            let l = o.baggage;
                            let u = o.traceparent;
                            if (!s)
                                return;
                            let c = t.headers || ((0, er.isRequest)(e) ? e.headers : undefined);
                            if (!c)
                                return { "sentry-trace": s, ...l && { baggage: l }, ...u && { traceparent: u } };
                            if (a = c, "u" > typeof Headers && (0, er.isInstanceOf)(a, Headers)) {
                                let e = new Headers(c);
                                if (e.get("sentry-trace") || e.set("sentry-trace", s), r && u && !e.get("traceparent") && e.set("traceparent", u), l) {
                                    let t = e.get("baggage");
                                    t ? ay(t) || e.set("baggage", `${t},${l}`) : e.set("baggage", l);
                                }
                                return e;
                            }
                            if (Array.isArray(i = c) && i.every(e => Array.isArray(e) && 2 === e.length && "string" == typeof e[0])) {
                                let e = [...c];
                                e.find(e => "sentry-trace" === e[0]) || e.push(["sentry-trace", s]);
                                if (r && u && !e.find(e => "traceparent" === e[0])) {
                                    e.push(["traceparent", u]);
                                }
                                let t = c.find(e => "baggage" === e[0] && "string" == typeof e[1] && ay(e[1]));
                                l && !t && e.push(["baggage", l]);
                                return e;
                            }
                            {
                                let e = "sentry-trace" in c ? c["sentry-trace"] : undefined;
                                let t = "traceparent" in c ? c.traceparent : undefined;
                                let n = "baggage" in c ? c.baggage : undefined;
                                let a = n ? Array.isArray(n) ? [...n] : [n] : [];
                                let i = n && (Array.isArray(n) ? n.find(e => ay(e)) : ay(n));
                                if (l && !i) {
                                    a.push(l);
                                }
                                let o = Object.assign({}, c, { "sentry-trace": e ?? s, ...a.length > 0 && { baggage: a.join(",") } });
                                r && u && !t && (o.traceparent = u);
                                return o;
                            }
                        }(t, n, (0, n8.hasSpansEnabled)() && m ? _ : undefined, d);
                        if (r) {
                            (e.args[1] = n, n.headers = r);
                        }
                    }
                    if (f) {
                        let t = { input: e.args, response: e.response, startTimestamp: e.startTimestamp, endTimestamp: e.endTimestamp };
                        f.emit("beforeOutgoingRequestSpan", h, t);
                    }
                    return h;
                }(t, u, c, p, { propagateTraceparent: d, onRequestSpanEnd: l });
                if (n) {
                    let r = aw(t.fetchData.url);
                    let a = r ? tz(r).host : undefined;
                    let o = r ? tK(r) : undefined;
                    n.setAttributes({ [tP]: o, [tq]: o, "server.address": a });
                    if (i) {
                        aB(n, e);
                    }
                    s?.(n, { headers: t.headers });
                }
            });
        }
        if (r) {
            t2(t => {
                let n = function (e, t, n, r, a, i) {
                    let o = e.xhr;
                    let s = o?.[t1];
                    if (!o || o.__sentry_own_request__ || !s)
                        return;
                    let { url: l, method: u } = s;
                    let c = (0, n8.hasSpansEnabled)() && t(l);
                    if (e.endTimestamp) {
                        let t = o.__sentry_xhr_span_id__;
                        if (!t)
                            return;
                        let n = r[t];
                        if (n) {
                            (c && undefined !== s.status_code && ((0, rn.setHttpStatus)(n, s.status_code), n.end(), i?.(n, { headers: aC(aO(o)), error: e.error })), delete r[t]);
                        }
                        return;
                    }
                    let p = aw(l);
                    let d = p ? tz(p) : tz(l);
                    let f = p ? tK(p) : undefined;
                    let g = tK(tV(l));
                    let m = (0, S.getClient)();
                    let h = !!(0, F.getActiveSpan)();
                    let _ = h || !!m && (0, ev.hasSpanStreamingEnabled)(m);
                    let T = c && _ ? (0, rr.startInactiveSpan)({ name: `${u} ${g}`, attributes: { url: tK(l), type: "xhr", "http.method": u, "http.url": f, [tq]: f, "server.address": d?.host, [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.http.browser", [$.SEMANTIC_ATTRIBUTE_SENTRY_OP]: "http.client", ...d?.search && { "http.query": d?.search }, ...d?.hash && { "http.fragment": d?.hash } } }) : new re.SentryNonRecordingSpan;
                    let E = (0, rr.spanIsIgnored)(T) && h ? undefined : T;
                    c && !_ && m?.recordDroppedEvent("no_parent_span", "span");
                    o.__sentry_xhr_span_id__ = T.spanContext().spanId;
                    r[o.__sentry_xhr_span_id__] = T;
                    n(l) && function (e, t, n) {
                        let { "sentry-trace": r, baggage: a, traceparent: i } = av({ span: t, propagateTraceparent: n });
                        if (r) {
                            (function (e, t, n, r) {
                                let a = e.__sentry_xhr_v3__?.request_headers;
                                if (!a?.["sentry-trace"] && e.setRequestHeader)
                                    try {
                                        if (e.setRequestHeader("sentry-trace", t), r && !a?.traceparent && e.setRequestHeader("traceparent", r), n) {
                                            let t = a?.baggage;
                                            t && t.split(",").some(e => e.trim().startsWith("sentry-")) || e.setRequestHeader("baggage", n);
                                        }
                                    }
                                    catch { }
                            })(e, r, a, i);
                        }
                    }(o, (0, n8.hasSpansEnabled)() && _ ? E : undefined, a);
                    m && m.emit("beforeOutgoingRequestSpan", T, e);
                    return T;
                }(t, u, c, p, d, l);
                if (n) {
                    (i && aB(n, e), s?.(n, { headers: aC(t.xhr.__sentry_xhr_v3__?.request_headers) }));
                }
            });
        }
    }
    function aB(e, t) {
        let { url: n } = (0, F.spanToJSON)(e).data;
        if (!n || "string" != typeof n)
            return;
        let r = () => void setTimeout(a);
        if ((0, ev.hasSpanStreamingEnabled)(t)) {
            let t = e.end.bind(e);
            e.end = e => { let n = e ?? (0, eo.timestampInSeconds)(); let i = false; let o = () => { i || (i = true, setTimeout(a), t(n), clearTimeout(s)); }; r = o; let s = setTimeout(o, 300); };
        }
        let a = rY("resource", ({ entries: t }) => {
            t.forEach(t => {
                if ("resource" === t.entryType && "initiatorType" in t && "string" == typeof t.nextHopProtocol && ("fetch" === t.initiatorType || "xmlhttprequest" === t.initiatorType) && t.name.endsWith(n)) {
                    (e.setAttributes(ae(t)), r());
                }
            });
        });
    }
    e.s(["defaultRequestInstrumentationOptions", 0, aU, "instrumentOutgoingRequests", 0, aL], 295009);
    let ax = /Googlebot|Google-InspectionTool|Storebot-Google|Bingbot|Slurp|DuckDuckBot|Baiduspider|YandexBot|Facebot|facebookexternalhit|LinkedInBot|Twitterbot|Applebot/i;
    function aP() { let e = ti.navigator; return !!e?.userAgent && ax.test(e.userAgent); }
    let aD = { ...ra, instrumentNavigation: true, instrumentPageLoad: true, markBackgroundSpan: true, enableLongTask: true, enableLongAnimationFrame: true, enableInp: true, ignoreResourceSpans: [], ignorePerformanceApiSpans: [], detectRedirects: true, linkPreviousTrace: "in-memory", consistentTraceSampling: false, enableReportPageLoaded: false, _experiments: {}, ...aU };
    let ak = (e = {}) => {
        let t;
        let n;
        if ("enableElementTiming" in e) {
            (0, m.consoleSandbox)(() => { console.warn("[Sentry] `enableElementTiming` is deprecated and no longer has any effect. Use the standalone `elementTimingIntegration` instead."); });
        }
        let r = { name: undefined, source: undefined };
        let a = ti.document;
        let { enableInp: i, enableLongTask: o, enableLongAnimationFrame: s, _experiments: { enableInteractions: l, enableStandaloneClsSpans: u, enableStandaloneLcpSpans: c }, beforeStartSpan: p, idleTimeout: d, finalTimeout: f, childSpanTimeout: g, markBackgroundSpan: _, traceFetch: T, traceXHR: E, trackFetchStreamPerformance: v, shouldCreateSpanForRequest: y, enableHTTPTimings: b, ignoreResourceSpans: I, ignorePerformanceApiSpans: N, instrumentPageLoad: R, instrumentNavigation: A, detectRedirects: O, linkPreviousTrace: w, consistentTraceSampling: U, enableReportPageLoaded: L, onRequestSpanStart: B, onRequestSpanEnd: x } = { ...aD, ...e };
        let P = aP();
        function D(e, t, i = true, o) {
            let s = "pageload" === t.op;
            let l = t.name;
            let u = p ? p(t) : t;
            let c = tW(o || tr());
            let m = { ...c?.pathname && { [tj]: c.pathname }, ...c && !tH(c) && { [tq]: c.href }, ...u.attributes };
            if (l !== u.name && (m[$.SEMANTIC_ATTRIBUTE_SENTRY_SOURCE] = "custom"), u.attributes = m, !i) {
                let e = (0, eo.dateTimestampInSeconds)();
                (0, rr.startInactiveSpan)({ ...u, startTime: e }).end(e);
                return;
            }
            r.name = u.name;
            r.source = m[$.SEMANTIC_ATTRIBUTE_SENTRY_SOURCE];
            let h = ri(u, { idleTimeout: d, finalTimeout: f, childSpanTimeout: g, disableAutoFinish: s, beforeSpanEnd: t => {
                    !function (e, t) {
                        let n = r4();
                        let r = (0, eo.browserPerformanceTimeOrigin)();
                        if (!n?.getEntries || !r)
                            return;
                        let { spanStreamingEnabled: a, ignorePerformanceApiSpans: i, ignoreResourceSpans: o } = t;
                        let s = r3(r);
                        let l = n.getEntries();
                        let { op: u, start_timestamp: c } = (0, F.spanToJSON)(e);
                        l.slice(at).forEach(t => {
                            let n = r3(t.startTime);
                            let r = r3(Math.max(0, t.duration));
                            if ("navigation" !== u || !c || !(s + n < c))
                                switch (t.entryType) {
                                    case "navigation":
                                        var a;
                                        var l;
                                        var p;
                                        var d;
                                        var f;
                                        var g;
                                        let m;
                                        let h;
                                        let _;
                                        a = e, l = t, p = s, ["unloadEvent", "redirect", "domContentLoadedEvent", "loadEvent", "connect"].forEach(e => { aa(a, l, e, p); }), aa(a, l, "secureConnection", p, "TLS/SSL"), aa(a, l, "fetch", p, "cache"), aa(a, l, "domainLookup", p, "DNS"), d = a, f = l, m = (g = p) + r3(f.requestStart), h = g + r3(f.responseEnd), _ = g + r3(f.responseStart), f.responseEnd && (r1(d, m, h, { op: "browser.request", name: f.name, attributes: { [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.ui.browser.metrics" } }), r1(d, _, h, { op: "browser.response", name: f.name, attributes: { [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.ui.browser.metrics" } }));
                                        break;
                                    case "mark":
                                    case "paint":
                                    case "measure":
                                        !function (e, t, n, r, a, i) {
                                            if (function (e) {
                                                if (e?.entryType === "measure")
                                                    try {
                                                        return "Components ⚛" === e.detail.devtools.track;
                                                    }
                                                    catch {
                                                        return;
                                                    }
                                            }(t) || ["mark", "measure"].includes(t.entryType) && (0, C.stringMatchesSomePattern)(t.name, i))
                                                return;
                                            let o = rd(false);
                                            let s = a + Math.max(n, r3(o ? o.requestStart : 0));
                                            let l = a + n;
                                            let u = l + r;
                                            let c = { [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.resource.browser.metrics" };
                                            if (s !== l) {
                                                (c["sentry.browser.measure_happened_before_request"] = true, c["sentry.browser.measure_start_time"] = s);
                                            }
                                            (function (e, t) {
                                                try {
                                                    let n = t.detail;
                                                    if (!n)
                                                        return;
                                                    if ("object" == typeof n) {
                                                        for (let [t, r] of Object.entries(n))
                                                            if (r && (0, er.isPrimitive)(r))
                                                                e[`sentry.browser.measure.detail.${t}`] = r;
                                                            else if (undefined !== r)
                                                                try {
                                                                    e[`sentry.browser.measure.detail.${t}`] = JSON.stringify(r);
                                                                }
                                                                catch { }
                                                        return;
                                                    }
                                                    if ((0, er.isPrimitive)(n)) {
                                                        e["sentry.browser.measure.detail"] = n;
                                                        return;
                                                    }
                                                    try {
                                                        e["sentry.browser.measure.detail"] = JSON.stringify(n);
                                                    }
                                                    catch { }
                                                }
                                                catch { }
                                            })(c, t);
                                            if (s <= u) {
                                                r1(e, s, u, { name: t.name, op: t.entryType, attributes: c });
                                            }
                                        }(e, t, n, r, s, i);
                                        break;
                                    case "resource": !function (e, t, n, r, a, i, o) {
                                        var s;
                                        var l;
                                        if ("xmlhttprequest" === t.initiatorType || "fetch" === t.initiatorType)
                                            return;
                                        let u = t.initiatorType ? `resource.${t.initiatorType}` : "resource.other";
                                        if (o?.includes(u))
                                            return;
                                        let c = { [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.resource.browser.metrics" };
                                        let p = tz(n);
                                        if (p.protocol) {
                                            (c["url.scheme"] = p.protocol.split(":").pop());
                                        }
                                        if (p.host) {
                                            (c["server.address"] = p.host);
                                        }
                                        c["url.same_origin"] = n.includes(tX.location.origin);
                                        c[tq] = n;
                                        s = t;
                                        l = c;
                                        [["responseStatus", "http.response.status_code"], ["transferSize", "http.response_transfer_size"], ["encodedBodySize", "http.response_content_length"], ["decodedBodySize", "http.decoded_response_content_length"], ["renderBlockingStatus", "resource.render_blocking_status"], ["deliveryType", "http.response_delivery_type"]].forEach(([e, t]) => {
                                            let n = s[e];
                                            if (null != n && ("number" == typeof n && n < 0x7fffffff || "string" == typeof n)) {
                                                (l[t] = n);
                                            }
                                        });
                                        let d = { ...c, ...ae(t) };
                                        let f = i + r;
                                        r1(e, f, f + a, { name: n.replace(tX.location.origin, ""), op: u, attributes: d });
                                    }(e, t, t.name, n, r, s, o);
                                }
                        });
                        at = Math.max(l.length - 1, 0);
                        (function (e, t) {
                            let n = tX.navigator;
                            if (!n)
                                return;
                            let r = n.connection;
                            if (r) {
                                (r.effectiveType && e.setAttribute(t ? "network.connection.effective_type" : "effectiveConnectionType", r.effectiveType), r.type && e.setAttribute(t ? "network.connection.type" : "connectionType", r.type), r0(r.rtt) && (t ? e.setAttribute("network.connection.rtt", r.rtt) : "pageload" === (0, F.spanToJSON)(e).op && (0, rc.setMeasurement)("connection.rtt", r.rtt, "millisecond")));
                            }
                            if (r0(n.deviceMemory)) {
                                (t ? e.setAttribute("device.memory.estimated_capacity", n.deviceMemory) : e.setAttribute("deviceMemory", `${n.deviceMemory} GB`));
                            }
                            if (r0(n.hardwareConcurrency)) {
                                (t ? e.setAttribute("device.processor_count", n.hardwareConcurrency) : e.setAttribute("hardwareConcurrency", String(n.hardwareConcurrency)));
                            }
                        })(e, a);
                    }(t, { ignoreResourceSpans: I, ignorePerformanceApiSpans: N, spanStreamingEnabled: (0, ev.hasSpanStreamingEnabled)(e) });
                    aj(e, undefined);
                    let r = (0, S.getCurrentScope)();
                    let a = r.getPropagationContext();
                    r.setPropagationContext({ ...a, traceId: h.spanContext().traceId, sampled: (0, F.spanIsSampled)(h), dsc: (0, eE.getDynamicSamplingContextFromSpan)(t) });
                    if (s) {
                        (n = undefined);
                    }
                }, trimIdleSpanEndTimestamp: !L });
            function _() {
                if (a && ["interactive", "complete"].includes(a.readyState)) {
                    (e.emit("idleSpanEnableAutoFinish", h), a.removeEventListener("readystatechange", _));
                }
            }
            if (s && L) {
                (n = h);
            }
            aj(e, h);
            if (s && !L && a) {
                (a.addEventListener("readystatechange", _), _());
            }
        }
        return { name: "BrowserTracing", setup(e) {
                if (P) {
                    if (t8) {
                        m.debug.log("[Tracing] Skipping browserTracingIntegration setup for bot user agent.");
                    }
                    return;
                }
                if (rs(), s && h.GLOBAL_OBJ.PerformanceObserver && PerformanceObserver.supportedEntryTypes?.includes("long-animation-frame") ? new PerformanceObserver(e => {
                    let t = (0, F.getActiveSpan)();
                    if (t)
                        for (let n of e.getEntries()) {
                            if (!n.scripts[0])
                                continue;
                            let e = r3((0, eo.browserPerformanceTimeOrigin)() + n.startTime);
                            let { start_timestamp: r, op: a } = (0, F.spanToJSON)(t);
                            if ("navigation" === a && r && e < r)
                                continue;
                            let i = r3(n.duration);
                            let o = { [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.ui.browser.metrics" };
                            let { invoker: s, invokerType: l, sourceURL: u, sourceFunctionName: c, sourceCharPosition: p } = n.scripts[0];
                            o["browser.script.invoker"] = s;
                            o["browser.script.invoker_type"] = l;
                            if (u) {
                                (o["code.filepath"] = u);
                            }
                            if (c) {
                                (o["code.function"] = c);
                            }
                            if (-1 !== p) {
                                (o["browser.script.source_char_position"] = p);
                            }
                            r1(t, e, e + i, { name: "Main UI thread blocked", op: "ui.long-animation-frame", attributes: o });
                        }
                }).observe({ type: "long-animation-frame", buffered: true }) : o && rY("longtask", ({ entries: e }) => {
                    let t = (0, F.getActiveSpan)();
                    if (!t)
                        return;
                    let { op: n, start_timestamp: r } = (0, F.spanToJSON)(t);
                    for (let a of e) {
                        let e = r3((0, eo.browserPerformanceTimeOrigin)() + a.startTime);
                        let i = r3(a.duration);
                        "navigation" === n && r && e < r || r1(t, e, e + i, { name: "Main UI thread blocked", op: "ui.long-task", attributes: { [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.ui.browser.metrics" } });
                    }
                }), l && rY("event", ({ entries: e }) => {
                    let t = (0, F.getActiveSpan)();
                    if (t) {
                        for (let n of e)
                            if ("click" === n.name) {
                                let e = r3((0, eo.browserPerformanceTimeOrigin)() + n.startTime);
                                let r = r3(n.duration);
                                let a = { name: t7(n.target), op: `ui.interaction.${n.name}`, startTime: e, attributes: { [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.ui.browser.metrics" } };
                                let i = ta(n.target);
                                if (i) {
                                    (a.attributes["ui.component_name"] = i);
                                }
                                r1(t, e, e + r, a);
                            }
                    }
                }), O && a) {
                    let e = () => { t = (0, eo.timestampInSeconds)(); };
                    addEventListener("click", e, { capture: true });
                    addEventListener("keydown", e, { capture: true, passive: true });
                }
                function r() {
                    let t = e[aq];
                    if (t && !(0, F.spanToJSON)(t).timestamp) {
                        (t8 && m.debug.log(`[Tracing] Finishing current active span with op: ${(0, F.spanToJSON)(t).op}`), t.setAttribute($.SEMANTIC_ATTRIBUTE_SENTRY_IDLE_SPAN_FINISH_REASON, "cancelled"), t.end());
                    }
                }
                e.on("startNavigationSpan", (n, a) => {
                    if ((0, S.getClient)() !== e)
                        return;
                    if (a?.isRedirect) {
                        if (t8) {
                            m.debug.warn("[Tracing] Detected redirect, navigation span will not be the root span, but a child span.");
                        }
                        D(e, { op: "navigation.redirect", ...n }, false, a.url);
                        return;
                    }
                    t = undefined;
                    r();
                    (0, S.getIsolationScope)().setPropagationContext({ traceId: (0, rl.generateTraceId)(), sampleRand: Math.random(), propagationSpanId: (0, n8.hasSpansEnabled)() ? undefined : (0, rl.generateSpanId)() });
                    let i = (0, S.getCurrentScope)();
                    i.setPropagationContext({ traceId: (0, rl.generateTraceId)(), sampleRand: Math.random(), propagationSpanId: (0, n8.hasSpansEnabled)() ? undefined : (0, rl.generateSpanId)() });
                    i.setSDKProcessingMetadata({ normalizedRequest: undefined });
                    D(e, { op: "navigation", ...n, parentSpan: null, forceTransaction: true }, true, a?.url);
                });
                e.on("startPageLoadSpan", (t, n = {}) => {
                    if ((0, S.getClient)() !== e)
                        return;
                    r();
                    let a = n.sentryTrace || aF("sentry-trace") || aG("sentry-trace");
                    let i = n.baggage || aF("baggage") || aG("baggage");
                    let o = (0, ru.propagationContextFromHeaders)(a, i);
                    let s = (0, S.getCurrentScope)();
                    s.setPropagationContext(o);
                    (0, n8.hasSpansEnabled)() || (s.getPropagationContext().propagationSpanId = (0, rl.generateSpanId)());
                    s.setSDKProcessingMetadata({ normalizedRequest: tu() });
                    D(e, { op: "pageload", ...t });
                });
                e.on("endPageloadSpan", () => {
                    if (L && n) {
                        (n.setAttribute($.SEMANTIC_ATTRIBUTE_SENTRY_IDLE_SPAN_FINISH_REASON, "reportPageLoaded"), n.end());
                    }
                });
            }, afterAllSetup(e) {
                var n;
                var a;
                var o;
                var s;
                var p;
                let h;
                if (P)
                    return;
                if (e.addIntegration && !e.getIntegrationByName?.(am)) {
                    e.addIntegration(ah({ ignore: i ? [] : ["inp"], _experiments: { enableStandaloneClsSpans: u, enableStandaloneLcpSpans: c } }));
                }
                let I = tr();
                if ("off" !== w && function (e, { linkPreviousTrace: t, consistentTraceSampling: n }) {
                    let r = "session-storage" === t;
                    let a = r ? function () {
                        try {
                            let e = ti.sessionStorage?.getItem(a_);
                            return JSON.parse(e);
                        }
                        catch {
                            return;
                        }
                    }() : undefined;
                    e.on("spanStart", e => {
                        if ((0, F.getRootSpan)(e) !== e)
                            return;
                        let t = (0, S.getCurrentScope)().getPropagationContext();
                        a = function (e, t, n) {
                            let r = (0, F.spanToJSON)(t);
                            let a = { spanContext: t.spanContext(), startTimestamp: r.start_timestamp, sampleRate: function () {
                                    try {
                                        let e = Number(r.data?.[$.SEMANTIC_ATTRIBUTE_SENTRY_SAMPLE_RATE] ?? n.dsc?.sample_rate);
                                        return Number.isNaN(e) ? 0 : e;
                                    }
                                    catch {
                                        return 0;
                                    }
                                }(), sampleRand: n.sampleRand };
                            if (!e)
                                return a;
                            let i = e.spanContext;
                            return i.traceId === r.trace_id ? e : (Date.now() / 1e3 - e.startTimestamp <= 3600 && (t8 && m.debug.log(`Adding previous_trace \`${JSON.stringify(i)}\` link to span \`${JSON.stringify({ op: r.op, ...t.spanContext() })}\``), t.addLink({ context: i, attributes: { [$.SEMANTIC_LINK_ATTRIBUTE_LINK_TYPE]: "previous_trace" } }), t.setAttribute("sentry.previous_trace", `${i.traceId}-${i.spanId}-${+!!aT(i)}`)), a);
                        }(a, e, t);
                        if (r) {
                            (function (e) {
                                try {
                                    ti.sessionStorage.setItem(a_, JSON.stringify(e));
                                }
                                catch (e) {
                                    if (t8) {
                                        m.debug.warn("Could not store previous trace in sessionStorage", e);
                                    }
                                }
                            })(a);
                        }
                    });
                    let i = true;
                    if (n) {
                        e.on("beforeSampling", e => {
                            if (!a)
                                return;
                            let t = (0, S.getCurrentScope)();
                            let n = t.getPropagationContext();
                            if (i && n.parentSpanId) {
                                i = false;
                                return;
                            }
                            t.setPropagationContext({ ...n, dsc: { ...n.dsc, sample_rate: String(a.sampleRate), sampled: String(aT(a.spanContext)) }, sampleRand: a.sampleRand });
                            e.parentSampled = aT(a.spanContext);
                            e.parentSampleRate = a.sampleRate;
                            e.spanAttributes = { ...e.spanAttributes, [$.SEMANTIC_ATTRIBUTE_SENTRY_PREVIOUS_TRACE_SAMPLE_RATE]: a.sampleRate };
                        });
                    }
                }(e, { linkPreviousTrace: w, consistentTraceSampling: U }), ti.location) {
                    if (R) {
                        let t = (0, eo.browserPerformanceTimeOrigin)();
                        aM(e, { name: ti.location.pathname, startTime: t ? t / 1e3 : undefined, attributes: { [$.SEMANTIC_ATTRIBUTE_SENTRY_SOURCE]: "url", [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.pageload.browser" } });
                    }
                    if (A) {
                        t3(({ to: n, from: r }) => {
                            var a;
                            var i;
                            let o;
                            let s;
                            if (undefined === r && I?.indexOf(n) !== -1) {
                                I = undefined;
                                return;
                            }
                            I = undefined;
                            let l = tW(n);
                            let u = e[aq];
                            let c = u && O && (a = u, i = t, o = (0, F.spanToJSON)(a), !((s = (0, eo.dateTimestampInSeconds)()) - o.start_timestamp > 1.5) && (!i || !(s - i <= 1.5)));
                            a$(e, { name: l?.pathname || ti.location.pathname, attributes: { [$.SEMANTIC_ATTRIBUTE_SENTRY_SOURCE]: "url", [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.navigation.browser" } }, { url: n, isRedirect: c });
                        });
                    }
                }
                if (_) {
                    (ti.document ? ti.document.addEventListener("visibilitychange", () => {
                        let e = (0, F.getActiveSpan)();
                        if (!e)
                            return;
                        let t = (0, F.getRootSpan)(e);
                        if (ti.document.hidden && t) {
                            let e = "cancelled";
                            let { op: n, status: r } = (0, F.spanToJSON)(t);
                            if (t8) {
                                m.debug.log(`[Tracing] Transaction: ${e} -> since tab moved to the background, op: ${n}`);
                            }
                            r || t.setStatus({ code: rn.SPAN_STATUS_ERROR, message: e });
                            t.setAttribute("sentry.cancellation_reason", "document.hidden");
                            t.end();
                        }
                    }) : t8 && m.debug.warn("[Tracing] Could not set up background tab detection due to lack of global document"));
                }
                if (l) {
                    (n = e, a = d, o = f, s = g, p = r, ti.document && addEventListener("click", () => {
                        let e = "ui.action.click";
                        let t = function (e) { return e[aq]; }(n);
                        if (t && ["navigation", "pageload"].includes((0, F.spanToJSON)(t).op)) {
                            if (t8) {
                                m.debug.warn(`[Tracing] Did not create ${e} span because a pageload or navigation span is in progress.`);
                            }
                            return;
                        }
                        if (h && (h.setAttribute($.SEMANTIC_ATTRIBUTE_SENTRY_IDLE_SPAN_FINISH_REASON, "interactionInterrupted"), h.end(), h = undefined), !p.name) {
                            if (t8) {
                                m.debug.warn(`[Tracing] Did not create ${e} transaction because _latestRouteName is missing.`);
                            }
                            return;
                        }
                        h = ri({ name: p.name, op: e, attributes: { [$.SEMANTIC_ATTRIBUTE_SENTRY_SOURCE]: p.source || "url" } }, { idleTimeout: a, finalTimeout: o, childSpanTimeout: s });
                    }, { capture: true }));
                }
                aL(e, { traceFetch: T, traceXHR: E, tracePropagationTargets: e.getOptions().tracePropagationTargets, shouldCreateSpanForRequest: y, enableHTTPTimings: b, onRequestSpanStart: B, onRequestSpanEnd: x });
                if (v) {
                    e.addIntegration(al());
                }
            } };
    };
    function aM(e, t, n) { e.emit("startPageLoadSpan", t, n); (0, S.getCurrentScope)().setTransactionName(t.name); let r = e[aq]; r && e.emit("afterStartPageLoadSpan", r); return r; }
    function a$(e, t, n) { let { url: r, isRedirect: a } = n || {}; e.emit("beforeStartNavigationSpan", t, { isRedirect: a, url: r }); e.emit("startNavigationSpan", t, { isRedirect: a, url: r }); let i = (0, S.getCurrentScope)(); i.setTransactionName(t.name); r && !a && i.setSDKProcessingMetadata({ normalizedRequest: { ...tu(), url: r } }); return e[aq]; }
    function aF(e) { let t = ti.document; let n = t?.querySelector(`meta[name=${e}]`); return n?.getAttribute("content") || undefined; }
    function aG(e) { let t = ti.performance?.getEntriesByType?.("navigation")[0]; let n = t?.serverTiming?.find(t => t.name === e); return n?.description; }
    let aq = "_sentry_idleSpan";
    function aj(e, t) { (0, D.addNonEnumerableProperty)(e, aq, t); }
    function aY(e) {
        try {
            return new URL(e, tX.location.origin).toString();
        }
        catch {
            return e;
        }
    }
    e.s(["browserTracingIntegration", 0, ak, "isBotUserAgent", 0, aP, "startBrowserTracingNavigationSpan", 0, a$, "startBrowserTracingPageLoadSpan", 0, aM], 260516);
    e.s(["getAbsoluteUrl", 0, aY], 995592);
    let aH = h.GLOBAL_OBJ;
    let aW = null;
    let aJ = new Map;
    let az = new Map;
    function aV(e) {
        let t = e.split("/").filter(Boolean);
        let n = 0;
        for (let e of t)
            if (e.startsWith(":")) {
                let t = e.substring(1);
                t.endsWith("*?") ? n += 1e3 : t.endsWith("*") ? n += 100 : n += 10;
            }
        t.length > 0 && (n += 1 / t.length);
        return n;
    }
    function aK(e) {
        if (aJ.has(e))
            return aJ.get(e) ?? null;
        try {
            let t = new RegExp(e);
            aJ.set(e, t);
            return t;
        }
        catch (t) {
            n9.DEBUG_BUILD && m.debug.warn("Could not compile regex", { regexString: e, error: t });
            return null;
        }
    }
    function aX() {
        if (!aH?._sentryRouteManifest || "string" != typeof aH._sentryRouteManifest)
            return null;
        let e = aH._sentryRouteManifest;
        if (aW && d === e)
            return aW;
        aJ.clear();
        az.clear();
        let t = { staticRoutes: [], dynamicRoutes: [], isrRoutes: [] };
        try {
            if (t = JSON.parse(e), !Array.isArray(t.staticRoutes) || !Array.isArray(t.dynamicRoutes))
                return null;
            aW = t;
            d = e;
            return t;
        }
        catch {
            n9.DEBUG_BUILD && m.debug.warn("Could not extract route manifest");
            return null;
        }
    }
    let aQ = e => {
        let t = aX();
        if (!t)
            return;
        let n = e.length > 1 && e.endsWith("/") ? e.slice(0, -1) : e;
        if (az.has(n))
            return az.get(n);
        let { staticRoutes: r, dynamicRoutes: a } = t;
        if (!Array.isArray(r) || !Array.isArray(a))
            return;
        let i = (function (e, t, n) {
            let r = [];
            if (t.some(t => t.path === e))
                return r;
            for (let t of n)
                if (t.regex) {
                    let n = aK(t.regex);
                    if (n?.test(e)) {
                        r.push(t.path);
                    }
                }
            if (!e.startsWith("/:")) {
                for (let t of n)
                    if (t.hasOptionalPrefix && t.regex) {
                        let n = "/" === e ? "/SENTRY_OPTIONAL_PREFIX" : `/SENTRY_OPTIONAL_PREFIX${e}`;
                        let a = aK(t.regex);
                        if (a?.test(n)) {
                            r.push(t.path);
                        }
                    }
            }
            return r;
        })(n, r, a).sort((e, t) => aV(e) - aV(t))[0];
        az.set(n, i);
        return i;
    };
    function aZ(e) { return e.length > 1 && e.endsWith("/") ? e.slice(0, -1) : e; }
    function a0(e, t, n) { e.setAttributes({ [tj]: t, [tq]: aY(n) }); }
    let a1 = "incomplete-app-router-transaction";
    let a2 = "router-patch";
    let a4 = { current: undefined };
    function a3(e) { let t = aZ(ti.location.pathname); let n = aQ(t); let r = (0, eo.browserPerformanceTimeOrigin)(); aM(e, { name: n ?? t, startTime: r ? r / 1e3 : undefined, attributes: { [$.SEMANTIC_ATTRIBUTE_SENTRY_OP]: "pageload", [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.pageload.nextjs.app_router_instrumentation", [$.SEMANTIC_ATTRIBUTE_SENTRY_SOURCE]: n ? "route" : "url", ...n && { [tY]: n } } }); }
    let a5 = h.GLOBAL_OBJ;
    let a6 = h.GLOBAL_OBJ;
    function a9(e) {
        f = (t, n) => {
            let r = g.default.env._sentryBasePath ?? a6._sentryBasePath;
            let a = r && !t.startsWith(r) ? `${r}${t}` : t;
            let i = aZ(new URL(a, ti.location.href).pathname);
            let o = aQ(i);
            let s = o ?? i;
            if ("router-patch" === a2) {
                (a2 = "transition-start-hook");
            }
            let l = a4.current;
            l ? (l.updateName(s), l.setAttributes({ "navigation.type": `router.${n}`, [$.SEMANTIC_ATTRIBUTE_SENTRY_SOURCE]: o ? "route" : "url", ...o && { [tY]: o } }), a0(l, i, a), a4.current = undefined) : a$(e, { name: s, attributes: { [$.SEMANTIC_ATTRIBUTE_SENTRY_OP]: "navigation", [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.navigation.nextjs.app_router_instrumentation", [$.SEMANTIC_ATTRIBUTE_SENTRY_SOURCE]: o ? "route" : "url", "navigation.type": `router.${n}`, ...o && { [tY]: o } } }, { url: aY(a) });
        };
        ti.addEventListener("popstate", () => { let t = aZ(ti.location.pathname); let n = aQ(t); a4.current?.isRecording() ? (a4.current.updateName(n ?? t), a4.current.setAttribute($.SEMANTIC_ATTRIBUTE_SENTRY_SOURCE, n ? "route" : "url"), n && a4.current.setAttribute(tY, n), a0(a4.current, t, ti.location.href)) : a4.current = a$(e, { name: n ?? t, attributes: { [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.navigation.nextjs.app_router_instrumentation", [$.SEMANTIC_ATTRIBUTE_SENTRY_SOURCE]: n ? "route" : "url", "navigation.type": "browser.popstate", ...n && { [tY]: n } } }, { url: aY(t) }); });
        let t = false;
        let n = 0;
        let r = setInterval(() => {
            n++;
            let a = a5?.next?.router ?? a5?.nd?.router;
            t || n > 500 ? clearInterval(r) : a && (clearInterval(r), t = true, ie(e, a, a4), ["nd", "next"].forEach(t => {
                let n = a5[t];
                if (n) {
                    (a5[t] = new Proxy(n, { set: (t, n, r) => ("router" === n && "object" == typeof r && null !== r && ie(e, r, a4), t[n] = r, true) }));
                }
            }));
        }, 20);
    }
    function a7(e) {
        try {
            return new URL(e, "http://example.com/").pathname;
        }
        catch {
            return "/";
        }
    }
    let a8 = new WeakSet;
    function ie(e, t, n) {
        a8.has(t) || (a8.add(t), ["back", "forward", "push", "replace"].forEach(r => {
            if (t?.[r]) {
                (t[r] = new Proxy(t[r], { apply(t, a, i) {
                        if ("router-patch" !== a2)
                            return t.apply(a, i);
                        let o = a1;
                        let s = { [$.SEMANTIC_ATTRIBUTE_SENTRY_OP]: "navigation", [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.navigation.nextjs.app_router_instrumentation", [$.SEMANTIC_ATTRIBUTE_SENTRY_SOURCE]: "url" };
                        let l = i[0];
                        let u = g.default.env._sentryBasePath ?? a6._sentryBasePath;
                        let c = u && "string" == typeof l && !l.startsWith(u) ? `${u}${l}` : l;
                        "push" === r ? (o = aZ(a7(c)), s["navigation.type"] = "router.push") : "replace" === r ? (o = aZ(a7(c)), s["navigation.type"] = "router.replace") : "back" === r ? s["navigation.type"] = "router.back" : "forward" === r && (s["navigation.type"] = "router.forward");
                        let p = aQ(o);
                        let d = "back" === r || "forward" === r ? undefined : aY(c);
                        n.current = a$(e, { name: p ?? o, attributes: { ...s, [$.SEMANTIC_ATTRIBUTE_SENTRY_SOURCE]: p ? "route" : "url", ...p && { [tY]: p } } }, d ? { url: d } : undefined);
                        return t.apply(a, i);
                    } }));
            }
        }));
    }
    e.s(["INCOMPLETE_APP_ROUTER_INSTRUMENTATION_TRANSACTION_NAME", 0, a1, "appRouterInstrumentNavigation", 0, a9, "appRouterInstrumentPageLoad", 0, a3, "captureRouterTransitionStart", 0, function (e, t) {
            if (f) {
                f(e, t);
            }
        }], 164115);
    var it = e.i(185322);
    let ir = it.default.events ? it.default : it.default.default;
    function ia(e = {}) {
        let t = ak({ ...e, instrumentNavigation: false, instrumentPageLoad: false, onRequestSpanStart(...t) { let [n, { headers: r }] = t; r?.get("next-router-prefetch") && n?.setAttribute("http.request.prefetch", true); return e.onRequestSpanStart?.(...t); } });
        let { instrumentPageLoad: n = true, instrumentNavigation: r = true } = e;
        return { ...t, afterAllSetup(e) {
                if (!aP()) {
                    (r && function (e) {
                        if (ti.document.getElementById("__NEXT_DATA__"))
                            ir.events.on("routeChangeStart", t => {
                                let n;
                                let r;
                                let a = tV(t);
                                let i = function (e) {
                                    let t = ti.__BUILD_MANIFEST?.sortedPages;
                                    if (t)
                                        return t.find(t => { let n; let r; let a; let i = (n = t.split("/"), r = "", n[n.length - 1]?.match(/^\[\[\.\.\..+\]\]$/) && (n.pop(), r = "(?:/(.+?))?"), a = n.map(e => e.replace(/^\[\.\.\..+\]$/, "(.+?)").replace(/^\[.*\]$/, "([^/]+?)")).join("/"), RegExp(`^${a}${r}(?:/)?$`)); return e.match(i); });
                                }(a);
                                i ? (n = i, r = "route") : (n = a, r = "url");
                                a$(e, { name: n, attributes: { [$.SEMANTIC_ATTRIBUTE_SENTRY_OP]: "navigation", [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.navigation.nextjs.pages_router_instrumentation", [$.SEMANTIC_ATTRIBUTE_SENTRY_SOURCE]: r, ..."route" === r && { [tY]: n } } }, { url: aY(t) });
                            });
                        else
                            a9(e);
                    }(e), t.afterAllSetup(e), n && (ti.document.getElementById("__NEXT_DATA__") ? function (e) {
                        let { route: t, params: n, sentryTrace: r, baggage: a } = function () {
                            let e;
                            let t = ti.document.getElementById("__NEXT_DATA__");
                            if (t?.innerHTML)
                                try {
                                    e = JSON.parse(t.innerHTML);
                                }
                                catch {
                                    if (n9.DEBUG_BUILD) {
                                        m.debug.warn("Could not extract __NEXT_DATA__");
                                    }
                                }
                            if (!e)
                                return {};
                            let n = {};
                            let { page: r, query: a, props: i } = e;
                            n.route = r;
                            n.params = a;
                            i?.pageProps && (n.sentryTrace = i.pageProps._sentryTraceData, n.baggage = i.pageProps._sentryBaggage);
                            return n;
                        }();
                        let i = (0, aE.parseBaggageHeader)(a);
                        let o = t || ti.location.pathname;
                        if (i?.["sentry-transaction"] && "/_error" === o) {
                            (o = (o = i["sentry-transaction"]).replace(/^(GET|POST|PUT|DELETE|PATCH|HEAD|OPTIONS|TRACE|CONNECT)\s+/i, ""));
                        }
                        let s = (0, eo.browserPerformanceTimeOrigin)();
                        aM(e, { name: o, startTime: s ? s / 1e3 : undefined, attributes: { [$.SEMANTIC_ATTRIBUTE_SENTRY_OP]: "pageload", [$.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN]: "auto.pageload.nextjs.pages_router_instrumentation", [$.SEMANTIC_ATTRIBUTE_SENTRY_SOURCE]: t ? "route" : "url", ...t && { [tY]: t }, ...n && { ...n } } }, { sentryTrace: r, baggage: a });
                    }(e) : a3(e)));
                }
            } };
    }
    e.s(["browserTracingIntegration", 0, ia], 547005);
    let ii = /^(\S+:\\|\/?)([\s\S]*?)((?:\.{1,2}|[^/\\]+?|)(\.[^./\\]*|))(?:[/\\]*)$/;
    function io(...e) {
        let t = "";
        let n = false;
        for (let r = e.length - 1; r >= -1 && !n; r--) {
            let a = r >= 0 ? e[r] : "/";
            if (a) {
                (t = `${a}/${t}`, n = "/" === a.charAt(0));
            }
        }
        t = (function (e, t) {
            let n = 0;
            for (let t = e.length - 1; t >= 0; t--) {
                let r = e[t];
                "." === r ? e.splice(t, 1) : ".." === r ? (e.splice(t, 1), n++) : n && (e.splice(t, 1), n--);
            }
            if (t)
                for (; n--;)
                    e.unshift("..");
            return e;
        })(t.split("/").filter(e => !!e), !n).join("/");
        return (n ? "/" : "") + t || ".";
    }
    function is(e) {
        let t = 0;
        for (; t < e.length && "" === e[t]; t++)
            ;
        let n = e.length - 1;
        for (; n >= 0 && "" === e[n]; n--)
            ;
        return t > n ? [] : e.slice(t, n - t + 1);
    }
    let il = A((e = {}) => {
        let t = e.root;
        let n = e.prefix || "app:///";
        let r = "window" in h.GLOBAL_OBJ && !!h.GLOBAL_OBJ.window;
        let a = e.iteratee || function ({ isBrowser: e, root: t, prefix: n }) {
            return r => {
                if (!r.filename)
                    return r;
                let a = /^[a-zA-Z]:\\/.test(r.filename) || r.filename.includes("\\") && !r.filename.includes("/");
                let i = /^\//.test(r.filename);
                if (e) {
                    if (t) {
                        let e = r.filename;
                        if (0 === e.indexOf(t)) {
                            (r.filename = e.replace(t, n));
                        }
                    }
                }
                else if (a || i) {
                    let e;
                    let i;
                    let o = a ? r.filename.replace(/^[a-zA-Z]:/, "").replace(/\\/g, "/") : r.filename;
                    let s = t ? function (e, t) {
                        e = io(e).slice(1);
                        t = io(t).slice(1);
                        let n = is(e.split("/"));
                        let r = is(t.split("/"));
                        let a = Math.min(n.length, r.length);
                        let i = a;
                        for (let e = 0; e < a; e++)
                            if (n[e] !== r[e]) {
                                i = e;
                                break;
                            }
                        let o = [];
                        for (let e = i; e < n.length; e++)
                            o.push("..");
                        return (o = o.concat(r.slice(i))).join("/");
                    }(t, o) : (e = o.length > 1024 ? `<truncated>${o.slice(-1024)}` : o, (i = ii.exec(e)) ? i.slice(1) : [])[2] || "";
                    r.filename = `${n}${s}`;
                }
                return r;
            };
        }({ isBrowser: r, root: t, prefix: n });
        return { name: "RewriteFrames", processEvent(e) {
                let t = e;
                e.exception && Array.isArray(e.exception.values) && (t = function (e) {
                    try {
                        return { ...e, exception: { ...e.exception, values: e.exception.values.map(e => { var t; return { ...e, ...e.stacktrace && { stacktrace: { ...t = e.stacktrace, frames: t?.frames?.map(e => a(e)) } } }; }) } };
                    }
                    catch {
                        return e;
                    }
                }(t));
                return t;
            } };
    });
    e.s(["rewriteFramesIntegration", 0, il], 360936);
    let iu = /\/_next\/static\/chunks\/(main-|main-app-|polyfills-|webpack-|framework-|framework\.)[0-9a-f]+\.js(:\d+)*$/;
    let ic = A(({ assetPrefix: e, basePath: t, rewriteFramesAssetPrefixPath: n, experimentalThirdPartyOriginStackFrames: r }) => ({ ...il({ iteratee: a => {
                if (r) {
                    let n = "u" > typeof window && window.location ? window.location.origin : "";
                    if (a.filename?.startsWith(n) && !a.filename.endsWith(".js"))
                        return a;
                    if (e)
                        a.filename?.startsWith(e) && (a.filename = a.filename.replace(e, "app://"));
                    else if (t)
                        try {
                            let { origin: e } = new URL(a.filename);
                            if (e === n) {
                                (a.filename = a.filename?.replace(e, "app://").replace(t, ""));
                            }
                        }
                        catch { }
                }
                else
                    try {
                        let { origin: e } = new URL(a.filename);
                        a.filename = a.filename?.replace(e, "app://").replace(n, "");
                    }
                    catch { }
                r ? a.filename?.includes("/_next") && (a.filename = decodeURI(a.filename)) : a.filename?.startsWith("app:///_next") && (a.filename = decodeURI(a.filename));
                a.filename?.match(iu) && (a.in_app = false);
                return a;
            } }), name: "NextjsClientStackFrameNormalization" }));
    let ip = new class {
        constructor(e) { this._maxSize = e; this._cache = new Map; }
        get size() { return this._cache.size; }
        get(e) {
            let t = this._cache.get(e);
            if (undefined !== t)
                return this._cache.delete(e), this._cache.set(e, t), t;
        }
        set(e, t) {
            if (this._cache.size >= this._maxSize) {
                let e = this._cache.keys().next().value;
                this._cache.delete(e);
            }
            this._cache.set(e, t);
        }
        remove(e) { let t = this._cache.get(e); t && this._cache.delete(e); return t; }
        clear() { this._cache.clear(); }
        keys() { return Array.from(this._cache.keys()); }
        values() { let e = []; this._cache.forEach(t => e.push(t)); return e; }
    }(100);
    let id = h.GLOBAL_OBJ;
    let ig = false;
    let im = h.GLOBAL_OBJ;
    function ih(e) {
        if (iE(e))
            return `persisted ${e.operationName}`;
        if (iT(e)) {
            let { query: t, operationName: n } = e;
            let { operationName: r = n, operationType: a } = function (e) {
                let t = e.match(/^(?:\s*)(query|mutation|subscription)(?:\s*)(\w+)(?:\s*)[{(]/);
                if (t)
                    return { operationType: t[1], operationName: t[2] };
                let n = e.match(/^(?:\s*)(query|mutation|subscription)(?:\s*)[{(]/);
                return n ? { operationType: n[1], operationName: undefined } : { operationType: undefined, operationName: undefined };
            }(t);
            return r ? `${a} ${r}` : `${a}`;
        }
        return "unknown";
    }
    function i_(e) {
        let t;
        if ("xhr" in e) {
            let n = e.xhr[t1];
            t = n && aR(n.body)[0];
        }
        else
            t = aR(aA(e.input))[0];
        return t;
    }
    function iT(e) { return (0, er.isObjectLike)(e) && "string" == typeof e.query; }
    function iE(e) { return (0, er.isObjectLike)(e) && "string" == typeof e.operationName && (0, er.isObjectLike)(e.extensions) && (0, er.isObjectLike)(e.extensions.persistedQuery) && "string" == typeof e.extensions.persistedQuery.sha256Hash && "number" == typeof e.extensions.persistedQuery.version; }
    function iS(e) {
        try {
            let t = JSON.parse(e);
            if (iT(t) || iE(t))
                return t;
            return;
        }
        catch {
            return;
        }
    }
    e.s(["init", 0, function (e) {
            let t;
            let n;
            let r;
            let a;
            let i;
            let o;
            if (ig) {
                (0, m.consoleSandbox)(() => { console.warn("[@sentry/nextjs] You are calling `Sentry.init()` more than once on the client. This can happen if you have both a `sentry.client.config.ts` and a `instrumentation-client.ts` file with `Sentry.init()` calls. It is recommended to call `Sentry.init()` once in `instrumentation-client.ts`."); });
            }
            ig = true;
            if (!n9.DEBUG_BUILD && e.debug) {
                (0, m.consoleSandbox)(() => { console.warn("[@sentry/nextjs] You have enabled `debug: true`, but Sentry debug logging was removed from your bundle (likely via `withSentryConfig({ disableLogger: true })` / `webpack.treeshake.removeDebugLogging: true`). Set that option to `false` to see Sentry debug output."); });
            }
            if (("u" < typeof __SENTRY_TRACING__ || __SENTRY_TRACING__)) {
                (function () {
                    if (ti.document && function (e) {
                        let t = aQ(e) || e;
                        let n = ip.get(t);
                        if (undefined !== n)
                            return n;
                        let r = aX();
                        if (!r?.isrRoutes || !Array.isArray(r.isrRoutes) || 0 === r.isrRoutes.length)
                            return ip.set(t, false), false;
                        let a = r.isrRoutes.includes(t);
                        ip.set(t, a);
                        return a;
                    }(ti.location.pathname)) {
                        (e("sentry-trace"), e("baggage"));
                    }
                    function e(e) {
                        try {
                            let t = ti.document.querySelector(`meta[name="${e}"]`);
                            if (t) {
                                t.remove();
                            }
                        }
                        catch { }
                    }
                })();
            }
            let s = { environment: e.environment || g.default.env.SENTRY_ENVIRONMENT || ((t = g.default.env.NEXT_PUBLIC_VERCEL_ENV) ? `vercel-${t}` : undefined) || "production", defaultIntegrations: (n = n2(e), ("u" < typeof __SENTRY_TRACING__ || __SENTRY_TRACING__) && n.push(ia()), r = im._sentryRewriteFramesAssetPrefixPath || "", a = g.default.env._sentryAssetPrefix || im._sentryAssetPrefix, i = g.default.env._sentryBasePath || im._sentryBasePath, o = "true" === g.default.env._experimentalThirdPartyOriginStackFrames || "true" === im._experimentalThirdPartyOriginStackFrames, n.push(ic({ assetPrefix: a, basePath: i, rewriteFramesAssetPrefixPath: r, experimentalThirdPartyOriginStackFrames: o })), n), release: g.default.env._sentryRelease || im._sentryRelease, ...e };
            !function (e) {
                let t = g.default.env._sentryRewritesTunnelPath || id._sentryRewritesTunnelPath;
                if (t && e.dsn) {
                    let n = (0, K.dsnFromString)(e.dsn);
                    if (!n)
                        return;
                    let r = n.host.match(/^o(\d+)\.ingest(?:\.([a-z]{2}))?\.sentry\.io$/);
                    if (r) {
                        let a = r[1];
                        let i = r[2];
                        let o = `${t}?o=${a}&p=${n.projectId}`;
                        if (i) {
                            (o += `&r=${i}`);
                        }
                        e.tunnel = o;
                        if (n9.DEBUG_BUILD) {
                            m.debug.log(`Tunneling events to "${o}"`);
                        }
                    }
                    else
                        n9.DEBUG_BUILD && m.debug.warn("Provided DSN is not a Sentry SaaS DSN. Will not tunnel events.");
                }
            }(s);
            T(s, "nextjs", ["nextjs", "react"]);
            s.ignoreSpans = [...s.ignoreSpans || [], /^\/404$/, RegExp(`^${a1}$`)];
            let l = n5(s);
            let u = (e, t) => n7(t?.originalException) || e.exception?.values?.[0]?.value === "NEXT_REDIRECT" ? null : e;
            u.id = "NextRedirectErrorFilter";
            (0, E.addEventProcessor)(u);
            try {
                (0, S.getGlobalScope)().setTag("turbopack", true);
            }
            catch { }
            return l;
        }, "withSentryConfig", 0, function (e) { return e; }], 370923);
    let iv = A(e => ({ name: "GraphQLClient", setup(t) {
            var n;
            var r;
            var a;
            var i;
            n = t;
            r = e;
            n.on("beforeOutgoingRequestSpan", (e, t) => {
                let a = (0, F.spanToJSON)(e).data || {};
                if ("http.client" !== a[$.SEMANTIC_ATTRIBUTE_SENTRY_OP])
                    return;
                let i = a[tq] || a["http.url"] || a.url;
                let o = a[$.SEMANTIC_ATTRIBUTE_HTTP_REQUEST_METHOD] || a["http.method"];
                if (!(0, er.isString)(i) || !(0, er.isString)(o))
                    return;
                let { endpoints: s } = r;
                let l = (0, C.stringMatchesSomePattern)(i, s);
                let u = i_(t);
                if (l && u) {
                    let t = iS(u);
                    if (t) {
                        let r = ih(t);
                        e.updateName(`${o} ${i} (${r})`);
                        if (iT(t) && true === n.getDataCollectionOptions().graphQL.document) {
                            e.setAttribute(tx, t.query);
                        }
                        if (iE(t)) {
                            (e.setAttribute("graphql.persisted_query.hash.sha256", t.extensions.persistedQuery.sha256Hash), e.setAttribute("graphql.persisted_query.version", t.extensions.persistedQuery.version));
                        }
                    }
                }
            });
            a = t;
            i = e;
            a.on("beforeOutgoingRequestBreadcrumb", (e, t) => {
                let { category: n, type: r, data: o } = e;
                if ("http" === r && ("fetch" === n || "xhr" === n)) {
                    let e = o?.url;
                    let { endpoints: n } = i;
                    let r = (0, C.stringMatchesSomePattern)(e, n);
                    let s = i_(t);
                    if (r && o && s) {
                        let e = iS(s);
                        if (!o.graphql && e) {
                            let t = ih(e);
                            o["graphql.operation"] = t;
                            if (iT(e) && true === a.getDataCollectionOptions().graphQL.document) {
                                (o[tx] = e.query);
                            }
                            if (iE(e)) {
                                (o["graphql.persisted_query.hash.sha256"] = e.extensions.persistedQuery.sha256Hash, o["graphql.persisted_query.version"] = e.extensions.persistedQuery.version);
                            }
                        }
                    }
                }
            });
        } }));
    e.s(["graphqlClientIntegration", 0, iv], 765401);
};
