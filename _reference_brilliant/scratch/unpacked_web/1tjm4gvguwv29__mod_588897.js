// Chunk: 1tjm4gvguwv29.js
// Module IDs: 588897, 300034, 408223, 752937, 426359, 721977
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), a = e.i(130197), s = e.i(506583), i = e.i(185322);
    e.i(239524);
    var l = e.i(830207), r = e.i(791439), n = e.i(588214);
    e.i(135548);
    var o = e.i(960176), d = e.i(410006), c = e.i(216950), u = e.i(214514), p = e.i(702284), m = e.i(425594), x = e.i(77511), y = e.i(119520), g = e.i(890002), f = e.i(380637), h = e.i(291762), w = e.i(622816), b = e.i(792862), j = e.i(61739), C = e.i(135255), M = e.i(383681);
    e.i(862996);
    var v = e.i(743043), P = e.i(463866), S = e.i(882237), L = e.i(388970), F = e.i(750350), k = e.i(47798), A = e.i(831421), I = e.i(142956), T = e.i(752667), D = e.i(542715);
    e.i(305826);
    var B = e.i(186622);
    e.i(622015);
    var _ = e.i(252333), H = e.i(536622), R = e.i(905125), E = e.i(452102), U = e.i(455854), G = e.i(45991), O = e.i(799491), N = e.i(655870);
    let V = { badge: (0, b.defineMessage)({ defaultMessage: "Today only", id: "Br2aFf" }), heading: (0, b.defineMessage)({ defaultMessage: "Save 30% on Tutor", id: "4OX+0G" }), subtitle: (0, b.defineMessage)({ defaultMessage: "Limited-time deal for returning learners", id: "AEpeIQ" }) }, z = _.css.raw({ aspectRatio: "1", maxHeight: "353px", width: "full" }), W = _.css.raw({ "--button3d-shadow-color": "var(--panda-colors-special-endstate-upsell-cta-shadow)", bg: "special.endstate.upsell.ctaBg", color: "special.endstate.upsell.ctaText" }), Y = _.css.raw({ maxW: { base: "540px", lg: "353px" }, mb: "1", w: "full" }), Z = ({ isExiting: e = false, onNext: s }) => { let i = (0, a.useRef)(null), l = (0, D.useIsShortPaywallViewport)(); return (0, t.jsx)(S.Flex, { styles: _.css.raw({ flexDirection: "column", height: "100dvh", width: "100dvw" }), children: (0, t.jsxs)(S.Flex, { ref: i, styles: _.css.raw({ flexDirection: "column", height: "100dvh", margin: "auto", maxHeight: "852px", pb: { base: "0", md: l ? "0" : "8" }, pt: { base: "0", md: "12" }, width: "full" }), children: [(0, t.jsx)(x.Box, { styles: I.paywallBackgroundStyles }), (0, t.jsxs)(L.VStack, { styles: _.css.raw({ alignItems: "center", flexGrow: 1, gap: "6", justifyContent: "center", marginInline: "auto", maxWidth: "560px", pb: "6", position: "relative", pt: { base: "6", md: "14" }, px: "6", textAlign: "center", zIndex: "relativeFront" }), children: [(0, t.jsx)(S.Flex, { styles: z, children: (0, t.jsx)(n.LazyRuxPromoIllustration, {}) }), (0, t.jsxs)(L.VStack, { styles: _.css.raw({ alignItems: "center", gap: "4" }), children: [(0, t.jsx)(C.Badge, { colorPalette: "premium", variant: "solid", styles: _.css.raw({ color: "black", px: "5", py: "1.5" }), children: (0, t.jsx)(j.FormattedMessage, { ...V.badge }) }), (0, t.jsx)(v.Heading, { as: "h1", styles: _.css.raw({ textStyle: "display.2xl" }), style: { fontVariantNumeric: "lining-nums" }, children: (0, t.jsx)(j.FormattedMessage, { ...V.heading }) }), (0, t.jsx)(P.P, { styles: _.css.raw({ textStyle: "body.lg" }), children: (0, t.jsx)(j.FormattedMessage, { ...V.subtitle }) })] })] }), (0, t.jsx)(A.MultiStepPaywallCTAFooter, { scrollContainerRef: i, styles: _.css.raw({ gap: "0", mt: "0", pb: "4" }), children: (0, t.jsx)(T.PaywallCTAButton, { onClick: s, isDisabled: e, isLoading: e, children: (0, t.jsx)(j.FormattedMessage, { defaultMessage: "Continue", id: "acrOoz" }) }) })] }) }); }, K = ({ isExiting: e = false, onNext: i, paywall: l }) => { let r = (0, s.useIntl)(), n = (0, N.useHasMounted)(), { isLoading: o, variant: d } = (0, U.useExperiment)(G.EXPERIMENTS.out_mature_limited_time_discount_09_2026), { data: c, loading: u } = (0, B.useGetBannerQuery)({ variables: { route: "/home/" } }), p = (0, O.getMaximumAnnualSavings)(l), m = n && (0, E.isNativeApp)(), x = d?.value, y = (0, O.getEffectiveMatureDiscountPresentation)({ experimentVariant: x, hasMounted: n, maximumAnnualSavings: p, nativeApp: m }), g = (0, O.isMatureDiscountPresentationLoading)({ experimentIsLoading: o, experimentVariant: x, hasMounted: n, isPaywallLoading: false, nativeApp: m }), f = "amount" === y ? p : null, h = f ? r.formatNumber(f.amount, { currency: f.currency, style: "currency", trailingZeroDisplay: "stripIfInteger" }) : null, w = (0, H.useResolvedColorMode)(), b = (0, a.useRef)(w), C = c?.banner, v = C?.discountPercentOff || "30"; (0, a.useLayoutEffect)(() => { let e = b.current; (0, R.restoreColorMode)("dark"); return () => (0, R.restoreColorMode)(e); }, []); return (0, t.jsx)(F.Layout, { content: (0, t.jsx)(k.MatureDiscountScreenContent, { comparisonDiscountPercentOff: C?.comparisonDiscount?.percentOff ?? null, countdownRemainingSeconds: C?.countdownRemainingSeconds ?? null, discountPercentOff: v, formattedMaximumAnnualSavings: h, isLoading: u || g, isReturningLearner: true }, C?.countdownRemainingSeconds ?? "loading"), footer: (0, t.jsx)(M.Button3D, { disabled: e, faceStyles: W, isLoading: e, onClick: i, styles: Y, variant: "primary", children: (0, t.jsx)(j.FormattedMessage, { defaultMessage: "Unlock {percentOff}% off Premium", id: "GCvfBN", values: { percentOff: v } }) }), footerContainerStyles: _.css.raw({ bgColor: "special.endstate.upsell.bg" }), viewportContainerStyles: _.css.raw({ bgColor: "special.endstate.upsell.bg" }) }); }, q = ({ paywall: e, useMatureDiscountPresentation: a, ...s }) => a ? (0, t.jsx)(K, { ...s, paywall: e }) : (0, t.jsx)(Z, { ...s });
    var X = e.i(738619), $ = e.i(72118), Q = e.i(683451), J = e.i(549188), ee = e.i(430815), et = e.i(4537), ea = e.i(807684);
    e.i(543658);
    var es = e.i(493559), ei = e.i(923379);
    let el = _.css.raw({ color: "text.primary", fontSize: { base: "36", lg: 50 }, fontWeight: 500, letterSpacing: { base: "[-0.36px]", lg: "[-0.5px]" }, lineHeight: "110%", margin: "auto", maxWidth: { base: "80%", lg: "100%" }, textAlign: "center" }), er = (0, _.css)({ display: { lg: "none" } }), en = ({ isExiting: e = false, onNext: s, trialLength: i }) => { let l = (0, a.useRef)(null), { formattedPlans: r } = (0, a.useContext)(J.PlansContext), n = r.some(e => e.tier === ee.Tier.Pro), o = r.some(e => e.isSingleChild), d = (0, ea.useIsMobileDevice)(), c = (0, X.useMediaQuery)(`(max-width: ${et.breakpoints.lg})`, { defaultValue: d, initializeWithValue: false }), u = (0, D.useIsShortPaywallViewport)(), p = (0, ei.useIsShorterPaywall)(); return (0, t.jsx)(S.Flex, { styles: _.css.raw({ flexDirection: "column", height: "100dvh", width: "100dvw" }), children: (0, t.jsxs)(S.Flex, { ref: l, styles: _.css.raw({ flexDirection: "column", height: "100dvh", margin: "auto", maxHeight: "852px", pb: { base: "0", md: u ? "0" : "8" }, pt: { base: "16", md: "12" }, width: "full" }), children: [(0, t.jsx)(x.Box, { styles: I.paywallBackgroundStyles }), (0, t.jsxs)(x.Box, { styles: _.css.raw({ alignContent: { base: "initial", md: "center" }, flexGrow: 1, marginLeft: "auto", marginRight: "auto", maxWidth: { base: "100%", md: "416px", lg: "100%" }, zIndex: "relativeFront" }), children: [(0, t.jsx)(x.Box, { styles: _.css.raw({ mb: { base: "12", lg: "[72px]" } }), children: (0, t.jsx)(v.Heading, { as: "h1", style: es.coFoRobertFont.style, styles: el, children: p ? (0, t.jsx)(j.FormattedMessage, { defaultMessage: "{trialLength} days free, {br}unlimited tutoring", id: "QBK/9r", values: { br: (0, t.jsx)("br", { className: er }), trialLength: i } }) : (0, t.jsx)(j.FormattedMessage, { defaultMessage: "How your <span>Premium</span> free trial works", id: "MHIOkY", values: { span: e => (0, $.FormattedGradient)(e, "iridescentPremiumCopy") } }) }) }), (0, t.jsx)(x.Box, { styles: _.css.raw({ margin: "auto", paddingLeft: "8", paddingRight: "8" }), children: (0, t.jsx)(Q.TrialCircleProgressBar, { isProPlan: n, isSingleChild: o, trialLength: i, orientation: c ? "vertical" : "horizontal" }) })] }), (0, t.jsx)(A.MultiStepPaywallCTAFooter, { scrollContainerRef: l, styles: _.css.raw({ gap: "0", mt: "0", pb: "4" }), children: (0, t.jsx)(T.PaywallCTAButton, { onClick: () => { s(); }, isDisabled: e, isLoading: e, children: 7 === i ? (0, t.jsx)(j.FormattedMessage, { defaultMessage: "Start my free week", id: "uq8ndX" }) : (0, t.jsx)(j.FormattedMessage, { defaultMessage: "Start my free month", id: "ky01K+" }) }) })] }) }); };
    var eo = e.i(220963), ed = e.i(807012), ec = e.i(359785);
    let eu = { COMPARISON_TABLE: "comparison_table", PLANS: "plans", PRIVACY_NOTICE: "privacy_notice", RUX_PROMO: "rux_promo", TIMELINE: "timeline" };
    function ep(e) { return Object.values(eu).some(t => t === e); }
    let em = ["nux", "reactivation_survey", "rux", "rux_promo", "tutor"];
    e.s(["MULTI_STEP_PAYWALL_STEP_IDS", 0, eu, "isMultiStepPaywallStepId", 0, ep, "isValidCloseButtonType", 0, function (e) { return "none" === e || "secondary_cta" === e || "x" === e; }, "isValidMultiStepReferrer", 0, function (e) { return em.some(t => t === e); }], 300034);
    let ex = "paywallStepType", ey = _.css.raw({ outline: "none" }), eg = ({ contentRef: e, isProPlan: s, moneyBackGuaranteeDays: l, onExitOverride: r, paywall: n, paywallType: o, referrer: d, startStepIndex: c = 0, steps: u, successRedirectUrl: p, useMatureDiscountPresentation: b }) => { let { checkoutHref: j, onPaywallStepContinueClicked: C, onPaywallViewed: M, selectedPlan: v } = (0, a.useContext)(J.PlansContext), { closeHref: P, trackPaywallModalClosed: S } = (0, a.useContext)(g.ModalContext), { trialLength: L } = (0, a.useContext)(ed.TrialPaywallHeaderContext), F = (0, i.useRouter)(), [k, A] = (0, a.useState)(false), I = (0, a.useRef)(0); (0, a.useEffect)(() => { I.current = window.history.length; }, []); let T = !!l, D = (0, a.useMemo)(() => v?.requiresParentConsent ? [...u, { closeButtonType: u[u.length - 1].closeButtonType, type: eu.PRIVACY_NOTICE }] : u, [u, v?.requiresParentConsent]), B = (0, a.useCallback)(() => { if (r)
        return void r(); let e = P || sessionStorage.getItem("endstateCourseUrl"); sessionStorage.removeItem("endstateCourseUrl"); let t = !!e && decodeURIComponent(e).includes("/courses/"); "nux" !== d || t ? e ? F.push(e) : function (e) { if ("u" > typeof navigation && navigation.currentEntry)
        return navigation.currentEntry.index > 0; if (e <= 1)
        return false; let [t] = performance.getEntriesByType?.("navigation") ?? []; if (t && new URL(t.name).pathname !== window.location.pathname)
        return true; try {
        return new URL(document.referrer).origin === window.location.origin;
    }
    catch {
        return false;
    } }(I.current) ? F.back() : F.push("/") : F.push("/welcome/recommendations/"); }, [P, r, d, F]), { advanceToStep: _, cleanupBeforeNavigation: H, currentStepIndex: R } = function ({ onExit: e, startStepIndex: t = 0, steps: s }) { let i = s.length > 1, [l, r] = (0, a.useState)(t), n = (0, a.useRef)({ currentStepIndex: l, onExit: e, steps: s }); n.current = { currentStepIndex: l, onExit: e, steps: s }; let o = (0, a.useRef)(false), d = (0, a.useRef)(false), c = (0, a.useCallback)(() => { if (d.current)
        return; d.current = true; let e = n.current.steps[t].type; if (window.history.state?.[ex] !== e) {
        window.history.pushState({ [ex]: e }, "");
    } }, [t]); (0, a.useEffect)(() => { if (!i)
        return; let e = null; if ((0, ea.isFirefox)()) {
        let t = () => c(), a = { capture: true, once: true };
        document.addEventListener("pointerdown", t, a);
        document.addEventListener("keydown", t, a);
        document.addEventListener("touchstart", t, a);
        e = () => { document.removeEventListener("pointerdown", t, a); document.removeEventListener("keydown", t, a); document.removeEventListener("touchstart", t, a); };
    }
    else
        c(); let t = e => { if (o.current || !d.current)
        return; let t = e.state?.[ex], a = ep(t) ? t : undefined, s = undefined === a ? -1 : n.current.steps.findIndex(e => e.type === a); -1 !== s ? r(s) : (o.current = true, n.current.onExit()); }; window.addEventListener("popstate", t); return () => { window.removeEventListener("popstate", t); e?.(); }; }, [i, c]); return { advanceToStep: (0, a.useCallback)(e => { if (!i)
            return; c(); let t = n.current.steps[e].type; window.history.pushState({ [ex]: t }, ""); r(e); }, [i, c]), cleanupBeforeNavigation: (0, a.useCallback)(async () => { if (!i || (c(), o.current = true, !ep(window.history.state?.[ex])))
            return; let e = n.current.currentStepIndex - t + 1; e <= 0 || await new Promise(t => { let a = () => { window.removeEventListener("popstate", a); t(); }; window.addEventListener("popstate", a); window.history.go(-e); }); }, [i, c, t]), currentStepIndex: l }; }({ onExit: B, startStepIndex: c, steps: D }), E = D[R]; (0, a.useEffect)(() => { M(E.type); }, [E.type, M]); let U = async () => { await H(); B(); }, G = () => { if (r) {
        A(true);
    } S(E.type); U(); }, O = async () => { let e = R + 1; if (e === D.length) {
        await H();
        let e = p?.startsWith("/") ? p : undefined;
        if (v?.planType === ee.ApiPlanType.Family) {
            let t = e ? `${j}?success_path=${encodeURIComponent(e)}` : j;
            F.push(t);
        }
        else
            "MaturePaywallType" === o ? F.push({ pathname: j, query: { skip_timeline: 0, ...e && { success_path: e } } }) : F.push({ pathname: j, query: { skip_timeline: 1, ...e && { success_path: e } } });
    }
    else
        _(e); }, N = e => { C(e); O(); }; return (0, t.jsxs)(t.Fragment, { children: ["x" === E.closeButtonType && (0, t.jsx)(y.PaywallCloseButton, { onClose: G, isDisabled: k }), (0, t.jsx)(x.Box, { ref: e, tabIndex: -1, styles: ey, children: (() => { switch (E.type) {
                    case eu.COMPARISON_TABLE: return (0, t.jsx)(w.PremiumComparisonTableStep, { isExiting: k, paywallType: o, onNext: () => N(E.type), onClose: G, closeButtonType: E.closeButtonType, showMoneyBackGuarantee: T, trialLength: L, referrer: d });
                    case eu.TIMELINE: return (0, t.jsx)(en, { isExiting: k, onNext: () => N(E.type), trialLength: L });
                    case eu.RUX_PROMO: return (0, t.jsx)(q, { isExiting: k, onNext: () => N(E.type), paywall: n, useMatureDiscountPresentation: b });
                    case eu.PLANS: return (0, t.jsx)(f.PaywallPlanStep, { isExiting: k, isProPlan: !!s, onNext: () => N(E.type), paywallType: o, referrer: d, showMoneyBackGuarantee: T, trialLength: L });
                    case eu.PRIVACY_NOTICE: return (0, t.jsx)(h.PaywallPrivacyNoticeStep, { isExiting: k, onNext: () => N(E.type) });
                    default: {
                        let e = E.type;
                        m.captureException(Error(`Unknown step in MultistepPaywall getMultiStepScreen: ${e}`));
                        return null;
                    }
                } })() })] }); }, ef = ({ closePath: e, isModal: a, isShorterPaywall: s = false, paywall: i, paywallLocation: l, ...r }) => { let n = "MaturePaywallType" === i.__typename ? i.moneyBackGuaranteeDays ?? null : null; return (0, t.jsx)(eo.PaywallProviders, { closePath: e, isModal: a, paywall: i, paywallLocation: l, children: (0, t.jsx)(ei.ShorterPaywallContext.Provider, { value: s, children: (0, t.jsx)(eg, { ...r, paywall: i, moneyBackGuaranteeDays: n, useMatureDiscountPresentation: (0, ec.isMatureDiscountPaywall)(i) }) }) }); };
    e.s(["MultiStepPaywall", 0, ef], 408223);
    var eh = e.i(186775);
    function ew(e) { switch (e.__typename) {
        case "StandardTrialPaywall": return e.plan.tier === ee.Tier.Pro;
        case "MaturePaywallType":
        case "UpgradePaywallType": return null != e.proMonth || null != e.proYear || null != e.familyProYear;
        default: return false;
    } }
    e.s(["isProPaywall", 0, ew], 752937);
    let eb = (e, t, a, s = "x", i = "none") => { let l = []; "rux_promo" === e && l.push({ closeButtonType: i, type: eu.RUX_PROMO }); a || l.push({ closeButtonType: s, type: eu.COMPARISON_TABLE }); t && l.push({ closeButtonType: s, type: eu.TIMELINE }); l.push({ closeButtonType: s, type: eu.PLANS }); return l; };
    e.s(["buildSteps", 0, eb], 426359);
    var ej = e.i(529205);
    let eC = _.css.raw({ borderRadius: "none", boxShadow: "none", display: "block", gap: "0", marginBlock: "0", maxWidth: "100vw", minHeight: "100dvh", padding: "0", transition: "opacity 200ms cubic-bezier(0, 0, 0.2, 1), transform 200ms cubic-bezier(0, 0, 0.2, 1)", transform: "none", width: "100vw", "&[data-ending-style]": { transition: "opacity 100ms cubic-bezier(0.4, 0, 1, 1), transform 100ms cubic-bezier(0.4, 0, 1, 1)" } }), eM = _.css.raw({ minHeight: "100dvh", width: "full" }), ev = _.css.raw({ transition: "opacity 200ms cubic-bezier(0, 0, 0.2, 1)", "&[data-ending-style]": { transition: "opacity 100ms cubic-bezier(0.4, 0, 1, 1)" } }), eP = _.css.raw({ transition: "none", "&[data-starting-style], &[data-ending-style]": { opacity: 1, transform: "none", transition: "none" } }), eS = _.css.raw({ transition: "none", "&[data-starting-style], &[data-ending-style]": { opacity: 1, transition: "none" } }), eL = _.css.raw(eC, eP), eF = _.css.raw(ev, eS), ek = (e, t) => { t.cancel(); }, eA = ({ closeButtonType: e, disableAnimation: i = false, enableMultiStepUpgrade: l, isModal: r = false, isOpen: n, isSupervised: m = false, onClose: x, paywall: y, paywallLocation: g = eh.PaywallLocation.STANDALONE, referrer: f = null, skipComparisonTable: h = false, successRedirectUrl: w }) => { let b = (0, s.useIntl)(), j = y?.__typename, C = "StandardTrialPaywall" === j, M = "rux_promo" !== f || (0, ec.isRuxDiscountPaywall)(y) ? f : null, v = (0, ec.isMatureDiscountPaywall)(y), P = h || v && "rux_promo" !== M, { isLoading: S, isTreatment: L } = (0, ei.useShorterPaywallExperiment)({ active: n && null != y, eligible: !m, paywallType: j, waitForArm: C && !P }), F = eb(M, C, P || L && C, e, v ? "x" : "none"), k = null != y && ew(y), A = (0, a.useRef)(null), I = (0, ej.hasAllPlanOffers)(y) || (l ?? k); return (0, t.jsxs)(d.Modal, { disablePointerDismissal: true, onOpenChange: ek, open: n, children: [(0, t.jsx)(d.ModalOverlay, { styles: i ? eF : ev }), (0, t.jsx)(d.ModalContent, { "aria-label": b.formatMessage({ defaultMessage: "Brilliant Premium", id: "iPM3aJ" }), initialFocus: A, scrollBehavior: "outside", styles: i ? eL : eC, children: m ? (0, t.jsx)(u.AskParentToSubscribe, { onDismiss: x, paywallLocation: g }) : !y || S ? (0, t.jsx)(o.Center, { styles: eM, children: (0, t.jsx)(c.Spinner, { size: "xl" }) }) : "UpgradePaywallType" !== y.__typename || I ? (0, t.jsx)(ef, { contentRef: A, isModal: r, isShorterPaywall: L, paywallLocation: g, isProPlan: k, onExitOverride: x, paywall: y, paywallType: y.__typename, referrer: f, steps: F, successRedirectUrl: w }) : (0, t.jsx)(p.ModalUpgradePaywall, { onDismiss: x, paywall: y, paywallLocation: g }) })] }); };
    var eI = e.i(97693), eT = e.i(437256), eD = e.i(832531);
    let eB = eT.gql `
    fragment ApiPlanAttributes on ApiPlan {
  amount
  trialPeriodDays
  checkoutHref
  discount {
    type
    name
    percentOff
    percentOffDecimal
  }
  recurring {
    interval
    intervalCount
  }
  tier
  planType
  numSeats
  requiresParentConsent
  priceDisplayAmounts {
    familyPlanUpgradeMonthlyAmount
    yearUpgradeMonthlyAmount
    savingsPreview {
      percentOffDecimal
    }
  }
}
    `;
    var e_ = e.i(762681), eH = e.i(190078), eR = e.i(531384);
    e.i(471001);
    e.i(893033);
    e.i(955992);
    let eE = {}, eU = eT.gql `
    query GetPaywall($route: String!, $location: Location!, $context: PaywallContext) {
  session {
    activeUser {
      id
      capabilities {
        billingSurfaces {
          allowed
        }
      }
      plan {
        entitlement {
          hasAccess
        }
      }
      activity {
        joinedAt
      }
      payment {
        subscriptionIsActiveTrial
      }
    }
    utmParams {
      ...UTMParamParts
    }
  }
  paywall(location: $location, context: $context) {
    __typename
    ... on ClassicPaywallType {
      __typename
    }
    ... on UpgradePaywallType {
      currency
      allPlansExperimentKey
      offers {
        ...ApiPlanAttributes
      }
      year {
        ...ApiPlanAttributes
      }
      lifetime {
        ...ApiPlanAttributes
      }
      family {
        ...ApiPlanAttributes
      }
      proMonth {
        ...ApiPlanAttributes
      }
      proYear {
        ...ApiPlanAttributes
      }
      familyProYear {
        ...ApiPlanAttributes
      }
      highlightFamily
    }
    ... on MaturePaywallType {
      currency
      allPlansExperimentKey
      offers {
        ...ApiPlanAttributes
      }
      month {
        ...ApiPlanAttributes
      }
      year {
        ...ApiPlanAttributes
      }
      lifetime {
        ...ApiPlanAttributes
      }
      family {
        ...ApiPlanAttributes
      }
      proMonth {
        ...ApiPlanAttributes
      }
      proYear {
        ...ApiPlanAttributes
        discount {
          discountId
        }
      }
      familyProYear {
        ...ApiPlanAttributes
        discount {
          discountId
        }
      }
      highlightFamily
      moneyBackGuaranteeDays
      nuxDismissible
    }
    ... on StandardTrialPaywall {
      currency
      allPlansExperimentKey
      offers {
        ...ApiPlanAttributes
      }
      plan {
        ...ApiPlanAttributes
        discount {
          discountId
        }
      }
      family {
        ...ApiPlanAttributes
        discount {
          discountId
        }
      }
      highlightFamily
      trialLength
      nuxDismissible
    }
  }
  analytics {
    ...AnalyticsParts
  }
  banner(route: $route) {
    ...BannerFull
  }
}
    ${eD.UtmParamPartsFragmentDoc}
${eB}
${e_.AnalyticsPartsFragmentDoc}
${eH.BannerFullFragmentDoc}`;
    var eG = e.i(397884), eO = e.i(548225);
    function eN(e, t) { switch (e) {
        case eh.PaywallLocation.ENDSTATE:
        case eh.PaywallLocation.MID_LESSON:
        case eh.PaywallLocation.NUX:
        case eh.PaywallLocation.RUX:
        case eh.PaywallLocation.STANDALONE: return e;
    } switch (t) {
        case "nux": return eh.PaywallLocation.NUX;
        case "reactivation_survey":
        case "rux":
        case "rux_promo": return eh.PaywallLocation.RUX;
        case "tutor": return eh.PaywallLocation.MID_LESSON;
        default: return eh.PaywallLocation.STANDALONE;
    } }
    e.s(["resolvePaywallAnalyticsLocation", 0, eN], 721977);
    var eV = e.i(592518);
    let ez = (0, eG.createLogger)("paywall-modal"), eW = e => (0, t.jsx)(r.SupportEmailLink, { color: "secondary", children: e }), eY = (0, a.createContext)({ isOpen: false, isPaywallLoading: true, paywall: null, closePaywall: () => undefined, openPaywall: () => undefined, prefetch: () => undefined });
    e.s(["PaywallModalContext", 0, eY, "PaywallModalProvider", 0, ({ children: e }) => { var r; let o, d, c = (0, i.useRouter)(), [u, p] = (0, a.useState)(false), [m, x] = (0, a.useState)(null), [y, g] = (0, a.useState)(false), [f, h] = (0, a.useState)(), [w, b] = (0, a.useState)(null), j = (0, s.useIntl)(), C = (0, eO.useCloudflareGeo)({}), { data: M } = (0, eI.useGetCommonDataQuery)(), v = (0, eV.shouldAskParentToSubscribe)(M?.session?.activeUser), { data: P, error: S, loading: L } = (r = { skip: !y || !C || v, variables: { context: w, location: { countryCode: C?.countryCode ?? "us", postalCode: C?.postalCode ?? "98101" }, route: "/subscribe/" } }, d = { ...eE, ...r }, eR.useQuery(eU, d)), F = !v && (!y || !C || L); (0, a.useEffect)(() => { let e = P?.paywall; if ("rux_promo" === f && e && "ClassicPaywallType" !== e.__typename && (0, ec.isRuxDiscountPaywall)(e) && !(0, ec.isMatureDiscountPaywall)(e)) {
            (0, n.preloadRuxPromoIllustration)().catch(() => undefined);
        } }, [P?.paywall, f]); let k = (0, a.useCallback)(e => { g(true); b(e?.context === "nux" ? ee.PaywallContext.Nux : null); h(e?.referrer); }, []), A = (0, H.useResolvedColorMode)(), I = (0, a.useCallback)(() => { m?.onClose?.(); m?.keepOpenWhenExiting || ((0, R.restoreColorMode)(A), p(false)); }, [A, m]), T = (0, a.useCallback)(() => { l.toast.error(j.formatMessage({ defaultMessage: "Something went wrong, try again", id: "M3TaAw" }), { closeButton: true, description: j.formatMessage({ defaultMessage: "If problem persists, contact support at <emailLink>support@brilliant.org</emailLink>", id: "MHaLdV" }, { emailLink: eW }), dismissible: true, duration: 5e3, position: "bottom-center" }); }, [j]), D = P?.paywall, B = D && "ClassicPaywallType" !== D.__typename ? D : null, _ = (0, a.useCallback)(e => { if (S) {
            T();
            ez.error(`Error fetching paywall in openPaywall: ${S.message}`);
            return;
        } x(e ?? null); p(true); }, [S, T]), E = B?.__typename === "MaturePaywallType" || B?.__typename === "StandardTrialPaywall" ? B.nuxDismissible : null; if (null != E) {
            (o = E ? "x" : "none");
        } (0, a.useEffect)(() => { if (u && S) {
            (I(), T());
        } }, [u, S, I, T]); (0, a.useEffect)(() => { let e = () => { if (u) {
            p(false);
        } }; c.events.on("routeChangeComplete", e); return () => c.events.off("routeChangeComplete", e); }, [u, c.events]); let U = (0, a.useMemo)(() => ({ closePaywall: I, isOpen: u, isPaywallLoading: F, openPaywall: _, paywall: B, prefetch: k }), [I, u, F, _, B, k]); return (0, t.jsxs)(eY.Provider, { value: U, children: [e, (0, t.jsx)(eA, { closeButtonType: o ?? m?.closeButtonType, disableAnimation: m?.disableAnimation, enableMultiStepUpgrade: m?.enableMultiStepUpgrade, isModal: m?.isModal, isOpen: u, isSupervised: v, paywallLocation: eN(m?.paywallLocation, m?.referrer), onClose: I, paywall: B, referrer: m?.referrer, skipComparisonTable: m?.skipComparisonTable, successRedirectUrl: m?.successRedirectUrl })] }); }], 588897);
};
