// Chunk: 2nhr9b7bzdw-n.js
// Module IDs: 701281
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197);
    e.i(305826);
    var r = e.i(430815), n = e.i(292305);
    e.i(931896);
    var i = e.i(442776), a = e.i(402688), s = e.i(812644), o = e.i(415217), l = e.i(542971), u = e.i(249669), c = e.i(407471);
    let d = "system", p = (0, l.createPreferenceStore)(d), g = (0, s.createLastPersistedValue)(d);
    function f() { return window.matchMedia(a.PREFERS_REDUCED_MOTION_QUERY).matches; }
    function m() { let e = (0, a.resolveReducedMotion)(p.getValue(), f()); document.documentElement.dataset.reducedMotion = String(e); }
    async function h(e, t) { let a = await (0, i.summonApollo)().mutate({ context: { fetchOptions: { signal: t } }, mutation: n.UpdateMotionPreferenceDocument, variables: { motionPreference: function (e) { switch (e) {
                case "on": return r.MotionPreference.On;
                case "off": return r.MotionPreference.Off;
                case "system": return r.MotionPreference.System;
            } }(e) } }); return a.data?.sessionMutation.updateMotionPreference.__typename === "UpdateMotionPreferencePayload"; }
    let y = (0, o.createLatestWins)((e, t) => (0, u.withRetry)(e => h(t, e), { baseDelayMs: 300, retries: 3, signal: e }));
    function v(e) { p.setByUser(e); (0, c.safeStorage)("localStorage")?.setItem(a.MOTION_PREFERENCE_STORAGE_KEY, e); m(); }
    function w(e) { v(e); return y(e).then(t => (t && g.set(e), t)); }
    let _ = false;
    function C(e) { let t = window.matchMedia(a.PREFERS_REDUCED_MOTION_QUERY); t.addEventListener("change", e); return () => t.removeEventListener("change", e); }
    function S() { return f(); }
    function b() { return false; }
    e.s(["initMotionPreferenceClient", 0, function () { let e; if (_)
            return; _ = true; let t = (e = (0, c.safeStorage)("localStorage")?.getItem(a.MOTION_PREFERENCE_STORAGE_KEY)) && (0, a.isMotionPreference)(e) ? e : null; if (t) {
            p.applySeed(t, l.PreferenceSource.LocalCache);
        } m(); p.subscribe(m); window.matchMedia(a.PREFERS_REDUCED_MOTION_QUERY).addEventListener("change", m); }, "revertMotionPreferenceToLastPersisted", 0, function () { v(g.get()); }, "seedMotionPreferenceFromBackend", 0, function (e) { let t = function (e) { switch (e) {
            case r.MotionPreference.On: return "on";
            case r.MotionPreference.Off: return "off";
            case r.MotionPreference.System: return "system";
        } }(e); g.set(t); p.applySeed(t, l.PreferenceSource.Backend); }, "useMotionPreference", 0, function () { return { isLoaded: p.useIsLoaded(), preference: p.useValue(), setPreference: w }; }, "useReducedMotionPreference", 0, function () { let e = p.useValue(), r = (0, t.useSyncExternalStore)(C, S, b); return (0, a.resolveReducedMotion)(e, r); }]);
};
