// Chunk: 1d0wmjzc3n8ix.js
// Module IDs: 951478, 234433, 274161
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806);
    var a = e.i(130197);
    var s = e.i(61739);
    var i = e.i(506583);
    var r = e.i(13965);
    var l = e.i(889721);
    var n = e.i(570976);
    var o = e.i(532898);
    e.i(862996);
    var d = e.i(743043);
    var C = e.i(270985);
    e.i(135548);
    var p = e.i(77511);
    var c = e.i(545962);
    var u = e.i(56839);
    var x = e.i(513257);
    var g = e.i(528075);
    e.i(622015);
    var h = e.i(252333);
    let m = h.css.raw({ color: "text.primary", marginX: "auto", maskImage: "linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)", overflow: "hidden", WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)", width: "120px" });
    let f = h.css.raw({ transition: "transform 300ms ease", "&[data-skip-transition]": { transition: "none" }, "&[data-skip-transition] span": { transition: "none" } });
    let b = h.css.raw({ borderRadius: "circle", display: "block", transition: "all 300ms ease" });
    let y = h.css.raw({ alignItems: "center", bg: "transparent", border: "none", cursor: "pointer", display: "flex", flexShrink: 0, height: "24px", justifyContent: "center", padding: "0", width: "24px", '&[aria-disabled="true"]': { cursor: "default" } });
    function w({ activeIndex: e, onDotClick: s, slideCount: r }) {
        let l = (0, i.useIntl)();
        let n = (0, a.useRef)(null);
        let [o, d] = (0, a.useState)(r + e);
        let [C, p] = (0, a.useState)(false);
        let c = (0, a.useRef)(e);
        (0, a.useEffect)(() => {
            let t;
            let a;
            if (c.current === e)
                return;
            let s = (a = (t = ((e - c.current) % r + r) % r) - r, Math.abs(t) <= Math.abs(a) ? t : a);
            c.current = e;
            d(e => e + s);
        }, [e, r]);
        (0, a.useEffect)(() => {
            if (!C)
                return;
            let e = requestAnimationFrame(() => { p(false); });
            return () => cancelAnimationFrame(e);
        }, [C]);
        let h = (0, a.useCallback)(t => {
            if (t.target !== n.current || "transform" !== t.propertyName)
                return;
            let a = r + e;
            if (o !== a) {
                (p(true), d(a));
            }
        }, [o, e, r]);
        let v = (0, a.useMemo)(() => Array.from({ length: 3 * r }, (e, t) => ({ dotKey: `${Math.floor(t / r)}-${t % r}`, index: t, slideIndex: t % r })), [r]);
        let V = 60 - (o + .5) * 24;
        return (0, t.jsx)(g.HStack, { styles: m, role: "group", "aria-label": l.formatMessage({ defaultMessage: "Choose slide to display", id: "Tlm38z" }), children: (0, t.jsx)(g.HStack, { ref: n, styles: f, "data-skip-transition": C || undefined, style: { transform: `translateX(${V}px)` }, onTransitionEnd: h, children: v.map(a => { let i = Math.abs(a.index - o); let { opacity: r, size: n } = 0 === i ? { opacity: 1, size: 12 } : 1 === i ? { opacity: .5, size: 8 } : 2 === i ? { opacity: .3, size: 6 } : { opacity: 0, size: 4 }; let d = i > 2; return (0, t.jsx)(u.Button, { "aria-label": l.formatMessage({ defaultMessage: "Go to slide {index}", id: "yIqbQ1" }, { index: a.slideIndex + 1 }), "aria-disabled": a.slideIndex === e || undefined, "aria-hidden": d || undefined, onClick: () => s(a.slideIndex), styles: y, tabIndex: d ? -1 : 0, children: (0, t.jsx)(x.Span, { "aria-hidden": true, styles: b, style: { backgroundColor: "currentColor", height: n, opacity: r, width: n } }) }, a.dotKey); }) }) });
    }
    e.s(["DotIndicator", 0, w], 234433);
    var v = e.i(9627);
    var V = e.i(198833);
    var j = e.i(463866);
    var L = e.i(882237);
    var M = e.i(388970);
    let H = h.css.raw({ bg: "bg.oat", borderRadius: "[17px]", display: "flex", flexShrink: 0, height: { base: "full", "2xl": "386px" }, paddingBottom: { base: "6", "2xl": "9" }, paddingTop: { base: "6", "2xl": "6" }, paddingX: { base: "6", "2xl": "10" }, userSelect: "none", width: { base: "248px", "2xl": "314px" } });
    let S = h.css.raw({ display: "flex", flexDirection: "column", gap: { base: "12", "2xl": "[38px]" }, justifyContent: "space-between", width: "full" });
    let k = h.css.raw({ display: "flex", flexDirection: "column", paddingRight: { "2xl": "4" }, paddingTop: { "2xl": "7" }, width: "full" });
    let T = h.css.raw({ color: "text.secondary", fontFamily: "brilliant", fontSize: { base: "[15px]", md: "[17px]", "2xl": "[20px]" }, fontWeight: 400, lineHeight: "[1.38]" });
    let I = h.css.raw({ alignItems: "flex-end", display: "flex", gap: { base: "4", "2xl": "6" }, justifyContent: { base: "space-between" }, paddingRight: { base: "4", "2xl": "0" }, width: "full" });
    let B = h.css.raw({ borderRadius: "full", boxShadow: "elevation.base", flexShrink: 0, height: { base: "72px", "2xl": "92px" }, objectFit: "cover", pointerEvents: "none", width: { base: "72px", "2xl": "92px" } });
    let Z = h.css.raw({ alignItems: "flex-end", display: "flex", flexDirection: "column", gap: "1", paddingBottom: "1" });
    let E = h.css.raw({ color: "text.primary", fontFamily: "brilliant", fontSize: { base: "[20px]", "2xl": "[24px]" }, fontWeight: { base: 700, "2xl": 500 }, lineHeight: { base: "[25px]", "2xl": "[30px]" }, textAlign: "right" });
    let P = h.css.raw({ color: "text.tertiary", textAlign: "right", textStyle: "body.sm" });
    let F = (0, a.createContext)(false);
    e.s(["InactiveTestimonialsContext", 0, F, "TestimonialCard", 0, function ({ attribution: e, children: s, name: i, photo: r, styles: l }) { let n = (0, a.useContext)(F); let { props: o } = (0, v.getImageProps)({ alt: i, height: 100, loading: n ? "lazy" : "eager", src: r, width: 100 }); return (0, t.jsx)(p.Box, { styles: h.css.raw(H, l), children: (0, t.jsxs)(M.VStack, { styles: S, children: [(0, t.jsx)(p.Box, { styles: k, children: (0, t.jsx)(j.P, { styles: T, children: s }) }), (0, t.jsxs)(L.Flex, { styles: I, children: [(0, t.jsx)(V.Img, { ...o, styles: B }), (0, t.jsxs)(M.VStack, { styles: Z, children: [(0, t.jsx)(j.P, { styles: E, children: i }), (0, t.jsx)(j.P, { styles: P, children: e })] })] })] }) }); }], 274161);
    let A = h.css.raw({ alignItems: "center", bg: "bg.primary", display: "flex", flexDirection: "column", gap: { base: "12", "2xl": "24" }, paddingBottom: { base: "20", lg: "20", "2xl": "[72px]" }, paddingTop: { base: "20", lg: "16", "2xl": "16" }, position: "relative", width: "full" });
    let D = h.css.raw({ color: "text.primary", paddingX: { base: "5", "2xl": "0" }, textAlign: "center", textStyle: { base: "display.2xl", "2xl": "display.4xl" } });
    let N = h.css.raw({ marginX: "auto", maxWidth: "1440px", overflow: "hidden", position: "relative", width: "full" });
    let W = (0, h.css)({ "& .swiper-slide": { height: "auto", width: "fit" }, "& .swiper-wrapper": { alignItems: "stretch" } });
    let O = h.css.raw({ height: "full", pointerEvents: "none", position: "absolute", top: "0", zIndex: "docked" });
    let R = h.css.raw({ backgroundGradient: "to-r", gradientFrom: "bg.primary", gradientTo: "transparent", left: "0", width: { base: "40px", lg: "48px", "2xl": "1/5" } });
    let X = h.css.raw({ backgroundGradient: "to-l", gradientFrom: "bg.primary", gradientTo: "transparent", right: "0", width: { base: "40px", lg: "48px", "2xl": "1/5" } });
    e.s(["TestimonialsSection", 0, function ({ autoplayDelay: e = 6e3, children: u, heading: x, inactive: g = false }) {
            let m = (0, a.useMemo)(() => a.default.Children.toArray(u).map((e, t) => ({ content: e, index: t, key: String(a.default.isValidElement(e) && e.key || t) })), [u]);
            let f = m.length;
            let b = g ? 1 : 3;
            let y = (0, i.useIntl)();
            let v = (0, a.useRef)(null);
            let [V, j] = (0, a.useState)(0);
            let L = (0, a.useCallback)(e => { j(e.activeIndex % f); }, [f]);
            let M = (0, a.useCallback)(e => {
                if (g)
                    return;
                let t = e.activeIndex;
                t < f ? (e.slideTo(t + f, 0, false), e.autoplay?.start()) : t >= 2 * f && (e.slideTo(t - f, 0, false), e.autoplay?.start());
            }, [g, f]);
            let H = (0, a.useCallback)(e => {
                let t = v.current;
                if (!t)
                    return;
                let a = t.activeIndex;
                let s = Array.from({ length: b }, (t, a) => e + f * a).reduce((e, t) => Math.abs(t - a) < Math.abs(e - a) ? t : e);
                t.slideTo(s);
            }, [b, f]);
            return (0, t.jsxs)(C.Section, { "data-slot": "lohp-testimonials", styles: A, "aria-roledescription": "carousel", "aria-label": y.formatMessage({ defaultMessage: "Testimonials", id: "X7+QFF" }), children: [(0, t.jsx)(d.Heading, { as: "h2", styles: D, children: x ?? (0, t.jsx)(s.FormattedMessage, { defaultMessage: "Students, parents, and {br}teachers love us", id: "OIa2V9", values: { br: (0, t.jsx)("br", { className: (0, h.css)({ display: { base: "none", md: "inline", lg: "none" } }) }) } }) }), (0, t.jsxs)(p.Box, { styles: N, children: [(0, t.jsx)(o.Swiper, { modules: [r.Autoplay, l.Keyboard, n.Mousewheel], slidesPerView: "auto", centeredSlides: true, initialSlide: g ? 0 : f, spaceBetween: 14, grabCursor: true, autoplay: !g && { delay: e, disableOnInteraction: false }, keyboard: { enabled: true, onlyInViewport: true, pageUpDown: false }, mousewheel: { forceToAxis: true }, onSwiper: e => { v.current = e; }, onSlideChange: L, onSlideChangeTransitionEnd: M, breakpoints: { 1280: { spaceBetween: 20 } }, className: W, children: Array.from({ length: b }, (e, a) => m.map(e => (0, t.jsx)(o.SwiperSlide, { children: (0, t.jsx)(p.Box, { role: "group", styles: h.css.raw({ height: "full" }), "aria-roledescription": y.formatMessage({ defaultMessage: "slide", id: "fIg106" }), "aria-label": y.formatMessage({ defaultMessage: "{current} of {total}", id: "stJYEY" }, { current: e.index + 1, total: f }), children: (0, t.jsx)(F.Provider, { value: g, children: e.content }) }) }, `copy${a}-${e.key}`))) }), (0, t.jsx)(p.Box, { "aria-hidden": true, styles: h.css.raw(O, R) }), (0, t.jsx)(p.Box, { "aria-hidden": true, styles: h.css.raw(O, X) })] }), (0, t.jsx)(w, { activeIndex: V, onDotClick: H, slideCount: f }), (0, t.jsx)(c.VisuallyHidden, { "aria-live": "polite", "aria-atomic": true, children: (0, t.jsx)(s.FormattedMessage, { defaultMessage: "Showing testimonial {current} of {total}", id: "q05UBO", values: { current: V + 1, total: f } }) })] });
        }], 951478);
};
