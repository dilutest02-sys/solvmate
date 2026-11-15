// Chunk: 17auhsmdahofr.js
// Module IDs: 762638
const moduleFactory = t => {
    "use strict";
    function e(t) { let e = [{}, {}]; t?.values.forEach((t, i) => { e[0][i] = t.get(); e[1][i] = t.getVelocity(); }); return e; }
    t.s(["resolveVariantFromProps", 0, function (t, i, s, n) { if ("function" == typeof i) {
            let [r, a] = e(n);
            i = i(undefined !== s ? s : t.custom, r, a);
        } if ("string" == typeof i && (i = t.variants && t.variants[i]), "function" == typeof i) {
            let [r, a] = e(n);
            i = i(undefined !== s ? s : t.custom, r, a);
        } return i; }]);
};
