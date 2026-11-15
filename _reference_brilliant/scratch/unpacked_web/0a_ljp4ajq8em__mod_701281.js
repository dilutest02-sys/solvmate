// Chunk: 0a_ljp4ajq8em.js
// Module IDs: 701281
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197);
    e.i(305826);
    var r = e.i(430815), n = e.i(292305);
    e.i(931896);
    var i = e.i(442776), a = e.i(402688), o = e.i(812644), g = e.i(415217), s = e.i(542971), A = e.i(249669), C = e.i(407471);
    let I = "system", c = (0, s.createPreferenceStore)(I), l = (0, o.createLastPersistedValue)(I);
    function u() { return window.matchMedia(a.PREFERS_REDUCED_MOTION_QUERY).matches; }
    function d() { let e = (0, a.resolveReducedMotion)(c.getValue(), u()); document.documentElement.dataset.reducedMotion = String(e); }
    async function f(e, t) { let a = await (0, i.summonApollo)().mutate({ context: { fetchOptions: { signal: t } }, mutation: n.UpdateMotionPreferenceDocument, variables: { motionPreference: function (e) { switch (e) {
                case "on": return r.MotionPreference.On;
                case "off": return r.MotionPreference.Off;
                case "system": return r.MotionPreference.System;
            } }(e) } }); return a.data?.sessionMutation.updateMotionPreference.__typename === "UpdateMotionPreferencePayload"; }
    let p = (0, g.createLatestWins)((e, t) => (0, A.withRetry)(e => f(t, e), { baseDelayMs: 300, retries: 3, signal: e }));
    function v(e) { c.setByUser(e); (0, C.safeStorage)("localStorage")?.setItem(a.MOTION_PREFERENCE_STORAGE_KEY, e); d(); }
    function m(e) { v(e); return p(e).then(t => (t && l.set(e), t)); }
    let h = false;
    function w(e) { let t = window.matchMedia(a.PREFERS_REDUCED_MOTION_QUERY); t.addEventListener("change", e); return () => t.removeEventListener("change", e); }
    function b() { return u(); }
    function y() { return false; }
    e.s(["initMotionPreferenceClient", 0, function () { let e; if (h)
            return; h = true; let t = (e = (0, C.safeStorage)("localStorage")?.getItem(a.MOTION_PREFERENCE_STORAGE_KEY)) && (0, a.isMotionPreference)(e) ? e : null; if (t) {
            c.applySeed(t, s.PreferenceSource.LocalCache);
        } d(); c.subscribe(d); window.matchMedia(a.PREFERS_REDUCED_MOTION_QUERY).addEventListener("change", d); }, "revertMotionPreferenceToLastPersisted", 0, function () { v(l.get()); }, "seedMotionPreferenceFromBackend", 0, function (e) { let t = function (e) { switch (e) {
            case r.MotionPreference.On: return "on";
            case r.MotionPreference.Off: return "off";
            case r.MotionPreference.System: return "system";
        } }(e); l.set(t); c.applySeed(t, s.PreferenceSource.Backend); }, "useMotionPreference", 0, function () { return { isLoaded: c.useIsLoaded(), preference: c.useValue(), setPreference: m }; }, "useReducedMotionPreference", 0, function () { let e = c.useValue(), r = (0, t.useSyncExternalStore)(w, b, y); return (0, a.resolveReducedMotion)(e, r); }]);
};
