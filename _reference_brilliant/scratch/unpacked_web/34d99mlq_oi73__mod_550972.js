// Chunk: 34d99mlq_oi73.js
// Module IDs: 550972
const moduleFactory = e => {
    "use strict";
    var t = e.i(977091), i = e.i(201735), r = e.i(771704);
    function n(e, t, i) { return Math.floor(e / t) !== i; }
    function u(e, t) { return t < 0 || t >= e.current.length; }
    function l(e, { startingIndex: t = -1, decrement: i = false, disabledIndices: r, amount: n = 1 } = {}) { let u = t; do
        u += i ? -n : n;
    while (u >= 0 && u <= e.current.length - 1 && a(e, u, r)); return u; }
    function a(e, t, i) { if ("function" == typeof i)
        return i(t); if (i)
        return i.includes(t); let r = e.current[t]; return !!r && (r.hasAttribute("disabled") || "true" === r.getAttribute("aria-disabled")); }
    e.s(["createGridCellMap", 0, function (e, t, i) { let r = [], n = 0; e.forEach(({ width: e, height: u }, l) => { let a = false; for (i && (n = 0); !a;) {
            let i = [];
            for (let r = 0; r < e; r += 1)
                for (let e = 0; e < u; e += 1)
                    i.push(n + r + e * t);
            n % t + e <= t && i.every(e => null == r[e]) ? (i.forEach(e => { r[e] = l; }), a = true) : n += 1;
        } }); return [...r]; }, "findNonDisabledListIndex", 0, l, "getGridCellIndexOfCorner", 0, function (e, t, i, r, n) { if (-1 === e)
            return -1; let u = i.indexOf(e), l = t[e]; switch (n) {
            case "tl": return u;
            case "tr":
                if (!l)
                    return u;
                return u + l.width - 1;
            case "bl":
                if (!l)
                    return u;
                return u + (l.height - 1) * r;
            case "br": return i.lastIndexOf(e);
            default: return -1;
        } }, "getGridCellIndices", 0, function (e, t) { return t.flatMap((t, i) => e.includes(t) ? [i] : []); }, "getGridNavigatedIndex", 0, function (e, { event: s, orientation: o, loopFocus: d, rtl: c, cols: f, disabledIndices: v, minIndex: h, maxIndex: b, prevIndex: p, stopEvent: C = false }) { let g = p, I = [], R = {}, m = false; {
            let t = null, i = -1;
            e.current.forEach((e, r) => { if (null == e)
                return; let n = e.closest('[role="row"]'); if (n) {
                (m = true);
            } if ((n !== t || -1 === i)) {
                (t = n, I[i += 1] = []);
            } I[i].push(r); R[r] = i; });
        } let O = m && I.length > 0 && I.some(e => e.length !== f); function E(t) { if (!O || -1 === p)
            return; let i = R[p]; if (null == i)
            return; let r = I[i].indexOf(p), n = "up" === t ? i - 1 : i + 1; if (d) {
            (n < 0 ? n = I.length - 1 : n >= I.length && (n = 0));
        } let u = new Set; for (; n >= 0 && n < I.length && !u.has(n);) {
            u.add(n);
            let i = I[n];
            if (0 === i.length) {
                n = "up" === t ? n - 1 : n + 1;
                continue;
            }
            let l = Math.min(r, i.length - 1);
            for (let t = l; t >= 0; t -= 1) {
                let r = i[t];
                if (!a(e, r, v))
                    return r;
            }
            n = "up" === t ? n - 1 : n + 1;
            if (d) {
                (n < 0 ? n = I.length - 1 : n >= I.length && (n = 0));
            }
        } } if (s.key === r.ARROW_UP) {
            let t = E("up");
            if (undefined !== t)
                C && (0, i.stopEvent)(s), g = t;
            else {
                if (C && (0, i.stopEvent)(s), -1 === p)
                    g = b;
                else if (g = l(e, { startingIndex: g, amount: f, decrement: true, disabledIndices: v }), d && (p - f < h || g < 0)) {
                    let e = p % f, t = b % f, i = b - (t - e);
                    g = t === e ? b : t > e ? i : i - f;
                }
                if (u(e, g)) {
                    (g = p);
                }
            }
        } if (s.key === r.ARROW_DOWN) {
            let t = E("down");
            undefined !== t ? (C && (0, i.stopEvent)(s), g = t) : (C && (0, i.stopEvent)(s), -1 === p ? g = h : (g = l(e, { startingIndex: p, amount: f, disabledIndices: v }), d && p + f > b && (g = l(e, { startingIndex: p % f - f, amount: f, disabledIndices: v }))), u(e, g) && (g = p));
        } if ("both" === o) {
            let a = (0, t.floor)(p / f);
            if (s.key === (c ? r.ARROW_LEFT : r.ARROW_RIGHT)) {
                (C && (0, i.stopEvent)(s), p % f != f - 1 ? (g = l(e, { startingIndex: p, disabledIndices: v }), d && n(g, f, a) && (g = l(e, { startingIndex: p - p % f - 1, disabledIndices: v }))) : d && (g = l(e, { startingIndex: p - p % f - 1, disabledIndices: v })), n(g, f, a) && (g = p));
            }
            if (s.key === (c ? r.ARROW_RIGHT : r.ARROW_LEFT)) {
                (C && (0, i.stopEvent)(s), p % f != 0 ? (g = l(e, { startingIndex: p, decrement: true, disabledIndices: v }), d && n(g, f, a) && (g = l(e, { startingIndex: p + (f - p % f), decrement: true, disabledIndices: v }))) : d && (g = l(e, { startingIndex: p + (f - p % f), decrement: true, disabledIndices: v })), n(g, f, a) && (g = p));
            }
            let o = (0, t.floor)(b / f) === a;
            if (u(e, g)) {
                (g = d && o ? s.key === (c ? r.ARROW_RIGHT : r.ARROW_LEFT) ? b : l(e, { startingIndex: p - p % f - 1, disabledIndices: v }) : p);
            }
        } return g; }, "getMaxListIndex", 0, function (e, t) { return l(e, { decrement: true, startingIndex: e.current.length, disabledIndices: t }); }, "getMinListIndex", 0, function (e, t) { return l(e, { disabledIndices: t }); }, "isIndexOutOfListBounds", 0, u, "isListIndexDisabled", 0, a]);
};
