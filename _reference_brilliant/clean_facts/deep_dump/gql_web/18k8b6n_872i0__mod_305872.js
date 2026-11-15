// Chunk: 18k8b6n_872i0.js
// Module IDs: 305872
const moduleFactory = e => {
    "use strict";
    e.i(961604);
    var t;
    var r;
    var n;
    var i = e.i(568512);
    var s = e.i(43491);
    var o = e.i(25787);
    var a = e.i(928269);
    function u(e) {
        var t;
        switch (e) {
            case r.Query:
                t = "Query";
                break;
            case r.Mutation:
                t = "Mutation";
                break;
            case r.Subscription: t = "Subscription";
        }
        return t;
    }
    function c(e) {
        n || (n = new s.AutoCleanedWeakCache(o.cacheSizes.parser || 1e3));
        var t;
        var a;
        var u = n.get(e);
        if (u)
            return u;
        (0, i.invariant)(!!e && !!e.kind, 70, e);
        for (var c = [], l = [], h = [], f = [], p = 0, d = e.definitions; p < d.length; p++) {
            var v = d[p];
            if ("FragmentDefinition" === v.kind) {
                c.push(v);
                continue;
            }
            if ("OperationDefinition" === v.kind)
                switch (v.operation) {
                    case "query":
                        l.push(v);
                        break;
                    case "mutation":
                        h.push(v);
                        break;
                    case "subscription": f.push(v);
                }
        }
        (0, i.invariant)(!c.length || l.length || h.length || f.length, 71);
        (0, i.invariant)(l.length + h.length + f.length <= 1, 72, e, l.length, f.length, h.length);
        a = l.length ? r.Query : r.Mutation;
        l.length || h.length || (a = r.Subscription);
        var y = l.length ? l : h.length ? h : f;
        (0, i.invariant)(1 === y.length, 73, e, y.length);
        var b = y[0];
        t = b.variableDefinitions || [];
        var g = { name: b.name && "Name" === b.name.kind ? b.name.value : "data", type: a, variables: t };
        n.set(e, g);
        return g;
    }
    (t = r || (r = {}))[t.Query = 0] = "Query";
    t[t.Mutation = 1] = "Mutation";
    t[t.Subscription = 2] = "Subscription";
    c.resetCache = function () { n = undefined; };
    if (false !== globalThis.__DEV__) {
        (0, a.registerGlobalCache)("parser", function () { return n ? n.size : 0; });
    }
    e.s(["DocumentType", 0, r, "verifyDocumentType", 0, function (e, t) { var r = c(e); var n = u(t); var s = u(r.type); (0, i.invariant)(r.type === t, 74, n, n, s); }]);
};
