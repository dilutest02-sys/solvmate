// Chunk: 45151uwlkl7g1.js
// Module IDs: 831853, 311109, 573360
const moduleFactory = e => {
    "use strict";
    var t = e.i(47788), r = e.i(680225);
    let i = ["setup", "read", "resolveKeyframes", "preUpdate", "update", "preRender", "render", "postRender"], o = { value: null, addProjectionMetrics: null };
    function a(e, t) { let a = false, s = true, n = { delta: 0, timestamp: 0, isProcessing: false }, l = () => a = true, d = i.reduce((e, r) => (e[r] = function (e, t) { let r = new Set, i = new Set, a = false, s = false, n = new WeakSet, l = { delta: 0, timestamp: 0, isProcessing: false }, d = 0; function c(t) { if (n.has(t)) {
        (u.schedule(t), e());
    } d++; t(l); } let u = { schedule: (e, t = false, o = false) => { let s = o && a ? r : i; t && n.add(e); s.add(e); return e; }, cancel: e => { i.delete(e); n.delete(e); }, process: e => { if (l = e, a) {
            s = true;
            return;
        } a = true; let n = r; r = i; i = n; r.forEach(c); if (t && o.value) {
            o.value.frameloop[t].push(d);
        } d = 0; r.clear(); a = false; if (s) {
            (s = false, u.process(e));
        } } }; return u; }(l, t ? r : undefined), e), {}), { setup: c, read: u, resolveKeyframes: p, preUpdate: h, update: f, preRender: m, render: g, postRender: b } = d, v = () => { let i = r.MotionGlobalConfig.useManualTiming, o = i ? n.timestamp : performance.now(); a = false; i || (n.delta = s ? 1e3 / 60 : Math.max(Math.min(o - n.timestamp, 40), 1)); n.timestamp = o; n.isProcessing = true; c.process(n); u.process(n); p.process(n); h.process(n); f.process(n); m.process(n); g.process(n); b.process(n); n.isProcessing = false; if (a && t) {
        (s = false, e(v));
    } }; return { schedule: i.reduce((t, r) => { let i = d[r]; t[r] = (t, r = false, o = false) => (!a && (a = true, s = true, n.isProcessing || e(v)), i.schedule(t, r, o)); return t; }, {}), cancel: e => { for (let t = 0; t < i.length; t++)
            d[i[t]].cancel(e); }, state: n, steps: d }; }
    e.s(["statsBuffer", 0, o], 311109);
    e.s(["createRenderBatcher", 0, a], 573360);
    let { schedule: s, cancel: n, state: l, steps: d } = a("u" > typeof requestAnimationFrame ? requestAnimationFrame : t.noop, true);
    e.s(["cancelFrame", 0, n, "frame", 0, s, "frameData", 0, l, "frameSteps", 0, d], 831853);
};
