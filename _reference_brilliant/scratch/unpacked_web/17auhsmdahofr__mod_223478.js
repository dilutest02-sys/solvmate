// Chunk: 17auhsmdahofr.js
// Module IDs: 223478, 255632, 407301
const moduleFactory = t => {
    "use strict";
    var e = t.i(629365), i = t.i(148480);
    let s = t => Array.isArray(t);
    t.s(["isKeyframesTarget", 0, s], 255632);
    t.s(["setTarget", 0, function (t, n) { let { transitionEnd: r = {}, transition: a = {}, ...o } = (0, i.resolveVariant)(t, n) || {}; for (let i in o = { ...o, ...r }) {
            var l;
            let n = s(l = o[i]) ? l[l.length - 1] || 0 : l;
            t.hasValue(i) ? t.getValue(i).set(n) : t.addValue(i, (0, e.motionValue)(n));
        } }], 223478);
    var n = t.i(680225), r = t.i(809457);
    t.s(["addValueToWillChange", 0, function (t, e) { let i = t.getValue("willChange"); if ((0, r.isMotionValue)(i) && i.add)
            return i.add(e); if (!i && n.MotionGlobalConfig.WillChange) {
            let i = new n.MotionGlobalConfig.WillChange("auto");
            t.addValue("willChange", i);
            i.add(e);
        } }], 407301);
};
