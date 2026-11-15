// Chunk: 36g99rnlmc3wt.js
// Module IDs: 276912
const moduleFactory = (e, t, r) => {
    "use strict";
    var n = e.r(86861);
    var i = { childContextTypes: true, contextType: true, contextTypes: true, defaultProps: true, displayName: true, getDefaultProps: true, getDerivedStateFromError: true, getDerivedStateFromProps: true, mixins: true, propTypes: true, type: true };
    var o = { name: true, length: true, prototype: true, caller: true, callee: true, arguments: true, arity: true };
    var s = { $$typeof: true, compare: true, defaultProps: true, displayName: true, propTypes: true, type: true };
    var a = {};
    function h(e) { return n.isMemo(e) ? s : a[e.$$typeof] || i; }
    a[n.ForwardRef] = { $$typeof: true, render: true, defaultProps: true, displayName: true, propTypes: true };
    a[n.Memo] = s;
    var u = Object.defineProperty;
    var c = Object.getOwnPropertyNames;
    var l = Object.getOwnPropertySymbols;
    var f = Object.getOwnPropertyDescriptor;
    var p = Object.getPrototypeOf;
    var m = Object.prototype;
    t.exports = function e(t, r, n) {
        if ("string" != typeof r) {
            if (m) {
                var i = p(r);
                if (i && i !== m) {
                    e(t, i, n);
                }
            }
            var s = c(r);
            if (l) {
                (s = s.concat(l(r)));
            }
            for (var a = h(t), E = h(r), g = 0; g < s.length; ++g) {
                var _ = s[g];
                if (!o[_] && !(n && n[_]) && !(E && E[_]) && !(a && a[_])) {
                    var d = f(r, _);
                    try {
                        u(t, _, d);
                    }
                    catch (e) { }
                }
            }
        }
        return t;
    };
};
