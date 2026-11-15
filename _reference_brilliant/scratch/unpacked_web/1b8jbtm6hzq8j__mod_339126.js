// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 339126
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { PARAMETER_PATTERN: function () { return f; }, getDynamicParam: function () { return l; }, interpolateParallelRouteParams: function () { return s; }, parseMatchedParameter: function () { return d; }, parseParameter: function () { return p; } };
    for (var a in n)
        Object.defineProperty(r, a, { enumerable: true, get: n[a] });
    let o = e.r(439219), i = e.r(750081), u = e.r(680857), c = e.r(625647);
    function s(e, t, r, n) { let a = structuredClone(t), s = [{ tree: e, depth: 0 }], l = (0, u.parseNormalizedAppRoute)(r); for (; s.length > 0;) {
        let { tree: e, depth: t } = s.pop(), { segment: r, parallelRoutes: f } = (0, i.parseLoaderTree)(e), p = (0, u.parseAppRouteSegment)(r);
        if (p?.type === "dynamic" && !a.hasOwnProperty(p.param.paramName) && !n?.has(p.param.paramName)) {
            let { paramName: e, paramType: r } = p.param, n = (0, c.resolveParamValue)(e, r, t, l, a);
            if (undefined !== n)
                a[e] = n;
            else if ("optional-catchall" !== r)
                throw Object.defineProperty(new o.InvariantError(`Could not resolve param value for segment: ${e}`), "__NEXT_ERROR_CODE", { value: "E932", enumerable: false, configurable: true });
        }
        let d = t;
        for (let e of (p && "route-group" !== p.type && "parallel-route" !== p.type && d++, Object.values(f)))
            s.push({ tree: e, depth: d });
    } return a; }
    function l(e, t, r, n, a) { let i = function (e, t, r) { let n = e[t]; if (r?.has(t)) {
        let [e] = r.get(t);
        n = e;
    }
    else
        Array.isArray(n) ? n = n.map(e => encodeURIComponent(e)) : "string" == typeof n && (n = encodeURIComponent(n)); return n; }(e, t, n); if (!i || 0 === i.length) {
        if ("oc" === r)
            return { param: t, value: null, type: r, treeSegment: [t, "", r, a] };
        throw Object.defineProperty(new o.InvariantError(`Missing value for segment key: "${t}" with dynamic param type: ${r}`), "__NEXT_ERROR_CODE", { value: "E864", enumerable: false, configurable: true });
    } let u = Array.isArray(i) ? i.join("/") : i; return { param: t, value: i, treeSegment: [t, u, r, a], type: r }; }
    let f = /^([^[]*)\[((?:\[[^\]]*\])|[^\]]+)\](.*)$/;
    function p(e) { let t = e.match(f); return t ? d(t[2]) : d(e); }
    function d(e) { let t = e.startsWith("[") && e.endsWith("]"); if (t) {
        (e = e.slice(1, -1));
    } let r = e.startsWith("..."); r && (e = e.slice(3)); return { key: e, repeat: r, optional: t }; }
};
