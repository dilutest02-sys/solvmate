// Chunk: 2v_5k01rcaskm.js
// Module IDs: 701281
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197);
    e.i(305826);
    var a = e.i(430815), i = e.i(292305);
    e.i(931896);
    var s = e.i(442776), r = e.i(402688), o = e.i(812644), n = e.i(415217), l = e.i(542971), d = e.i(249669), c = e.i(407471);
    let u = "system", m = (0, l.createPreferenceStore)(u), p = (0, o.createLastPersistedValue)(u);
    function g() { return window.matchMedia(r.PREFERS_REDUCED_MOTION_QUERY).matches; }
    function f() { let e = (0, r.resolveReducedMotion)(m.getValue(), g()); document.documentElement.dataset.reducedMotion = String(e); }
    async function h(e, t) { let r = await (0, s.summonApollo)().mutate({ context: { fetchOptions: { signal: t } }, mutation: i.UpdateMotionPreferenceDocument, variables: { motionPreference: function (e) { switch (e) {
                case "on": return a.MotionPreference.On;
                case "off": return a.MotionPreference.Off;
                case "system": return a.MotionPreference.System;
            } }(e) } }); return r.data?.sessionMutation.updateMotionPreference.__typename === "UpdateMotionPreferencePayload"; }
    let b = (0, n.createLatestWins)((e, t) => (0, d.withRetry)(e => h(t, e), { baseDelayMs: 300, retries: 3, signal: e }));
    function x(e) { m.setByUser(e); (0, c.safeStorage)("localStorage")?.setItem(r.MOTION_PREFERENCE_STORAGE_KEY, e); f(); }
    function v(e) { x(e); return b(e).then(t => (t && p.set(e), t)); }
    let w = false;
    function y(e) { let t = window.matchMedia(r.PREFERS_REDUCED_MOTION_QUERY); t.addEventListener("change", e); return () => t.removeEventListener("change", e); }
    function k() { return g(); }
    function j() { return false; }
    e.s(["initMotionPreferenceClient", 0, function () { let e; if (w)
            return; w = true; let t = (e = (0, c.safeStorage)("localStorage")?.getItem(r.MOTION_PREFERENCE_STORAGE_KEY)) && (0, r.isMotionPreference)(e) ? e : null; if (t) {
            m.applySeed(t, l.PreferenceSource.LocalCache);
        } f(); m.subscribe(f); window.matchMedia(r.PREFERS_REDUCED_MOTION_QUERY).addEventListener("change", f); }, "revertMotionPreferenceToLastPersisted", 0, function () { x(p.get()); }, "seedMotionPreferenceFromBackend", 0, function (e) { let t = function (e) { switch (e) {
            case a.MotionPreference.On: return "on";
            case a.MotionPreference.Off: return "off";
            case a.MotionPreference.System: return "system";
        } }(e); p.set(t); m.applySeed(t, l.PreferenceSource.Backend); }, "useMotionPreference", 0, function () { return { isLoaded: m.useIsLoaded(), preference: m.useValue(), setPreference: v }; }, "useReducedMotionPreference", 0, function () { let e = m.useValue(), a = (0, t.useSyncExternalStore)(y, k, j); return (0, r.resolveReducedMotion)(e, a); }]);
};
