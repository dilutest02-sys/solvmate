// Chunk: 13luznkw8jfga.js
// Module IDs: 732342
const moduleFactory = e => {
    "use strict";
    var t = e.i(841341);
    let n = {};
    function r(e, n) { return o(n) ? n(e) : function (e, n) { if (!n)
        return e; for (let r in n) {
        let o = n[r];
        switch (r) {
            case "style":
                e[r] = (0, t.mergeObjects)(e.style, o);
                break;
            case "className":
                e[r] = s(e.className, o);
                break;
            default: !function (e, t) { let n = e.charCodeAt(0), r = e.charCodeAt(1), o = e.charCodeAt(2); return 111 === n && 110 === r && o >= 65 && o <= 90 && ("function" == typeof t || undefined === t); }(r, o) ? e[r] = o : e[r] = function (e, t) { return t ? e ? n => { var r; if (null != (r = n) && "object" == typeof r && "nativeEvent" in r) {
                l(n);
                let r = t(n);
                n.baseUIHandlerPrevented || e?.(n);
                return r;
            } let o = t(n); e?.(n); return o; } : t : e; }(e[r], o);
        }
    } return e; }(e, n); }
    function o(e) { return "function" == typeof e; }
    function i(e, t) { return o(e) ? e(t) : e ?? n; }
    function l(e) { e.preventBaseUIHandler = () => { e.baseUIHandlerPrevented = true; }; return e; }
    function s(e, t) { return t ? e ? t + " " + e : t : e; }
    e.s(["makeEventPreventable", 0, l, "mergeClassNames", 0, s, "mergeProps", 0, function (e, t, o, l, s) { let u = { ...i(e, n) }; t && (u = r(u, t)); o && (u = r(u, o)); l && (u = r(u, l)); s && (u = r(u, s)); return u; }, "mergePropsN", 0, function (e) { if (0 === e.length)
            return n; if (1 === e.length)
            return i(e[0], n); let t = { ...i(e[0], n) }; for (let n = 1; n < e.length; n += 1)
            t = r(t, e[n]); return t; }]);
};
