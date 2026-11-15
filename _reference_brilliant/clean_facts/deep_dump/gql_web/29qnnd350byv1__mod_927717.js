// Chunk: 29qnnd350byv1.js
// Module IDs: 927717, 827562, 529341, 246794, 95979, 791933, 768990, 525622, 869951, 801011, 856245, 160939
const moduleFactory = e => {
    "use strict";
    e.i(961604);
    var t;
    var r = e.i(568512);
    var n = e.i(144980);
    var i = e.i(165807);
    var a = e.i(891138);
    function o(e, t) { return t ? t(e) : n.Observable.of(); }
    function s(e) { return "function" == typeof e ? new u(e) : e; }
    function c(e) { return e.request.length <= 1; }
    var u = function () {
        function e(e) {
            if (e) {
                (this.request = e);
            }
        }
        e.empty = function () { return new e(function () { return n.Observable.of(); }); };
        e.from = function (t) { return 0 === t.length ? e.empty() : t.map(s).reduce(function (e, t) { return e.concat(t); }); };
        e.split = function (t, r, i) { var a = s(r); var u = s(i || new e(o)); return Object.assign(new e(c(a) && c(u) ? function (e) { return t(e) ? a.request(e) || n.Observable.of() : u.request(e) || n.Observable.of(); } : function (e, r) { return t(e) ? a.request(e, r) || n.Observable.of() : u.request(e, r) || n.Observable.of(); }), { left: a, right: u }); };
        e.execute = function (e, t) {
            var o;
            var s;
            var c;
            var u;
            var l;
            return e.request((c = t.context, (s = { variables: (o = function (e) {
                    for (var t = ["query", "operationName", "variables", "extensions", "context"], n = 0, i = Object.keys(e); n < i.length; n++) {
                        var a = i[n];
                        if (0 > t.indexOf(a))
                            throw (0, r.newInvariantError)(46, a);
                    }
                    return e;
                }(t)).variables || {}, extensions: o.extensions || {}, operationName: o.operationName, query: o.query }).operationName || (s.operationName = "string" != typeof s.query ? (0, a.getOperationName)(s.query) || undefined : ""), u = s, l = (0, i.__assign)({}, c), Object.defineProperty(u, "setContext", { enumerable: false, value: function (e) { l = "function" == typeof e ? (0, i.__assign)((0, i.__assign)({}, l), e(l)) : (0, i.__assign)((0, i.__assign)({}, l), e); } }), Object.defineProperty(u, "getContext", { enumerable: false, value: function () { return (0, i.__assign)({}, l); } }), u)) || n.Observable.of();
        };
        e.concat = function (t, i) {
            var a = s(t);
            if (c(a))
                return false !== globalThis.__DEV__ && r.invariant.warn(38, a), a;
            var o = s(i);
            return Object.assign(new e(c(o) ? function (e) { return a.request(e, function (e) { return o.request(e) || n.Observable.of(); }) || n.Observable.of(); } : function (e, t) { return a.request(e, function (e) { return o.request(e, t) || n.Observable.of(); }) || n.Observable.of(); }), { left: a, right: o });
        };
        e.prototype.split = function (t, r, n) { return this.concat(e.split(t, r, n || new e(o))); };
        e.prototype.concat = function (t) { return e.concat(this, t); };
        e.prototype.request = function (e, t) { throw (0, r.newInvariantError)(39); };
        e.prototype.onError = function (e, t) {
            if (t && t.error)
                return t.error(e), false;
            throw e;
        };
        e.prototype.setOnError = function (e) { this.onError = e; return this; };
        return e;
    }();
    e.s(["ApolloLink", 0, u], 927717);
    var l = u.execute;
    e.s(["execute", 0, l], 827562);
    var f = e.i(425543);
    var h = function (e, t) {
        var n;
        try {
            n = JSON.stringify(e);
        }
        catch (e) {
            var i = (0, r.newInvariantError)(42, t, e.message);
            throw i.parseError = e, i;
        }
        return n;
    };
    var p = function (e, t) { var r = e.getContext().uri; return r || ("function" == typeof t ? t(e) : t || "/graphql"); };
    var d = e.i(282472);
    function v(e) { var t = { next: function () { return e.read(); } }; d.canUseAsyncIteratorSymbol && (t[Symbol.asyncIterator] = function () { return this; }); return t; }
    var y = function (e, t, r) { var n = Error(r); throw n.name = "ServerError", n.response = e, n.statusCode = e.status, n.result = t, n; };
    var m = e.i(706020);
    var g = e.i(333364);
    var b = e.i(273401);
    var _ = Object.prototype.hasOwnProperty;
    function O(e) {
        var t = e[0] || {};
        var r = e.length;
        if (r > 1)
            for (var n = new k, i = 1; i < r; ++i)
                t = n.merge(t, e[i]);
        return t;
    }
    var S = function (e, t, r) { return this.merge(e[r], t[r]); };
    var k = function () {
        function e(e) {
            if (undefined === e) {
                (e = S);
            }
            this.reconciler = e;
            this.isObject = g.isNonNullObject;
            this.pastCopies = new Set;
        }
        e.prototype.merge = function (e, t) {
            for (var r = this, n = [], a = 2; a < arguments.length; a++)
                n[a - 2] = arguments[a];
            return (0, g.isNonNullObject)(t) && (0, g.isNonNullObject)(e) ? (Object.keys(t).forEach(function (a) {
                if (_.call(e, a)) {
                    var o = e[a];
                    if (t[a] !== o) {
                        var s = r.reconciler.apply(r, (0, i.__spreadArray)([e, t, a], n, false));
                        if (s !== o) {
                            ((e = r.shallowCopyForMerge(e))[a] = s);
                        }
                    }
                }
                else
                    (e = r.shallowCopyForMerge(e))[a] = t[a];
            }), e) : t;
        };
        e.prototype.shallowCopyForMerge = function (e) { (0, g.isNonNullObject)(e) && !this.pastCopies.has(e) && (e = Array.isArray(e) ? e.slice(0) : (0, i.__assign)({ __proto__: Object.getPrototypeOf(e) }, e), this.pastCopies.add(e)); return e; };
        return e;
    }();
    function w(e) { return "incremental" in e; }
    function E(e, t) {
        var r = e;
        var n = new k;
        w(t) && (0, b.isNonEmptyArray)(t.incremental) && t.incremental.forEach(function (e) {
            for (var t = e.data, i = e.path, a = i.length - 1; a >= 0; --a) {
                var o = i[a];
                var s = isNaN(+o) ? {} : [];
                s[o] = t;
                t = s;
            }
            r = n.merge(r, t);
        });
        return r;
    }
    e.s(["DeepMerger", 0, k, "mergeDeep", 0, function () {
            for (var e = [], t = 0; t < arguments.length; t++)
                e[t] = arguments[t];
            return O(e);
        }, "mergeDeepArray", 0, O], 529341);
    var T = Object.prototype.hasOwnProperty;
    function D(e, t) {
        if (e.status >= 300) {
            y(e, function () {
                try {
                    return JSON.parse(t);
                }
                catch (e) {
                    return t;
                }
            }(), "Response not successful: Received status code ".concat(e.status));
        }
        try {
            return JSON.parse(t);
        }
        catch (r) {
            throw r.name = "ServerParseError", r.response = e, r.statusCode = e.status, r.bodyText = t, r;
        }
    }
    var R = function (e) {
        if (!e && "u" < typeof fetch)
            throw (0, r.newInvariantError)(40);
    };
    var F = e.i(104501);
    let x = /[\x00-\x1f\x22\x5c\x7f-\x9f]/g;
    function I(e) { return N[e.charCodeAt(0)]; }
    let N = ["\\u0000", "\\u0001", "\\u0002", "\\u0003", "\\u0004", "\\u0005", "\\u0006", "\\u0007", "\\b", "\\t", "\\n", "\\u000B", "\\f", "\\r", "\\u000E", "\\u000F", "\\u0010", "\\u0011", "\\u0012", "\\u0013", "\\u0014", "\\u0015", "\\u0016", "\\u0017", "\\u0018", "\\u0019", "\\u001A", "\\u001B", "\\u001C", "\\u001D", "\\u001E", "\\u001F", "", "", '\\"', "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "\\\\", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "\\u007F", "\\u0080", "\\u0081", "\\u0082", "\\u0083", "\\u0084", "\\u0085", "\\u0086", "\\u0087", "\\u0088", "\\u0089", "\\u008A", "\\u008B", "\\u008C", "\\u008D", "\\u008E", "\\u008F", "\\u0090", "\\u0091", "\\u0092", "\\u0093", "\\u0094", "\\u0095", "\\u0096", "\\u0097", "\\u0098", "\\u0099", "\\u009A", "\\u009B", "\\u009C", "\\u009D", "\\u009E", "\\u009F"];
    var C = e.i(12483);
    let A = { Name: { leave: e => e.value }, Variable: { leave: e => "$" + e.name }, Document: { leave: e => q(e.definitions, "\n\n") }, OperationDefinition: { leave(e) { let t = j("(", q(e.variableDefinitions, ", "), ")"); let r = q([e.operation, q([e.name, t]), q(e.directives, " ")], " "); return ("query" === r ? "" : r + " ") + e.selectionSet; } }, VariableDefinition: { leave: ({ variable: e, type: t, defaultValue: r, directives: n }) => e + ": " + t + j(" = ", r) + j(" ", q(n, " ")) }, SelectionSet: { leave: ({ selections: e }) => M(e) }, Field: { leave({ alias: e, name: t, arguments: r, directives: n, selectionSet: i }) { let a = j("", e, ": ") + t; let o = a + j("(", q(r, ", "), ")"); o.length > 80 && (o = a + j("(\n", Q(q(r, "\n")), "\n)")); return q([o, q(n, " "), i], " "); } }, Argument: { leave: ({ name: e, value: t }) => e + ": " + t }, FragmentSpread: { leave: ({ name: e, directives: t }) => "..." + e + j(" ", q(t, " ")) }, InlineFragment: { leave: ({ typeCondition: e, directives: t, selectionSet: r }) => q(["...", j("on ", e), q(t, " "), r], " ") }, FragmentDefinition: { leave: ({ name: e, typeCondition: t, variableDefinitions: r, directives: n, selectionSet: i }) => `fragment ${e}${j("(", q(r, ", "), ")")} on ${t} ${j("", q(n, " "), " ")}` + i }, IntValue: { leave: ({ value: e }) => e }, FloatValue: { leave: ({ value: e }) => e }, StringValue: { leave: ({ value: e, block: t }) => t ? (0, F.printBlockString)(e) : `"${e.replace(x, I)}"` }, BooleanValue: { leave: ({ value: e }) => e ? "true" : "false" }, NullValue: { leave: () => "null" }, EnumValue: { leave: ({ value: e }) => e }, ListValue: { leave: ({ values: e }) => "[" + q(e, ", ") + "]" }, ObjectValue: { leave: ({ fields: e }) => "{" + q(e, ", ") + "}" }, ObjectField: { leave: ({ name: e, value: t }) => e + ": " + t }, Directive: { leave: ({ name: e, arguments: t }) => "@" + e + j("(", q(t, ", "), ")") }, NamedType: { leave: ({ name: e }) => e }, ListType: { leave: ({ type: e }) => "[" + e + "]" }, NonNullType: { leave: ({ type: e }) => e + "!" }, SchemaDefinition: { leave: ({ description: e, directives: t, operationTypes: r }) => j("", e, "\n") + q(["schema", q(t, " "), M(r)], " ") }, OperationTypeDefinition: { leave: ({ operation: e, type: t }) => e + ": " + t }, ScalarTypeDefinition: { leave: ({ description: e, name: t, directives: r }) => j("", e, "\n") + q(["scalar", t, q(r, " ")], " ") }, ObjectTypeDefinition: { leave: ({ description: e, name: t, interfaces: r, directives: n, fields: i }) => j("", e, "\n") + q(["type", t, j("implements ", q(r, " & ")), q(n, " "), M(i)], " ") }, FieldDefinition: { leave: ({ description: e, name: t, arguments: r, type: n, directives: i }) => j("", e, "\n") + t + (P(r) ? j("(\n", Q(q(r, "\n")), "\n)") : j("(", q(r, ", "), ")")) + ": " + n + j(" ", q(i, " ")) }, InputValueDefinition: { leave: ({ description: e, name: t, type: r, defaultValue: n, directives: i }) => j("", e, "\n") + q([t + ": " + r, j("= ", n), q(i, " ")], " ") }, InterfaceTypeDefinition: { leave: ({ description: e, name: t, interfaces: r, directives: n, fields: i }) => j("", e, "\n") + q(["interface", t, j("implements ", q(r, " & ")), q(n, " "), M(i)], " ") }, UnionTypeDefinition: { leave: ({ description: e, name: t, directives: r, types: n }) => j("", e, "\n") + q(["union", t, q(r, " "), j("= ", q(n, " | "))], " ") }, EnumTypeDefinition: { leave: ({ description: e, name: t, directives: r, values: n }) => j("", e, "\n") + q(["enum", t, q(r, " "), M(n)], " ") }, EnumValueDefinition: { leave: ({ description: e, name: t, directives: r }) => j("", e, "\n") + q([t, q(r, " ")], " ") }, InputObjectTypeDefinition: { leave: ({ description: e, name: t, directives: r, fields: n }) => j("", e, "\n") + q(["input", t, q(r, " "), M(n)], " ") }, DirectiveDefinition: { leave: ({ description: e, name: t, arguments: r, repeatable: n, locations: i }) => j("", e, "\n") + "directive @" + t + (P(r) ? j("(\n", Q(q(r, "\n")), "\n)") : j("(", q(r, ", "), ")")) + (n ? " repeatable" : "") + " on " + q(i, " | ") }, SchemaExtension: { leave: ({ directives: e, operationTypes: t }) => q(["extend schema", q(e, " "), M(t)], " ") }, ScalarTypeExtension: { leave: ({ name: e, directives: t }) => q(["extend scalar", e, q(t, " ")], " ") }, ObjectTypeExtension: { leave: ({ name: e, interfaces: t, directives: r, fields: n }) => q(["extend type", e, j("implements ", q(t, " & ")), q(r, " "), M(n)], " ") }, InterfaceTypeExtension: { leave: ({ name: e, interfaces: t, directives: r, fields: n }) => q(["extend interface", e, j("implements ", q(t, " & ")), q(r, " "), M(n)], " ") }, UnionTypeExtension: { leave: ({ name: e, directives: t, types: r }) => q(["extend union", e, q(t, " "), j("= ", q(r, " | "))], " ") }, EnumTypeExtension: { leave: ({ name: e, directives: t, values: r }) => q(["extend enum", e, q(t, " "), M(r)], " ") }, InputObjectTypeExtension: { leave: ({ name: e, directives: t, fields: r }) => q(["extend input", e, q(t, " "), M(r)], " ") } };
    function q(e, t = "") { var r; return null != (r = null == e ? undefined : e.filter(e => e).join(t)) ? r : ""; }
    function M(e) { return j("{\n", Q(q(e, "\n")), "\n}"); }
    function j(e, t, r = "") { return null != t && "" !== t ? e + t + r : ""; }
    function Q(e) { return j("  ", e.replace(/\n/g, "\n  ")); }
    function P(e) { var t; return null != (t = null == e ? undefined : e.some(e => e.includes("\n"))) && t; }
    var V = e.i(43491);
    var L = e.i(25787);
    var W = e.i(928269);
    var z = Object.assign(function (e) { var r = t.get(e); r || (r = (0, C.visit)(e, A), t.set(e, r)); return r; }, { reset: function () { t = new V.AutoCleanedWeakCache(L.cacheSizes.print || 2e3); } });
    z.reset();
    if (false !== globalThis.__DEV__) {
        (0, W.registerGlobalCache)("print", function () { return t ? t.size : 0; });
    }
    e.s(["print", 0, z], 246794);
    var B = { http: { includeQuery: true, includeExtensions: false, preserveHeaderCase: false }, headers: { accept: "*/*", "content-type": "application/json" }, options: { method: "POST" } };
    var U = function (e, t) { return t(e); };
    function K(e) { return new n.Observable(function (t) { t.error(e); }); }
    var G = e.i(870535);
    var H = e.i(474779);
    var $ = e.i(30319);
    var J = e.i(711087);
    var Y = { kind: H.Kind.FIELD, name: { kind: H.Kind.NAME, value: "__typename" } };
    function X(e) {
        var t = new Map;
        return function (r) {
            if (undefined === r) {
                (r = e);
            }
            var n = t.get(r);
            n || t.set(r, n = { variables: new Set, fragmentSpreads: new Set });
            return n;
        };
    }
    function Z(e, t) {
        (0, a.checkDocument)(t);
        for (var n, o, s, c = X(""), u = X(""), l = function (e) {
            for (var t = 0, n = undefined; t < e.length && (n = e[t]); ++t)
                if (!(0, b.isArray)(n)) {
                    if (n.kind === H.Kind.OPERATION_DEFINITION)
                        return c(n.name && n.name.value);
                    if (n.kind === H.Kind.FRAGMENT_DEFINITION)
                        return u(n.name.value);
                }
            false !== globalThis.__DEV__ && r.invariant.error(97);
            return null;
        }, f = 0, h = t.definitions.length - 1; h >= 0; --h)
            t.definitions[h].kind === H.Kind.OPERATION_DEFINITION && ++f;
        var p = (n = new Map, o = new Map, e.forEach(function (e) {
            if (e) {
                (e.name ? n.set(e.name, e) : e.test && o.set(e.test, e));
            }
        }), function (e) {
            var t = n.get(e.name.value);
            !t && o.size && o.forEach(function (r, n) {
                if (n(e)) {
                    (t = r);
                }
            });
            return t;
        });
        var d = function (e) { return (0, b.isNonEmptyArray)(e) && e.map(p).some(function (e) { return e && e.remove; }); };
        var v = new Map;
        var y = false;
        var m = { enter: function (e) {
                if (d(e.directives))
                    return y = true, null;
            } };
        var g = (0, C.visit)(t, { Field: m, InlineFragment: m, VariableDefinition: { enter: function () { return false; } }, Variable: { enter: function (e, t, r, n, i) {
                    var a = l(i);
                    if (a) {
                        a.variables.add(e.name.value);
                    }
                } }, FragmentSpread: { enter: function (e, t, r, n, i) {
                    if (d(e.directives))
                        return y = true, null;
                    var a = l(i);
                    if (a) {
                        a.fragmentSpreads.add(e.name.value);
                    }
                } }, FragmentDefinition: { enter: function (e, t, r, n) { v.set(JSON.stringify(n), e); }, leave: function (e, t, r, n) { return e === v.get(JSON.stringify(n)) ? e : f > 0 && e.selectionSet.selections.every(function (e) { return e.kind === H.Kind.FIELD && "__typename" === e.name.value; }) ? (u(e.name.value).removed = true, y = true, null) : undefined; } }, Directive: { leave: function (e) {
                    if (p(e))
                        return y = true, null;
                } } });
        if (!y)
            return t;
        var _ = function (e) { !e.transitiveVars && (e.transitiveVars = new Set(e.variables), e.removed || e.fragmentSpreads.forEach(function (t) { _(u(t)).transitiveVars.forEach(function (t) { e.transitiveVars.add(t); }); })); return e; };
        var O = new Set;
        g.definitions.forEach(function (e) { e.kind === H.Kind.OPERATION_DEFINITION ? _(c(e.name && e.name.value)).fragmentSpreads.forEach(function (e) { O.add(e); }) : e.kind !== H.Kind.FRAGMENT_DEFINITION || 0 !== f || u(e.name.value).removed || O.add(e.name.value); });
        O.forEach(function (e) { _(u(e)).fragmentSpreads.forEach(function (e) { O.add(e); }); });
        var S = { enter: function (e) {
                var t;
                if (t = e.name.value, !O.has(t) || u(t).removed)
                    return null;
            } };
        s = (0, C.visit)(g, { FragmentSpread: S, FragmentDefinition: S, OperationDefinition: { leave: function (e) {
                    if (e.variableDefinitions) {
                        var t = _(c(e.name && e.name.value)).transitiveVars;
                        if (t.size < e.variableDefinitions.length)
                            return (0, i.__assign)((0, i.__assign)({}, e), { variableDefinitions: e.variableDefinitions.filter(function (e) { return t.has(e.variable.name.value); }) });
                    }
                } } });
        return !function e(t, r) { return !t || t.selectionSet.selections.every(function (t) { return t.kind === H.Kind.FRAGMENT_SPREAD && e(r[t.name.value], r); }); }((0, a.getOperationDefinition)(s) || (0, a.getFragmentDefinition)(s), (0, J.createFragmentMap)((0, a.getFragmentDefinitions)(s))) ? s : null;
    }
    var ee = Object.assign(function (e) {
        return (0, C.visit)(e, { SelectionSet: { enter: function (e, t, r) {
                    if (!r || r.kind !== H.Kind.OPERATION_DEFINITION) {
                        var n = e.selections;
                        if (!(!n || n.some(function (e) { return (0, $.isField)(e) && ("__typename" === e.name.value || 0 === e.name.value.lastIndexOf("__", 0)); })) && !((0, $.isField)(r) && r.directives && r.directives.some(function (e) { return "export" === e.name.value; })))
                            return (0, i.__assign)((0, i.__assign)({}, e), { selections: (0, i.__spreadArray)((0, i.__spreadArray)([], n, true), [Y], false) });
                    }
                } } });
    }, { added: function (e) { return e === Y; } });
    function et(e) { (0, a.checkDocument)(e); return Z([{ test: function (e) { return "client" === e.name.value; }, remove: true }], e); }
    function er(e) {
        (0, a.checkDocument)(e);
        return (0, C.visit)(e, { FragmentSpread: function (e) {
                var t;
                if (null == (t = e.directives) || !t.some(function (e) { return "unmask" === e.name.value; }))
                    return (0, i.__assign)((0, i.__assign)({}, e), { directives: (0, i.__spreadArray)((0, i.__spreadArray)([], e.directives || [], true), [{ kind: H.Kind.DIRECTIVE, name: { kind: H.Kind.NAME, value: "nonreactive" } }], false) });
            } });
    }
    e.s(["addNonReactiveToNamedFragments", 0, er, "addTypenameToDocument", 0, ee, "buildQueryFromSelectionSet", 0, function (e) { return "query" === (0, a.getMainDefinition)(e).operation ? e : (0, C.visit)(e, { OperationDefinition: { enter: function (e) { return (0, i.__assign)((0, i.__assign)({}, e), { operation: "query" }); } } }); }, "removeClientSetsFromDocument", 0, et, "removeDirectivesFromDocument", 0, Z], 95979);
    var en = (0, G.maybe)(function () { return fetch; });
    var ei = function (e) {
        if (undefined === e) {
            (e = {});
        }
        var t = e.uri;
        var o = undefined === t ? "/graphql" : t;
        var s = e.fetch;
        var c = e.print;
        var l = undefined === c ? U : c;
        var b = e.includeExtensions;
        var _ = e.preserveHeaderCase;
        var O = e.useGETForQueries;
        var S = e.includeUnusedVariables;
        var k = undefined !== S && S;
        var w = (0, i.__rest)(e, ["uri", "fetch", "print", "includeExtensions", "preserveHeaderCase", "useGETForQueries", "includeUnusedVariables"]);
        if (false !== globalThis.__DEV__) {
            R(s || en);
        }
        var E = { http: { includeExtensions: b, preserveHeaderCase: _ }, options: w.fetchOptions, credentials: w.credentials, headers: w.headers };
        return new u(function (e) {
            var t;
            var c;
            var u;
            var b;
            var _;
            var S;
            var w = p(e, o);
            var R = e.getContext();
            var F = {};
            if (R.clientAwareness) {
                var x = R.clientAwareness;
                var I = x.name;
                var N = x.version;
                if (I) {
                    (F["apollographql-client-name"] = I);
                }
                if (N) {
                    (F["apollographql-client-version"] = N);
                }
            }
            var A = (0, i.__assign)((0, i.__assign)({}, F), R.headers);
            var q = { http: R.http, options: R.fetchOptions, credentials: R.credentials, headers: A };
            if ((0, f.hasDirectives)(["client"], e.query)) {
                var M = et(e.query);
                if (!M)
                    return K(Error("HttpLink: Trying to send a client-only query to the server. To send to the server, ensure a non-client field is added to the query or set the `transformOptions.removeClientFields` option to `true`."));
                e.query = M;
            }
            var j = function (e, t) {
                for (var r = [], n = 2; n < arguments.length; n++)
                    r[n - 2] = arguments[n];
                var a = {};
                var o = {};
                r.forEach(function (e) {
                    a = (0, i.__assign)((0, i.__assign)((0, i.__assign)({}, a), e.options), { headers: (0, i.__assign)((0, i.__assign)({}, a.headers), e.headers) });
                    if (e.credentials) {
                        (a.credentials = e.credentials);
                    }
                    o = (0, i.__assign)((0, i.__assign)({}, o), e.http);
                });
                if (a.headers) {
                    (a.headers = function (e, t) {
                        if (!t) {
                            var r = {};
                            Object.keys(Object(e)).forEach(function (t) { r[t.toLowerCase()] = e[t]; });
                            return r;
                        }
                        var n = {};
                        Object.keys(Object(e)).forEach(function (t) { n[t.toLowerCase()] = { originalName: t, value: e[t] }; });
                        var i = {};
                        Object.keys(n).forEach(function (e) { i[n[e].originalName] = n[e].value; });
                        return i;
                    }(a.headers, o.preserveHeaderCase));
                }
                var s = e.operationName;
                var c = e.extensions;
                var u = e.variables;
                var l = e.query;
                var f = { operationName: s, variables: u };
                o.includeExtensions && (f.extensions = c);
                o.includeQuery && (f.query = t(l, z));
                return { options: a, body: f };
            }(e, l, B, E, q);
            var Q = j.options;
            var P = j.body;
            if (P.variables && !k) {
                (t = P.variables, c = e.query, u = (0, i.__assign)({}, t), b = new Set(Object.keys(t)), (0, C.visit)(c, { Variable: function (e, t, r) {
                        if (r && "VariableDefinition" !== r.kind) {
                            b.delete(e.name.value);
                        }
                    } }), b.forEach(function (e) { delete u[e]; }), P.variables = u);
            }
            if (!Q.signal && "u" > typeof AbortController) {
                (Q.signal = (S = new AbortController).signal);
            }
            var V = "OperationDefinition" === (_ = (0, a.getMainDefinition)(e.query)).kind && "subscription" === _.operation;
            var L = (0, f.hasDirectives)(["defer"], e.query);
            if (O && !e.query.definitions.some(function (e) { return "OperationDefinition" === e.kind && "mutation" === e.operation; }) && (Q.method = "GET"), L || V) {
                Q.headers = Q.headers || {};
                var W = "multipart/mixed;";
                if (V && L && false !== globalThis.__DEV__) {
                    r.invariant.warn(41);
                }
                V ? W += "boundary=graphql;subscriptionSpec=1.0,application/json" : L && (W += "deferSpec=20220824,application/json");
                Q.headers.accept = W;
            }
            if ("GET" === Q.method) {
                var U = function (e, t) {
                    var r = [];
                    var n = function (e, t) { r.push("".concat(e, "=").concat(encodeURIComponent(t))); };
                    if ("query" in t && n("query", t.query), t.operationName && n("operationName", t.operationName), t.variables) {
                        var i = undefined;
                        try {
                            i = h(t.variables, "Variables map");
                        }
                        catch (e) {
                            return { parseError: e };
                        }
                        n("variables", i);
                    }
                    if (t.extensions) {
                        var a = undefined;
                        try {
                            a = h(t.extensions, "Extensions map");
                        }
                        catch (e) {
                            return { parseError: e };
                        }
                        n("extensions", a);
                    }
                    var o = "";
                    var s = e;
                    var c = e.indexOf("#");
                    if (-1 !== c) {
                        (o = e.substr(c), s = e.substr(0, c));
                    }
                    var u = -1 === s.indexOf("?") ? "?" : "&";
                    return { newURI: s + u + r.join("&") + o };
                }(w, P);
                var H = U.newURI;
                var $ = U.parseError;
                if ($)
                    return K($);
                w = H;
            }
            else
                try {
                    Q.body = h(P, "Payload");
                }
                catch (e) {
                    return K(e);
                }
            return new n.Observable(function (t) {
                var r = s || (0, G.maybe)(function () { return fetch; }) || en;
                var n = t.next.bind(t);
                r(w, Q).then(function (t) {
                    e.setContext({ response: t });
                    var r;
                    var a = null == (r = t.headers) ? undefined : r.get("content-type");
                    return null !== a && /^multipart\/mixed/i.test(a) ? function (e, t) {
                        return (0, i.__awaiter)(this, undefined, undefined, function () {
                            var r;
                            var n;
                            var a;
                            var o;
                            var s;
                            var c;
                            var u;
                            var l;
                            var f;
                            var h;
                            var p;
                            var y;
                            var b;
                            var _;
                            var O;
                            var S;
                            var k;
                            var w;
                            var E;
                            var T;
                            var R;
                            var F;
                            var x;
                            return (0, i.__generator)(this, function (I) {
                                switch (I.label) {
                                    case 0:
                                        if (undefined === TextDecoder)
                                            throw Error("TextDecoder must be defined in the environment: please import a polyfill.");
                                        r = new TextDecoder("utf-8"), n = null == (x = e.headers) ? undefined : x.get("content-type"), a = "boundary=", o = (null == n ? undefined : n.includes(a)) ? null == n ? undefined : n.substring((null == n ? undefined : n.indexOf(a)) + a.length).replace(/['"]/g, "").replace(/\;(.*)/gm, "").trim() : "-", s = "\r\n--".concat(o), c = "", u = function (e) {
                                            var t;
                                            var r;
                                            var n;
                                            var i;
                                            var a;
                                            var o;
                                            var s = e;
                                            if (e.body && (s = e.body), t = s, d.canUseAsyncIteratorSymbol && t[Symbol.asyncIterator])
                                                return n = s[Symbol.asyncIterator](), (r = { next: function () { return n.next(); } })[Symbol.asyncIterator] = function () { return this; }, r;
                                            if (s.getReader)
                                                return v(s.getReader());
                                            if (s.stream)
                                                return v(s.stream().getReader());
                                            if (s.arrayBuffer)
                                                return i = s.arrayBuffer(), a = false, o = { next: function () { return a ? Promise.resolve({ value: undefined, done: true }) : (a = true, new Promise(function (e, t) { i.then(function (t) { e({ value: t, done: false }); }).catch(t); })); } }, d.canUseAsyncIteratorSymbol && (o[Symbol.asyncIterator] = function () { return this; }), o;
                                            if (s.pipe)
                                                return function (e) {
                                                    var t = null;
                                                    var r = null;
                                                    var n = false;
                                                    var i = [];
                                                    var a = [];
                                                    function o(e) {
                                                        if (!r) {
                                                            if (a.length) {
                                                                var t = a.shift();
                                                                if (Array.isArray(t) && t[0])
                                                                    return t[0]({ value: e, done: false });
                                                            }
                                                            i.push(e);
                                                        }
                                                    }
                                                    function s(e) {
                                                        r = e;
                                                        a.slice().forEach(function (t) { t[1](e); });
                                                        if (t) {
                                                            t();
                                                        }
                                                    }
                                                    function c() {
                                                        n = true;
                                                        a.slice().forEach(function (e) { e[0]({ value: undefined, done: true }); });
                                                        if (t) {
                                                            t();
                                                        }
                                                    }
                                                    t = function () { t = null; e.removeListener("data", o); e.removeListener("error", s); e.removeListener("end", c); e.removeListener("finish", c); e.removeListener("close", c); };
                                                    e.on("data", o);
                                                    e.on("error", s);
                                                    e.on("end", c);
                                                    e.on("finish", c);
                                                    e.on("close", c);
                                                    var u = { next: function () { return new Promise(function (e, t) { return r ? t(r) : i.length ? e({ value: i.shift(), done: false }) : n ? e({ value: undefined, done: true }) : void a.push([e, t]); }); } };
                                                    d.canUseAsyncIteratorSymbol && (u[Symbol.asyncIterator] = function () { return this; });
                                                    return u;
                                                }(s);
                                            throw Error("Unknown body type for responseIterator. Please pass a streamable response.");
                                        }(e), l = true, I.label = 1;
                                    case 1:
                                        if (!l)
                                            return [3, 3];
                                        return [4, u.next()];
                                    case 2:
                                        for (h = (f = I.sent()).value, p = f.done, y = "string" == typeof h ? h : r.decode(h), b = c.length - s.length + 1, l = !p, c += y, _ = c.indexOf(s, b); _ > -1;) {
                                            if (O = undefined, O = (R = [c.slice(0, _), c.slice(_ + s.length)])[0], c = R[1], S = O.indexOf("\r\n\r\n"), (k = function (e) {
                                                var t = {};
                                                e.split("\n").forEach(function (e) {
                                                    var r = e.indexOf(":");
                                                    if (r > -1) {
                                                        var n = e.slice(0, r).trim().toLowerCase();
                                                        var i = e.slice(r + 1).trim();
                                                        t[n] = i;
                                                    }
                                                });
                                                return t;
                                            }(O.slice(0, S))["content-type"]) && -1 === k.toLowerCase().indexOf("application/json"))
                                                throw Error("Unsupported patch content type: application/json is required.");
                                            if (w = O.slice(S)) {
                                                if (Object.keys(E = D(e, w)).length > 1 || "data" in E || "incremental" in E || "errors" in E || "payload" in E)
                                                    if ((0, g.isNonNullObject)(E) && "payload" in E) {
                                                        if (T = {}, "payload" in E) {
                                                            if (1 === Object.keys(E).length && null === E.payload)
                                                                return [2];
                                                            T = (0, i.__assign)({}, E.payload);
                                                        }
                                                        if ("errors" in E) {
                                                            (T = (0, i.__assign)((0, i.__assign)({}, T), { extensions: (0, i.__assign)((0, i.__assign)({}, "extensions" in T ? T.extensions : null), ((F = {})[m.PROTOCOL_ERRORS_SYMBOL] = E.errors, F)) }));
                                                        }
                                                        t(T);
                                                    }
                                                    else
                                                        t(E);
                                                else if (1 === Object.keys(E).length && "hasNext" in E && !E.hasNext)
                                                    return [2];
                                            }
                                            _ = c.indexOf(s);
                                        }
                                        return [3, 1];
                                    case 3: return [2];
                                }
                            });
                        });
                    }(t, n) : (function (t) { return t.text().then(function (e) { return D(t, e); }).then(function (r) { Array.isArray(r) || T.call(r, "data") || T.call(r, "errors") || y(t, r, "Server response was missing for query '".concat(Array.isArray(e) ? e.map(function (e) { return e.operationName; }) : e.operationName, "'.")); return r; }); })(t).then(n);
                }).then(function () { S = undefined; t.complete(); }).catch(function (e) {
                    S = undefined;
                    if (e.result && e.result.errors && e.result.data) {
                        t.next(e.result);
                    }
                    t.error(e);
                });
                return function () {
                    if (S) {
                        S.abort();
                    }
                };
            });
        });
    };
    e.s(["createHttpLink", 0, ei], 791933);
    var ea = function (e) {
        function t(t) {
            if (undefined === t) {
                (t = {});
            }
            var r = e.call(this, ei(t).request) || this;
            r.options = t;
            return r;
        }
        (0, i.__extends)(t, e);
        return t;
    }(u);
    e.s(["HttpLink", 0, ea], 768990);
    var eo = e.i(901826);
    var es = e.i(505409);
    function ec(e) { var t = eu(e); return (0, b.isNonEmptyArray)(t); }
    function eu(e) {
        var t = (0, b.isNonEmptyArray)(e.errors) ? e.errors.slice(0) : [];
        w(e) && (0, b.isNonEmptyArray)(e.incremental) && e.incremental.forEach(function (e) {
            if (e.errors) {
                t.push.apply(t, e.errors);
            }
        });
        return t;
    }
    function el(e, t, r) {
        return new n.Observable(function (n) {
            var i = { then: function (e) { return new Promise(function (t) { return t(e()); }); } };
            function a(e, t) {
                return function (r) {
                    if (e) {
                        var a = function () { return n.closed ? 0 : e(r); };
                        i = i.then(a, a).then(function (e) { return n.next(e); }, function (e) { return n.error(e); });
                    }
                    else
                        n[t](r);
                };
            }
            var o = { next: a(t, "next"), error: a(r, "error"), complete: function () { i.then(function () { return n.complete(); }); } };
            var s = e.subscribe(o);
            return function () { return s.unsubscribe(); };
        });
    }
    var ef = e.i(277213);
    var eh = e.i(349427);
    function ep(e) { return e && "function" == typeof e.then; }
    var ed = function (e) {
        function t(t) {
            var r = e.call(this, function (e) { r.addObserver(e); return function () { return r.removeObserver(e); }; }) || this;
            r.observers = new Set;
            r.promise = new Promise(function (e, t) { r.resolve = e; r.reject = t; });
            r.handlers = { next: function (e) {
                    if (null !== r.sub) {
                        (r.latest = ["next", e], r.notify("next", e), (0, ef.iterateObserversSafely)(r.observers, "next", e));
                    }
                }, error: function (e) {
                    var t = r.sub;
                    if (null !== t) {
                        (t && setTimeout(function () { return t.unsubscribe(); }), r.sub = null, r.latest = ["error", e], r.reject(e), r.notify("error", e), (0, ef.iterateObserversSafely)(r.observers, "error", e));
                    }
                }, complete: function () {
                    var e = r.sub;
                    var t = r.sources;
                    if (null !== e) {
                        var n = (undefined === t ? [] : t).shift();
                        n ? ep(n) ? n.then(function (e) { return r.sub = e.subscribe(r.handlers); }, r.handlers.error) : r.sub = n.subscribe(r.handlers) : (e && setTimeout(function () { return e.unsubscribe(); }), r.sub = null, r.latest && "next" === r.latest[0] ? r.resolve(r.latest[1]) : r.resolve(), r.notify("complete"), (0, ef.iterateObserversSafely)(r.observers, "complete"));
                    }
                } };
            r.nextResultListeners = new Set;
            r.cancel = function (e) { r.reject(e); r.sources = []; r.handlers.error(e); };
            r.promise.catch(function (e) { });
            "function" == typeof t && (t = [new n.Observable(t)]);
            ep(t) ? t.then(function (e) { return r.start(e); }, r.handlers.error) : r.start(t);
            return r;
        }
        (0, i.__extends)(t, e);
        t.prototype.start = function (e) {
            if (undefined === this.sub) {
                (this.sources = Array.from(e), this.handlers.complete());
            }
        };
        t.prototype.deliverLastMessage = function (e) {
            if (this.latest) {
                var t = this.latest[0];
                var r = e[t];
                if (r) {
                    r.call(e, this.latest[1]);
                }
                if (null === this.sub && "next" === t && e.complete) {
                    e.complete();
                }
            }
        };
        t.prototype.addObserver = function (e) { this.observers.has(e) || (this.deliverLastMessage(e), this.observers.add(e)); };
        t.prototype.removeObserver = function (e) {
            if (this.observers.delete(e) && this.observers.size < 1) {
                this.handlers.complete();
            }
        };
        t.prototype.notify = function (e, t) {
            var r = this.nextResultListeners;
            if (r.size) {
                (this.nextResultListeners = new Set, r.forEach(function (r) { return r(e, t); }));
            }
        };
        t.prototype.beforeNext = function (e) { var t = false; this.nextResultListeners.add(function (r, n) { t || (t = true, e(r, n)); }); };
        return t;
    }(n.Observable);
    (0, eh.fixObservableSubclass)(ed);
    var ev = e.i(875595);
    var ey = e.i(288586);
    var em = e.i(939486);
    var eg = e.i(412253);
    function eb(e) { return e; }
    var e_ = function () {
        function e(e, t) {
            if (undefined === t) {
                (t = Object.create(null));
            }
            this.resultCache = d.canUseWeakSet ? new WeakSet : new Set;
            this.transform = e;
            if (t.getCacheKey) {
                (this.getCacheKey = t.getCacheKey);
            }
            this.cached = false !== t.cache;
            this.resetCache();
        }
        e.prototype.getCacheKey = function (e) { return [e]; };
        e.identity = function () { return new e(eb, { cache: false }); };
        e.split = function (t, r, n) { undefined === n && (n = e.identity()); return Object.assign(new e(function (e) { return (t(e) ? r : n).transformDocument(e); }, { cache: false }), { left: r, right: n }); };
        e.prototype.resetCache = function () {
            var t = this;
            if (this.cached) {
                var n = new ey.Trie(d.canUseWeakMap);
                this.performWork = (0, eg.wrap)(e.prototype.performWork.bind(this), { makeCacheKey: function (e) {
                        var i = t.getCacheKey(e);
                        if (i)
                            return (0, r.invariant)(Array.isArray(i), 77), n.lookupArray(i);
                    }, max: L.cacheSizes["documentTransform.cache"], cache: em.WeakCache });
            }
        };
        e.prototype.performWork = function (e) { (0, a.checkDocument)(e); return this.transform(e); };
        e.prototype.transformDocument = function (e) {
            if (this.resultCache.has(e))
                return e;
            var t = this.performWork(e);
            this.resultCache.add(t);
            return t;
        };
        e.prototype.concat = function (t) { var r = this; return Object.assign(new e(function (e) { return t.transformDocument(r.transformDocument(e)); }, { cache: false }), { left: this, right: t }); };
        return e;
    }();
    e.s(["DocumentTransform", 0, e_], 525622);
    var eO = e.i(833951);
    var eS = e.i(212414);
    var ek = new (d.canUseWeakMap ? WeakMap : Map);
    function ew(e, t) {
        var r = e[t];
        if ("function" == typeof r) {
            (e[t] = function () { ek.set(e, (ek.get(e) + 1) % 1e15); return r.apply(this, arguments); });
        }
    }
    var eE = function () {
        function e(e, t) {
            if (undefined === t) {
                (t = e.generateQueryId());
            }
            this.queryId = t;
            this.document = null;
            this.lastRequestId = 1;
            this.stopped = false;
            this.observableQuery = null;
            var r = this.cache = e.cache;
            ek.has(r) || (ek.set(r, 0), ew(r, "evict"), ew(r, "modify"), ew(r, "reset"));
        }
        e.prototype.init = function (e) { var t = e.networkStatus || eS.NetworkStatus.loading; this.variables && this.networkStatus !== eS.NetworkStatus.loading && !(0, eo.equal)(this.variables, e.variables) && (t = eS.NetworkStatus.setVariables); (0, eo.equal)(e.variables, this.variables) || (this.lastDiff = undefined, this.cancel()); Object.assign(this, { document: e.document, variables: e.variables, networkError: null, graphQLErrors: this.graphQLErrors || [], networkStatus: t }); e.observableQuery && this.setObservableQuery(e.observableQuery); e.lastRequestId && (this.lastRequestId = e.lastRequestId); return this; };
        e.prototype.resetDiff = function () { this.lastDiff = undefined; };
        e.prototype.getDiff = function () {
            var e = this.getDiffOptions();
            if (this.lastDiff && (0, eo.equal)(e, this.lastDiff.options))
                return this.lastDiff.diff;
            this.updateWatch(this.variables);
            var t = this.observableQuery;
            if (t && "no-cache" === t.options.fetchPolicy)
                return { complete: false };
            var r = this.cache.diff(e);
            this.updateLastDiff(r, e);
            return r;
        };
        e.prototype.updateLastDiff = function (e, t) { this.lastDiff = e ? { diff: e, options: t || this.getDiffOptions() } : undefined; };
        e.prototype.getDiffOptions = function (e) { var t; undefined === e && (e = this.variables); return { query: this.document, variables: e, returnPartialData: true, optimistic: true, canonizeResults: null == (t = this.observableQuery) ? undefined : t.options.canonizeResults }; };
        e.prototype.setDiff = function (e) {
            var t;
            var r;
            var n = this.lastDiff && this.lastDiff.diff;
            if (!(e && !e.complete && (null == (t = this.observableQuery) ? undefined : t.getLastError()))) {
                (this.updateLastDiff(e), (0, eo.equal)(n && n.result, e && e.result) || null == (r = this.observableQuery) || r.scheduleNotify());
            }
        };
        e.prototype.setObservableQuery = function (e) {
            if (e !== this.observableQuery) {
                (this.observableQuery = e, e && (e.queryInfo = this));
            }
        };
        e.prototype.stop = function () {
            var e;
            if (!this.stopped) {
                this.stopped = true;
                null == (e = this.observableQuery) || e.resetNotifications();
                this.cancel();
                var t = this.observableQuery;
                if (t) {
                    t.stopPolling();
                }
            }
        };
        e.prototype.cancel = function () { var e; null == (e = this.cancelWatch) || e.call(this); this.cancelWatch = undefined; };
        e.prototype.updateWatch = function (e) {
            var t = this;
            if (undefined === e) {
                (e = this.variables);
            }
            var r = this.observableQuery;
            if (!r || "no-cache" !== r.options.fetchPolicy) {
                var n = (0, i.__assign)((0, i.__assign)({}, this.getDiffOptions(e)), { watcher: this, callback: function (e) { return t.setDiff(e); } });
                this.lastWatch && (0, eo.equal)(n, this.lastWatch) || (this.cancel(), this.cancelWatch = this.cache.watch(this.lastWatch = n));
            }
        };
        e.prototype.resetLastWrite = function () { this.lastWrite = undefined; };
        e.prototype.shouldWrite = function (e, t) { var r = this.lastWrite; return !(r && r.dmCount === ek.get(this.cache) && (0, eo.equal)(t, r.variables) && (0, eo.equal)(e.data, r.result.data)); };
        e.prototype.markResult = function (e, t, r, n) {
            var i;
            var a = this;
            var o = new k;
            var s = (0, b.isNonEmptyArray)(e.errors) ? e.errors.slice(0) : [];
            if (null == (i = this.observableQuery) || i.resetNotifications(), "incremental" in e && (0, b.isNonEmptyArray)(e.incremental)) {
                var c = E(this.getDiff().result, e);
                e.data = c;
            }
            else if ("hasNext" in e && e.hasNext) {
                var u = this.getDiff();
                e.data = o.merge(u.result, e.data);
            }
            this.graphQLErrors = s;
            "no-cache" === r.fetchPolicy ? this.updateLastDiff({ result: e.data, complete: true }, this.getDiffOptions(r.variables)) : 0 !== n && (eT(e, r.errorPolicy) ? this.cache.performTransaction(function (i) {
                if (a.shouldWrite(e, r.variables))
                    i.writeQuery({ query: t, data: e.data, variables: r.variables, overwrite: 1 === n }), a.lastWrite = { result: e, variables: r.variables, dmCount: ek.get(a.cache) };
                else if (a.lastDiff && a.lastDiff.diff.complete) {
                    e.data = a.lastDiff.diff.result;
                    return;
                }
                var o = a.getDiffOptions(r.variables);
                var s = i.diff(o);
                if (!a.stopped && (0, eo.equal)(a.variables, r.variables)) {
                    a.updateWatch(r.variables);
                }
                a.updateLastDiff(s, o);
                if (s.complete) {
                    (e.data = s.result);
                }
            }) : this.lastWrite = undefined);
        };
        e.prototype.markReady = function () { this.networkError = null; return this.networkStatus = eS.NetworkStatus.ready; };
        e.prototype.markError = function (e) { var t; this.networkStatus = eS.NetworkStatus.error; this.lastWrite = undefined; null == (t = this.observableQuery) || t.resetNotifications(); e.graphQLErrors && (this.graphQLErrors = e.graphQLErrors); e.networkError && (this.networkError = e.networkError); return e; };
        return e;
    }();
    function eT(e, t) {
        if (undefined === t) {
            (t = "none");
        }
        var r = "ignore" === t || "all" === t;
        var n = !ec(e);
        !n && r && e.data && (n = true);
        return n;
    }
    var eD = e.i(727870);
    var eR = d.canUseWeakMap ? WeakMap : Map;
    var eF = d.canUseWeakSet ? WeakSet : Set;
    var ex = new eD.Slot;
    var eI = false;
    function eN() { eI || (eI = true, false !== globalThis.__DEV__ && r.invariant.warn(52)); }
    e.s(["MapImpl", 0, eR, "SetImpl", 0, eF, "disableWarningsSlot", 0, ex, "warnOnImproperCacheImplementation", 0, eN], 869951);
    var eC = e.i(851960);
    function eA(e, t, n) {
        return ex.withValue(true, function () {
            var i = function e(t, n, i, a, o) {
                var s;
                var c = i.knownChanged;
                var u = function (e, t) {
                    if (t.has(e))
                        return t.get(e);
                    var r = Array.isArray(e) ? [] : Object.create(null);
                    t.set(e, r);
                    return r;
                }(t, i.mutableTargets);
                if (Array.isArray(t)) {
                    for (var l = 0, h = Array.from(t.entries()); l < h.length; l++) {
                        var p = h[l];
                        var d = p[0];
                        var v = p[1];
                        if (null === v) {
                            u[d] = null;
                            continue;
                        }
                        var y = e(v, n, i, a, false !== globalThis.__DEV__ ? "".concat(o || "", "[").concat(d, "]") : undefined);
                        if (c.has(y)) {
                            c.add(u);
                        }
                        u[d] = y;
                    }
                    return c.has(u) ? u : t;
                }
                for (var m = 0, g = n.selections; m < g.length; m++) {
                    var b = g[m];
                    var _ = undefined;
                    if (a && c.add(u), b.kind === H.Kind.FIELD) {
                        var O = (0, $.resultKeyNameFromField)(b);
                        var S = b.selectionSet;
                        if (undefined === (_ = u[O] || t[O]))
                            continue;
                        if (S && null !== _) {
                            var y = e(t[O], S, i, a, false !== globalThis.__DEV__ ? "".concat(o || "", ".").concat(O) : undefined);
                            if (c.has(y)) {
                                (_ = y);
                            }
                        }
                        if (false === globalThis.__DEV__) {
                            (u[O] = _);
                        }
                        if (false !== globalThis.__DEV__) {
                            (!a || "__typename" === O || (null == (s = Object.getOwnPropertyDescriptor(u, O)) ? undefined : s.value) ? (delete u[O], u[O] = _) : Object.defineProperty(u, O, function (e, t, n, i, a) { var o = function () { ex.getValue() || (false !== globalThis.__DEV__ && r.invariant.warn(48, i ? "".concat(a, " '").concat(i, "'") : "anonymous ".concat(a), "".concat(n, ".").concat(e).replace(/^\./, "")), o = function () { return t; }); return t; }; return { get: function () { return o(); }, set: function (e) { o = function () { return e; }; }, enumerable: true, configurable: true }; }(O, _, o || "", i.operationName, i.operationType)));
                        }
                    }
                    if (b.kind === H.Kind.INLINE_FRAGMENT && (!b.typeCondition || i.cache.fragmentMatches(b, t.__typename)) && (_ = e(t, b.selectionSet, i, a, o)), b.kind === H.Kind.FRAGMENT_SPREAD) {
                        var k = b.name.value;
                        var w = i.fragmentMap[k] || (i.fragmentMap[k] = i.cache.lookupFragment(k));
                        (0, r.invariant)(w, 47, k);
                        var E = (0, f.getFragmentMaskMode)(b);
                        if ("mask" !== E) {
                            (_ = e(t, w.selectionSet, i, "migrate" === E, o));
                        }
                    }
                    if (c.has(_)) {
                        c.add(u);
                    }
                }
                "__typename" in t && !("__typename" in u) && (u.__typename = t.__typename);
                Object.keys(u).length !== Object.keys(t).length && c.add(u);
                return c.has(u) ? u : t;
            }(e, t, n, false);
            Object.isFrozen(e) && (0, eC.maybeDeepFreeze)(i);
            return i;
        });
    }
    function eq(e, t, n, i) {
        if (!n.fragmentMatches)
            return false !== globalThis.__DEV__ && eN(), e;
        var o = t.definitions.filter(function (e) { return e.kind === H.Kind.FRAGMENT_DEFINITION; });
        if (undefined === i) {
            ((0, r.invariant)(1 === o.length, 49, o.length), i = o[0].name.value);
        }
        var s = o.find(function (e) { return e.name.value === i; });
        return ((0, r.invariant)(!!s, 50, i), null == e || (0, eo.default)(e, {})) ? e : eA(e, s.selectionSet, { operationType: "fragment", operationName: s.name.value, fragmentMap: (0, J.createFragmentMap)((0, a.getFragmentDefinitions)(t)), cache: n, mutableTargets: new eR, knownChanged: new eF });
    }
    e.s(["maskFragment", 0, eq], 801011);
    var eM = Object.prototype.hasOwnProperty;
    var ej = Object.create(null);
    var eQ = function () {
        function e(e) {
            var t = this;
            this.clientAwareness = {};
            this.queries = new Map;
            this.fetchCancelFns = new Map;
            this.transformCache = new V.AutoCleanedWeakCache(L.cacheSizes["queryManager.getDocumentInfo"] || 2e3);
            this.queryIdCounter = 1;
            this.requestIdCounter = 1;
            this.mutationIdCounter = 1;
            this.inFlightLinkObservables = new ey.Trie(false);
            this.noCacheWarningsByQueryId = new Set;
            var r = new e_(function (e) { return t.cache.transformDocument(e); }, { cache: false });
            this.cache = e.cache;
            this.link = e.link;
            this.defaultOptions = e.defaultOptions;
            this.queryDeduplication = e.queryDeduplication;
            this.clientAwareness = e.clientAwareness;
            this.localState = e.localState;
            this.ssrMode = e.ssrMode;
            this.assumeImmutableResults = e.assumeImmutableResults;
            this.dataMasking = e.dataMasking;
            var n = e.documentTransform;
            this.documentTransform = n ? r.concat(n).concat(r) : r;
            this.defaultContext = e.defaultContext || Object.create(null);
            if ((this.onBroadcast = e.onBroadcast)) {
                (this.mutationStore = Object.create(null));
            }
        }
        e.prototype.stop = function () { var e = this; this.queries.forEach(function (t, r) { e.stopQueryNoBroadcast(r); }); this.cancelPendingFetches((0, r.newInvariantError)(27)); };
        e.prototype.cancelPendingFetches = function (e) { this.fetchCancelFns.forEach(function (t) { return t(e); }); this.fetchCancelFns.clear(); };
        e.prototype.mutate = function (e) {
            return (0, i.__awaiter)(this, arguments, undefined, function (e) {
                var t;
                var n;
                var a;
                var o;
                var s;
                var c;
                var u;
                var l = e.mutation;
                var f = e.variables;
                var h = e.optimisticResponse;
                var p = e.updateQueries;
                var d = e.refetchQueries;
                var v = undefined === d ? [] : d;
                var y = e.awaitRefetchQueries;
                var g = undefined !== y && y;
                var b = e.update;
                var _ = e.onQueryUpdated;
                var O = e.fetchPolicy;
                var S = undefined === O ? (null == (c = this.defaultOptions.mutate) ? undefined : c.fetchPolicy) || "network-only" : O;
                var k = e.errorPolicy;
                var w = undefined === k ? (null == (u = this.defaultOptions.mutate) ? undefined : u.errorPolicy) || "none" : k;
                var E = e.keepRootFields;
                var T = e.context;
                return (0, i.__generator)(this, function (e) {
                    switch (e.label) {
                        case 0:
                            if ((0, r.invariant)(l, 28), (0, r.invariant)("network-only" === S || "no-cache" === S, 29), t = this.generateMutationId(), l = this.cache.transformForLink(this.transform(l)), n = this.getDocumentInfo(l).hasClientExports, f = this.getVariables(l, f), !n)
                                return [3, 2];
                            return [4, this.localState.addExportedVariables(l, f, T)];
                        case 1: f = e.sent(), e.label = 2;
                        case 2: return a = this.mutationStore && (this.mutationStore[t] = { mutation: l, variables: f, loading: true, error: null }), o = h && this.markMutationOptimistic(h, { mutationId: t, document: l, variables: f, fetchPolicy: S, errorPolicy: w, context: T, updateQueries: p, update: b, keepRootFields: E }), this.broadcastQueries(), s = this, [2, new Promise(function (e, r) {
                                return el(s.getObservableFromLink(l, (0, i.__assign)((0, i.__assign)({}, T), { optimisticResponse: o ? h : undefined }), f, {}, false), function (e) {
                                    if (ec(e) && "none" === w)
                                        throw new m.ApolloError({ graphQLErrors: eu(e) });
                                    if (a) {
                                        (a.loading = false, a.error = null);
                                    }
                                    var r = (0, i.__assign)({}, e);
                                    "function" == typeof v && (v = v(r));
                                    "ignore" === w && ec(r) && delete r.errors;
                                    return s.markMutationResult({ mutationId: t, result: r, document: l, variables: f, fetchPolicy: S, errorPolicy: w, context: T, update: b, updateQueries: p, awaitRefetchQueries: g, refetchQueries: v, removeOptimistic: o ? t : undefined, onQueryUpdated: _, keepRootFields: E });
                                }).subscribe({ next: function (r) { s.broadcastQueries(); "hasNext" in r && false !== r.hasNext || e((0, i.__assign)((0, i.__assign)({}, r), { data: s.maskOperation({ document: l, data: r.data, fetchPolicy: S, id: t }) })); }, error: function (e) {
                                        if (a) {
                                            (a.loading = false, a.error = e);
                                        }
                                        if (o) {
                                            s.cache.removeOptimistic(t);
                                        }
                                        s.broadcastQueries();
                                        r(e instanceof m.ApolloError ? e : new m.ApolloError({ networkError: e }));
                                    } });
                            })];
                    }
                });
            });
        };
        e.prototype.markMutationResult = function (e, t) {
            var r = this;
            if (undefined === t) {
                (t = this.cache);
            }
            var n = e.result;
            var o = [];
            var s = "no-cache" === e.fetchPolicy;
            if (!s && eT(n, e.errorPolicy)) {
                if (w(n) || o.push({ result: n.data, dataId: "ROOT_MUTATION", query: e.document, variables: e.variables }), w(n) && (0, b.isNonEmptyArray)(n.incremental)) {
                    var c = t.diff({ id: "ROOT_MUTATION", query: this.getDocumentInfo(e.document).asQuery, variables: e.variables, optimistic: false, returnPartialData: true });
                    var u = undefined;
                    if (c.result) {
                        (u = E(c.result, n));
                    }
                    if (undefined !== u) {
                        (n.data = u, o.push({ result: u, dataId: "ROOT_MUTATION", query: e.document, variables: e.variables }));
                    }
                }
                var l = e.updateQueries;
                if (l) {
                    this.queries.forEach(function (e, i) {
                        var s = e.observableQuery;
                        var c = s && s.queryName;
                        if (c && eM.call(l, c)) {
                            var u = l[c];
                            var f = r.queries.get(i);
                            var h = f.document;
                            var p = f.variables;
                            var d = t.diff({ query: h, variables: p, returnPartialData: true, optimistic: false });
                            var v = d.result;
                            if (d.complete && v) {
                                var y = u(v, { mutationResult: n, queryName: h && (0, a.getOperationName)(h) || undefined, queryVariables: p });
                                if (y) {
                                    o.push({ result: y, dataId: "ROOT_QUERY", query: h, variables: p });
                                }
                            }
                        }
                    });
                }
            }
            if (o.length > 0 || (e.refetchQueries || "").length > 0 || e.update || e.onQueryUpdated || e.removeOptimistic) {
                var f = [];
                if (this.refetchQueries({ updateCache: function (t) {
                        s || o.forEach(function (e) { return t.write(e); });
                        var a;
                        var c = e.update;
                        var u = !(w(a = n) || "hasNext" in a && "data" in a) || w(n) && !n.hasNext;
                        if (c) {
                            if (!s) {
                                var l = t.diff({ id: "ROOT_MUTATION", query: r.getDocumentInfo(e.document).asQuery, variables: e.variables, optimistic: false, returnPartialData: true });
                                if (l.complete) {
                                    ("incremental" in (n = (0, i.__assign)((0, i.__assign)({}, n), { data: l.result })) && delete n.incremental, "hasNext" in n && delete n.hasNext);
                                }
                            }
                            if (u) {
                                c(t, n, { context: e.context, variables: e.variables });
                            }
                        }
                        s || e.keepRootFields || !u || t.modify({ id: "ROOT_MUTATION", fields: function (e, t) { var r = t.fieldName; var n = t.DELETE; return "__typename" === r ? e : n; } });
                    }, include: e.refetchQueries, optimistic: false, removeOptimistic: e.removeOptimistic, onQueryUpdated: e.onQueryUpdated || null }).forEach(function (e) { return f.push(e); }), e.awaitRefetchQueries || e.onQueryUpdated)
                    return Promise.all(f).then(function () { return n; });
            }
            return Promise.resolve(n);
        };
        e.prototype.markMutationOptimistic = function (e, t) {
            var n = this;
            var a = "function" == typeof e ? e(t.variables, { IGNORE: ej }) : e;
            return a !== ej && (this.cache.recordOptimisticTransaction(function (e) {
                try {
                    n.markMutationResult((0, i.__assign)((0, i.__assign)({}, t), { result: { data: a } }), e);
                }
                catch (e) {
                    if (false !== globalThis.__DEV__) {
                        r.invariant.error(e);
                    }
                }
            }, t.mutationId), true);
        };
        e.prototype.fetchQuery = function (e, t, r) { return this.fetchConcastWithInfo(this.getOrCreateQuery(e), t, r).concast.promise; };
        e.prototype.getQueryStore = function () { var e = Object.create(null); this.queries.forEach(function (t, r) { e[r] = { variables: t.variables, networkStatus: t.networkStatus, networkError: t.networkError, graphQLErrors: t.graphQLErrors }; }); return e; };
        e.prototype.resetErrors = function (e) {
            var t = this.queries.get(e);
            if (t) {
                (t.networkError = undefined, t.graphQLErrors = []);
            }
        };
        e.prototype.transform = function (e) { return this.documentTransform.transformDocument(e); };
        e.prototype.getDocumentInfo = function (e) {
            var t = this.transformCache;
            if (!t.has(e)) {
                var r = { hasClientExports: (0, f.hasClientExports)(e), hasForcedResolvers: this.localState.shouldForceResolvers(e), hasNonreactiveDirective: (0, f.hasDirectives)(["nonreactive"], e), nonReactiveQuery: er(e), clientQuery: this.localState.clientQuery(e), serverQuery: Z([{ name: "client", remove: true }, { name: "connection" }, { name: "nonreactive" }, { name: "unmask" }], e), defaultVars: (0, a.getDefaultValues)((0, a.getOperationDefinition)(e)), asQuery: (0, i.__assign)((0, i.__assign)({}, e), { definitions: e.definitions.map(function (e) { return "OperationDefinition" === e.kind && "query" !== e.operation ? (0, i.__assign)((0, i.__assign)({}, e), { operation: "query" }) : e; }) }) };
                t.set(e, r);
            }
            return t.get(e);
        };
        e.prototype.getVariables = function (e, t) { return (0, i.__assign)((0, i.__assign)({}, this.getDocumentInfo(e).defaultVars), t); };
        e.prototype.watchQuery = function (e) {
            var t = this.transform(e.query);
            if (undefined === (e = (0, i.__assign)((0, i.__assign)({}, e), { variables: this.getVariables(t, e.variables) })).notifyOnNetworkStatusChange) {
                (e.notifyOnNetworkStatusChange = false);
            }
            var r = new eE(this);
            var n = new eO.ObservableQuery({ queryManager: this, queryInfo: r, options: e });
            n.lastQuery = t;
            eO.ObservableQuery.inactiveOnCreation.getValue() || this.queries.set(n.queryId, r);
            r.init({ document: t, observableQuery: n, variables: n.variables });
            return n;
        };
        e.prototype.query = function (e, t) {
            var n = this;
            if (undefined === t) {
                (t = this.generateQueryId());
            }
            (0, r.invariant)(e.query, 30);
            (0, r.invariant)("Document" === e.query.kind, 31);
            (0, r.invariant)(!e.returnPartialData, 32);
            (0, r.invariant)(!e.pollInterval, 33);
            var a = this.transform(e.query);
            return this.fetchQuery(t, (0, i.__assign)((0, i.__assign)({}, e), { query: a })).then(function (r) { return r && (0, i.__assign)((0, i.__assign)({}, r), { data: n.maskOperation({ document: a, data: r.data, fetchPolicy: e.fetchPolicy, id: t }) }); }).finally(function () { return n.stopQuery(t); });
        };
        e.prototype.generateQueryId = function () { return String(this.queryIdCounter++); };
        e.prototype.generateRequestId = function () { return this.requestIdCounter++; };
        e.prototype.generateMutationId = function () { return String(this.mutationIdCounter++); };
        e.prototype.stopQueryInStore = function (e) { this.stopQueryInStoreNoBroadcast(e); this.broadcastQueries(); };
        e.prototype.stopQueryInStoreNoBroadcast = function (e) {
            var t = this.queries.get(e);
            if (t) {
                t.stop();
            }
        };
        e.prototype.clearStore = function (e) { undefined === e && (e = { discardWatches: true }); this.cancelPendingFetches((0, r.newInvariantError)(34)); this.queries.forEach(function (e) { e.observableQuery ? e.networkStatus = eS.NetworkStatus.loading : e.stop(); }); this.mutationStore && (this.mutationStore = Object.create(null)); return this.cache.reset(e); };
        e.prototype.getObservableQueries = function (e) {
            var t = this;
            if (undefined === e) {
                (e = "active");
            }
            var n = new Map;
            var o = new Map;
            var s = new Map;
            var c = new Set;
            Array.isArray(e) && e.forEach(function (e) {
                if ("string" == typeof e)
                    o.set(e, e), s.set(e, false);
                else if ((0, $.isDocumentNode)(e)) {
                    var r = z(t.transform(e));
                    o.set(r, (0, a.getOperationName)(e));
                    s.set(r, false);
                }
                else
                    (0, g.isNonNullObject)(e) && e.query && c.add(e);
            });
            this.queries.forEach(function (t, r) {
                var i = t.observableQuery;
                var a = t.document;
                if (i) {
                    if ("all" === e)
                        return void n.set(r, i);
                    var o = i.queryName;
                    if ("standby" === i.options.fetchPolicy || "active" === e && !i.hasObservers())
                        return;
                    if (("active" === e || o && s.has(o) || a && s.has(z(a)))) {
                        (n.set(r, i), o && s.set(o, true), a && s.set(z(a), true));
                    }
                }
            });
            c.size && c.forEach(function (e) { var a = (0, ev.makeUniqueId)("legacyOneTimeQuery"); var o = t.getOrCreateQuery(a).init({ document: e.query, variables: e.variables }); var s = new eO.ObservableQuery({ queryManager: t, queryInfo: o, options: (0, i.__assign)((0, i.__assign)({}, e), { fetchPolicy: "network-only" }) }); (0, r.invariant)(s.queryId === a); o.setObservableQuery(s); n.set(a, s); });
            false !== globalThis.__DEV__ && s.size && s.forEach(function (e, t) {
                if (!e) {
                    var n = o.get(t);
                    n ? false !== globalThis.__DEV__ && r.invariant.warn(35, n) : false !== globalThis.__DEV__ && r.invariant.warn(36);
                }
            });
            return n;
        };
        e.prototype.reFetchObservableQueries = function (e) {
            var t = this;
            if (undefined === e) {
                (e = false);
            }
            var r = [];
            this.getObservableQueries(e ? "all" : "active").forEach(function (n, i) {
                var a = n.options.fetchPolicy;
                n.resetLastResults();
                if ((e || "standby" !== a && "cache-only" !== a)) {
                    r.push(n.refetch());
                }
                (t.queries.get(i) || n.queryInfo).setDiff(null);
            });
            this.broadcastQueries();
            return Promise.all(r);
        };
        e.prototype.startGraphQLSubscription = function (e) {
            var t = this;
            var r = e.query;
            var i = e.variables;
            var a = e.fetchPolicy;
            var o = e.errorPolicy;
            var s = undefined === o ? "none" : o;
            var c = e.context;
            var u = undefined === c ? {} : c;
            var l = e.extensions;
            var f = undefined === l ? {} : l;
            r = this.transform(r);
            i = this.getVariables(r, i);
            var h = function (e) {
                return t.getObservableFromLink(r, u, e, f).map(function (n) {
                    if ("no-cache" !== a) {
                        (eT(n, s) && t.cache.write({ query: r, result: n.data, dataId: "ROOT_SUBSCRIPTION", variables: e }), t.broadcastQueries());
                    }
                    var i = ec(n);
                    var o = (0, m.graphQLResultHasProtocolErrors)(n);
                    if (i || o) {
                        var c = {};
                        if (i && (c.graphQLErrors = n.errors), o && (c.protocolErrors = n.extensions[m.PROTOCOL_ERRORS_SYMBOL]), "none" === s || o)
                            throw new m.ApolloError(c);
                    }
                    "ignore" === s && delete n.errors;
                    return n;
                });
            };
            if (this.getDocumentInfo(r).hasClientExports) {
                var p = this.localState.addExportedVariables(r, i, u).then(h);
                return new n.Observable(function (e) { var t = null; p.then(function (r) { return t = r.subscribe(e); }, e.error); return function () { return t && t.unsubscribe(); }; });
            }
            return h(i);
        };
        e.prototype.stopQuery = function (e) { this.stopQueryNoBroadcast(e); this.broadcastQueries(); };
        e.prototype.stopQueryNoBroadcast = function (e) { this.stopQueryInStoreNoBroadcast(e); this.removeQuery(e); };
        e.prototype.removeQuery = function (e) {
            var t;
            this.fetchCancelFns.delete(e);
            if (this.queries.has(e)) {
                (null == (t = this.queries.get(e)) || t.stop(), this.queries.delete(e));
            }
        };
        e.prototype.broadcastQueries = function () {
            if (this.onBroadcast) {
                this.onBroadcast();
            }
            this.queries.forEach(function (e) { var t; return null == (t = e.observableQuery) ? undefined : t.notify(); });
        };
        e.prototype.getLocalState = function () { return this.localState; };
        e.prototype.getObservableFromLink = function (e, t, r, o, s) {
            var c;
            var u;
            var f = this;
            if (undefined === s) {
                (s = null != (c = null == t ? undefined : t.queryDeduplication) ? c : this.queryDeduplication);
            }
            var h = this.getDocumentInfo(e);
            var p = h.serverQuery;
            var d = h.clientQuery;
            if (p) {
                var v = this.inFlightLinkObservables;
                var y = this.link;
                var m = { query: p, variables: r, operationName: (0, a.getOperationName)(p) || undefined, context: this.prepareContext((0, i.__assign)((0, i.__assign)({}, t), { forceFetch: !s })), extensions: o };
                if (t = m.context, s) {
                    var g = z(p);
                    var b = (0, es.canonicalStringify)(r);
                    var _ = v.lookup(g, b);
                    if (!(u = _.observable)) {
                        var O = new ed([l(y, m)]);
                        u = _.observable = O;
                        O.beforeNext(function e(t, r) { "next" === t && "hasNext" in r && r.hasNext ? O.beforeNext(e) : v.remove(g, b); });
                    }
                }
                else
                    u = new ed([l(y, m)]);
            }
            else
                u = new ed([n.Observable.of({ data: {} })]), t = this.prepareContext(t);
            d && (u = el(u, function (e) { return f.localState.runResolvers({ document: d, remoteResult: e, context: t, variables: r }); }));
            return u;
        };
        e.prototype.getResultsFromLink = function (e, t, r) {
            var n = e.lastRequestId = this.generateRequestId();
            var i = this.cache.transformForLink(r.query);
            return el(this.getObservableFromLink(i, r.context, r.variables), function (a) {
                var o = eu(a);
                var s = o.length > 0;
                var c = r.errorPolicy;
                if (n >= e.lastRequestId) {
                    if (s && "none" === c)
                        throw e.markError(new m.ApolloError({ graphQLErrors: o }));
                    e.markResult(a, i, r, t);
                    e.markReady();
                }
                var u = { data: a.data, loading: false, networkStatus: eS.NetworkStatus.ready };
                s && "none" === c && (u.data = undefined);
                s && "ignore" !== c && (u.errors = o, u.networkStatus = eS.NetworkStatus.error);
                return u;
            }, function (t) { var r = (0, m.isApolloError)(t) ? t : new m.ApolloError({ networkError: t }); throw n >= e.lastRequestId && e.markError(r), r; });
        };
        e.prototype.fetchConcastWithInfo = function (e, t, r, n) {
            var i;
            var a;
            var o = this;
            if (undefined === r) {
                (r = eS.NetworkStatus.loading);
            }
            if (undefined === n) {
                (n = t.query);
            }
            var s = this.getVariables(n, t.variables);
            var c = this.defaultOptions.watchQuery;
            var u = t.fetchPolicy;
            var l = undefined === u ? c && c.fetchPolicy || "cache-first" : u;
            var f = t.errorPolicy;
            var h = undefined === f ? c && c.errorPolicy || "none" : f;
            var p = t.returnPartialData;
            var d = t.notifyOnNetworkStatusChange;
            var v = t.context;
            var y = Object.assign({}, t, { query: n, variables: s, fetchPolicy: l, errorPolicy: h, returnPartialData: undefined !== p && p, notifyOnNetworkStatusChange: undefined !== d && d, context: undefined === v ? {} : v });
            var m = function (n) { y.variables = n; var i = o.fetchQueryByPolicy(e, y, r); "standby" !== y.fetchPolicy && i.sources.length > 0 && e.observableQuery && e.observableQuery.applyNextFetchPolicy("after-fetch", t); return i; };
            var g = function () { return o.fetchCancelFns.delete(e.queryId); };
            if (this.fetchCancelFns.set(e.queryId, function (e) { g(); setTimeout(function () { return i.cancel(e); }); }), this.getDocumentInfo(y.query).hasClientExports)
                i = new ed(this.localState.addExportedVariables(y.query, y.variables, y.context).then(m).then(function (e) { return e.sources; })), a = true;
            else {
                var b = m(y.variables);
                a = b.fromLink;
                i = new ed(b.sources);
            }
            i.promise.then(g, g);
            return { concast: i, fromLink: a };
        };
        e.prototype.refetchQueries = function (e) {
            var t = this;
            var r = e.updateCache;
            var n = e.include;
            var i = e.optimistic;
            var a = undefined !== i && i;
            var o = e.removeOptimistic;
            var s = undefined === o ? a ? (0, ev.makeUniqueId)("refetchQueries") : undefined : o;
            var c = e.onQueryUpdated;
            var u = new Map;
            if (n) {
                this.getObservableQueries(n).forEach(function (e, r) { u.set(r, { oq: e, lastDiff: (t.queries.get(r) || e.queryInfo).getDiff() }); });
            }
            var l = new Map;
            r && this.cache.batch({ update: r, optimistic: a && s || false, removeOptimistic: s, onWatchUpdated: function (e, t, r) {
                    var n = e.watcher instanceof eE && e.watcher.observableQuery;
                    if (n) {
                        if (c) {
                            u.delete(n.queryId);
                            var i = c(n, t, r);
                            true === i && (i = n.refetch());
                            false !== i && l.set(n, i);
                            return i;
                        }
                        if (null !== c) {
                            u.set(n.queryId, { oq: n, lastDiff: r, diff: t });
                        }
                    }
                } });
            u.size && u.forEach(function (e, r) {
                var n;
                var i = e.oq;
                var a = e.lastDiff;
                var o = e.diff;
                if (c) {
                    (o || (o = t.cache.diff(i.queryInfo.getDiffOptions())), n = c(i, o, a));
                }
                c && true !== n || (n = i.refetch());
                if (false !== n) {
                    l.set(i, n);
                }
                if (r.indexOf("legacyOneTimeQuery") >= 0) {
                    t.stopQueryNoBroadcast(r);
                }
            });
            s && this.cache.removeOptimistic(s);
            return l;
        };
        e.prototype.maskOperation = function (e) {
            var t;
            var n;
            var i;
            var o = e.document;
            var s = e.data;
            if (false !== globalThis.__DEV__) {
                var c = e.fetchPolicy;
                var u = e.id;
                var l = null == (t = (0, a.getOperationDefinition)(o)) ? undefined : t.operation;
                var f = (null != (n = null == l ? undefined : l[0]) ? n : "o") + u;
                !this.dataMasking || "no-cache" !== c || (0, J.isFullyUnmaskedOperation)(o) || this.noCacheWarningsByQueryId.has(f) || (this.noCacheWarningsByQueryId.add(f), false !== globalThis.__DEV__ && r.invariant.warn(37, null != (i = (0, a.getOperationName)(o)) ? i : "Unnamed ".concat(null != l ? l : "operation")));
            }
            return this.dataMasking ? function (e, t, n) {
                if (!n.fragmentMatches)
                    return false !== globalThis.__DEV__ && eN(), e;
                var i;
                var o = (0, a.getOperationDefinition)(t);
                return ((0, r.invariant)(o, 51), null == e) ? e : eA(e, o.selectionSet, { operationType: o.operation, operationName: null == (i = o.name) ? undefined : i.value, fragmentMap: (0, J.createFragmentMap)((0, a.getFragmentDefinitions)(t)), cache: n, mutableTargets: new eR, knownChanged: new eF });
            }(s, o, this.cache) : s;
        };
        e.prototype.maskFragment = function (e) { var t = e.data; var r = e.fragment; var n = e.fragmentName; return this.dataMasking ? eq(t, r, this.cache, n) : t; };
        e.prototype.fetchQueryByPolicy = function (e, t, r) {
            var a = this;
            var o = t.query;
            var s = t.variables;
            var c = t.fetchPolicy;
            var u = t.refetchWritePolicy;
            var l = t.errorPolicy;
            var f = t.returnPartialData;
            var h = t.context;
            var p = t.notifyOnNetworkStatusChange;
            var d = e.networkStatus;
            e.init({ document: o, variables: s, networkStatus: r });
            var v = function () { return e.getDiff(); };
            var y = function (t, r) {
                if (undefined === r) {
                    (r = e.networkStatus || eS.NetworkStatus.loading);
                }
                var c = t.result;
                false === globalThis.__DEV__ || f || (0, eo.equal)(c, {}) || (0, eO.logMissingFieldErrors)(t.missing);
                var u = function (e) { return n.Observable.of((0, i.__assign)({ data: e, loading: (0, eS.isNetworkRequestInFlight)(r), networkStatus: r }, t.complete ? null : { partial: true })); };
                return c && a.getDocumentInfo(o).hasForcedResolvers ? a.localState.runResolvers({ document: o, remoteResult: { data: c }, context: h, variables: s, onlyRunForcedResolvers: true }).then(function (e) { return u(e.data || undefined); }) : "none" === l && r === eS.NetworkStatus.refetch && Array.isArray(t.missing) ? u(undefined) : u(c);
            };
            var m = "no-cache" === c ? 0 : r === eS.NetworkStatus.refetch && "merge" !== u ? 1 : 2;
            var g = function () { return a.getResultsFromLink(e, m, { query: o, variables: s, context: h, fetchPolicy: c, errorPolicy: l }); };
            var b = p && "number" == typeof d && d !== r && (0, eS.isNetworkRequestInFlight)(r);
            switch (c) {
                default:
                case "cache-first":
                    var _ = v();
                    if (_.complete)
                        return { fromLink: false, sources: [y(_, e.markReady())] };
                    if (f || b)
                        return { fromLink: true, sources: [y(_), g()] };
                    return { fromLink: true, sources: [g()] };
                case "cache-and-network":
                    var _ = v();
                    if (_.complete || f || b)
                        return { fromLink: true, sources: [y(_), g()] };
                    return { fromLink: true, sources: [g()] };
                case "cache-only": return { fromLink: false, sources: [y(v(), e.markReady())] };
                case "network-only":
                    if (b)
                        return { fromLink: true, sources: [y(v()), g()] };
                    return { fromLink: true, sources: [g()] };
                case "no-cache":
                    if (b)
                        return { fromLink: true, sources: [y(e.getDiff()), g()] };
                    return { fromLink: true, sources: [g()] };
                case "standby": return { fromLink: false, sources: [] };
            }
        };
        e.prototype.getOrCreateQuery = function (e) { e && !this.queries.has(e) && this.queries.set(e, new eE(this, e)); return this.queries.get(e); };
        e.prototype.prepareContext = function (e) {
            if (undefined === e) {
                (e = {});
            }
            var t = this.localState.prepareContext(e);
            return (0, i.__assign)((0, i.__assign)((0, i.__assign)({}, this.defaultContext), t), { clientAwareness: this.clientAwareness });
        };
        return e;
    }();
    e.s(["QueryManager", 0, eQ], 856245);
    e.s(["isSelectionNode", 0, function (e) { return e.kind === H.Kind.FIELD || e.kind === H.Kind.FRAGMENT_SPREAD || e.kind === H.Kind.INLINE_FRAGMENT; }], 160939);
};
