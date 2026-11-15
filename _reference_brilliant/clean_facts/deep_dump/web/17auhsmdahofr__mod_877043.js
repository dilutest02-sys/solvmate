// Chunk: 17auhsmdahofr.js
// Module IDs: 877043, 950207
const moduleFactory = t => {
    "use strict";
    var e = t.i(504823);
    var i = t.i(527881);
    var s = t.i(526270);
    var n = t.i(15030);
    var r = t.i(227604);
    var a = t.i(268676);
    var o = t.i(189919);
    function l(t, e, i) { return (i < 0 && (i += 1), i > 1 && (i -= 1), i < 1 / 6) ? t + (e - t) * 6 * i : i < .5 ? e : i < 2 / 3 ? t + (e - t) * (2 / 3 - i) * 6 : t; }
    var u = t.i(623225);
    function h(t, e) { return i => i > 0 ? e : t; }
    var c = t.i(672244);
    let d = (t, e, i) => { let s = t * t; let n = i * (e * e - s) + s; return n < 0 ? 0 : Math.sqrt(n); };
    let m = [a.hex, u.rgba, o.hsla];
    function p(t) {
        let e = m.find(e => e.test(t));
        if ((0, i.warning)(!!e, `'${t}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !e)
            return false;
        let s = e.parse(t);
        e === o.hsla && (s = function ({ hue: t, saturation: e, lightness: i, alpha: s }) {
            t /= 360;
            i /= 100;
            let n = 0;
            let r = 0;
            let a = 0;
            if (e /= 100) {
                let s = i < .5 ? i * (1 + e) : i + e - i * e;
                let o = 2 * i - s;
                n = l(o, s, t + 1 / 3);
                r = l(o, s, t);
                a = l(o, s, t - 1 / 3);
            }
            else
                n = r = a = i;
            return { red: Math.round(255 * n), green: Math.round(255 * r), blue: Math.round(255 * a), alpha: s };
        }(s));
        return s;
    }
    let f = (t, e) => {
        let i = p(t);
        let s = p(e);
        if (!i || !s)
            return h(t, e);
        let n = { ...i };
        return t => (n.red = d(i.red, s.red, t), n.green = d(i.green, s.green, t), n.blue = d(i.blue, s.blue, t), n.alpha = (0, c.mixNumber)(i.alpha, s.alpha, t), u.rgba.transform(n));
    };
    let g = new Set(["none", "hidden"]);
    function y(t, e) { return i => (0, c.mixNumber)(t, e, i); }
    function v(t) { return "number" == typeof t ? y : "string" == typeof t ? (0, s.isCSSVariableToken)(t) ? h : n.color.test(t) ? f : b : Array.isArray(t) ? x : "object" == typeof t ? n.color.test(t) ? f : T : h; }
    function x(t, e) {
        let i = [...t];
        let s = i.length;
        let n = t.map((t, i) => v(t)(t, e[i]));
        return t => {
            for (let e = 0; e < s; e++)
                i[e] = n[e](t);
            return i;
        };
    }
    function T(t, e) {
        let i = { ...t, ...e };
        let s = {};
        for (let n in i)
            undefined !== t[n] && undefined !== e[n] && (s[n] = v(t[n])(t[n], e[n]));
        return t => {
            for (let e in s)
                i[e] = s[e](t);
            return i;
        };
    }
    let b = (t, s) => {
        let n = r.complex.createTransformer(s);
        let a = (0, r.analyseComplexValue)(t);
        let o = (0, r.analyseComplexValue)(s);
        if (!(a.indexes.var.length === o.indexes.var.length && a.indexes.color.length === o.indexes.color.length && a.indexes.number.length >= o.indexes.number.length))
            return (0, i.warning)(true, `Complex values '${t}' and '${s}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), h(t, s);
        if (g.has(t) && !o.values.length || g.has(s) && !a.values.length)
            return g.has(t) ? e => e <= 0 ? t : s : e => e >= 1 ? s : t;
        return (0, e.pipe)(x(function (t, e) {
            let i = [];
            let s = { color: 0, var: 0, number: 0 };
            for (let n = 0; n < e.values.length; n++) {
                let r = e.types[n];
                let a = t.indexes[r][s[r]];
                let o = t.values[a] ?? 0;
                i[n] = o;
                s[r]++;
            }
            return i;
        }(a, o), o.values), n);
    };
    t.s(["mix", 0, function (t, e, i) { return "number" == typeof t && "number" == typeof e && "number" == typeof i ? (0, c.mixNumber)(t, e, i) : v(t)(t, e); }], 877043);
    var S = t.i(539932);
    var w = t.i(831853);
    t.s(["frameloopDriver", 0, t => { let e = ({ timestamp: e }) => t(e); return { start: (t = true) => w.frame.update(e, t), stop: () => (0, w.cancelFrame)(e), now: () => w.frameData.isProcessing ? w.frameData.timestamp : S.time.now() }; }], 950207);
};
