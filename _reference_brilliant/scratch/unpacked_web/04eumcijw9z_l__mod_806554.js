// Chunk: 04eumcijw9z_l.js
// Module IDs: 806554
const moduleFactory = e => {
    "use strict";
    let t;
    var n = e.i(130197), r = e.i(571056);
    let i = [];
    function s(e) { let n = (n, s) => { let a, u = (0, r.useRefWithInit)(o).current; try {
        for (let e of (t = u, i))
            e.before(u);
        for (let t of (a = e(n, s), i))
            t.after(u);
        u.didInitialize = true;
    }
    finally {
        t = undefined;
    } return a; }; n.displayName = e.displayName || e.name; return n; }
    function o() { return { didInitialize: false }; }
    e.s(["fastComponent", 0, s, "fastComponentRef", 0, function (e) { return n.forwardRef(s(e)); }, "getInstance", 0, function () { return t; }, "register", 0, function (e) { i.push(e); }]);
};
