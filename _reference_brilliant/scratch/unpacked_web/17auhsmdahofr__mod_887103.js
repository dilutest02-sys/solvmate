// Chunk: 17auhsmdahofr.js
// Module IDs: 887103
const moduleFactory = t => {
    "use strict";
    var e = t.i(527881), i = t.i(143309), s = t.i(680225), n = t.i(47788), r = t.i(504823), a = t.i(760759), o = t.i(877043);
    t.s(["interpolate", 0, function (t, l, { clamp: u = true, ease: h, mixer: c } = {}) { let d = t.length; if ((0, e.invariant)(d === l.length, "Both input and output ranges must be the same length", "range-length"), 1 === d)
            return () => l[0]; if (2 === d && l[0] === l[1])
            return () => l[1]; let m = t[0] === t[1]; if (t[0] > t[d - 1]) {
            (t = [...t].reverse(), l = [...l].reverse());
        } let p = function (t, e, i) { let a = [], l = i || s.MotionGlobalConfig.mix || o.mix, u = t.length - 1; for (let i = 0; i < u; i++) {
            let s = l(t[i], t[i + 1]);
            if (e) {
                let t = Array.isArray(e) ? e[i] || n.noop : e;
                s = (0, r.pipe)(t, s);
            }
            a.push(s);
        } return a; }(l, h, c), f = p.length, g = e => { if (m && e < t[0])
            return l[0]; let i = 0; if (f > 1)
            for (; i < t.length - 2 && !(e < t[i + 1]); i++)
                ; let s = (0, a.progress)(t[i], t[i + 1], e); return p[i](s); }; return u ? e => g((0, i.clamp)(t[0], t[d - 1], e)) : g; }]);
};
