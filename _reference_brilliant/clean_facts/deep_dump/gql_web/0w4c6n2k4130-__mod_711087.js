// Chunk: 0w4c6n2k4130-.js
// Module IDs: 711087, 12483
const moduleFactory = e => {
    "use strict";
    var t = e.i(165807);
    e.i(961604);
    var r = e.i(568512);
    var n = e.i(947226);
    var i = e.i(650110);
    var s = e.i(867736);
    var o = e.i(474779);
    let a = Object.freeze({});
    function l(e, t, r = s.QueryDocumentKeys) {
        let u;
        let c;
        let h;
        let f = new Map;
        for (let e of Object.values(o.Kind))
            f.set(e, function (e, t) { let r = e[t]; return "object" == typeof r ? r : "function" == typeof r ? { enter: r, leave: undefined } : { enter: e.enter, leave: e.leave }; }(t, e));
        let p = Array.isArray(e);
        let d = [e];
        let y = -1;
        let v = [];
        let m = e;
        let g = [];
        let b = [];
        do {
            var E;
            var _;
            var T;
            let e;
            let o = ++y === d.length;
            let l = o && 0 !== v.length;
            if (o) {
                if (c = 0 === b.length ? undefined : g[g.length - 1], m = h, h = b.pop(), l)
                    if (p) {
                        m = m.slice();
                        let e = 0;
                        for (let [t, r] of v) {
                            let n = t - e;
                            null === r ? (m.splice(n, 1), e++) : m[n] = r;
                        }
                    }
                    else
                        for (let [e, t] of (m = { ...m }, v))
                            m[e] = t;
                y = u.index;
                d = u.keys;
                v = u.edits;
                p = u.inArray;
                u = u.prev;
            }
            else if (h) {
                if (null == (m = h[c = p ? y : d[y]]))
                    continue;
                g.push(c);
            }
            if (!Array.isArray(m)) {
                (0, s.isNode)(m) || (0, n.devAssert)(false, `Invalid AST Node: ${(0, i.inspect)(m)}.`);
                let r = o ? null == (E = f.get(m.kind)) ? undefined : E.leave : null == (_ = f.get(m.kind)) ? undefined : _.enter;
                if ((e = null == r ? undefined : r.call(t, m, c, h, g, b)) === a)
                    break;
                if (false === e) {
                    if (!o) {
                        g.pop();
                        continue;
                    }
                }
                else if (undefined !== e && (v.push([c, e]), !o))
                    if ((0, s.isNode)(e))
                        m = e;
                    else {
                        g.pop();
                        continue;
                    }
            }
            if (undefined === e && l) {
                v.push([c, m]);
            }
            o ? g.pop() : (u = { inArray: p, index: y, keys: d, edits: v, prev: u }, d = (p = Array.isArray(m)) ? m : null != (T = r[m.kind]) ? T : [], y = -1, v = [], h && b.push(h), h = m);
        } while (undefined !== u);
        return 0 !== v.length ? v[v.length - 1][1] : e;
    }
    e.s(["BREAK", 0, a, "visit", 0, l], 12483);
    e.s(["createFragmentMap", 0, function (e) {
            if (undefined === e) {
                (e = []);
            }
            var t = {};
            e.forEach(function (e) { t[e.name.value] = e; });
            return t;
        }, "getFragmentFromSelection", 0, function (e, t) {
            switch (e.kind) {
                case "InlineFragment": return e;
                case "FragmentSpread":
                    var n = e.name.value;
                    if ("function" == typeof t)
                        return t(n);
                    var i = t && t[n];
                    return (0, r.invariant)(i, 87, n), i || null;
                default: return null;
            }
        }, "getFragmentQueryDocument", 0, function (e, n) {
            var i = n;
            var s = [];
            e.definitions.forEach(function (e) {
                if ("OperationDefinition" === e.kind)
                    throw (0, r.newInvariantError)(85, e.operation, e.name ? " named '".concat(e.name.value, "'") : "");
                if ("FragmentDefinition" === e.kind) {
                    s.push(e);
                }
            });
            undefined === i && ((0, r.invariant)(1 === s.length, 86, s.length), i = s[0].name.value);
            return (0, t.__assign)((0, t.__assign)({}, e), { definitions: (0, t.__spreadArray)([{ kind: "OperationDefinition", operation: "query", selectionSet: { kind: "SelectionSet", selections: [{ kind: "FragmentSpread", name: { kind: "Name", value: i } }] } }], e.definitions, true) });
        }, "isFullyUnmaskedOperation", 0, function (e) {
            var t = true;
            l(e, { FragmentSpread: function (e) {
                    if (!(t = !!e.directives && e.directives.some(function (e) { return "unmask" === e.name.value; })))
                        return a;
                } });
            return t;
        }], 711087);
};
