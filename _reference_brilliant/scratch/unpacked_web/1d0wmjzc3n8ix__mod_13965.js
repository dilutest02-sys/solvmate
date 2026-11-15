// Chunk: 1d0wmjzc3n8ix.js
// Module IDs: 13965
const moduleFactory = e => {
    "use strict";
    var t = e.i(594847);
    e.s(["Autoplay", 0, function (e) { let a, s, i, r, l, n, o, d, C, p, { swiper: c, extendParams: u, on: x, emit: g, params: h } = e; c.autoplay = { running: false, paused: false, timeLeft: 0 }; u({ autoplay: { enabled: false, delay: 3e3, waitForTransition: true, disableOnInteraction: false, stopOnLastSlide: false, reverseDirection: false, pauseOnMouseEnter: false } }); let m = h && h.autoplay ? h.autoplay.delay : 3e3, f = h && h.autoplay ? h.autoplay.delay : 3e3, b = new Date().getTime(); function y(e) { !c || c.destroyed || !c.wrapperEl || e.target !== c.wrapperEl || (c.wrapperEl.removeEventListener("transitionend", y), p || e.detail && e.detail.bySwiperTouchMove || M()); } let w = () => { if (c.destroyed || !c.autoplay.running)
            return; c.autoplay.paused ? r = true : r && (f = i, r = false); let e = c.autoplay.paused ? i : b + f - new Date().getTime(); c.autoplay.timeLeft = e; g("autoplayTimeLeft", e, e / m); s = requestAnimationFrame(() => { w(); }); }, v = e => { if (c.destroyed || !c.autoplay.running)
            return; cancelAnimationFrame(s); w(); let t = undefined === e ? c.params.autoplay.delay : e; m = c.params.autoplay.delay; f = c.params.autoplay.delay; let r = (() => { let e; if (e = c.virtual && c.params.virtual.enabled ? c.slides.find(e => e.classList.contains("swiper-slide-active")) : c.slides[c.activeIndex])
            return parseInt(e.getAttribute("data-swiper-autoplay"), 10); })(); if (!Number.isNaN(r) && r > 0 && undefined === e) {
            (t = r, m = r, f = r);
        } i = t; let l = c.params.speed, n = () => { if (c && !c.destroyed) {
            (c.params.autoplay.reverseDirection ? !c.isBeginning || c.params.loop || c.params.rewind ? (c.slidePrev(l, true, true), g("autoplay")) : c.params.autoplay.stopOnLastSlide || (c.slideTo(c.slides.length - 1, l, true, true), g("autoplay")) : !c.isEnd || c.params.loop || c.params.rewind ? (c.slideNext(l, true, true), g("autoplay")) : c.params.autoplay.stopOnLastSlide || (c.slideTo(0, l, true, true), g("autoplay")), c.params.cssMode && (b = new Date().getTime(), requestAnimationFrame(() => { v(); })));
        } }; t > 0 ? (clearTimeout(a), a = setTimeout(() => { n(); }, t)) : requestAnimationFrame(() => { n(); }); return t; }, V = () => { b = new Date().getTime(); c.autoplay.running = true; v(); g("autoplayStart"); }, j = () => { c.autoplay.running = false; clearTimeout(a); cancelAnimationFrame(s); g("autoplayStop"); }, L = (e, t) => { if (c.destroyed || !c.autoplay.running)
            return; clearTimeout(a); e || (C = true); let s = () => { g("autoplayPause"); c.params.autoplay.waitForTransition ? c.wrapperEl.addEventListener("transitionend", y) : M(); }; if (c.autoplay.paused = true, t) {
            if (d) {
                (i = c.params.autoplay.delay);
            }
            d = false;
            s();
            return;
        } i = (i || c.params.autoplay.delay) - (new Date().getTime() - b); c.isEnd && i < 0 && !c.params.loop || (i < 0 && (i = 0), s()); }, M = () => { c.isEnd && i < 0 && !c.params.loop || c.destroyed || !c.autoplay.running || (b = new Date().getTime(), C ? (C = false, v(i)) : v(), c.autoplay.paused = false, g("autoplayResume")); }, H = () => { if (c.destroyed || !c.autoplay.running)
            return; let e = (0, t.g)(); if ("hidden" === e.visibilityState) {
            (C = true, L(true));
        } if ("visible" === e.visibilityState) {
            M();
        } }, S = e => { "mouse" !== e.pointerType || (C = true, p = true, c.animating || c.autoplay.paused || L(true)); }, k = e => { if ("mouse" === e.pointerType) {
            (p = false, c.autoplay.paused && M());
        } }; x("init", () => { if (c.params.autoplay.enabled) {
            (c.params.autoplay.pauseOnMouseEnter && (c.el.addEventListener("pointerenter", S), c.el.addEventListener("pointerleave", k)), (0, t.g)().addEventListener("visibilitychange", H), V());
        } }); x("destroy", () => { if (c.el && "string" != typeof c.el) {
            (c.el.removeEventListener("pointerenter", S), c.el.removeEventListener("pointerleave", k));
        } (0, t.g)().removeEventListener("visibilitychange", H); if (c.autoplay.running) {
            j();
        } }); x("_freeModeStaticRelease", () => { if ((n || C)) {
            M();
        } }); x("_freeModeNoMomentumRelease", () => { c.params.autoplay.disableOnInteraction ? j() : L(true, true); }); x("beforeTransitionStart", (e, t, a) => { if (!c.destroyed && c.autoplay.running) {
            (a || !c.params.autoplay.disableOnInteraction ? L(true, true) : j());
        } }); x("sliderFirstMove", () => { if (!c.destroyed && c.autoplay.running) {
            if (c.params.autoplay.disableOnInteraction)
                return void j();
            l = true;
            n = false;
            C = false;
            o = setTimeout(() => { C = true; n = true; L(true); }, 200);
        } }); x("touchEnd", () => { if (!c.destroyed && c.autoplay.running && l) {
            if (clearTimeout(o), clearTimeout(a), c.params.autoplay.disableOnInteraction) {
                n = false;
                l = false;
                return;
            }
            if (n && c.params.cssMode) {
                M();
            }
            n = false;
            l = false;
        } }); x("slideChange", () => { if (!c.destroyed && c.autoplay.running) {
            (d = true);
        } }); Object.assign(c.autoplay, { start: V, stop: j, pause: L, resume: M }); }], 13965);
};
