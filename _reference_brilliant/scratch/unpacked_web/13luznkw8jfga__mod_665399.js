// Chunk: 13luznkw8jfga.js
// Module IDs: 665399
const moduleFactory = e => {
    "use strict";
    function t() { return "u" > typeof window; }
    function n(e) { return i(e) ? (e.nodeName || "").toLowerCase() : "#document"; }
    function r(e) { var t; return (null == e || null == (t = e.ownerDocument) ? undefined : t.defaultView) || window; }
    function o(e) { var t; return null == (t = (i(e) ? e.ownerDocument : e.document) || window.document) ? undefined : t.documentElement; }
    function i(e) { return !!t() && (e instanceof Node || e instanceof r(e).Node); }
    function l(e) { return !!t() && (e instanceof Element || e instanceof r(e).Element); }
    function s(e) { return !!t() && (e instanceof HTMLElement || e instanceof r(e).HTMLElement); }
    function u(e) { return !(!t() || "u" < typeof ShadowRoot) && (e instanceof ShadowRoot || e instanceof r(e).ShadowRoot); }
    let a = new Set(["inline", "contents"]);
    function c(e) { let { overflow: t, overflowX: n, overflowY: r, display: o } = w(e); return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && !a.has(o); }
    let f = new Set(["table", "td", "th"]), d = [":popover-open", ":modal"];
    function p(e) { return d.some(t => { try {
        return e.matches(t);
    }
    catch (e) {
        return false;
    } }); }
    let g = ["transform", "translate", "scale", "rotate", "perspective"], m = ["transform", "translate", "scale", "rotate", "perspective", "filter"], v = ["paint", "layout", "strict", "content"];
    function b(e) { let t = h(), n = l(e) ? w(e) : e; return g.some(e => !!n[e] && "none" !== n[e]) || !!n.containerType && "normal" !== n.containerType || !t && !!n.backdropFilter && "none" !== n.backdropFilter || !t && !!n.filter && "none" !== n.filter || m.some(e => (n.willChange || "").includes(e)) || v.some(e => (n.contain || "").includes(e)); }
    function h() { return !("u" < typeof CSS) && !!CSS.supports && CSS.supports("-webkit-backdrop-filter", "none"); }
    let E = new Set(["html", "body", "#document"]);
    function y(e) { return E.has(n(e)); }
    function w(e) { return r(e).getComputedStyle(e); }
    function R(e) { if ("html" === n(e))
        return e; let t = e.assignedSlot || e.parentNode || u(e) && e.host || o(e); return u(t) ? t.host : t; }
    function T(e) { return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null; }
    e.s(["getComputedStyle", 0, w, "getContainingBlock", 0, function (e) { let t = R(e); for (; s(t) && !y(t);) {
            if (b(t))
                return t;
            if (p(t))
                break;
            t = R(t);
        } return null; }, "getDocumentElement", 0, o, "getFrameElement", 0, T, "getNodeName", 0, n, "getNodeScroll", 0, function (e) { return l(e) ? { scrollLeft: e.scrollLeft, scrollTop: e.scrollTop } : { scrollLeft: e.scrollX, scrollTop: e.scrollY }; }, "getOverflowAncestors", 0, function e(t, n, o) { var i; if (undefined === n) {
            (n = []);
        } if (undefined === o) {
            (o = true);
        } let l = function e(t) { let n = R(t); return y(n) ? t.ownerDocument ? t.ownerDocument.body : t.body : s(n) && c(n) ? n : e(n); }(t), u = l === (null == (i = t.ownerDocument) ? undefined : i.body), a = r(l); if (u) {
            let t = T(a);
            return n.concat(a, a.visualViewport || [], c(l) ? l : [], t && o ? e(t) : []);
        } return n.concat(l, e(l, [], o)); }, "getParentNode", 0, R, "getWindow", 0, r, "isContainingBlock", 0, b, "isElement", 0, l, "isHTMLElement", 0, s, "isLastTraversableNode", 0, y, "isNode", 0, i, "isOverflowElement", 0, c, "isShadowRoot", 0, u, "isTableElement", 0, function (e) { return f.has(n(e)); }, "isTopLayer", 0, p, "isWebKit", 0, h]);
};
