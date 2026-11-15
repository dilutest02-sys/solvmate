// Chunk: 0w4c6n2k4130-.js
// Module IDs: 489713
const moduleFactory = e => {
    "use strict";
    var t = e.i(165807);
    var r = e.i(901826);
    var n = e.i(711087);
    var i = e.i(891138);
    var s = e.i(30319);
    var o = e.i(425543);
    function a(e) { return !!e.directives && e.directives.some(l); }
    function l(e) { return "nonreactive" === e.name.value; }
    e.s(["equalByQuery", 0, function (e, l, u, c) {
            var h = l.data;
            var f = (0, t.__rest)(l, ["data"]);
            var p = u.data;
            var d = (0, t.__rest)(u, ["data"]);
            return (0, r.default)(f, d) && function e(t, i, l, u) {
                if (i === l)
                    return true;
                var c = new Set;
                return t.selections.every(function (t) {
                    if (c.has(t) || (c.add(t), !(0, o.shouldInclude)(t, u.variables) || a(t)))
                        return true;
                    if ((0, s.isField)(t)) {
                        var h = (0, s.resultKeyNameFromField)(t);
                        var f = i && i[h];
                        var p = l && l[h];
                        var d = t.selectionSet;
                        if (!d)
                            return (0, r.default)(f, p);
                        var y = Array.isArray(f);
                        var v = Array.isArray(p);
                        if (y !== v)
                            return false;
                        if (y && v) {
                            var m = f.length;
                            if (p.length !== m)
                                return false;
                            for (var g = 0; g < m; ++g)
                                if (!e(d, f[g], p[g], u))
                                    return false;
                            return true;
                        }
                        return e(d, f, p, u);
                    }
                    var b = (0, n.getFragmentFromSelection)(t, u.fragmentMap);
                    if (b)
                        return !!a(b) || e(b.selectionSet, i, l, u);
                });
            }((0, i.getMainDefinition)(e).selectionSet, h, p, { fragmentMap: (0, n.createFragmentMap)((0, i.getFragmentDefinitions)(e)), variables: c });
        }]);
};
