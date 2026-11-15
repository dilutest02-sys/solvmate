// Chunk: 3_wo3dhxxb6aa.js
// Module IDs: 765068, 196983, 576181, 318989, 936781, 854567, 728251
const moduleFactory = e => {
    "use strict";
    var t = e.i(186775);
    let r = "<UNDEFINED>";
    let n = { action: t.UiAction.CLICK, eventCategory: "ui" };
    e.s(["UNDEFINED_AMPLITUDE_USER_ID", 0, r, "uiClickProps", 0, n, "webviewRouteOverrides", 0, [{ allow: true, path: "/signup" }, { allow: true, path: "/rux/reactivation-survey" }, { allow: true, path: "/welcome/recommendations" }, { allow: true, path: "/welcome" }, { allow: true, path: "/koji/" }, { allow: false, path: "/courses/:courseSlug/:chapterSlug/practice/:practiceSlug/up-next/" }, { allow: true, path: "/courses/:courseSlug/:chapterSlug/practice/:practiceSlug/" }, { allow: false, path: "/courses/:courseSlug/:chapterSlug/:lessonSlug/up-next/" }, { allow: true, path: "/courses/:courseSlug/:chapterSlug/:lessonSlug/:blockId?" }]], 765068);
    var i = e.i(456483);
    var a = e.i(665116);
    function o(e) {
        let t = [];
        e.forEach(e => {
            let r = /^(.*)__(.*)$/.exec(e);
            if (null === r)
                throw Error(`Unexpected experiment format "${e}"`);
            let [, n, i] = r;
            t.push([n, i]);
        });
        return t;
    }
    e.s(["flattenExperiments", 0, function (e) { return e.map(e => `exp__${e.experimentName}__${e.treatmentName}`); }, "unflattenExperiments", 0, o], 196983);
    e.s(["identifyAmplitudeUser", 0, function (e) {
            if (e !== r) {
                i.setUserId(e);
            }
        }, "setAmplitudeUserProperties", 0, function (e, t) {
            let r = new a.Identify;
            let n = new Map(Object.entries(t));
            let s = n.get("experiments");
            if (!Array.isArray(s))
                throw Error("Experiments are not a list");
            o(s).forEach(([e, t]) => { r.set(e, t); });
            n.forEach((e, t) => {
                if ("experiments" !== t) {
                    r.set(t, e);
                }
            });
            i.identify(r);
        }], 576181);
    var s = e.i(703271);
    var u = e.i(117944);
    let _ = function () {
        if (!(0, u.isServer)())
            try {
                let e = function (e) {
                    let t;
                    let r;
                    let n = "u" > typeof crypto && "function" == typeof crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
                    let i = 0;
                    let a = 0;
                    let o = [];
                    let s = 0;
                    let u = 0;
                    function _() { o = []; s = 0; u = 0; }
                    function c() { t = undefined; i = 0; a += 1; clearTimeout(r); _(); }
                    function l(e) {
                        if ((e !== t || Date.now() >= i)) {
                            (c(), t = e);
                        }
                        i = Date.now() + 1e4;
                        clearTimeout(r);
                        r = setTimeout(c, 1e4);
                    }
                    let p = e.initialRequest;
                    p && "string" == typeof p.sessionId && p.sessionId.length <= 100 && p.sessionId && p.expiresAt > Date.now() && p.expiresAt <= Date.now() + 1e4 && l(p.sessionId);
                    return { bridge: { version: 1, poll(t) {
                                if ("string" != typeof t || t.length > 100 || !t)
                                    throw Error("Invalid recording session");
                                l(t);
                                let r = { version: 1, pageId: n, environment: e.environment, page: e.getPage(), records: o.map(e => e.observation), dropped: u };
                                _();
                                return r;
                            }, stop(e) {
                                if (e === t) {
                                    c();
                                }
                            } }, getObserver: function () {
                            if (!t || Date.now() >= i)
                                return;
                            let r = a;
                            return n => {
                                if (!(!t || r !== a || Date.now() >= i))
                                    try {
                                        let t = { ...n, page: e.getPage() };
                                        let r = 2 * JSON.stringify(t).length;
                                        if (r > 32e3) {
                                            u += 1;
                                            return;
                                        }
                                        for (; o.length >= 250 || s + r > 512e3;) {
                                            let e = o.shift();
                                            if (!e)
                                                break;
                                            s -= e.bytes;
                                            u += 1;
                                        }
                                        o.push({ observation: t, bytes: r });
                                        s += r;
                                    }
                                    catch {
                                        u += 1;
                                    }
                            };
                        } };
                }({ environment: (0, s.currentEnvironment)(), initialRequest: window.__guacDevtoolsRecording, getPage: () => window.location.href });
                delete window.__guacDevtoolsRecording;
                Object.defineProperty(window, "__guacDevtools", { configurable: true, enumerable: false, value: e.bridge, writable: true });
                return e;
            }
            catch {
                return;
            }
    }();
    function c(e, t) {
        let r = {};
        for (let [n, i] of Object.entries(e.fields)) {
            let e = t[n];
            r[i.name] = undefined === e ? null : e;
        }
        return r;
    }
    function l(e, t) {
        let r = {};
        for (let n of Object.keys(e)) {
            let i = e[n];
            if (undefined !== i.const) {
                r[i.name] = i.const;
                continue;
            }
            let a = t[n];
            r[i.name] = undefined === a ? null : function (e, t) { return "object" === e.type && e.object && t && "object" == typeof t && !Array.isArray(t) ? c(e.object, t) : "list" === e.type && "object" === e.items && e.object && Array.isArray(t) ? t.map(t => t && "object" == typeof t && !Array.isArray(t) ? c(e.object, t) : t) : t; }(i, a);
        }
        return r;
    }
    e.s(["getGuacObserver", 0, function () { return _?.getObserver(); }], 318989);
    e.s(["superPropertiesSpec", 0, { accountType: { name: "account_type", type: "enum", required: true, values: ["anonymous", "no_track_stats", "program_rep", "provisional", "staff", "student", "test"] }, anonIdentLatest: { name: "anon_ident_latest", type: "string", required: true }, client: { name: "client", type: "enum", required: true, values: ["android", "android-native", "desktop-browser", "ios", "ios-native", "mobile-browser", "unknown"] }, fullPath: { name: "full_path", type: "string", required: true }, gaMatch: { name: "ga_match", type: "string", required: false }, gaMatchCurrent: { name: "ga_match_current", type: "string", required: true }, gaMatchLatest: { name: "ga_match_latest", type: "string", required: true }, gaReferrer: { name: "ga_referrer", type: "string", required: false }, gaReferrerCurrent: { name: "ga_referrer_current", type: "string", required: true }, gaReferrerLatest: { name: "ga_referrer_latest", type: "string", required: true }, hasPremium: { name: "has_premium", type: "boolean", required: true }, identity: { name: "identity", type: "string", required: true }, isAndroid: { name: "is_android", type: "boolean", required: true }, joinTs: { name: "join_ts", type: "string", required: true }, lastLogin: { name: "last_login", type: "string", required: true }, path: { name: "path", type: "string", required: true }, sessionid: { name: "sessionid", type: "string", required: true }, triesMade: { name: "tries_made", type: "integer", required: true }, userAgent: { name: "user_agent", type: "string", required: true }, utmCampaign: { name: "utm_campaign", type: "string", required: false }, utmCampaignCurrent: { name: "utm_campaign_current", type: "string", required: true }, utmCampaignLatest: { name: "utm_campaign_latest", type: "string", required: true }, utmContent: { name: "utm_content", type: "string", required: false }, utmContentCurrent: { name: "utm_content_current", type: "string", required: true }, utmContentLatest: { name: "utm_content_latest", type: "string", required: true }, utmMedium: { name: "utm_medium", type: "string", required: false }, utmMediumCurrent: { name: "utm_medium_current", type: "string", required: true }, utmMediumLatest: { name: "utm_medium_latest", type: "string", required: true }, utmSource: { name: "utm_source", type: "string", required: false }, utmSourceCurrent: { name: "utm_source_current", type: "string", required: true }, utmSourceLatest: { name: "utm_source_latest", type: "string", required: true }, utmTerm: { name: "utm_term", type: "string", required: false }, utmTermCurrent: { name: "utm_term_current", type: "string", required: true }, utmTermLatest: { name: "utm_term_latest", type: "string", required: true }, managedByGuac: { name: "managed_by_guac", type: "integer", required: true, const: 1 }, brilliantPlatform: { name: "brilliant_platform", type: "enum", required: true, values: ["brilliant_educators", "brilliant_next"], const: "brilliant_next" } }], 936781);
    e.s(["userPropertiesSpec", 0, { experiments: { name: "experiments", type: "list", required: true, items: "string" } }], 854567);
    e.s(["createTracker", 0, function (t) {
            var r;
            let n;
            let i = {};
            let a = false;
            let o = [];
            let s = "prod" === t.env;
            let u = (r = t.getObserver, n = 0, e => {
                try {
                    let t = r?.();
                    if (!t)
                        return;
                    let i = ++n;
                    return r => {
                        try {
                            t(structuredClone({ ...r, id: i, eventName: e, at: Date.now() }));
                        }
                        catch { }
                    };
                }
                catch {
                    return;
                }
            });
            function _(e) { return l(t.superPropertiesSpec, { ...i, ...e }); }
            function c() { return t.getDynamicSuperProperties?.() ?? {}; }
            function p(e, r, n) {
                for (let i of (n?.({ phase: "enriched", properties: r }), e.destinations)) {
                    let a = t.destinations[i];
                    if (a) {
                        let t = false;
                        try {
                            a.send(e.name, r, e.queue, n ? e => { t = true; n({ ...e, phase: "destination", destination: i }); } : undefined);
                            t || n?.({ phase: "destination", destination: i, status: "dispatched" });
                        }
                        catch (e) {
                            throw n?.({ phase: "destination", destination: i, status: "failed", detail: "Destination adapter threw" }), e;
                        }
                    }
                    else
                        n?.({ phase: "destination", destination: i, status: "unavailable" }), s || d(e.name, [`unknown destination "${i}"`]);
                }
                t.logger?.eventSent(e.name, r);
            }
            function d(e, r) {
                if (t.onValidationError)
                    t.onValidationError(e, r);
                else if (s)
                    console.error(`[guac] ${r.join("; ")}`);
                else
                    throw Error(`[guac] ${r.join("; ")}`);
            }
            function E() {
                if (!s)
                    return true;
                let e = t.prodValidationSampleRate ?? 0;
                return e > 0 && Math.random() < e;
            }
            return { track(r, n) {
                    let i = u(r.name);
                    i?.({ phase: "triggered", kind: "track", properties: n, destinations: r.destinations, queue: r.queue });
                    let s = t.shouldSend?.();
                    if (false === s || "string" == typeof s)
                        return void i?.({ phase: "skipped", reason: "string" == typeof s ? s : "send guard" });
                    if (E() && e.A(528992).then(({ validateProps: e }) => {
                        let t = e(r.name, r.props, n);
                        i?.({ phase: "validation", errors: t });
                        if (t.length > 0) {
                            d(r.name, t);
                        }
                    }), !t.enabled)
                        return void i?.({ phase: "skipped", reason: "analytics disabled" });
                    let m = { ...l(r.props, n), ...null === r.flag ? {} : { [r.flag]: true } };
                    a ? p(r, { ..._(c()), ...m }, i) : (i?.({ phase: "buffered", properties: m }), o.push({ event: r, payload: m, observe: i }));
                }, identify(r, n) {
                    let i = u("(identify)");
                    i?.({ phase: "triggered", kind: "identify", properties: { userId: r, ...n }, destinations: Object.keys(t.destinations).filter(e => t.destinations[e]?.identify || t.destinations[e]?.setUserProperties), queue: null });
                    let a = t.shouldIdentify?.();
                    if (false === a || "string" == typeof a)
                        return void i?.({ phase: "skipped", reason: "string" == typeof a ? a : "identify guard" });
                    let o = t.userPropertiesSpec ?? {};
                    if (E() && e.A(528992).then(({ validateProps: e }) => {
                        let t = e("identify", o, n);
                        i?.({ phase: "validation", errors: t });
                        if (t.length > 0) {
                            d("identify", t);
                        }
                    }), !t.enabled)
                        return void i?.({ phase: "skipped", reason: "analytics disabled" });
                    let s = l(o, n);
                    for (let [e, n] of (i?.({ phase: "enriched", properties: { userId: r, ...s } }), Object.entries(t.destinations)))
                        try {
                            n.identify?.(r);
                            n.setUserProperties?.(r, s);
                            if ((n.identify || n.setUserProperties)) {
                                i?.({ phase: "destination", destination: e, status: "dispatched" });
                            }
                        }
                        catch (t) {
                            throw i?.({ phase: "destination", destination: e, status: "failed", detail: "Identification adapter threw" }), t;
                        }
                    t.logger?.identified?.(r, s);
                }, setSuperProperties(e) { i = { ...i, ...e }; }, flush() {
                    a = true;
                    let e = _(c());
                    for (let t of o)
                        p(t.event, { ...e, ...t.payload }, t.observe);
                    o.length = 0;
                }, get isReady() { return a; } };
        }], 728251);
};
