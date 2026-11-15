// Chunk: 04eumcijw9z_l.js
// Module IDs: 17381
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(771704);
    function r(e, t, r) { let s = new Map, o = "item" === r, a = {}; for (let t in "floating" === r && (a.tabIndex = -1, a[n.FOCUSABLE_ATTRIBUTE] = ""), e)
        o && e && (t === n.ACTIVE_KEY || t === n.SELECTED_KEY) || (a[t] = e[t]); for (let n = 0; n < t.length; n += 1) {
        let u, l = t[n]?.[r];
        if ((u = "function" == typeof l ? e ? l(e) : null : l)) {
            i(a, u, o, s);
        }
    } i(a, e, o, s); return a; }
    function i(e, t, r, i) { for (let s in t) {
        let o = t[s];
        r && (s === n.ACTIVE_KEY || s === n.SELECTED_KEY) || (s.startsWith("on") ? (i.has(s) || i.set(s, []), "function" == typeof o && (i.get(s)?.push(o), e[s] = (...e) => i.get(s)?.map(t => t(...e)).find(e => undefined !== e))) : e[s] = o);
    } }
    e.s(["useInteractions", 0, function (e = []) { let n = e.map(e => e?.reference), i = e.map(e => e?.floating), s = e.map(e => e?.item), o = e.map(e => e?.trigger), a = t.useCallback(t => r(t, e, "reference"), n), u = t.useCallback(t => r(t, e, "floating"), i), l = t.useCallback(t => r(t, e, "item"), s), c = t.useCallback(t => r(t, e, "trigger"), o); return t.useMemo(() => ({ getReferenceProps: a, getFloatingProps: u, getItemProps: l, getTriggerProps: c }), [a, u, l, c]); }]);
};
