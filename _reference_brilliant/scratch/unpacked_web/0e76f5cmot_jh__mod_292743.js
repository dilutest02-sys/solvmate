// Chunk: 0e76f5cmot_jh.js
// Module IDs: 292743
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var a = { default: function () { return g; }, defaultHead: function () { return d; } };
    for (var n in a)
        Object.defineProperty(r, n, { enumerable: true, get: a[n] });
    let o = e.r(840769), i = e.r(127851), l = e.r(566806), s = i._(e.r(130197)), u = o._(e.r(69662)), c = e.r(881574);
    function d() { return [(0, l.jsx)("meta", { charSet: "utf-8" }, "charset"), (0, l.jsx)("meta", { name: "viewport", content: "width=device-width" }, "viewport")]; }
    function f(e, t) { return "string" == typeof t || "number" == typeof t ? e : t.type === s.default.Fragment ? e.concat(s.default.Children.toArray(t.props.children).reduce((e, t) => "string" == typeof t || "number" == typeof t ? e : e.concat(t), [])) : e.concat(t); }
    let m = ["name", "httpEquiv", "charSet", "itemProp"];
    function p(e) { let t, r, a, n; return e.reduce(f, []).reverse().concat(d().reverse()).filter((t = new Set, r = new Set, a = new Set, n = {}, e => { let o = true, i = false; if (e.key && "number" != typeof e.key && e.key.indexOf("$") > 0) {
        i = true;
        let r = e.key.slice(e.key.indexOf("$") + 1);
        t.has(r) ? o = false : t.add(r);
    } switch (e.type) {
        case "title":
        case "base":
            r.has(e.type) ? o = false : r.add(e.type);
            break;
        case "meta": for (let t = 0, r = m.length; t < r; t++) {
            let r = m[t];
            if (e.props.hasOwnProperty(r))
                if ("charSet" === r)
                    a.has(r) ? o = false : a.add(r);
                else {
                    let t = e.props[r], a = n[r] || new Set;
                    ("name" !== r || !i) && a.has(t) ? o = false : (a.add(t), n[r] = a);
                }
        }
    } return o; })).reverse().map((e, t) => { let r = e.key || t; return s.default.cloneElement(e, { key: r }); }); }
    let g = function ({ children: e }) { let t = (0, s.useContext)(c.HeadManagerContext); return (0, l.jsx)(u.default, { reduceComponentsToState: p, headManager: t, children: e }); };
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
