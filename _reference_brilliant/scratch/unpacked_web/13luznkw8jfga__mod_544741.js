// Chunk: 13luznkw8jfga.js
// Module IDs: 544741
const moduleFactory = e => {
    "use strict";
    var t = e.i(566030), n = e.i(130197), r = e.i(98269), o = e.i(651259), i = e.i(841341), l = e.i(709012), s = e.i(513736), u = e.i(983114), a = e.i(732342), c = e.i(387592);
    let f = Symbol.for("react.lazy");
    e.s(["useRenderElement", 0, function (e, d, p = {}) { let g = d.render, m = function (e, t = {}) { let { className: n, style: f, render: d } = e, { state: p = c.EMPTY_OBJECT, ref: g, props: m, stateAttributesMapping: v, enabled: b = true } = t, h = b ? (0, s.resolveClassName)(n, p) : undefined, E = b ? (0, u.resolveStyle)(f, p) : undefined, y = b ? (0, l.getStateAttributesProps)(p, v) : c.EMPTY_OBJECT, w = b ? (0, i.mergeObjects)(y, Array.isArray(m) ? (0, a.mergePropsN)(m) : m) ?? c.EMPTY_OBJECT : c.EMPTY_OBJECT; return ("u" > typeof document && (b ? Array.isArray(g) ? w.ref = (0, r.useMergedRefsN)([w.ref, (0, o.getReactElementRef)(d), ...g]) : w.ref = (0, r.useMergedRefs)(w.ref, (0, o.getReactElementRef)(d), g) : (0, r.useMergedRefs)(null, null)), b) ? (undefined !== h && (w.className = (0, a.mergeClassNames)(w.className, h)), undefined !== E && (w.style = (0, i.mergeObjects)(w.style, E)), w) : c.EMPTY_OBJECT; }(d, p); return false === p.enabled ? null : function (e, r, o, i) { if (r) {
            if ("function" == typeof r)
                return r(o, i);
            let e = (0, a.mergeProps)(o, r.props);
            e.ref = o.ref;
            let t = r;
            t?.$$typeof === f && (t = n.Children.toArray(r)[0]);
            return n.cloneElement(t, e);
        } if (e && "string" == typeof e) {
            var l, s;
            l = e;
            s = o;
            return "button" === l ? (0, n.createElement)("button", { type: "button", ...s, key: s.key }) : "img" === l ? (0, n.createElement)("img", { alt: "", ...s, key: s.key }) : n.createElement(l, s);
        } throw Error((0, t.default)(8)); }(e, g, m, p.state ?? c.EMPTY_OBJECT); }]);
};
