// Chunk: 17auhsmdahofr.js
// Module IDs: 730398
const moduleFactory = t => {
    "use strict";
    var e = t.i(527881), i = t.i(133902), s = t.i(526270);
    let n = /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;
    t.s(["getVariableValue", 0, function t(r, a, o = 1) { (0, e.invariant)(o <= 4, `Max CSS variable fallback depth detected in property "${r}". This may indicate a circular fallback dependency.`, "max-css-var-depth"); let [l, u] = function (t) { let e = n.exec(t); if (!e)
            return [,]; let [, i, s, r] = e; return [`--${i ?? s}`, r]; }(r); if (!l)
            return; let h = window.getComputedStyle(a).getPropertyValue(l); if (h) {
            let t = h.trim();
            return (0, i.isNumericalString)(t) ? parseFloat(t) : t;
        } return (0, s.isCSSVariableToken)(u) ? t(u, a, o + 1) : u; }]);
};
