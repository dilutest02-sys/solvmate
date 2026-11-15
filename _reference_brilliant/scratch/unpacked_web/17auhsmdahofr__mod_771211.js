// Chunk: 17auhsmdahofr.js
// Module IDs: 771211, 774930, 591638
const moduleFactory = t => {
    "use strict";
    var e = t.i(281180), i = t.i(143309), s = t.i(527881), n = t.i(752998);
    function r(t) { let e = 0, i = t.next(e); for (; !i.done && e < 2e4;)
        e += 50, i = t.next(e); return e >= 2e4 ? 1 / 0 : e; }
    function a(t, i = 100, s) { let n = s({ ...t, keyframes: [0, i] }), o = Math.min(r(n), 2e4); return { type: "keyframes", ease: t => n.next(o * t).value / i, duration: (0, e.millisecondsToSeconds)(o) }; }
    t.s(["calcGeneratorDuration", 0, r, "maxGeneratorDuration", 0, 2e4], 774930);
    t.s(["createGeneratorEasing", 0, a], 591638);
    let o = .01, l = 2, u = .005, h = .5;
    function c(t, e) { return t * Math.sqrt(1 - e * e); }
    let d = ["duration", "bounce"], m = ["stiffness", "damping", "mass"];
    function p(t, e) { return e.some(e => undefined !== t[e]); }
    function f(t = .3, a = .3) { let g, y, v, x, T, b, S = "object" != typeof t ? { visualDuration: t, keyframes: [0, 1], bounce: a } : t, { restSpeed: w, restDelta: P } = S, V = S.keyframes[0], M = S.keyframes[S.keyframes.length - 1], A = { done: false, value: V }, { stiffness: E, damping: C, mass: D, duration: k, velocity: R, isResolvedFromDuration: L } = function (t) { let n = { velocity: 0, stiffness: 100, damping: 10, mass: 1, isResolvedFromDuration: false, ...t }; if (!p(t, m) && p(t, d))
        if (n.velocity = 0, t.visualDuration) {
            let e = 2 * Math.PI / (1.2 * t.visualDuration), s = e * e, r = 2 * (0, i.clamp)(.05, 1, 1 - (t.bounce || 0)) * Math.sqrt(s);
            n = { ...n, mass: 1, stiffness: s, damping: r };
        }
        else {
            let r = function ({ duration: t = 800, bounce: n = .3, velocity: r = 0, mass: a = 1 }) { let o, l; (0, s.warning)(t <= (0, e.secondsToMilliseconds)(10), "Spring duration must be 10 seconds or less", "spring-duration-limit"); let u = 1 - n; u = (0, i.clamp)(.05, 1, u); t = (0, i.clamp)(.01, 10, (0, e.millisecondsToSeconds)(t)); u < 1 ? (o = e => { let i = e * u, s = i * t; return .001 - (i - r) / c(e, u) * Math.exp(-s); }, l = e => { let i = e * u * t, s = Math.pow(u, 2) * Math.pow(e, 2) * t, n = Math.exp(-i), a = c(Math.pow(e, 2), u); return (i * r + r - s) * n * (-o(e) + .001 > 0 ? -1 : 1) / a; }) : (o = e => -.001 + Math.exp(-e * t) * ((e - r) * t + 1), l = e => t * t * (r - e) * Math.exp(-e * t)); let h = function (t, e, i) { let s = i; for (let i = 1; i < 12; i++)
                s -= t(s) / e(s); return s; }(o, l, 5 / t); if (t = (0, e.secondsToMilliseconds)(t), isNaN(h))
                return { stiffness: 100, damping: 10, duration: t }; {
                let e = Math.pow(h, 2) * a;
                return { stiffness: e, damping: 2 * u * Math.sqrt(a * e), duration: t };
            } }({ ...t, velocity: 0 });
            (n = { ...n, ...r, mass: 1 }).isResolvedFromDuration = true;
        } return n; }({ ...S, velocity: -(0, e.millisecondsToSeconds)(S.velocity || 0) }), B = R || 0, F = C / (2 * Math.sqrt(E * D)), O = M - V, I = (0, e.millisecondsToSeconds)(Math.sqrt(E / D)), j = 5 > Math.abs(O); if (w || (w = j ? o : l), P || (P = j ? u : h), F < 1)
        v = c(I, F), x = (B + F * I * O) / v, g = t => M - Math.exp(-F * I * t) * (x * Math.sin(v * t) + O * Math.cos(v * t)), T = F * I * x + O * v, b = F * I * O - x * v, y = t => Math.exp(-F * I * t) * (T * Math.sin(v * t) + b * Math.cos(v * t));
    else if (1 === F) {
        g = t => M - Math.exp(-I * t) * (O + (B + I * O) * t);
        let t = B + I * O;
        y = e => Math.exp(-I * e) * (I * t * e - B);
    }
    else {
        let t = I * Math.sqrt(F * F - 1);
        g = e => { let i = Math.exp(-F * I * e), s = Math.min(t * e, 300); return M - i * ((B + F * I * O) * Math.sinh(s) + t * O * Math.cosh(s)) / t; };
        let e = (B + F * I * O) / t, i = F * I * e - O * t, s = F * I * O - e * t;
        y = e => { let n = Math.exp(-F * I * e), r = Math.min(t * e, 300); return n * (i * Math.sinh(r) + s * Math.cosh(r)); };
    } let N = { calculatedDuration: L && k || null, velocity: t => (0, e.secondsToMilliseconds)(y(t)), next: t => { if (!L && F < 1) {
            let i = Math.exp(-F * I * t), s = Math.sin(v * t), n = Math.cos(v * t), r = M - i * (x * s + O * n);
            A.done = Math.abs((0, e.secondsToMilliseconds)(i * (T * s + b * n))) <= w && Math.abs(M - r) <= P;
            A.value = A.done ? M : r;
            return A;
        } let i = g(t); L ? A.done = t >= k : A.done = Math.abs((0, e.secondsToMilliseconds)(y(t))) <= w && Math.abs(M - i) <= P; A.value = A.done ? M : i; return A; }, toString: () => { let t = Math.min(r(N), 2e4), e = (0, n.generateLinearEasing)(e => N.next(t * e).value, t, 30); return t + "ms " + e; }, toTransition: () => { } }; return N; }
    f.applyToOptions = t => { let i = a(t, 100, f); t.ease = i.ease; t.duration = (0, e.secondsToMilliseconds)(i.duration); t.type = "keyframes"; return t; };
    t.s(["spring", 0, f], 771211);
};
