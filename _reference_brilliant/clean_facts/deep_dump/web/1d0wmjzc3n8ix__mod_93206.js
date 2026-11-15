// Chunk: 1d0wmjzc3n8ix.js
// Module IDs: 93206
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806);
    var a = e.i(130197);
    var s = e.i(61739);
    var i = e.i(738619);
    var r = e.i(183645);
    e.i(862996);
    var l = e.i(743043);
    var n = e.i(198833);
    var o = e.i(463866);
    var d = e.i(270985);
    e.i(135548);
    var C = e.i(77511);
    var p = e.i(759995);
    e.i(622015);
    var c = e.i(252333);
    var u = e.i(733373);
    var x = e.i(180462);
    let g = "KojiEntranceVM";
    let h = { boolean: { darkMode: "darkMode" }, string: { events: "events" }, trigger: { endAnimation: "endAnimation", playAnimation: "playAnimation", reset: "reset" } };
    var m = e.i(776636);
    var f = e.i(925909);
    var b = e.i(792493);
    let y = h;
    let w = c.css.raw({ opacity: 0, position: "relative", transform: "[translateY(40px)]", transition: "[opacity 1.5s ease-out, transform 1.5s ease-out]", zIndex: "relativeFront" });
    let v = c.css.raw({ opacity: 1, position: "relative", transform: "[translateY(0)]", transition: "[opacity 1.5s ease-out, transform 1.5s ease-out]", zIndex: "relativeFront" });
    let V = { compact: c.css.raw({ paddingBottom: { base: "10", lg: "12" }, paddingTop: { base: "10", lg: "12" } }), default: c.css.raw({ paddingBottom: { base: "16", lg: "[108px]" }, paddingTop: { base: "[60px]", lg: "[80px]" } }), expanded: c.css.raw({ paddingBottom: { base: "[109px]", lg: "[184px]" }, paddingTop: { base: "[102px]", lg: "[136px]" } }) };
    let j = { compact: c.css.raw({ top: { base: "[calc(40px + 44px)]", lg: "[calc(48px + 44px)]", xl: "[calc(48px + 54px)]" } }), default: c.css.raw({ top: { base: "[calc(60px + 44px)]", lg: "[calc(80px + 44px)]", xl: "[calc(80px + 54px)]" } }), expanded: c.css.raw({ top: { base: "[calc(102px + 44px)]", lg: "[calc(136px + 44px)]", xl: "[calc(136px + 54px)]" } }) };
    function L({ spacing: e }) { return (0, t.jsx)(C.Box, { "aria-hidden": true, "data-slot": "lohp-koji-glow", styles: c.css.raw({ background: "[linear-gradient(180deg, #8CC8AA 2.59%, #DDEBC2 46.57%, #DAE1E1 100%)]", boxShadow: "[0 3.165px 3.165px 0 rgba(0, 0, 0, 0.25)]", filter: "[blur(2px)]", height: "466px", left: "[50%]", opacity: .14, position: "absolute", transform: "[translateX(-50%)]", width: { base: "88px", xl: "108px" } }, j[e]) }); }
    function M() { return (0, t.jsx)(C.Box, { "data-slot": "lohp-koji-avatar", styles: c.css.raw({ height: { base: "88px", xl: "108px" }, position: "relative", width: { base: "88px", xl: "108px" }, zIndex: "relativeFront" }), children: (0, t.jsx)(n.Img, { alt: "", src: r.default, styles: c.css.raw({ display: "block", height: "full", width: "full" }) }) }); }
    e.s(["MeetKojiSection", 0, function ({ afterHeading: e, children: r, heading: n, spacing: h = "default", subtitle: j }) {
            let { endAnimation: H, hasLoadError: S, hasTextIn: k, isPlaying: T, isReady: I, resumeAnimation: B, RiveComponent: Z, start: E } = (({ darkMode: e = false } = {}) => {
                let [t, s] = (0, a.useState)(false);
                let { rive: i, RiveComponent: r } = (0, m.useRiveObservable)({ artboard: "MAIN_KojiEntrance", autoplay: false, src: x.lohpKojiEntranceRiveHref, stateMachines: "KojiEntrance", onLoadError: () => s(true) }, { fitCanvasToArtboardHeight: true });
                let l = (0, u.useViewModel)(i, { name: g });
                let n = (0, u.useViewModelInstance)(l, { rive: i });
                let { value: o } = (0, u.useViewModelInstanceString)(y.string.events, n);
                let d = (0, b.useStableVmBoolean)(y.boolean.darkMode, n);
                let C = (0, b.useStableVmTrigger)(y.trigger.playAnimation, n);
                let p = (0, b.useStableVmTrigger)(y.trigger.endAnimation, n);
                let c = (0, b.useStableVmTrigger)(y.trigger.reset, n);
                let h = !!(n && i);
                let [w, v] = (0, a.useState)("not-ready");
                let [V, j] = (0, a.useState)(false);
                let L = (0, a.useRef)(i);
                L.current = i;
                (0, a.useEffect)(() => {
                    if (t) {
                        j(true);
                    }
                }, [t]);
                (0, a.useEffect)(() => {
                    if ("not-ready" === w && h) {
                        (d(e), v("ready"));
                    }
                }, [h, e, w, d]);
                let M = (0, a.useCallback)(() => {
                    if ("ready" !== w)
                        return;
                    let e = L.current;
                    if (e && !e.isPlaying) {
                        e.play();
                    }
                    (0, f.safeTrigger)(C);
                    v("playing");
                }, [C, w]);
                let H = (0, a.useCallback)(() => {
                    let e = L.current;
                    if (e && !e.isPlaying) {
                        e.play();
                    }
                    (0, f.safeTrigger)(C);
                }, [C]);
                let S = (0, a.useCallback)(() => (0, f.safeTrigger)(p), [p]);
                (0, a.useEffect)(() => {
                    if ("playing" === w && "textIn" === o) {
                        j(true);
                    }
                }, [w, o]);
                (0, a.useEffect)(() => {
                    if ("playing" !== w || V)
                        return;
                    let e = setTimeout(() => j(true), 5e3);
                    return () => clearTimeout(e);
                }, [w, V]);
                return { endAnimation: S, hasLoadError: t, hasTextIn: V, isPlaying: "playing" === w, isReady: "ready" === w, resumeAnimation: H, RiveComponent: r, start: M, reset: () => (0, f.safeTrigger)(c) };
            })();
            let P = (0, a.useRef)(null);
            let F = (0, a.useRef)(false);
            let A = (0, i.useIntersectionObserver)(P, { threshold: .33 });
            (0, a.useEffect)(() => {
                if (!F.current && I && A?.isIntersecting) {
                    (F.current = true, E());
                }
            }, [I, A?.isIntersecting, E]);
            let D = (0, p.useMediaCoordinator)();
            let N = (0, a.useId)();
            let W = (0, a.useRef)(false);
            (0, a.useEffect)(() => {
                if (T && D)
                    return D.register(N, { pause: H, play: B, skipBottomThreshold: true, userPausedRef: W, getContainer: () => P.current }), () => D.unregister(N);
            }, [T, D, N, B, H]);
            return (0, t.jsxs)(d.Section, { "data-slot": "lohp-meet-koji", styles: c.css.raw({ bg: "bg.primary", display: "flex", flexDirection: "column", overflow: "visible", position: "relative", width: "full" }), children: [S && (0, t.jsx)(L, { spacing: h }), (0, t.jsxs)(C.Box, { ref: P, "data-slot": "lohp-koji-entrance", styles: c.css.raw({ alignItems: "center", display: "flex", flexDirection: "column", gap: { base: "8", lg: "12" }, paddingX: { base: "7", xl: "0" }, position: "relative", width: "full" }, V[h]), children: [S ? (0, t.jsx)(M, {}) : (0, t.jsx)(C.Box, { "aria-hidden": true, "data-slot": "lohp-koji-avatar", styles: c.css.raw({ height: { base: "88px", xl: "108px" }, maxWidth: "full", overflow: "visible", position: "relative", width: { base: "280px", xl: "340px" } }), children: (0, t.jsx)(Z, {}) }), (0, t.jsxs)(C.Box, { styles: c.css.raw(k ? v : w, { alignItems: "center", display: "flex", flexDirection: "column", gap: "6" }), children: [(0, t.jsx)(l.Heading, { as: "h2", styles: c.css.raw({ color: "text.primary", textAlign: "center", textStyle: { base: "display.3xl", md: "display.4xl", xl: "display.5xl" } }), children: n ?? (0, t.jsx)(s.FormattedMessage, { defaultMessage: "Meet Koji, {smBr}your {mdBr}personal {smBr}tutor", id: "AAICSC", values: { mdBr: (0, t.jsx)("br", { className: (0, c.css)({ display: { base: "none", md: "block", lg: "none" } }) }), smBr: (0, t.jsx)("br", { className: (0, c.css)({ display: { md: "none" } }) }) } }) }), j && (0, t.jsx)(o.P, { styles: c.css.raw({ color: "text.secondary", fontSize: { base: "[16px]", xl: "[18px]" }, letterSpacing: "[-0.18px]", lineHeight: "1.5", maxWidth: "621px", textAlign: "center" }), children: j })] }), e && (0, t.jsx)(C.Box, { "data-slot": "lohp-koji-after-heading", styles: c.css.raw({ alignItems: "center", display: "flex", flexDirection: "column", marginTop: { base: "2", lg: "3" }, position: "relative", width: "full", zIndex: "relativeFront" }), children: e })] }), r] });
        }], 93206);
};
