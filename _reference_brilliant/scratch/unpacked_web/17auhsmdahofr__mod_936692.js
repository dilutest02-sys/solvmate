// Chunk: 17auhsmdahofr.js
// Module IDs: 936692, 416058
const moduleFactory = t => {
    "use strict";
    var e = t.i(324019), i = t.i(880916);
    let s = t => e => e.test(t);
    t.s(["testValueType", 0, s], 416058);
    let n = [e.number, i.px, i.percent, i.degrees, i.vw, i.vh, { test: t => "auto" === t, parse: t => t }];
    t.s(["dimensionValueTypes", 0, n, "findDimensionValueType", 0, t => n.find(s(t))], 936692);
};
