// Chunk: 0w4c6n2k4130-.js
// Module IDs: 891138, 505409, 30319
const moduleFactory = e => {
    "use strict";
    e.i(961604);
    var t;
    var r = e.i(568512);
    var n = e.i(333364);
    var i = e.i(711087);
    var s = e.i(43491);
    var o = e.i(25787);
    var a = e.i(928269);
    var l = Object.assign(function (e) { return JSON.stringify(e, u); }, { reset: function () { t = new s.AutoCleanedStrongCache(o.cacheSizes.canonicalStringify || 1e3); } });
    function u(e, r) {
        if (r && "object" == typeof r) {
            var n = Object.getPrototypeOf(r);
            if (n === Object.prototype || null === n) {
                var i = Object.keys(r);
                if (i.every(c))
                    return r;
                var s = JSON.stringify(i);
                var o = t.get(s);
                if (!o) {
                    i.sort();
                    var a = JSON.stringify(i);
                    o = t.get(a) || i;
                    t.set(s, o);
                    t.set(a, o);
                }
                var l = Object.create(n);
                o.forEach(function (e) { l[e] = r[e]; });
                return l;
            }
        }
        return r;
    }
    function c(e, t, r) { return 0 === t || r[t - 1] <= e; }
    function h(e, t, n, i) {
        if ("IntValue" === n.kind || "FloatValue" === n.kind)
            e[t.value] = Number(n.value);
        else if ("BooleanValue" === n.kind || "StringValue" === n.kind)
            e[t.value] = n.value;
        else if ("ObjectValue" === n.kind) {
            var s = {};
            n.fields.map(function (e) { return h(s, e.name, e.value, i); });
            e[t.value] = s;
        }
        else if ("Variable" === n.kind) {
            var o = (i || {})[n.name.value];
            e[t.value] = o;
        }
        else if ("ListValue" === n.kind)
            e[t.value] = n.values.map(function (e) { var r = {}; h(r, t, e, i); return r[t.value]; });
        else if ("EnumValue" === n.kind)
            e[t.value] = n.value;
        else if ("NullValue" === n.kind)
            e[t.value] = null;
        else
            throw (0, r.newInvariantError)(96, t.value, n.kind);
    }
    if (false !== globalThis.__DEV__) {
        (0, a.registerGlobalCache)("canonicalStringify", function () { return t.size; });
    }
    l.reset();
    e.s(["canonicalStringify", 0, l], 505409);
    var f = ["connection", "include", "skip", "client", "rest", "export", "nonreactive"];
    var p = l;
    var d = Object.assign(function (e, t, r) {
        if (t && r && r.connection && r.connection.key)
            if (!r.connection.filter || !(r.connection.filter.length > 0))
                return r.connection.key;
            else {
                var n = r.connection.filter ? r.connection.filter : [];
                n.sort();
                var i = {};
                n.forEach(function (e) { i[e] = t[e]; });
                return "".concat(r.connection.key, "(").concat(p(i), ")");
            }
        var s = e;
        if (t) {
            var o = p(t);
            s += "(".concat(o, ")");
        }
        r && Object.keys(r).forEach(function (e) {
            if (-1 === f.indexOf(e)) {
                (r[e] && Object.keys(r[e]).length ? s += "@".concat(e, "(").concat(p(r[e]), ")") : s += "@".concat(e));
            }
        });
        return s;
    }, { setStringify: function (e) { var t = p; p = e; return t; } });
    function y(e) { return e.alias ? e.alias.value : e.name.value; }
    function v(e) { return "Field" === e.kind; }
    function m(e) {
        (0, r.invariant)(e && "Document" === e.kind, 88);
        var t = e.definitions.filter(function (e) { return "FragmentDefinition" !== e.kind; }).map(function (e) {
            if ("OperationDefinition" !== e.kind)
                throw (0, r.newInvariantError)(89, e.kind);
            return e;
        });
        (0, r.invariant)(t.length <= 1, 90, t.length);
        return e;
    }
    function g(e) { m(e); return e.definitions.filter(function (e) { return "OperationDefinition" === e.kind; })[0]; }
    e.s(["argumentsObjectFromField", 0, function (e, t) {
            if (e.arguments && e.arguments.length) {
                var r = {};
                e.arguments.forEach(function (e) { return h(r, e.name, e.value, t); });
                return r;
            }
            return null;
        }, "getStoreKeyName", 0, d, "getTypenameFromResult", 0, function e(t, r, n) {
            for (var s, o = 0, a = r.selections; o < a.length; o++) {
                var l = a[o];
                if (v(l)) {
                    if ("__typename" === l.name.value)
                        return t[y(l)];
                }
                else
                    s ? s.push(l) : s = [l];
            }
            if ("string" == typeof t.__typename)
                return t.__typename;
            if (s)
                for (var u = 0, c = s; u < c.length; u++) {
                    var l = c[u];
                    var h = e(t, (0, i.getFragmentFromSelection)(l, n).selectionSet, n);
                    if ("string" == typeof h)
                        return h;
                }
        }, "isDocumentNode", 0, function (e) { return (0, n.isNonNullObject)(e) && "Document" === e.kind && Array.isArray(e.definitions); }, "isField", 0, v, "isInlineFragment", 0, function (e) { return "InlineFragment" === e.kind; }, "isReference", 0, function (e) { return !!(e && "object" == typeof e && "string" == typeof e.__ref); }, "makeReference", 0, function (e) { return { __ref: String(e) }; }, "resultKeyNameFromField", 0, y, "storeKeyNameFromField", 0, function (e, t) {
            var r = null;
            if (e.directives) {
                (r = {}, e.directives.forEach(function (e) {
                    r[e.name.value] = {};
                    if (e.arguments) {
                        e.arguments.forEach(function (n) { var i = n.name; var s = n.value; return h(r[e.name.value], i, s, t); });
                    }
                }));
            }
            var n = null;
            e.arguments && e.arguments.length && (n = {}, e.arguments.forEach(function (e) { var r = e.name; var i = e.value; return h(n, r, i, t); }));
            return d(e.name.value, n, r);
        }, "valueToObjectRepresentation", 0, h], 30319);
    e.s(["checkDocument", 0, m, "getDefaultValues", 0, function (e) {
            var t = Object.create(null);
            var r = e && e.variableDefinitions;
            r && r.length && r.forEach(function (e) {
                if (e.defaultValue) {
                    h(t, e.variable.name, e.defaultValue);
                }
            });
            return t;
        }, "getFragmentDefinition", 0, function (e) { (0, r.invariant)("Document" === e.kind, 92); (0, r.invariant)(e.definitions.length <= 1, 93); var t = e.definitions[0]; (0, r.invariant)("FragmentDefinition" === t.kind, 94); return t; }, "getFragmentDefinitions", 0, function (e) { return e.definitions.filter(function (e) { return "FragmentDefinition" === e.kind; }); }, "getMainDefinition", 0, function (e) {
            m(e);
            for (var t, n = 0, i = e.definitions; n < i.length; n++) {
                var s = i[n];
                if ("OperationDefinition" === s.kind) {
                    var o = s.operation;
                    if ("query" === o || "mutation" === o || "subscription" === o)
                        return s;
                }
                "FragmentDefinition" !== s.kind || t || (t = s);
            }
            if (t)
                return t;
            throw (0, r.newInvariantError)(95);
        }, "getOperationDefinition", 0, g, "getOperationName", 0, function (e) { return e.definitions.filter(function (e) { return "OperationDefinition" === e.kind && !!e.name; }).map(function (e) { return e.name.value; })[0] || null; }, "getQueryDefinition", 0, function (e) { var t = g(e); (0, r.invariant)(t && "query" === t.operation, 91); return t; }], 891138);
};
