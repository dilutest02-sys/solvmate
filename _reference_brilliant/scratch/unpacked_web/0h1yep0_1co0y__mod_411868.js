// Chunk: 0h1yep0_1co0y.js
// Module IDs: 411868
const moduleFactory = (e, t, r) => {
    "use strict";
    var n = e.r(130197), i = Symbol.for("react.element"), o = Symbol.for("react.fragment"), a = Object.prototype.hasOwnProperty, s = n.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner, c = { key: true, ref: true, __self: true, __source: true };
    function u(e, t, r) { var n, o = {}, u = null, l = null; for (n in undefined !== r && (u = "" + r), undefined !== t.key && (u = "" + t.key), undefined !== t.ref && (l = t.ref), t)
        a.call(t, n) && !c.hasOwnProperty(n) && (o[n] = t[n]); if (e && e.defaultProps)
        for (n in t = e.defaultProps)
            undefined === o[n] && (o[n] = t[n]); return { $$typeof: i, type: e, key: u, ref: l, props: o, _owner: s.current }; }
    r.Fragment = o;
    r.jsx = u;
    r.jsxs = u;
};
