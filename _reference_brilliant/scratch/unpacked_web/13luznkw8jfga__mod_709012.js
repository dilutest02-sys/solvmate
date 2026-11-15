// Chunk: 13luznkw8jfga.js
// Module IDs: 709012, 513736, 983114
const moduleFactory = e => {
    "use strict";
    e.s(["getStateAttributesProps", 0, function (e, t) { let n = {}; for (let r in e) {
            let o = e[r];
            if (t?.hasOwnProperty(r)) {
                let e = t[r](o);
                if (null != e) {
                    Object.assign(n, e);
                }
                continue;
            }
            true === o ? n[`data-${r.toLowerCase()}`] = "" : o && (n[`data-${r.toLowerCase()}`] = o.toString());
        } return n; }], 709012);
    e.s(["resolveClassName", 0, function (e, t) { return "function" == typeof e ? e(t) : e; }], 513736);
    e.s(["resolveStyle", 0, function (e, t) { return "function" == typeof e ? e(t) : e; }], 983114);
};
