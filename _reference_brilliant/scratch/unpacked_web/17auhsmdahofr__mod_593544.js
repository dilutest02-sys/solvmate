// Chunk: 17auhsmdahofr.js
// Module IDs: 593544, 52527, 751492
const moduleFactory = t => {
    "use strict";
    var e = t.i(809666);
    let i = t => e => e <= .5 ? t(2 * e) / 2 : (2 - t(2 * (1 - e))) / 2, s = t => e => 1 - t(1 - e), n = (0, e.cubicBezier)(.33, 1.53, .69, .99), r = s(n), a = i(r);
    t.s(["backIn", 0, r, "backInOut", 0, a, "backOut", 0, n], 52527);
    t.s(["anticipate", 0, t => t >= 1 ? 1 : (t *= 2) < 1 ? .5 * r(t) : .5 * (2 - Math.pow(2, -10 * (t - 1)))], 593544);
    let o = t => 1 - Math.sin(Math.acos(t)), l = s(o), u = i(o);
    t.s(["circIn", 0, o, "circInOut", 0, u, "circOut", 0, l], 751492);
};
