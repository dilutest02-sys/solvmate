// Chunk: 2nhr9b7bzdw-n.js
// Module IDs: 360766, 40809, 155890
const moduleFactory = e => {
    "use strict";
    var t, r = e.i(130197);
    e.i(305826);
    var n = e.i(97693);
    let i = { name: "consent_event", queue: "consent_event", flag: "is_consent_event", destinations: ["kinesis"], props: { eventName: { name: "event_name", type: "string", required: false }, gtmTagsTriggered: { name: "gtm_tags_triggered", type: "list", required: true, items: "float" }, isMinorAge: { name: "is_minor_age", type: "boolean", required: true }, oneTrustConsentGiven: { name: "one_trust_consent_given", type: "boolean", required: true }, oneTrustConsentUpdateSessionCount: { name: "one_trust_consent_update_session_count", type: "integer", required: true }, oneTrustCountry: { name: "one_trust_country", type: "string", required: true }, oneTrustDisabledCategories: { name: "one_trust_disabled_categories", type: "list", required: true, items: "string" }, oneTrustEnabledCategories: { name: "one_trust_enabled_categories", type: "list", required: true, items: "string" }, oneTrustNewDisabledCategories: { name: "one_trust_new_disabled_categories", type: "list", required: false, items: "string" }, oneTrustNewEnabledCategories: { name: "one_trust_new_enabled_categories", type: "list", required: false, items: "string" }, oneTrustRegion: { name: "one_trust_region", type: "string", required: true }, oneTrustTemplate: { name: "one_trust_template", type: "string", required: true }, trigger: { name: "trigger", type: "string", required: true } } };
    e.s(["consentEvent", 0, i], 40809);
    var a = e.i(74357), s = ((t = {}).StrictlyNecessary = "C0001", t.Performance = "C0002", t.Functional = "C0003", t.Targeting = "C0004", t);
    let o = () => !!window.OneTrust && (window.OneTrust.IsAlertBoxClosed?.() ?? false), l = () => "function" == typeof window.OneTrust?.IsAlertBoxClosed, u = () => { let e = window.OnetrustActiveGroups; return "string" == typeof e && e.includes("C0001") && l(); }, c = () => u() ? window.OnetrustActiveGroups ?? null : null, d = e => e.split(",").map(e => e.trim()).filter(e => e), p = () => { let e = (window.dataLayer ?? []).filter(e => "consent_update" === e.event).length, t = d(c() ?? ""), r = Object.values(s), n = new Set(t), i = r.filter(e => !n.has(e)), a = "", l = ""; if (window.OneTrust?.getGeolocationData) {
        let e = window.OneTrust.getGeolocationData();
        a = e?.country ?? "";
        l = e?.state ?? "";
    } let u = ""; if (window.OneTrust?.GetDomainData) {
        let e = window.OneTrust.GetDomainData();
        u = e?.BannerTitle ?? "";
    } return { oneTrustConsentGiven: o(), oneTrustConsentUpdateSessionCount: e, oneTrustCountry: a, oneTrustDisabledCategories: i, oneTrustEnabledCategories: t, oneTrustRegion: l, oneTrustTemplate: u }; };
    e.s(["CookieCategory", () => s, "getActiveGroups", 0, c, "getChangedCategoryProperties", 0, (e, t) => { if (!e)
            return { oneTrustNewDisabledCategories: null, oneTrustNewEnabledCategories: null }; let r = new Set(d(e)), n = new Set(d(t)), i = Array.from(n).filter(e => !r.has(e)); return { oneTrustNewDisabledCategories: Array.from(r).filter(e => !n.has(e)), oneTrustNewEnabledCategories: i }; }, "getConsentConfig", 0, (e, t) => { let r = e.includes("C0002"), n = e.includes("C0003"), i = e.includes("C0004") && !t; return { ad_personalization: i ? "granted" : "denied", ad_storage: i ? "granted" : "denied", ad_user_data: i ? "granted" : "denied", analytics_storage: r ? "granted" : "denied", functionality_storage: n ? "granted" : "denied", security_storage: "granted" }; }, "getCookieCategoryClassName", 0, e => `optanon-category-${e}`, "getOneTrustEventProperties", 0, p, "isOneTrustBannerClosed", 0, o, "isOneTrustLoaded", 0, u, "isSDKInitialized", 0, l], 155890);
    e.s(["useGTMTriggerCallback", 0, function () { let { data: e } = (0, n.useGetCommonDataQuery)({}); return (0, r.useCallback)(t => { let r = e?.session?.privacy?.isMinorAge ?? false, { eventName: n } = t, s = t.changedCategoryProperties ?? { oneTrustNewDisabledCategories: null, oneTrustNewEnabledCategories: null }, o = t.oneTrustEventProperties ?? p(); return (e, t) => { if ("GTM-5RMLTZ4" !== e)
            return; let l = t.tags.filter(e => "success" === e.status).map(e => e.id); (0, a.track)(i, { ...o, oneTrustCountry: o.oneTrustCountry, oneTrustRegion: o.oneTrustRegion, oneTrustTemplate: o.oneTrustTemplate, ...s, eventName: n, gtmTagsTriggered: l, isMinorAge: r, trigger: "event" }); }; }, [e]); }], 360766);
};
