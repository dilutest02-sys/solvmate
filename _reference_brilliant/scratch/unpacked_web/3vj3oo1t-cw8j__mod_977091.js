// Chunk: 3vj3oo1t-cw8j.js
// Module IDs: 977091
const moduleFactory = e => {
    "use strict";
    let t = ["top", "right", "bottom", "left"], r = t.reduce((e, t) => e.concat(t, t + "-start", t + "-end"), []), a = Math.min, n = Math.max, i = Math.round, l = Math.floor, s = { left: "right", right: "left", bottom: "top", top: "bottom" }, o = { start: "end", end: "start" };
    function u(e) { return e.split("-")[0]; }
    function d(e) { return e.split("-")[1]; }
    function c(e) { return "x" === e ? "y" : "x"; }
    function p(e) { return "y" === e ? "height" : "width"; }
    let m = new Set(["top", "bottom"]);
    function y(e) { return m.has(u(e)) ? "y" : "x"; }
    function f(e) { return c(y(e)); }
    function g(e) { return e.replace(/start|end/g, e => o[e]); }
    let h = ["left", "right"], v = ["right", "left"], C = ["top", "bottom"], b = ["bottom", "top"];
    function w(e) { return e.replace(/left|right|bottom|top/g, e => s[e]); }
    e.s(["clamp", 0, function (e, t, r) { return n(e, a(t, r)); }, "createCoords", 0, e => ({ x: e, y: e }), "evaluate", 0, function (e, t) { return "function" == typeof e ? e(t) : e; }, "floor", 0, l, "getAlignment", 0, d, "getAlignmentAxis", 0, f, "getAlignmentSides", 0, function (e, t, r) { if (undefined === r) {
            (r = false);
        } let a = d(e), n = f(e), i = p(n), l = "x" === n ? a === (r ? "end" : "start") ? "right" : "left" : "start" === a ? "bottom" : "top"; t.reference[i] > t.floating[i] && (l = w(l)); return [l, w(l)]; }, "getAxisLength", 0, p, "getExpandedPlacements", 0, function (e) { let t = w(e); return [g(e), t, g(t)]; }, "getOppositeAlignmentPlacement", 0, g, "getOppositeAxis", 0, c, "getOppositeAxisPlacements", 0, function (e, t, r, a) { let n = d(e), i = function (e, t, r) { switch (e) {
            case "top":
            case "bottom":
                if (r)
                    return t ? v : h;
                return t ? h : v;
            case "left":
            case "right": return t ? C : b;
            default: return [];
        } }(u(e), "start" === r, a); n && (i = i.map(e => e + "-" + n), t && (i = i.concat(i.map(g)))); return i; }, "getOppositePlacement", 0, w, "getPaddingObject", 0, function (e) { return "number" != typeof e ? { top: 0, right: 0, bottom: 0, left: 0, ...e } : { top: e, right: e, bottom: e, left: e }; }, "getSide", 0, u, "getSideAxis", 0, y, "max", 0, n, "min", 0, a, "placements", 0, r, "rectToClientRect", 0, function (e) { let { x: t, y: r, width: a, height: n } = e; return { width: a, height: n, top: r, left: t, right: t + a, bottom: r + n, x: t, y: r }; }, "round", 0, i, "sides", 0, t]);
};
