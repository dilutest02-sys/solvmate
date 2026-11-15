// Chunk: 1tjm4gvguwv29.js
// Module IDs: 702284, 560123, 402042, 220963, 577662
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806);
    var a = e.i(130197);
    var s = e.i(891668);
    var i = e.i(119520);
    var l = e.i(108083);
    var r = e.i(506583);
    e.i(135548);
    var n = e.i(882237);
    var o = e.i(750447);
    var d = e.i(61739);
    var c = e.i(14196);
    var u = e.i(183867);
    var p = e.i(738619);
    var m = e.i(652433);
    var x = e.i(549188);
    var y = e.i(789976);
    e.i(862996);
    var g = e.i(463866);
    var f = e.i(77511);
    var h = e.i(528075);
    var w = e.i(844029);
    var b = e.i(388970);
    var j = e.i(505509);
    var C = e.i(749815);
    var M = e.i(822099);
    var v = e.i(238259);
    e.i(305826);
    var P = e.i(430815);
    var S = e.i(97693);
    e.i(622015);
    var L = e.i(252333);
    var F = e.i(175864);
    var k = e.i(429593);
    var A = e.i(529205);
    let I = (0, F.cva)({ base: { backgroundColor: "blackAlpha.200", borderRadius: "xl", color: "text.primary", cursor: "pointer", justifyContent: "center", mx: "auto", position: "relative", w: "full", _active: { boxShadow: "none", pb: "1" }, _dark: { backgroundColor: "darkGray" }, _hover: { opacity: 1 } }, compoundVariants: [{ css: { backgroundImage: "token(assets.cardCorner), token(gradients.iridescentFrame)", backgroundPosition: "top right, center", backgroundRepeat: "no-repeat, no-repeat", overflow: "hidden" }, isPopular: true, isSelected: true }, { css: { backgroundGradient: "iridescentFrameFaded" }, isPopular: true, isSelected: false }, { css: { backgroundGradient: "iridescentFrame" }, isPopular: false, isSelected: true }, { css: { boxShadow: { base: "[0px -6px 0px 0px rgba(20, 37, 99, 0.30) inset]", md: "none" } }, isLink: true, isPopular: true, isSelected: true }, { css: { opacity: 1 }, isLink: true, isSelected: false }, { css: { _dark: { backgroundColor: "whiteAlpha.400", backgroundImage: C.DARK_PLAN_CARD_VIGNETTE } }, isPopular: false, isSelected: false }], variants: { isLink: { false: { boxShadow: "none", pb: "1" }, true: { boxShadow: { base: "[0px -6px 0px 0px rgba(0, 0, 0, 0.15) inset]", md: "none" }, pb: "2.5", _active: { mb: "1.5" } } }, isPopular: { false: {}, true: {} }, isSelected: { false: { opacity: .8 }, true: { backgroundColor: "transparent", opacity: 1, _dark: { backgroundColor: "transparent" } } }, isTrial: { false: { maxW: { base: "full", md: "438px" } }, true: { maxW: { base: "332px", md: "438px" } } } } });
    let T = L.css.raw({ _before: { animation: "var(--popular-card-shine-animation)", backgroundImage: "var(--popular-card-shine-background-image)", backgroundPosition: "var(--popular-card-shine-position)", backgroundRepeat: "no-repeat", bottom: "0", content: '""', left: "0", position: "absolute", right: "0", top: "0" } });
    let D = L.css.raw({ alignItems: "center", gap: "1.5", justifyContent: "center", pb: "1", pt: "1.5", px: "1" });
    let B = L.css.raw({ alignItems: "center", gap: "1.5", justifyContent: "center", pb: "1", pt: "1", px: "1" });
    let _ = L.css.raw({ mt: "2" });
    let H = L.css.raw({ alignItems: "center", backgroundColor: "bg.elevated", borderRadius: "lg", flexDirection: { base: "row", md: "column" }, justifyContent: "center", minHeight: { base: "105px", md: "120px" }, pb: "3", pt: "3", px: "4", width: "100%", zIndex: "relativeFront", _active: { boxShadow: "none" } });
    let R = L.css.raw({ color: "inherit", fontSize: 20, fontWeight: 700, lineHeight: "24px" });
    let E = L.css.raw({ color: "text.secondary", flexGrow: 1, textAlign: "center" });
    let U = L.css.raw({ gap: "0" });
    let G = ({ allPlans: e = false, isLink: a, isSelected: s = false, plan: i, popularCardTitleOverride: l, showDiscountApplied: r = false, showSavingsAmount: o = false, showSingleChildCadence: c = false, style: u, styles: p }) => {
        let { checkoutHref: m, description: x, hasCardTitle: y, name: j } = i;
        let C = null;
        if (("year" === i.kind || e && "month" === i.kind)) {
            (C = i.discountAmount);
        }
        let M = j;
        o && i.planType === P.ApiPlanType.Family ? M = (0, t.jsx)(d.FormattedMessage, { defaultMessage: "Family ({numSeats, plural, one {# seat} other {# seats}})", id: "1ZMdgC", values: { numSeats: i.numSeats } }) : o && i.isSingleChild && !c && (M = (0, t.jsx)(d.FormattedMessage, { defaultMessage: "Single Child", id: "mgBCty" }));
        let S = null;
        o && C ? S = (0, t.jsx)(d.FormattedMessage, { defaultMessage: "Save {savingsAmount}", id: "lpTr5d", values: { savingsAmount: C } }) : e && i.planType === P.ApiPlanType.Family ? S = (0, t.jsx)(d.FormattedMessage, { defaultMessage: "{numSeats} seats included", id: "c1Ofy9", values: { numSeats: i.numSeats } }) : e || null == i.numSeats ? !e && r && i.discount && (S = (0, t.jsx)(d.FormattedMessage, { defaultMessage: "Discount applied!", id: "AUFkxf" })) : S = (0, t.jsx)(d.FormattedMessage, { defaultMessage: "{numSeats, plural, one {# seat} other {# seats}}", id: "W0cRKM", values: { numSeats: i.numSeats } });
        return (0, t.jsxs)(b.VStack, { style: u, styles: L.css.raw(y ? D : B, p), children: [y && (0, t.jsx)(g.P, { styles: L.css.raw({ color: "purple.900", textStyle: "ui.actions.sm", zIndex: "relativeFront", _dark: { color: s ? "purple.900" : "text.disabled" } }), children: l ?? (0, t.jsx)(d.FormattedMessage, { defaultMessage: "Most Popular", id: "G+DXc9" }) }), (0, t.jsx)(n.Flex, { styles: L.css.raw(H, e ? { minHeight: "121px", py: "5" } : undefined), children: (0, t.jsxs)(h.HStack, { styles: U, children: [(0, t.jsxs)(b.VStack, { styles: U, children: [(0, t.jsx)(g.P, { styles: R, children: M }), x && (0, t.jsx)(g.P, { styles: E, children: x }), (0, t.jsx)(f.Box, { styles: _, children: (0, t.jsx)(v.PlanCardPrice, { plan: i, showSidenote: e ? i.interval === P.RecurringInterval.Year : s }) }), (0, t.jsx)(g.P, { styles: L.css.raw({ color: s ? "text.purple.primary" : "text.secondary", maxWidth: { base: "221px", md: "inherit" }, mt: "1", textAlign: "center", textStyle: "body.sm" }), children: S })] }), a && (0, t.jsx)(w.LinkOverlay, { href: m })] }) })] });
    };
    let O = (0, F.cva)({ base: { gap: "8" }, variants: { count: { 2: { w: { base: "fit-content", md: "438px", lg: "690px", xl: "690px" } }, 3: { w: { base: "fit-content", md: "438px", lg: "790px", xl: "990px" } } } } });
    let N = L.css.raw({ position: "relative", w: "full", _active: { transform: `translateY(${M.ACTIVE_STATE_TRANSFORM_PIXELS}px)` } });
    let V = L.css.raw({ position: "relative", width: "100%" });
    let z = L.css.raw({ alignItems: "flex-end", flexDirection: { base: "column", lg: "row" }, gap: { base: "4", sm: "5" }, w: "full" });
    let W = L.css.raw({ display: { base: "none", md: "flex" }, justifyContent: "center", w: "full" });
    let Y = L.css.raw({ maxWidth: "280px", width: "full" });
    let Z = L.css.raw({ maxWidth: "438px", width: "full" });
    let K = L.css.raw({ alignItems: "center", color: "text.secondary", display: "flex", justifyContent: "center", maxW: { base: "100%", md: "690px" }, minH: { base: "auto", lg: "75px" }, padding: "4", textAlign: "center", textStyle: "body.sm", w: "full" });
    let q = ({ containerStyles: e, cta: s, enableCardCheckoutLink: i = true, formattedPlans: l, onUnauthenticatedSubscribeClick: o, popularCardTitleOverride: d, showSavingsAmount: h = false, showSubscribeButton: w = true }) => {
        let { data: C } = (0, S.useGetCommonDataQuery)({});
        let v = (0, r.useIntl)();
        let { formattedPlans: P, offers: F, onSubscribeClicked: D, paywallType: B, selectedPlan: _, setSelectedPlan: H, showDiscountApplied: R } = (0, a.useContext)(x.PlansContext);
        let E = !!C?.session?.activeUser;
        let U = (0, k.isTrialPaywall)(B);
        let q = (0, p.useMediaQuery)(`(max-width: ${j.breakpoints.md})`, { initializeWithValue: false });
        let X = i && q;
        let $ = (0, a.useRef)(null);
        let Q = ((e, t) => {
            let [s, i] = (0, a.useState)(false);
            let [l, r] = (0, a.useState)(0);
            let n = l ? `-${l}px` : "0px";
            let o = l ? `${l}px` : "0px";
            if ((0, a.useEffect)(() => {
                if (!t || !e.current)
                    return void r(0);
                let a = () => {
                    if (e.current) {
                        r(e.current.offsetWidth);
                    }
                };
                a();
                window.addEventListener("resize", a);
                return () => window.removeEventListener("resize", a);
            }, [e, t]), (0, a.useEffect)(() => {
                if (!t || 0 === l)
                    return void i(false);
                let e = () => { i(true); setTimeout(() => i(false), 1600); };
                e();
                let a = setInterval(e, 5100);
                return () => clearInterval(a);
            }, [t, l]), t && 0 !== l)
                return { "--popular-card-shine-animation": s ? "popularCardShine 1600ms cubic-bezier(.16, 1, 0.7, 1)" : "none", "--popular-card-shine-background-image": "/**/url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjg2IiBoZWlnaHQ9IjMzMyIgdmlld0JveD0iMCAwIDI4NiAzMzMiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPGcgb3BhY2l0eT0iMC41IiBjbGlwLXBhdGg9InVybCgjY2xpcDApIj4KICAgIDxyZWN0IHg9IjE2Ny43NDIiIHk9Ii0wLjA1MzcxMDkiIHdpZHRoPSI4MC4wMTcxIiBoZWlnaHQ9IjMzNSIgdHJhbnNmb3JtPSJyb3RhdGUoMzAgMTY3Ljc0MiAtMC4wNTM3MTA5KSIgZmlsbD0idXJsKCNwYWludDBfbGluZWFyKSIvPgogICAgPHJlY3QgeD0iMjUwLjYyMyIgeT0iNDcuODAxMyIgd2lkdGg9IjQwLjc5MyIgaGVpZ2h0PSIzMzUiIHRyYW5zZm9ybT0icm90YXRlKDMwIDI1MC42MjMgNDcuODAxMykiIGZpbGw9InVybCgjcGFpbnQxX2xpbmVhcikiLz4KICA8L2c+CiAgPGRlZnM+CiAgICA8Y2xpcFBhdGggaWQ9ImNsaXAwIj4KICAgICAgPHJlY3Qgd2lkdGg9IjI4NiIgaGVpZ2h0PSIzMzMiIGZpbGw9IndoaXRlIi8+CiAgICA8L2NsaXBQYXRoPgogICAgPGxpbmVhckdyYWRpZW50IGlkPSJwYWludDBfbGluZWFyIiB4MT0iMTY4Ljc1MSIgeTE9Ii0wLjA1MzcxMDkiIHgyPSIxNjguNzUxIiB5Mj0iMzM0Ljk0NiIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAuMjciIHN0b3AtY29sb3I9IiNGNUVGRkYiLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIwLjcxIiBzdG9wLWNvbG9yPSJ3aGl0ZSIgc3RvcC1vcGFjaXR5PSIwIi8+CiAgICA8L2xpbmVhckdyYWRpZW50PgogICAgPGxpbmVhckdyYWRpZW50IGlkPSJwYWludDFfbGluZWFyIiB4MT0iMjMyLjAyIiB5MT0iNDcuODAxMyIgeDI9IjIzMi4wMiIgeTI9IjM4Mi44MDEzIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMC4wODEzMDIiIHN0b3AtY29sb3I9IiNGNUVGRkYiLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIwLjU3MDg0NCIgc3RvcC1jb2xvcj0id2hpdGUiIHN0b3Atb3BhY2l0eT0iMCIvPgogICAgPC9saW5lYXJHcmFkaWVudD4KICA8L2RlZnM+Cjwvc3ZnPgo=')", "--popular-card-shine-end": o, "--popular-card-shine-position": n, "--popular-card-shine-start": n };
        })($, X);
        let J = l ?? P;
        let ee = J.some(e => e.isSingleChild && "month" === e.kind) && J.some(e => e.isSingleChild && "year" === e.kind);
        let et = !!F;
        let ea = (J.find(e => e.isHighlighted) ?? J[0])?.checkoutHref;
        let es = J.map(e => { let a; let s; let i; let { isSelected: l, style: r, styles: n } = (a = X ? e.checkoutHref === ea : null != _ && (0, A.getPlanKey)(_) === (0, A.getPlanKey)(e), s = I.raw({ isLink: X, isPopular: e.hasCardTitle, isSelected: a, isTrial: U }), i = e.hasCardTitle && a && Q ? T : undefined, { isSelected: a, style: e.hasCardTitle && a ? Q : undefined, styles: L.css.raw(s, i, et ? { backgroundColor: "transparent", backgroundGradient: a ? "iridescentFrame" : "iridescentFrameFaded", maxW: "full", opacity: 1 } : undefined) }); let u = e.cardTitleOverride || d; let p = e.hasCardTitle ? $ : undefined; return et ? (0, t.jsxs)(c.Radio.Root, { value: (0, A.getPlanKey)(e), render: (0, t.jsx)(f.Box, { styles: L.css.raw(V, { cursor: "pointer", maxW: { base: "full", lg: "330px" }, _focusVisible: { outlineColor: "border.purple.bold", outlineOffset: "0.5", outlineStyle: "solid", outlineWidth: "2px" } }) }), children: [(0, t.jsx)(M.KojiLookingDown, { isSelected: l }), (0, t.jsx)(G, { allPlans: true, isSelected: l, plan: e, showSavingsAmount: h, styles: n })] }, (0, A.getPlanKey)(e)) : X ? (0, t.jsxs)(f.Box, { ref: p, onClick: e => { D("header"); E || o?.(e); }, styles: N, children: [(0, t.jsx)(M.KojiLookingDown, { isSelected: l }), (0, t.jsx)(G, { isLink: true, isSelected: l, plan: e, popularCardTitleOverride: u, showDiscountApplied: R, showSavingsAmount: h, showSingleChildCadence: ee, style: r, styles: n })] }, e.checkoutHref) : (0, t.jsxs)(f.Box, { ref: p, onClick: () => H(e), styles: V, children: [(0, t.jsx)(M.KojiLookingDown, { isSelected: l }), (0, t.jsx)(G, { isSelected: l, plan: e, popularCardTitleOverride: u, showDiscountApplied: R, showSavingsAmount: h, showSingleChildCadence: ee, style: r, styles: n })] }, e.checkoutHref); });
        let ei = 3 === es.length ? 3 : 2;
        return (0, t.jsxs)(b.VStack, { styles: L.css.raw(O.raw({ count: ei }), e), children: [et ? (0, t.jsx)(u.RadioGroup, { "aria-label": v.formatMessage({ defaultMessage: "Plan", id: "fz0z4c" }), value: _ && (0, A.getPlanKey)(_), onValueChange: e => {
                        let t = J.find(t => (0, A.getPlanKey)(t) === e);
                        if (t) {
                            H(t);
                        }
                    }, render: (0, t.jsx)(n.Flex, { styles: L.css.raw(z, { justifyContent: "center" }) }), children: es }) : (0, t.jsx)(n.Flex, { styles: z, children: es }), w && (0, t.jsx)(f.Box, { styles: W, children: (0, t.jsx)(y.SubscribeButton, { paywallCtaType: "header", styles: U ? Y : Z, children: s }) }), (0, t.jsx)(g.P, { styles: L.css.raw(K, et ? { minH: "0", padding: "0" } : undefined), children: _ && (0, t.jsx)(m.PlanBillingMessage, { plan: _ }) })] });
    };
    e.s(["PlanCardSelection", 0, q], 560123);
    let X = L.css.raw({ alignItems: "center", flexDirection: "column", mb: { base: "12", lg: "12" }, mt: { base: "12", md: "12", "2xl": "[57px]" }, w: "full" });
    let $ = ({ hasFamilyOption: e, showCloseButton: a }) => { let s = (0, r.useIntl)(); let i = s.formatMessage({ defaultMessage: "Switch to annual and save", id: "AYhscJ" }); let l = null; let d = s.formatMessage({ defaultMessage: "Upgrade now", id: "9tBhzB" }); e && (i = s.formatMessage({ defaultMessage: "Brilliant for the whole family", id: "BqnHCf" }), l = s.formatMessage({ defaultMessage: "Give your family and friends full access to every course—and more.", id: "HLZ3ZQ" })); return (0, t.jsx)(o.PaywallHeaderLayout, { heading: i, subheading: l, imageStyleOverrides: L.css.raw({ mt: "0" }), showCloseButton: a, children: (0, t.jsx)(n.Flex, { styles: X, children: (0, t.jsx)(q, { cta: d, enableCardCheckoutLink: false }) }) }); };
    e.s(["UpgradePaywallHeader", 0, $], 402042);
    var Q = e.i(890002);
    var J = e.i(807012);
    var ee = e.i(186775);
    let et = ({ children: e, closePath: a, isModal: s = false, paywall: i, paywallLocation: l = ee.PaywallLocation.STANDALONE }) => (0, t.jsx)(Q.ModalProvider, { closePath: a, isModal: s, paywallLocation: l, children: (0, t.jsx)(x.PlansProvider, { paywall: i, paywallLocation: l, children: (0, t.jsx)(J.TrialPaywallHeaderProvider, { paywall: i, children: e }) }) });
    e.s(["PaywallProviders", 0, et], 220963);
    let ea = (0, s.default)(() => e.A(374357).then(e => e.ValuePropSection), { loadableGenerated: { modules: [983089] } });
    let es = (0, s.default)(() => e.A(217442).then(e => e.CourseSection), { loadableGenerated: { modules: [924024] } });
    let ei = (0, s.default)(() => e.A(806782).then(e => e.ComparisonTableSection), { loadableGenerated: { modules: [548967] } });
    let el = (0, s.default)(() => e.A(321824).then(e => e.PremiumSummarySection), { loadableGenerated: { modules: [518846] } });
    let er = (0, s.default)(() => e.A(352447).then(e => e.LearnMoreSection), { loadableGenerated: { modules: [132200] } });
    let en = ({ onDismiss: e, paywall: s }) => { let { onPaywallViewed: r } = (0, a.useContext)(x.PlansContext); (0, a.useEffect)(() => { r("long"); }, [r]); return (0, t.jsxs)(t.Fragment, { children: [(0, t.jsx)(i.PaywallCloseButton, { onClose: e }), (0, t.jsxs)(l.FixedMobileCTA, { paywall: s, children: [(0, t.jsx)($, { hasFamilyOption: "UpgradePaywallType" === s.__typename && !!(s.family || s.familyProYear), showCloseButton: false }), (0, t.jsx)(ea, {}), (0, t.jsx)(es, {}), (0, t.jsx)(ei, {}), (0, t.jsx)(el, {}), (0, t.jsx)(er, {})] })] }); };
    e.s(["ModalUpgradePaywall", 0, ({ onDismiss: e, paywall: a, paywallLocation: s }) => (0, t.jsx)(et, { paywall: a, paywallLocation: s, children: (0, t.jsx)(en, { onDismiss: e, paywall: a }) })], 702284);
    var eo = e.i(961296);
    var ed = e.i(135255);
    let ec = L.css.raw({ alignItems: "center", appearance: "none", bg: "transparent", borderBottomColor: "border.primary", borderBottomStyle: "solid", borderBottomWidth: "1px", color: "text.primary", cursor: "pointer", display: "flex", flex: "1", gap: "2.5", h: "12", justifyContent: "center", px: { base: "3", md: "6" }, textStyle: "ui.nav.default", whiteSpace: "nowrap", _focusVisible: { outlineColor: "border.purple.bold", outlineOffset: "0.5", outlineStyle: "solid", outlineWidth: "2px" }, _selected: { borderBottomColor: "border.purple.bold", borderBottomWidth: "2px", color: "text.purple.primary", textStyle: "ui.nav.selected" } });
    e.s(["AllPlansIntervalSelector", 0, ({ onUnauthenticatedSubscribeClick: e, showSavingsAmount: s = false, showSubscribeButton: i = false }) => {
            let l = (0, r.useIntl)();
            let { formattedPlans: o, offers: c, selectedPlan: u, selectInterval: p } = (0, a.useContext)(x.PlansContext);
            let m = u?.interval;
            let y = o.some(e => e.interval === P.RecurringInterval.Year);
            let g = o.some(e => e.interval === P.RecurringInterval.Month);
            let f = o.filter(e => e.interval === m);
            let h = c?.find(e => e.recurring?.interval === P.RecurringInterval.Year && null != e.trialPeriodDays)?.trialPeriodDays;
            let w = m === P.RecurringInterval.Year;
            return (0, t.jsx)(n.Flex, { styles: L.css.raw({ alignItems: "center", flexDirection: "column", w: "full" }), children: (0, t.jsxs)(eo.Tabs.Root, { value: m, onValueChange: e => {
                        if ((e === P.RecurringInterval.Month || e === P.RecurringInterval.Year)) {
                            p(e);
                        }
                    }, className: (0, L.css)({ alignItems: "center", display: "flex", flexDirection: "column", mt: "4", w: "full" }), children: [(0, t.jsxs)(eo.Tabs.List, { "aria-label": l.formatMessage({ defaultMessage: "Billing interval", id: "XHKrhM" }), className: (0, L.css)({ display: "flex", maxW: "full", mb: "14" }), children: [g && (0, t.jsx)(eo.Tabs.Tab, { value: P.RecurringInterval.Month, className: (0, L.css)(ec, { minW: { base: "24", md: "193px" } }), children: (0, t.jsx)(d.FormattedMessage, { defaultMessage: "Monthly", id: "wYsv4Z" }) }), y && (0, t.jsxs)(eo.Tabs.Tab, { value: P.RecurringInterval.Year, className: (0, L.css)(ec), children: [(0, t.jsx)(d.FormattedMessage, { defaultMessage: "Annual", id: "2C6TrW" }), (0, t.jsx)(ed.Badge, { colorPalette: "purple", variant: "solid", styles: L.css.raw(w ? {} : { bg: "bg.secondary", color: "text.disabled" }), children: null != h ? (0, t.jsx)(d.FormattedMessage, { defaultMessage: "{days}-day free trial", id: "jvfOXW", values: { days: h } }) : (0, t.jsx)(d.FormattedMessage, { defaultMessage: "Most popular", id: "dC3u7Z" }) })] })] }), (0, t.jsx)(eo.Tabs.Panel, { value: m ?? P.RecurringInterval.Year, className: (0, L.css)({ display: "flex", justifyContent: "center", outline: "none", w: "full" }), children: (0, t.jsx)(q, { enableCardCheckoutLink: false, formattedPlans: f, showSavingsAmount: s, showSubscribeButton: i, onUnauthenticatedSubscribeClick: e, containerStyles: L.css.raw({ gap: "9", maxW: "688px", w: "full" }) }) })] }) });
        }], 577662);
};
