// Chunk: 1d0wmjzc3n8ix.js
// Module IDs: 570976
const moduleFactory = e => {
    "use strict";
    var t = e.i(594847), a = e.i(545517);
    e.s(["Mousewheel", 0, function (e) { let s, i, { swiper: r, extendParams: l, on: n, emit: o } = e, d = (0, t.a)(); l({ mousewheel: { enabled: false, releaseOnEdges: false, invert: false, forceToAxis: false, sensitivity: 1, eventsTarget: "container", thresholdDelta: null, thresholdTime: null, noMousewheelClass: "swiper-no-mousewheel" } }); r.mousewheel = { enabled: false }; let C = (0, a.f)(), p = []; function c() { if (r.enabled) {
            (r.mouseEntered = true);
        } } function u() { if (r.enabled) {
            (r.mouseEntered = false);
        } } function x(e) { return !(r.params.mousewheel.thresholdDelta && e.delta < r.params.mousewheel.thresholdDelta || r.params.mousewheel.thresholdTime && (0, a.f)() - C < r.params.mousewheel.thresholdTime) && (!!(e.delta >= 6 && (0, a.f)() - C < 60) || (e.direction < 0 ? r.isEnd && !r.params.loop || r.animating || (r.slideNext(), o("scroll", e.raw)) : r.isBeginning && !r.params.loop || r.animating || (r.slidePrev(), o("scroll", e.raw)), C = new d.Date().getTime(), false)); } function g(e) { var t; let l, n, d, C, c = e; if (!r.enabled || e.target.closest(`.${r.params.mousewheel.noMousewheelClass}`))
            return; let u = r.params.mousewheel; if (r.params.cssMode) {
            c.preventDefault();
        } let g = r.el; if ("container" !== r.params.mousewheel.eventsTarget) {
            (g = document.querySelector(r.params.mousewheel.eventsTarget));
        } let h = g && g.contains(c.target); if (!r.mouseEntered && !h && !u.releaseOnEdges)
            return true; if (c.originalEvent) {
            (c = c.originalEvent);
        } let m = 0, f = r.rtlTranslate ? -1 : 1, b = (l = 0, n = 0, d = 0, C = 0, "detail" in (t = c) && (n = t.detail), "wheelDelta" in t && (n = -t.wheelDelta / 120), "wheelDeltaY" in t && (n = -t.wheelDeltaY / 120), "wheelDeltaX" in t && (l = -t.wheelDeltaX / 120), "axis" in t && t.axis === t.HORIZONTAL_AXIS && (l = n, n = 0), d = 10 * l, C = 10 * n, "deltaY" in t && (C = t.deltaY), "deltaX" in t && (d = t.deltaX), t.shiftKey && !d && (d = C, C = 0), (d || C) && t.deltaMode && (1 === t.deltaMode ? (d *= 40, C *= 40) : (d *= 800, C *= 800)), d && !l && (l = d < 1 ? -1 : 1), C && !n && (n = C < 1 ? -1 : 1), { spinX: l, spinY: n, pixelX: d, pixelY: C }); if (u.forceToAxis)
            if (r.isHorizontal())
                if (!(Math.abs(b.pixelX) > Math.abs(b.pixelY)))
                    return true;
                else
                    m = -b.pixelX * f;
            else {
                if (!(Math.abs(b.pixelY) > Math.abs(b.pixelX)))
                    return true;
                m = -b.pixelY;
            }
        else
            m = Math.abs(b.pixelX) > Math.abs(b.pixelY) ? -b.pixelX * f : -b.pixelY; if (0 === m)
            return true; if (u.invert) {
            (m = -m);
        } let y = r.getTranslate() + m * u.sensitivity; if (y >= r.minTranslate() && (y = r.minTranslate()), y <= r.maxTranslate() && (y = r.maxTranslate()), (r.params.loop || y !== r.minTranslate() && y !== r.maxTranslate()) && r.params.nested && c.stopPropagation(), r.params.freeMode && r.params.freeMode.enabled) {
            let e = { time: (0, a.f)(), delta: Math.abs(m), direction: Math.sign(m) }, t = i && e.time < i.time + 500 && e.delta <= i.delta && e.direction === i.direction;
            if (!t) {
                i = undefined;
                let l = r.getTranslate() + m * u.sensitivity, n = r.isBeginning, d = r.isEnd;
                if (l >= r.minTranslate() && (l = r.minTranslate()), l <= r.maxTranslate() && (l = r.maxTranslate()), r.setTransition(0), r.setTranslate(l), r.updateProgress(), r.updateActiveIndex(), r.updateSlidesClasses(), (!n && r.isBeginning || !d && r.isEnd) && r.updateSlidesClasses(), r.params.loop && r.loopFix({ direction: e.direction < 0 ? "next" : "prev", byMousewheel: true }), r.params.freeMode.sticky) {
                    clearTimeout(s);
                    s = undefined;
                    if (p.length >= 15) {
                        p.shift();
                    }
                    let t = p.length ? p[p.length - 1] : undefined, l = p[0];
                    if (p.push(e), t && (e.delta > t.delta || e.direction !== t.direction))
                        p.splice(0);
                    else if (p.length >= 15 && e.time - l.time < 500 && l.delta - e.delta >= 1 && e.delta <= 6) {
                        let t = m > 0 ? .8 : .2;
                        i = e;
                        p.splice(0);
                        s = (0, a.n)(() => { if (!r.destroyed && r.params) {
                            r.slideToClosest(r.params.speed, true, undefined, t);
                        } }, 0);
                    }
                    s || (s = (0, a.n)(() => { r.destroyed || !r.params || (i = e, p.splice(0), r.slideToClosest(r.params.speed, true, undefined, .5)); }, 500));
                }
                if (t || o("scroll", c), r.params.autoplay && r.params.autoplay.disableOnInteraction && r.autoplay.stop(), u.releaseOnEdges && (l === r.minTranslate() || l === r.maxTranslate()))
                    return true;
            }
        }
        else {
            let t = { time: (0, a.f)(), delta: Math.abs(m), direction: Math.sign(m), raw: e };
            if (p.length >= 2) {
                p.shift();
            }
            let s = p.length ? p[p.length - 1] : undefined;
            if (p.push(t), s ? (t.direction !== s.direction || t.delta > s.delta || t.time > s.time + 150) && x(t) : x(t), function (e) { let t = r.params.mousewheel; if (e.direction < 0) {
                if (r.isEnd && !r.params.loop && t.releaseOnEdges)
                    return true;
            }
            else if (r.isBeginning && !r.params.loop && t.releaseOnEdges)
                return true; return false; }(t))
                return true;
        } c.preventDefault ? c.preventDefault() : c.returnValue = false; return false; } function h(e) { let t = r.el; if ("container" !== r.params.mousewheel.eventsTarget) {
            (t = document.querySelector(r.params.mousewheel.eventsTarget));
        } t[e]("mouseenter", c); t[e]("mouseleave", u); t[e]("wheel", g); } function m() { return r.params.cssMode ? (r.wrapperEl.removeEventListener("wheel", g), true) : !r.mousewheel.enabled && (h("addEventListener"), r.mousewheel.enabled = true, true); } function f() { return r.params.cssMode ? (r.wrapperEl.addEventListener(event, g), true) : !!r.mousewheel.enabled && (h("removeEventListener"), r.mousewheel.enabled = false, true); } n("init", () => { if (!r.params.mousewheel.enabled && r.params.cssMode) {
            f();
        } if (r.params.mousewheel.enabled) {
            m();
        } }); n("destroy", () => { if (r.params.cssMode) {
            m();
        } if (r.mousewheel.enabled) {
            f();
        } }); Object.assign(r.mousewheel, { enable: m, disable: f }); }], 570976);
};
