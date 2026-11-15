// Chunk: 17auhsmdahofr.js
// Module IDs: 156746
const moduleFactory = t => {
    "use strict";
    let e = t => null !== t;
    t.s(["getFinalKeyframe", 0, function (t, { repeat: i, repeatType: s = "loop" }, n, r = 1) { let a = t.filter(e), o = r < 0 || i && "loop" !== s && i % 2 == 1 ? 0 : a.length - 1; return o && undefined !== n ? n : a[o]; }]);
};
