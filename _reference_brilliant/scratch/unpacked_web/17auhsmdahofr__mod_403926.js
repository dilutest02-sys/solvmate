// Chunk: 17auhsmdahofr.js
// Module IDs: 403926
const moduleFactory = t => {
    "use strict";
    var e = t.i(527881), i = t.i(47788), s = t.i(593544), n = t.i(52527), r = t.i(751492), a = t.i(809666), o = t.i(101018), l = t.i(983389);
    let u = { linear: i.noop, easeIn: o.easeIn, easeInOut: o.easeInOut, easeOut: o.easeOut, circIn: r.circIn, circInOut: r.circInOut, circOut: r.circOut, backIn: n.backIn, backInOut: n.backInOut, backOut: n.backOut, anticipate: s.anticipate };
    t.s(["easingDefinitionToFunction", 0, t => { if ((0, l.isBezierDefinition)(t)) {
            (0, e.invariant)(4 === t.length, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
            let [i, s, n, r] = t;
            return (0, a.cubicBezier)(i, s, n, r);
        } return "string" == typeof t ? ((0, e.invariant)(undefined !== u[t], `Invalid easing type '${t}'`, "invalid-easing-type"), u[t]) : t; }]);
};
