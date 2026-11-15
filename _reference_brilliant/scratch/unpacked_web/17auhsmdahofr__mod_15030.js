// Chunk: 17auhsmdahofr.js
// Module IDs: 15030, 324019, 991128, 623225, 268676, 880916, 189919, 227604
const moduleFactory = t => {
    "use strict";
    var e = t.i(143309);
    let i = { test: t => "number" == typeof t, parse: parseFloat, transform: t => t }, s = { ...i, transform: t => (0, e.clamp)(0, 1, t) }, n = { ...i, default: 1 };
    t.s(["alpha", 0, s, "number", 0, i, "scale", 0, n], 324019);
    let r = t => Math.round(1e5 * t) / 1e5, a = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
    t.s(["floatRegex", 0, a], 991128);
    let o = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, l = (t, e) => i => !!("string" == typeof i && o.test(i) && i.startsWith(t) || e && null != i && Object.prototype.hasOwnProperty.call(i, e)), u = (t, e, i) => s => { if ("string" != typeof s)
        return s; let [n, r, o, l] = s.match(a); return { [t]: parseFloat(n), [e]: parseFloat(r), [i]: parseFloat(o), alpha: undefined !== l ? parseFloat(l) : 1 }; }, h = { ...i, transform: t => Math.round((0, e.clamp)(0, 255, t)) }, c = { test: l("rgb", "red"), parse: u("red", "green", "blue"), transform: ({ red: t, green: e, blue: i, alpha: n = 1 }) => "rgba(" + h.transform(t) + ", " + h.transform(e) + ", " + h.transform(i) + ", " + r(s.transform(n)) + ")" };
    t.s(["rgba", 0, c], 623225);
    let d = { test: l("#"), parse: function (t) { let e = "", i = "", s = "", n = ""; t.length > 5 ? (e = t.substring(1, 3), i = t.substring(3, 5), s = t.substring(5, 7), n = t.substring(7, 9)) : (e = t.substring(1, 2), i = t.substring(2, 3), s = t.substring(3, 4), n = t.substring(4, 5), e += e, i += i, s += s, n += n); return { red: parseInt(e, 16), green: parseInt(i, 16), blue: parseInt(s, 16), alpha: n ? parseInt(n, 16) / 255 : 1 }; }, transform: c.transform };
    t.s(["hex", 0, d], 268676);
    let m = t => ({ test: e => "string" == typeof e && e.endsWith(t) && 1 === e.split(" ").length, parse: parseFloat, transform: e => `${e}${t}` }), p = m("deg"), f = m("%"), g = m("px"), y = m("vh"), v = m("vw"), x = { ...f, parse: t => f.parse(t) / 100, transform: t => f.transform(100 * t) };
    t.s(["degrees", 0, p, "percent", 0, f, "progressPercentage", 0, x, "px", 0, g, "vh", 0, y, "vw", 0, v], 880916);
    let T = { test: l("hsl", "hue"), parse: u("hue", "saturation", "lightness"), transform: ({ hue: t, saturation: e, lightness: i, alpha: n = 1 }) => "hsla(" + Math.round(t) + ", " + f.transform(r(e)) + ", " + f.transform(r(i)) + ", " + r(s.transform(n)) + ")" };
    t.s(["hsla", 0, T], 189919);
    let b = { test: t => c.test(t) || d.test(t) || T.test(t), parse: t => c.test(t) ? c.parse(t) : T.test(t) ? T.parse(t) : d.parse(t), transform: t => "string" == typeof t ? t : t.hasOwnProperty("red") ? c.transform(t) : T.transform(t), getAnimatableNone: t => { let e = b.parse(t); e.alpha = 0; return b.transform(e); } };
    t.s(["color", 0, b], 15030);
    let S = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, w = "number", P = "color", V = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
    function M(t) { let e = t.toString(), i = [], s = { color: [], number: [], var: [] }, n = [], r = 0, a = e.replace(V, t => (b.test(t) ? (s.color.push(r), n.push(P), i.push(b.parse(t))) : t.startsWith("var(") ? (s.var.push(r), n.push("var"), i.push(t)) : (s.number.push(r), n.push(w), i.push(parseFloat(t))), ++r, "${}")).split("${}"); return { values: i, split: a, indexes: s, types: n }; }
    function A({ split: t, types: e }) { let i = t.length; return s => { let n = ""; for (let a = 0; a < i; a++)
        if (n += t[a], undefined !== s[a]) {
            let t = e[a];
            t === w ? n += r(s[a]) : t === P ? n += b.transform(s[a]) : n += s[a];
        } return n; }; }
    t.s(["analyseComplexValue", 0, M, "complex", 0, { test: function (t) { return isNaN(t) && "string" == typeof t && (t.match(a)?.length || 0) + (t.match(S)?.length || 0) > 0; }, parse: function (t) { return M(t).values; }, createTransformer: function (t) { return A(M(t)); }, getAnimatableNone: function (t) { let e = M(t); return A(e)(e.values.map((t, i) => ((t, e) => "number" == typeof t ? e?.trim().endsWith("/") ? t : 0 : "number" == typeof t ? 0 : b.test(t) ? b.getAnimatableNone(t) : t)(t, e.split[i]))); } }], 227604);
};
