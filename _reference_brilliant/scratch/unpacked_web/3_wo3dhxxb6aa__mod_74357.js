// Chunk: 3_wo3dhxxb6aa.js
// Module IDs: 74357, 918712
const moduleFactory = e => {
    "use strict";
    var t = e.i(338095), r = e.i(425594), n = e.i(765068), i = e.i(576181), a = e.i(318989), o = e.i(936781), s = e.i(854567), u = e.i(728251), _ = e.i(623699), c = e.i(222335), l = e.i(574715), p = e.i(782209);
    async function d(e, t) { try {
        await fetch("https://brilliant.org/async-handler/", { body: e, headers: { "Content-Type": "text/plain" }, method: "POST", mode: "no-cors" });
        t?.({ detail: "Fetch resolved; no-cors delivery is unconfirmed", status: "request-completed" });
    }
    catch (n) {
        t?.({ detail: "Analytics request failed", status: "failed" });
        (0, p.isLoadFailedError)(n) || r.captureException(n, JSON.parse(e));
    } }
    let E = ["action_ui", "consent_event", "interactives_actions", "student_action", "ui"];
    var m = e.i(703271), g = e.i(755226);
    function f(e, t, n) { if (n === e)
        return { event: e, properties: { ...t } }; if (!E.includes(n)) {
        let i = `[guac] event "${e}" has unknown queue "${n}" — sending passthrough`;
        if (!(0, m.isProduction)())
            throw Error(i);
        r.captureMessage(i, "warning");
        return { event: e, properties: { ...t } };
    } switch (n) {
        case "ui": return { event: "ui", properties: { element_id: e, ...t } };
        case "action_ui": return { event: "ui", properties: { action: e, ...t } };
        case "student_action":
        case "interactives_actions": return { event: n, properties: { action: e, ...function (e) { if (!("extra_fields" in e && (e.is_student_action || e.is_interactives_actions)))
                    return e; let { extra_fields: t, ...r } = e; return t && "object" == typeof t && !Array.isArray(t) ? { ...r, ...t } : r; }(t) } };
        case "consent_event": return { event: "consent_event", properties: { ...t } };
        default: return (0, g.unreachableCase)(n);
    } }
    function A(e) { return e.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1"); }
    function R(e) { return e && e.sensitive ? "" : "i"; }
    e.s(["ANALYTICS_ENABLED", 0, true], 918712);
    var T = e.i(452102), h = e.i(117944);
    function O() { if ((0, h.isServer)())
        return "server rendering"; let e = window.location.pathname; return e.startsWith("/screenshots/") ? "screenshot page" : !e.startsWith("/authors/") || "authoring page"; }
    function S(e, t) { if (!(0, h.isServer)()) {
        (window.__guacEvents ??= [], window.__guacEvents.push({ at: new Date().toISOString(), eventName: e, properties: t }), window.__guacEvents.length > 100 && window.__guacEvents.shift());
    } }
    let N = { amplitude: { identify: function (e) { (0, i.identifyAmplitudeUser)(e); }, send: function (t, n, i, a) { e.A(45210).then(e => { let { event: r, properties: o } = f(t, n, i), s = e.track(r, o); a?.({ properties: o, status: "sdk-queued", wireEventName: r }); e.flush(); if (a) {
                s.promise.then(e => { a({ detail: `Amplitude SDK result: ${e.code}`, status: 200 === e.code ? "sdk-completed" : "failed" }); }).catch(() => a({ detail: "Amplitude SDK rejected the event", status: "failed" }));
            } }).catch(e => { a?.({ detail: "Amplitude adapter failed", status: "failed" }); r.captureMessage(`[guac] amplitude delivery failed for ${t}: ${String(e)}`, "warning"); }); }, setUserProperties: function (e, t) { (0, i.setAmplitudeUserProperties)(e, t); } }, gtm: { send: (e, t, r, n) => { (0, _.trackGoogleTagManager)({ event: e, properties: t }); n?.({ properties: t, status: "data-layer-push", wireEventName: e }); } }, kinesis: { send: (e, t, r, n) => { var i; let a, o; i = f(e, t, r); o = function (e) { try {
                return JSON.stringify(e);
            }
            catch {
                throw Error("Unable to serialize data");
            } }(a = function (e) { let t = document.referrer.length > 0 ? new URL(document.referrer) : null, { identity: r } = e.properties, n = new Date().toISOString(); return { context: { page: { referrer: t ? (0, l.projectTelemetryUrl)(t.href) : "", referring_domain: t?.origin ?? "" } }, messageId: (0, c.v4)(), sentAt: n, timestamp: n, type: "track", userId: "string" == typeof r && r.length > 0 ? r : "unknown_identity", ...e }; }(i)); return void (n?.({ properties: { ...a }, status: "request-started", wireEventName: i.event }), d(o, n)); } } }, y = Object.fromEntries(Object.keys(N).map(e => [e, { identify: () => { }, send: () => { }, setUserProperties: () => { } }])), I = (0, u.createTracker)({ destinations: t.default.env.STORYBOOK ? y : N, enabled: true, env: (0, m.isProduction)() ? "prod" : "dev", getDynamicSuperProperties: function () { var e; let t, r = (e = new URL(window.location.href), t = new URL(e), t.pathname += t.pathname.endsWith("/") ? "" : "/", t); return { fullPath: (0, l.projectTelemetryUrl)(`${r.pathname}${r.search}`), gaMatchCurrent: r.searchParams.get("ga_match") ?? "", gaReferrerCurrent: (0, l.projectTelemetryReferrer)(r.searchParams.get("ga_referrer")), path: r.pathname, userAgent: navigator.userAgent, utmCampaignCurrent: r.searchParams.get("utm_campaign") ?? "", utmContentCurrent: r.searchParams.get("utm_content") ?? "", utmMediumCurrent: r.searchParams.get("utm_medium") ?? "", utmSourceCurrent: r.searchParams.get("utm_source") ?? "", utmTermCurrent: r.searchParams.get("utm_term") ?? "" }; }, getObserver: a.getGuacObserver, logger: (0, m.isProduction)() ? undefined : { eventSent(e, t) { S(e, t); }, identified(e, t) { S("(identify)", { userId: e, ...t }); } }, prodValidationSampleRate: .01, shouldIdentify: O, shouldSend: function () { var e, t; let r = O(); return true !== r ? r : !(0, T.isNativeApp)() || (e = n.webviewRouteOverrides, t = window.location.pathname, !!e.find(({ path: e }) => (function e(t, r, n) { if (t instanceof RegExp) {
            var i;
            if (!r)
                return t;
            for (var a = /\((?:\?<(.*?)>)?(?!\?)/g, o = 0, s = a.exec(t.source); s;)
                r.push({ name: s[1] || o++, prefix: "", suffix: "", modifier: "", pattern: "" }), s = a.exec(t.source);
            return t;
        } return Array.isArray(t) ? (i = t.map(function (t) { return e(t, r, n).source; }), new RegExp("(?:".concat(i.join("|"), ")"), R(n))) : function (e, t, r) { if (undefined === r) {
            (r = {});
        } for (var n = r.strict, i = undefined !== n && n, a = r.start, o = r.end, s = r.encode, u = undefined === s ? function (e) { return e; } : s, _ = r.delimiter, c = r.endsWith, l = "[".concat(A(undefined === c ? "" : c), "]|$"), p = "[".concat(A(undefined === _ ? "/#?" : _), "]"), d = undefined === a || a ? "^" : "", E = 0; E < e.length; E++) {
            var m = e[E];
            if ("string" == typeof m)
                d += A(u(m));
            else {
                var g = A(u(m.prefix)), f = A(u(m.suffix));
                if (m.pattern)
                    if (t && t.push(m), g || f)
                        if ("+" === m.modifier || "*" === m.modifier) {
                            var T = "*" === m.modifier ? "?" : "";
                            d += "(?:".concat(g, "((?:").concat(m.pattern, ")(?:").concat(f).concat(g, "(?:").concat(m.pattern, "))*)").concat(f, ")").concat(T);
                        }
                        else
                            d += "(?:".concat(g, "(").concat(m.pattern, ")").concat(f, ")").concat(m.modifier);
                    else {
                        if ("+" === m.modifier || "*" === m.modifier)
                            throw TypeError('Can not repeat "'.concat(m.name, '" without a prefix and suffix'));
                        d += "(".concat(m.pattern, ")").concat(m.modifier);
                    }
                else
                    d += "(?:".concat(g).concat(f, ")").concat(m.modifier);
            }
        } if (undefined === o || o)
            i || (d += "".concat(p, "?")), d += r.endsWith ? "(?=".concat(l, ")") : "$";
        else {
            var h = e[e.length - 1], O = "string" == typeof h ? p.indexOf(h[h.length - 1]) > -1 : undefined === h;
            i || (d += "(?:".concat(p, "(?=").concat(l, "))?"));
            O || (d += "(?=".concat(p, "|").concat(l, ")"));
        } return new RegExp(d, R(r)); }(function (e, t) { if (undefined === t) {
            (t = {});
        } for (var r = function (e) { for (var t = [], r = 0; r < e.length;) {
            var n = e[r];
            if ("*" === n || "+" === n || "?" === n) {
                t.push({ type: "MODIFIER", index: r, value: e[r++] });
                continue;
            }
            if ("\\" === n) {
                t.push({ type: "ESCAPED_CHAR", index: r++, value: e[r++] });
                continue;
            }
            if ("{" === n) {
                t.push({ type: "OPEN", index: r, value: e[r++] });
                continue;
            }
            if ("}" === n) {
                t.push({ type: "CLOSE", index: r, value: e[r++] });
                continue;
            }
            if (":" === n) {
                for (var i = "", a = r + 1; a < e.length;) {
                    var o = e.charCodeAt(a);
                    if (o >= 48 && o <= 57 || o >= 65 && o <= 90 || o >= 97 && o <= 122 || 95 === o) {
                        i += e[a++];
                        continue;
                    }
                    break;
                }
                if (!i)
                    throw TypeError("Missing parameter name at ".concat(r));
                t.push({ type: "NAME", index: r, value: i });
                r = a;
                continue;
            }
            if ("(" === n) {
                var s = 1, u = "", a = r + 1;
                if ("?" === e[a])
                    throw TypeError('Pattern cannot start with "?" at '.concat(a));
                for (; a < e.length;) {
                    if ("\\" === e[a]) {
                        u += e[a++] + e[a++];
                        continue;
                    }
                    if (")" === e[a]) {
                        if (0 == --s) {
                            a++;
                            break;
                        }
                    }
                    else if ("(" === e[a] && (s++, "?" !== e[a + 1]))
                        throw TypeError("Capturing groups are not allowed at ".concat(a));
                    u += e[a++];
                }
                if (s)
                    throw TypeError("Unbalanced pattern at ".concat(r));
                if (!u)
                    throw TypeError("Missing pattern at ".concat(r));
                t.push({ type: "PATTERN", index: r, value: u });
                r = a;
                continue;
            }
            t.push({ type: "CHAR", index: r, value: e[r++] });
        } t.push({ type: "END", index: r, value: "" }); return t; }(e), n = t.prefixes, i = undefined === n ? "./" : n, a = t.delimiter, o = undefined === a ? "/#?" : a, s = [], u = 0, _ = 0, c = "", l = function (e) { if (_ < r.length && r[_].type === e)
            return r[_++].value; }, p = function (e) { var t = l(e); if (undefined !== t)
            return t; var n = r[_], i = n.type, a = n.index; throw TypeError("Unexpected ".concat(i, " at ").concat(a, ", expected ").concat(e)); }, d = function () { for (var e, t = ""; e = l("CHAR") || l("ESCAPED_CHAR");)
            t += e; return t; }, E = function (e) { for (var t = 0; t < o.length; t++) {
            var r = o[t];
            if (e.indexOf(r) > -1)
                return true;
        } return false; }, m = function (e) { var t = s[s.length - 1], r = e || (t && "string" == typeof t ? t : ""); if (t && !r)
            throw TypeError('Must have text between two parameters, missing text after "'.concat(t.name, '"')); return !r || E(r) ? "[^".concat(A(o), "]+?") : "(?:(?!".concat(A(r), ")[^").concat(A(o), "])+?"); }; _ < r.length;) {
            var g = l("CHAR"), f = l("NAME"), R = l("PATTERN");
            if (f || R) {
                var T = g || "";
                if (-1 === i.indexOf(T)) {
                    (c += T, T = "");
                }
                if (c) {
                    (s.push(c), c = "");
                }
                s.push({ name: f || u++, prefix: T, suffix: "", pattern: R || m(T), modifier: l("MODIFIER") || "" });
                continue;
            }
            var h = g || l("ESCAPED_CHAR");
            if (h) {
                c += h;
                continue;
            }
            if (c && (s.push(c), c = ""), l("OPEN")) {
                var T = d(), O = l("NAME") || "", S = l("PATTERN") || "", N = d();
                p("CLOSE");
                s.push({ name: O || (S ? u++ : ""), pattern: O && !S ? m(T) : S, prefix: T, suffix: N, modifier: l("MODIFIER") || "" });
                continue;
            }
            p("END");
        } return s; }(t, n), r, n); })(e).test(t))?.allow) || "native app tracks this route"; }, superPropertiesSpec: o.superPropertiesSpec, userPropertiesSpec: s.userPropertiesSpec, onValidationError: (e, t) => { if ((0, m.isProduction)())
            r.captureMessage(`[guac] schema violation in ${e}: ${t[0]}`, "warning");
        else
            throw Error(`[guac] ${t.join("; ")}`); } });
    e.s(["guacTracker", 0, I, "identify", 0, function (e, t) { I.identify(e, t); }, "setSuperProperties", 0, function (e) { let t = { ...e }; if (undefined !== e.gaReferrer) {
            (t.gaReferrer = (0, l.projectTelemetryReferrer)(e.gaReferrer));
        } if (undefined !== e.gaReferrerCurrent) {
            (t.gaReferrerCurrent = (0, l.projectTelemetryReferrer)(e.gaReferrerCurrent));
        } if (undefined !== e.gaReferrerLatest) {
            (t.gaReferrerLatest = (0, l.projectTelemetryReferrer)(e.gaReferrerLatest));
        } I.setSuperProperties(t); }, "track", 0, function (e, t) { let r = "pageType" in t ? t.pageType : undefined, n = "string" == typeof r && /^(https?:\/\/|\/)/i.test(r) ? { ...t, pageType: (0, l.projectTelemetryUrl)(r) } : t; I.track(e, n); }], 74357);
};
