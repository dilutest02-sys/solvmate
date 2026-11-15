// Chunk: 13luznkw8jfga.js
// Module IDs: 890554
const moduleFactory = e => {
    "use strict";
    var t = e.i(665399);
    let n = "ArrowUp", r = "ArrowDown", o = "ArrowLeft", i = "ArrowRight", l = "Home", s = new Set([o, i]), u = new Set([o, i, l, "End"]), a = new Set([n, r]), c = new Set([n, r, l, "End"]), f = new Set([...s, ...a]), d = new Set([...f, l, "End"]), p = new Set([n, r, o, i, l, "End"]), g = "Shift", m = new Set([g, "Control", "Alt", "Meta"]);
    function v(e, t, n) { let r = "left" === n ? "offsetLeft" : "offsetTop", o = 0; for (; t.offsetParent && (o += t[r], t.offsetParent !== e);)
        t = t.offsetParent; return o; }
    function b(e) { let t = getComputedStyle(e); return { scrollMarginTop: parseFloat(t.scrollMarginTop) || 0, scrollMarginRight: parseFloat(t.scrollMarginRight) || 0, scrollMarginBottom: parseFloat(t.scrollMarginBottom) || 0, scrollMarginLeft: parseFloat(t.scrollMarginLeft) || 0, scrollPaddingTop: parseFloat(t.scrollPaddingTop) || 0, scrollPaddingRight: parseFloat(t.scrollPaddingRight) || 0, scrollPaddingBottom: parseFloat(t.scrollPaddingBottom) || 0, scrollPaddingLeft: parseFloat(t.scrollPaddingLeft) || 0 }; }
    e.s(["ALL_KEYS", 0, d, "ARROW_DOWN", 0, r, "ARROW_KEYS", 0, f, "ARROW_LEFT", 0, o, "ARROW_RIGHT", 0, i, "ARROW_UP", 0, n, "COMPOSITE_KEYS", 0, p, "END", 0, "End", "HOME", 0, l, "HORIZONTAL_KEYS", 0, s, "HORIZONTAL_KEYS_WITH_EXTRA_KEYS", 0, u, "MODIFIER_KEYS", 0, m, "SHIFT", 0, g, "VERTICAL_KEYS", 0, a, "VERTICAL_KEYS_WITH_EXTRA_KEYS", 0, c, "isNativeInput", 0, function (e) { return !!((0, t.isHTMLElement)(e) && "INPUT" === e.tagName && null != e.selectionStart || (0, t.isHTMLElement)(e) && "TEXTAREA" === e.tagName); }, "scrollIntoViewIfNeeded", 0, function (e, t, n, r) { if (!e || !t || !t.scrollTo)
            return; let o = e.scrollLeft, i = e.scrollTop, l = e.clientWidth < e.scrollWidth, s = e.clientHeight < e.scrollHeight; if (l && "vertical" !== r) {
            let r = v(e, t, "left"), i = b(e), l = b(t);
            if ("ltr" === n) {
                (r + t.offsetWidth + l.scrollMarginRight > e.scrollLeft + e.clientWidth - i.scrollPaddingRight ? o = r + t.offsetWidth + l.scrollMarginRight - e.clientWidth + i.scrollPaddingRight : r - l.scrollMarginLeft < e.scrollLeft + i.scrollPaddingLeft && (o = r - l.scrollMarginLeft - i.scrollPaddingLeft));
            }
            if ("rtl" === n) {
                (r - l.scrollMarginRight < e.scrollLeft + i.scrollPaddingLeft ? o = r - l.scrollMarginLeft - i.scrollPaddingLeft : r + t.offsetWidth + l.scrollMarginRight > e.scrollLeft + e.clientWidth - i.scrollPaddingRight && (o = r + t.offsetWidth + l.scrollMarginRight - e.clientWidth + i.scrollPaddingRight));
            }
        } if (s && "horizontal" !== r) {
            let n = v(e, t, "top"), r = b(e), o = b(t);
            n - o.scrollMarginTop < e.scrollTop + r.scrollPaddingTop ? i = n - o.scrollMarginTop - r.scrollPaddingTop : n + t.offsetHeight + o.scrollMarginBottom > e.scrollTop + e.clientHeight - r.scrollPaddingBottom && (i = n + t.offsetHeight + o.scrollMarginBottom - e.clientHeight + r.scrollPaddingBottom);
        } e.scrollTo({ left: o, top: i, behavior: "auto" }); }]);
};
