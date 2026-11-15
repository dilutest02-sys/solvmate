// Chunk: 17auhsmdahofr.js
// Module IDs: 540398, 394707, 809666, 101018
const moduleFactory = t => {
    "use strict";
    var e = t.i(771211), i = t.i(520630);
    function s(t, e, s) { let n = Math.max(e - 5, 0); return (0, i.velocityPerSecond)(s - t(n), e - n); }
    t.s(["getGeneratorVelocity", 0, s], 394707);
    t.s(["inertia", 0, function ({ keyframes: t, velocity: i = 0, power: n = .8, timeConstant: r = 325, bounceDamping: a = 10, bounceStiffness: o = 500, modifyTarget: l, min: u, max: h, restDelta: c = .5, restSpeed: d }) { let m, p, f = t[0], g = { done: false, value: f }, y = n * i, v = f + y, x = undefined === l ? v : l(v); if (x !== v) {
            (y = x - f);
        } let T = t => -y * Math.exp(-t / r), b = t => x + T(t), S = t => { let e = T(t), i = b(t); g.done = Math.abs(e) <= c; g.value = g.done ? x : i; }, w = t => { let i; if (i = g.value, undefined !== u && i < u || undefined !== h && i > h) {
            var n;
            m = t;
            p = (0, e.spring)({ keyframes: [g.value, (n = g.value, undefined === u ? h : undefined === h || Math.abs(u - n) < Math.abs(h - n) ? u : h)], velocity: s(b, t, g.value), damping: a, stiffness: o, restDelta: c, restSpeed: d });
        } }; w(0); return { calculatedDuration: null, next: t => { let e = false; return (p || undefined !== m || (e = true, S(t), w(t)), undefined !== m && t >= m) ? p.next(t - m) : (e || S(t), g); } }; }], 540398);
    var n = t.i(47788);
    let r = (t, e, i) => (((1 - 3 * i + 3 * e) * t + (3 * i - 6 * e)) * t + 3 * e) * t;
    function a(t, e, i, s) { return t === e && i === s ? n.noop : n => 0 === n || 1 === n ? n : r(function (t, e, i, s, n) { let a, o, l = 0; do
        (a = r(o = e + (i - e) / 2, s, n) - t) > 0 ? i = o : e = o;
    while (Math.abs(a) > 1e-7 && ++l < 12); return o; }(n, 0, 1, t, i), e, s); }
    t.s(["cubicBezier", 0, a], 809666);
    let o = a(.42, 0, 1, 1), l = a(0, 0, .58, 1), u = a(.42, 0, .58, 1);
    t.s(["easeIn", 0, o, "easeInOut", 0, u, "easeOut", 0, l], 101018);
};
