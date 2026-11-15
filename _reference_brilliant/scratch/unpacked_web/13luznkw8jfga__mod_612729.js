// Chunk: 13luznkw8jfga.js
// Module IDs: 612729
const moduleFactory = e => {
    "use strict";
    var t = e.i(665399), n = e.i(497894), r = e.i(327123), o = e.i(618278), i = e.i(779476), l = e.i(590065), s = e.i(269925), u = e.i(387592);
    let a = {}, c = {}, f = "";
    class d {
        lockCount = 0;
        restore = null;
        timeoutLock = l.Timeout.create();
        timeoutUnlock = l.Timeout.create();
        acquire(e) { this.lockCount += 1; 1 === this.lockCount && null === this.restore && this.timeoutLock.start(0, () => this.lock(e)); return this.release; }
        release = () => { this.lockCount -= 1; if (0 === this.lockCount && this.restore) {
            this.timeoutUnlock.start(0, this.unlock);
        } };
        unlock = () => { if (0 === this.lockCount && this.restore) {
            (this.restore?.(), this.restore = null);
        } };
        lock(e) { let i, l, d, p, g; if (0 === this.lockCount || null !== this.restore)
            return; let m = (0, r.ownerDocument)(e).documentElement, v = (0, o.ownerWindow)(m).getComputedStyle(m).overflowY; if ("hidden" === v || "clip" === v) {
            this.restore = u.NOOP;
            return;
        } let b = n.isIOS || !function (e) { if ("u" < typeof document)
            return false; let t = (0, r.ownerDocument)(e); return (0, o.ownerWindow)(t).innerWidth - t.documentElement.clientWidth > 0; }(e); this.restore = b ? (l = (i = (0, r.ownerDocument)(e)).documentElement, d = i.body, g = { overflowY: (p = (0, t.isOverflowElement)(l) ? l : d).style.overflowY, overflowX: p.style.overflowX }, Object.assign(p.style, { overflowY: "hidden", overflowX: "hidden" }), () => { Object.assign(p.style, g); }) : function (e) { let i = (0, r.ownerDocument)(e), l = i.documentElement, u = i.body, d = (0, o.ownerWindow)(l), p = 0, g = 0, m = false, v = s.AnimationFrame.create(); if (n.isWebKit && (d.visualViewport?.scale ?? 1) !== 1)
            return () => { }; function b() { let n = d.getComputedStyle(l), o = d.getComputedStyle(u), i = (n.scrollbarGutter || "").includes("both-edges") ? "stable both-edges" : "stable"; p = l.scrollTop; g = l.scrollLeft; a = { scrollbarGutter: l.style.scrollbarGutter, overflowY: l.style.overflowY, overflowX: l.style.overflowX }; f = l.style.scrollBehavior; c = { position: u.style.position, height: u.style.height, width: u.style.width, boxSizing: u.style.boxSizing, overflowY: u.style.overflowY, overflowX: u.style.overflowX, scrollBehavior: u.style.scrollBehavior }; let s = l.scrollHeight > l.clientHeight, v = l.scrollWidth > l.clientWidth, b = "scroll" === n.overflowY || "scroll" === o.overflowY, h = "scroll" === n.overflowX || "scroll" === o.overflowX, E = Math.max(0, d.innerWidth - u.clientWidth), y = Math.max(0, d.innerHeight - u.clientHeight), w = parseFloat(o.marginTop) + parseFloat(o.marginBottom), R = parseFloat(o.marginLeft) + parseFloat(o.marginRight), T = (0, t.isOverflowElement)(l) ? l : u; if (m = function (e) { if (!("u" > typeof CSS && CSS.supports && CSS.supports("scrollbar-gutter", "stable")) || "u" < typeof document)
            return false; let n = (0, r.ownerDocument)(e), o = n.documentElement, i = n.body, l = (0, t.isOverflowElement)(o) ? o : i, s = l.style.overflowY, u = o.style.scrollbarGutter; o.style.scrollbarGutter = "stable"; l.style.overflowY = "scroll"; let a = l.offsetWidth; l.style.overflowY = "hidden"; let c = l.offsetWidth; l.style.overflowY = s; o.style.scrollbarGutter = u; return a === c; }(e)) {
            l.style.scrollbarGutter = i;
            T.style.overflowY = "hidden";
            T.style.overflowX = "hidden";
            return;
        } Object.assign(l.style, { scrollbarGutter: i, overflowY: "hidden", overflowX: "hidden" }); if ((s || b)) {
            (l.style.overflowY = "scroll");
        } if ((v || h)) {
            (l.style.overflowX = "scroll");
        } Object.assign(u.style, { position: "relative", height: w || y ? `calc(100dvh - ${w + y}px)` : "100dvh", width: R || E ? `calc(100vw - ${R + E}px)` : "100vw", boxSizing: "border-box", overflow: "hidden", scrollBehavior: "unset" }); u.scrollTop = p; u.scrollLeft = g; l.setAttribute("data-base-ui-scroll-locked", ""); l.style.scrollBehavior = "unset"; } function h() { Object.assign(l.style, a); Object.assign(u.style, c); m || (l.scrollTop = p, l.scrollLeft = g, l.removeAttribute("data-base-ui-scroll-locked"), l.style.scrollBehavior = f); } function E() { h(); v.request(b); } b(); d.addEventListener("resize", E); return () => { v.cancel(); h(); if ("function" == typeof d.removeEventListener) {
            d.removeEventListener("resize", E);
        } }; }(e); }
    }
    let p = new d;
    e.s(["useScrollLock", 0, function (e = true, t = null) { (0, i.useIsoLayoutEffect)(() => { if (e)
            return p.acquire(t); }, [e, t]); }]);
};
