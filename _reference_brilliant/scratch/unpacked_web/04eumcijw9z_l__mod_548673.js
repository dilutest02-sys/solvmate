// Chunk: 04eumcijw9z_l.js
// Module IDs: 548673
const moduleFactory = (e, t, n) => {
    "use strict";
    var r = e.r(130197), i = "function" == typeof Object.is ? Object.is : function (e, t) { return e === t && (0 !== e || 1 / e == 1 / t) || e != e && t != t; }, s = r.useState, o = r.useEffect, a = r.useLayoutEffect, u = r.useDebugValue;
    function l(e) { var t = e.getSnapshot; e = e.value; try {
        var n = t();
        return !i(e, n);
    }
    catch (e) {
        return true;
    } }
    var c = "u" < typeof window || undefined === window.document || undefined === window.document.createElement ? function (e, t) { return t(); } : function (e, t) { var n = t(), r = s({ inst: { value: n, getSnapshot: t } }), i = r[0].inst, c = r[1]; a(function () { i.value = n; i.getSnapshot = t; if (l(i)) {
        c({ inst: i });
    } }, [e, n, t]); o(function () { l(i) && c({ inst: i }); return e(function () { if (l(i)) {
        c({ inst: i });
    } }); }, [e]); u(n); return n; };
    n.useSyncExternalStore = undefined !== r.useSyncExternalStore ? r.useSyncExternalStore : c;
};
