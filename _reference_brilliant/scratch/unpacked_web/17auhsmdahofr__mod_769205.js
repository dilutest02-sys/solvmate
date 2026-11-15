// Chunk: 17auhsmdahofr.js
// Module IDs: 769205, 114148, 953145
const moduleFactory = t => {
    "use strict";
    var e = t.i(809457), i = t.i(130197), s = t.i(856128), n = t.i(793989), r = t.i(84776), a = t.i(742910);
    t.s(["useRender", 0, function (t, o, l, { latestValues: u }, h, c = false, d) { let m = (d ?? (0, a.isSVGComponent)(t) ? n.useSVGProps : s.useHTMLProps)(o, u, h, t), p = (0, r.filterProps)(o, "string" == typeof t, c), f = t !== i.Fragment ? { ...p, ...m, ref: l } : {}, { children: g } = o, y = (0, i.useMemo)(() => (0, e.isMotionValue)(g) ? g.get() : g, [g]); return (0, i.createElement)(t, { ...f, children: y }); }], 769205);
    var o = t.i(956101);
    t.s(["scrapeHTMLMotionValuesFromProps", () => o.scrapeMotionValuesFromProps], 114148);
    t.s(["resolveMotionValue", 0, function (t) { return (0, e.isMotionValue)(t) ? t.get() : t; }], 953145);
};
