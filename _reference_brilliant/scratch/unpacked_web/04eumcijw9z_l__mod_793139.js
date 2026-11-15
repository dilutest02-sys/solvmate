// Chunk: 04eumcijw9z_l.js
// Module IDs: 793139
const moduleFactory = (e, t, n) => {
    "use strict";
    var r = e.r(130197), i = e.r(264947), s = "function" == typeof Object.is ? Object.is : function (e, t) { return e === t && (0 !== e || 1 / e == 1 / t) || e != e && t != t; }, o = i.useSyncExternalStore, a = r.useRef, u = r.useEffect, l = r.useMemo, c = r.useDebugValue;
    n.useSyncExternalStoreWithSelector = function (e, t, n, r, i) { var d = a(null); if (null === d.current) {
        var f = { hasValue: false, value: null };
        d.current = f;
    }
    else
        f = d.current; var p = o(e, (d = l(function () { function e(e) { if (!u) {
        if (u = true, o = e, e = r(e), undefined !== i && f.hasValue) {
            var t = f.value;
            if (i(t, e))
                return a = t;
        }
        return a = e;
    } if (t = a, s(o, e))
        return t; var n = r(e); return undefined !== i && i(t, n) ? (o = e, t) : (o = e, a = n); } var o, a, u = false, l = undefined === n ? null : n; return [function () { return e(t()); }, null === l ? undefined : function () { return e(l()); }]; }, [t, n, r, i]))[0], d[1]); u(function () { f.hasValue = true; f.value = p; }, [p]); c(p); return p; };
};
