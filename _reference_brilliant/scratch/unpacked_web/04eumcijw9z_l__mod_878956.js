// Chunk: 04eumcijw9z_l.js
// Module IDs: 878956
const moduleFactory = e => {
    "use strict";
    var t = e.i(353644), n = e.i(327123), r = e.i(338124);
    let i = () => ({ getShadowRoot: true, displayCheck: "function" == typeof ResizeObserver && ResizeObserver.toString().includes("[native code]") ? "full" : "none" });
    function s(e, s) { let o = (0, t.tabbable)(e, i()), a = o.length; if (0 === a)
        return; let u = (0, r.activeElement)((0, n.ownerDocument)(e)), l = o.indexOf(u); return o[-1 === l ? 1 === s ? 0 : a - 1 : l + s]; }
    function o(e, r) { if (!e)
        return null; let s = (0, t.tabbable)((0, n.ownerDocument)(e).body, i()), o = s.length; if (0 === o)
        return null; let a = s.indexOf(e); return -1 === a ? null : s[(a + r + o) % o]; }
    e.s(["disableFocusInside", 0, function (e) { (0, t.tabbable)(e, i()).forEach(e => { e.dataset.tabindex = e.getAttribute("tabindex") || ""; e.setAttribute("tabindex", "-1"); }); }, "enableFocusInside", 0, function (e) { e.querySelectorAll("[data-tabindex]").forEach(e => { let t = e.dataset.tabindex; delete e.dataset.tabindex; t ? e.setAttribute("tabindex", t) : e.removeAttribute("tabindex"); }); }, "getNextTabbable", 0, function (e) { return s((0, n.ownerDocument)(e).body, 1) || e; }, "getPreviousTabbable", 0, function (e) { return s((0, n.ownerDocument)(e).body, -1) || e; }, "getTabbableAfterElement", 0, function (e) { return o(e, 1); }, "getTabbableBeforeElement", 0, function (e) { return o(e, -1); }, "getTabbableOptions", 0, i, "isOutsideEvent", 0, function (e, t) { let n = t || e.currentTarget, i = e.relatedTarget; return !i || !(0, r.contains)(n, i); }]);
};
