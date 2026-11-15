// Chunk: 36g99rnlmc3wt.js
// Module IDs: 999397
const moduleFactory = (e, t, r) => {
    "use strict";
    var n = "function" == typeof Symbol && Symbol.for, i = n ? Symbol.for("react.element") : 60103, o = n ? Symbol.for("react.portal") : 60106, s = n ? Symbol.for("react.fragment") : 60107, a = n ? Symbol.for("react.strict_mode") : 60108, h = n ? Symbol.for("react.profiler") : 60114, u = n ? Symbol.for("react.provider") : 60109, c = n ? Symbol.for("react.context") : 60110, l = n ? Symbol.for("react.async_mode") : 60111, f = n ? Symbol.for("react.concurrent_mode") : 60111, p = n ? Symbol.for("react.forward_ref") : 60112, m = n ? Symbol.for("react.suspense") : 60113, E = n ? Symbol.for("react.suspense_list") : 60120, g = n ? Symbol.for("react.memo") : 60115, _ = n ? Symbol.for("react.lazy") : 60116, d = n ? Symbol.for("react.block") : 60121, y = n ? Symbol.for("react.fundamental") : 60117, b = n ? Symbol.for("react.responder") : 60118, T = n ? Symbol.for("react.scope") : 60119;
    function v(e) { if ("object" == typeof e && null !== e) {
        var t = e.$$typeof;
        switch (t) {
            case i: switch (e = e.type) {
                case l:
                case f:
                case s:
                case h:
                case a:
                case m: return e;
                default: switch (e = e && e.$$typeof) {
                    case c:
                    case p:
                    case _:
                    case g:
                    case u: return e;
                    default: return t;
                }
            }
            case o: return t;
        }
    } }
    function H(e) { return v(e) === f; }
    r.AsyncMode = l;
    r.ConcurrentMode = f;
    r.ContextConsumer = c;
    r.ContextProvider = u;
    r.Element = i;
    r.ForwardRef = p;
    r.Fragment = s;
    r.Lazy = _;
    r.Memo = g;
    r.Portal = o;
    r.Profiler = h;
    r.StrictMode = a;
    r.Suspense = m;
    r.isAsyncMode = function (e) { return H(e) || v(e) === l; };
    r.isConcurrentMode = H;
    r.isContextConsumer = function (e) { return v(e) === c; };
    r.isContextProvider = function (e) { return v(e) === u; };
    r.isElement = function (e) { return "object" == typeof e && null !== e && e.$$typeof === i; };
    r.isForwardRef = function (e) { return v(e) === p; };
    r.isFragment = function (e) { return v(e) === s; };
    r.isLazy = function (e) { return v(e) === _; };
    r.isMemo = function (e) { return v(e) === g; };
    r.isPortal = function (e) { return v(e) === o; };
    r.isProfiler = function (e) { return v(e) === h; };
    r.isStrictMode = function (e) { return v(e) === a; };
    r.isSuspense = function (e) { return v(e) === m; };
    r.isValidElementType = function (e) { return "string" == typeof e || "function" == typeof e || e === s || e === f || e === h || e === a || e === m || e === E || "object" == typeof e && null !== e && (e.$$typeof === _ || e.$$typeof === g || e.$$typeof === u || e.$$typeof === c || e.$$typeof === p || e.$$typeof === y || e.$$typeof === b || e.$$typeof === T || e.$$typeof === d); };
    r.typeOf = v;
};
