// Chunk: 0w4c6n2k4130-.js
// Module IDs: 425543
const moduleFactory = e => {
    "use strict";
    e.i(961604);
    var t = e.i(568512), r = e.i(12483), n = e.i(474779);
    function i(e, t, n) { var i = new Set(e), s = i.size; (0, r.visit)(t, { Directive: function (e) { if (i.delete(e.name.value) && (!n || !i.size))
            return r.BREAK; } }); return n ? !i.size : i.size < s; }
    e.s(["getFragmentMaskMode", 0, function (e) { var r, i, s = null == (r = e.directives) ? undefined : r.find(function (e) { return "unmask" === e.name.value; }); if (!s)
            return "mask"; var o = null == (i = s.arguments) ? undefined : i.find(function (e) { return "mode" === e.name.value; }); return (false !== globalThis.__DEV__ && o && (o.value.kind === n.Kind.VARIABLE ? false !== globalThis.__DEV__ && t.invariant.warn(82) : o.value.kind !== n.Kind.STRING ? false !== globalThis.__DEV__ && t.invariant.warn(83) : "migrate" !== o.value.value && false !== globalThis.__DEV__ && t.invariant.warn(84, o.value.value)), o && "value" in o.value && "migrate" === o.value.value) ? "migrate" : "unmask"; }, "hasClientExports", 0, function (e) { return e && i(["client", "export"], e, true); }, "hasDirectives", 0, i, "shouldInclude", 0, function (e, r) { var n, i, s = e.directives; return !s || !s.length || (i = [], (n = s) && n.length && n.forEach(function (e) { if ("skip" === (r = e.name.value) || "include" === r) {
            var r, n = e.arguments, s = e.name.value;
            (0, t.invariant)(n && 1 === n.length, 79, s);
            var o = n[0];
            (0, t.invariant)(o.name && "if" === o.name.value, 80, s);
            var a = o.value;
            (0, t.invariant)(a && ("Variable" === a.kind || "BooleanValue" === a.kind), 81, s);
            i.push({ directive: e, ifArgument: o });
        } }), i).every(function (e) { var n = e.directive, i = e.ifArgument, s = false; "Variable" === i.value.kind ? (s = r && r[i.value.name.value], (0, t.invariant)(undefined !== s, 78, n.name.value)) : s = i.value.value; return "skip" === n.name.value ? !s : s; }); }]);
};
