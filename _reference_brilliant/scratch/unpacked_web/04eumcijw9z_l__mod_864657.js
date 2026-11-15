// Chunk: 04eumcijw9z_l.js
// Module IDs: 864657
const moduleFactory = e => {
    "use strict";
    var t = e.i(566030), n = e.i(245899);
    (0, n.createSelectorCreator)({ memoize: n.lruMemoize, memoizeOptions: { maxSize: 1, equalityCheck: Object.is } });
    e.s(["createSelector", 0, (e, n, r, i, s, o, ...a) => { let u; if (a.length > 0)
            throw Error((0, t.default)(1)); if (e && n && r && i && s && o)
            u = (t, a, u, l) => o(e(t, a, u, l), n(t, a, u, l), r(t, a, u, l), i(t, a, u, l), s(t, a, u, l), a, u, l);
        else if (e && n && r && i && s)
            u = (t, o, a, u) => s(e(t, o, a, u), n(t, o, a, u), r(t, o, a, u), i(t, o, a, u), o, a, u);
        else if (e && n && r && i)
            u = (t, s, o, a) => i(e(t, s, o, a), n(t, s, o, a), r(t, s, o, a), s, o, a);
        else if (e && n && r)
            u = (t, i, s, o) => r(e(t, i, s, o), n(t, i, s, o), i, s, o);
        else if (e && n)
            u = (t, r, i, s) => n(e(t, r, i, s), r, i, s);
        else if (e)
            u = e;
        else
            throw Error("Missing arguments"); return u; }]);
};
