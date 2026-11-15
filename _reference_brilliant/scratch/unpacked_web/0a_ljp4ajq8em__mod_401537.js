// Chunk: 0a_ljp4ajq8em.js
// Module IDs: 401537
const moduleFactory = e => {
    "use strict";
    var t = e.i(397884), r = e.i(452102), n = e.i(807684);
    let i = null, a = null, o = 0, g = 0, s = 0, A = (0, t.createLogger)("audio-context"), C = false;
    function I() { C || (C = true, A.warn("AudioContext is unavailable in this browser environment.")); }
    function c() { return !(0, r.isNativeApp)() && (0, n.isMobileSafari)(); }
    function l() { if (i) {
        ("hidden" === document.visibilityState ? o += 1 : g += 1);
    } }
    async function u() { if (!i)
        return; let e = i; i = null; s += 1; if (a) {
        (a.pause(), a.removeAttribute("src"), a.load(), a = null);
    } try {
        await e.close();
    }
    catch { } }
    async function d() { if (!c() || !a)
        return; let e = a; try {
        e.loop = false;
        let t = new Promise(t => { let r = false, n = () => { r || (r = true, e.removeEventListener("ended", n), e === a && (e.loop = true), t()); }; e.addEventListener("ended", n); setTimeout(() => { r || (r = true, e.removeEventListener("ended", n), e === a && (e.loop = true, A.warn("Failed to prime silent audio element", { error: Error("Silent audio element prime timed out - ended event did not fire") })), t()); }, 83); });
        await e.play();
        await t;
    }
    catch (t) {
        if (e === a) {
            (e.loop = true, A.warn("Failed to prime silent audio element", { error: t }));
        }
    } }
    async function f() { if (c() && a)
        try {
            await a.play();
        }
        catch (e) {
            A.warn("Silent audio loop failed to start", { error: e });
        } }
    e.s(["getAudioContext", 0, function () { if (!i) {
            let e, t = window.AudioContext ?? ("function" == typeof (e = Reflect.get(window, "webkitAudioContext")) ? e : undefined);
            if (!t)
                return I(), null;
            try {
                i = new t;
                if (c() && !a) {
                    ((a = document.createElement("audio")).setAttribute("x-webkit-airplay", "deny"), a.preload = "auto", a.loop = true, a.src = "data:audio/wav;base64,UklGRlQGAABXQVZFZm10IBAAAAABAAEAgLsAAIC7AAABAAgAZGF0YTAGAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIA=", a.load());
                }
                o = 0;
                g = 0;
                document.addEventListener("visibilitychange", l);
            }
            catch {
                I();
                return null;
            }
        } return i; }, "getBackgroundCount", 0, function () { return o; }, "getContextGeneration", 0, function () { return s; }, "getForegroundCount", 0, function () { return g; }, "primeSilentAudioElement", 0, d, "resetAudioContext", 0, u, "resumeWithTimeout", 0, function (e, t) { return Promise.race([e.resume().then(() => ({ ok: true, source: "resume" })), new Promise(e => { setTimeout(() => e({ ok: false, source: "timeout" }), t); })]); }, "startSilentAudioLoop", 0, f, "stopSilentAudioLoop", 0, function () { if (a) {
            a.pause();
        } }], 401537);
};
