// Chunk: 1d0wmjzc3n8ix.js
// Module IDs: 889721
const moduleFactory = e => {
    "use strict";
    var t = e.i(594847), a = e.i(545517);
    e.s(["Keyboard", 0, function (e) { let { swiper: s, extendParams: i, on: r, emit: l } = e, n = (0, t.g)(), o = (0, t.a)(); function d(e) { if (!s.enabled)
            return; let { rtlTranslate: t } = s, i = e; if (i.originalEvent) {
            (i = i.originalEvent);
        } let r = i.keyCode || i.charCode, d = s.params.keyboard.pageUpDown, C = d && 33 === r, p = d && 34 === r, c = 37 === r, u = 39 === r, x = 38 === r, g = 40 === r; if (!s.allowSlideNext && (s.isHorizontal() && u || s.isVertical() && g || p) || !s.allowSlidePrev && (s.isHorizontal() && c || s.isVertical() && x || C))
            return false; if (!i.shiftKey && !i.altKey && !i.ctrlKey && !i.metaKey && (!n.activeElement || !n.activeElement.isContentEditable && (!n.activeElement.nodeName || "input" !== n.activeElement.nodeName.toLowerCase() && "textarea" !== n.activeElement.nodeName.toLowerCase()))) {
            if (s.params.keyboard.onlyInViewport && (C || p || c || u || x || g)) {
                let e = false;
                if ((0, a.b)(s.el, `.${s.params.slideClass}, swiper-slide`).length > 0 && 0 === (0, a.b)(s.el, `.${s.params.slideActiveClass}`).length)
                    return;
                let i = s.el, r = i.clientWidth, l = i.clientHeight, n = o.innerWidth, d = o.innerHeight, C = (0, a.d)(i);
                if (t) {
                    (C.left -= i.scrollLeft);
                }
                let p = [[C.left, C.top], [C.left + r, C.top], [C.left, C.top + l], [C.left + r, C.top + l]];
                for (let t = 0; t < p.length; t += 1) {
                    let a = p[t];
                    if (a[0] >= 0 && a[0] <= n && a[1] >= 0 && a[1] <= d) {
                        if (0 === a[0] && 0 === a[1])
                            continue;
                        e = true;
                    }
                }
                if (!e)
                    return;
            }
            s.isHorizontal() ? ((C || p || c || u) && (i.preventDefault ? i.preventDefault() : i.returnValue = false), ((p || u) && !t || (C || c) && t) && s.slideNext(), ((C || c) && !t || (p || u) && t) && s.slidePrev()) : ((C || p || x || g) && (i.preventDefault ? i.preventDefault() : i.returnValue = false), (p || g) && s.slideNext(), (C || x) && s.slidePrev());
            l("keyPress", r);
        } } function C() { s.keyboard.enabled || (n.addEventListener("keydown", d), s.keyboard.enabled = true); } function p() { if (s.keyboard.enabled) {
            (n.removeEventListener("keydown", d), s.keyboard.enabled = false);
        } } s.keyboard = { enabled: false }; i({ keyboard: { enabled: false, onlyInViewport: true, pageUpDown: true } }); r("init", () => { if (s.params.keyboard.enabled) {
            C();
        } }); r("destroy", () => { if (s.keyboard.enabled) {
            p();
        } }); Object.assign(s.keyboard, { enable: C, disable: p }); }], 889721);
};
