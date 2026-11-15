// Chunk: 0fr06-mqas8-j.js
// Module IDs: 833851
const moduleFactory = e => {
    "use strict";
    var r = e.i(130197);
    let o = { reference: "var(--safe-area-inset-top)", variable: "--safe-area-inset-top" }, a = "--safe-area-inset-right", s = { reference: "var(--safe-area-inset-bottom)", variable: "--safe-area-inset-bottom" }, l = "--safe-area-inset-left", n = { reference: "var(--safe-area-content-inset-left)", variable: "--safe-area-content-inset-left" }, t = { reference: "var(--safe-area-content-inset-right)", variable: "--safe-area-content-inset-right" }, c = { reference: "var(--safe-area-content-inset-top)", variable: "--safe-area-content-inset-top" }, i = { bottom: 0, contentLeft: 0, contentRight: 0, contentTop: 0 }, p = null, d = new Set, g = null;
    function u() { if ("u" < typeof document)
        return i; g?.isConnected || ((g = document.createElement("div")).setAttribute("aria-hidden", "true"), g.style.cssText = `position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:${c.reference} ${t.reference} ${s.reference} ${n.reference}`, (document.body ?? document.documentElement).append(g)); let e = getComputedStyle(g), r = getComputedStyle(document.documentElement), p = (o, a) => parseFloat(e.getPropertyValue(`padding-${o}`) || r.getPropertyValue(a)) || 0; return { bottom: p("bottom", s.variable), contentLeft: p("left", l), contentRight: p("right", a), contentTop: p("top", o.variable) }; }
    function b() { return p ??= u(); }
    function y() { let e = p, r = u(); if ((null === e || e.bottom !== r.bottom || e.contentLeft !== r.contentLeft || e.contentRight !== r.contentRight || e.contentTop !== r.contentTop)) {
        (p = r, d.forEach(e => e()));
    } }
    function m(e) { d.add(e); return () => { d.delete(e); }; }
    function f() { return i; }
    window.addEventListener("resize", function () { if (0 === d.size) {
        p = null;
        return;
    } y(); });
    e.s(["clearRootSafeAreaCssVars", 0, function () { if ("u" < typeof document)
            return; let e = document.documentElement; e.style.removeProperty(o.variable); e.style.removeProperty(a); e.style.removeProperty(s.variable); e.style.removeProperty(l); y(); }, "getSafeAreaInsetsPx", 0, b, "safeAreaContentInsetLeft", 0, n, "safeAreaContentInsetRight", 0, t, "safeAreaContentInsetTop", 0, c, "safeAreaInsetBottom", 0, s, "safeAreaInsetTop", 0, o, "setRootSafeAreaCssVars", 0, function (e) { if ("u" < typeof document)
            return; let r = document.documentElement; r.style.setProperty(o.variable, e.top); r.style.setProperty(a, e.right); r.style.setProperty(s.variable, e.bottom); r.style.setProperty(l, e.left); y(); }, "useSafeAreaInsetsPx", 0, function () { return (0, r.useSyncExternalStore)(m, b, f); }]);
};
