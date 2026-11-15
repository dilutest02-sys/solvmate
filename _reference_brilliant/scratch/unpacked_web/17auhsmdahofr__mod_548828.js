// Chunk: 17auhsmdahofr.js
// Module IDs: 548828
const moduleFactory = t => {
    "use strict";
    var e = t.i(624143), i = t.i(311109), s = t.i(983389), n = t.i(577950), r = t.i(752998);
    let a = ([t, e, i, s]) => `cubic-bezier(${t}, ${e}, ${i}, ${s})`, o = { linear: "linear", ease: "ease", easeIn: "ease-in", easeOut: "ease-out", easeInOut: "ease-in-out", circIn: a([0, .65, .55, 1]), circOut: a([.55, 0, 1, .45]), backIn: a([.31, .01, .66, -.59]), backOut: a([.33, 1.53, .69, .99]) };
    t.s(["startWaapiAnimation", 0, function (t, l, u, { delay: h = 0, duration: c = 300, repeat: d = 0, repeatType: m = "loop", ease: p = "easeOut", times: f } = {}, g) { let y = { [l]: u }; if (f) {
            (y.offset = f);
        } let v = function t(e, i) { if (e)
            return "function" == typeof e ? (0, n.supportsLinearEasing)() ? (0, r.generateLinearEasing)(e, i) : "ease-out" : (0, s.isBezierDefinition)(e) ? a(e) : Array.isArray(e) ? e.map(e => t(e, i) || o.easeOut) : o[e]; }(p, c); if (Array.isArray(v)) {
            (y.easing = v);
        } if (i.statsBuffer.value) {
            e.activeAnimations.waapi++;
        } let x = { delay: h, duration: c, easing: Array.isArray(v) ? "linear" : v, fill: "both", iterations: d + 1, direction: "reverse" === m ? "alternate" : "normal" }; if (g) {
            (x.pseudoElement = g);
        } let T = t.animate(y, x); i.statsBuffer.value && T.finished.finally(() => { e.activeAnimations.waapi--; }); return T; }], 548828);
};
