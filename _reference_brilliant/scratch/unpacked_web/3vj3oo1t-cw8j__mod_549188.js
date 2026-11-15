// Chunk: 3vj3oo1t-cw8j.js
// Module IDs: 549188, 228460, 176856, 622334, 422362, 529205, 512446, 359785
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), r = e.i(130197), a = e.i(738619);
    e.i(305826);
    var n = e.i(430815);
    let i = { LIFETIME: "lifetime", MONTH: "month", YEAR: "year" }, l = "family", s = "group", o = "individual";
    var u = e.i(755226);
    let d = { [n.Tier.Premium]: "premium", [n.Tier.Pro]: "pro" };
    function c(e) { return e.map(e => ({ amount: parseFloat(e.amount), discountRate: e.discount?.percentOff ? e.discount.percentOff / 100 : 0, recurringInterval: i[e.recurring?.interval ?? "LIFETIME"], recurringIntervalCount: e.recurring?.intervalCount ?? 1, seatModel: function (e) { if (e.numSeats && e.numSeats > 1)
            if (e.planType === n.ApiPlanType.Family)
                return l;
            else
                return s; return o; }(e), tier: d[e.tier] })); }
    function p(e, t) { switch (e) {
        case "GiftPaywall": return "gift";
        case "GroupPaywall":
        case "MaturePaywallType": return "direct";
        case "StandardTrialPaywall": return t && t > 0 ? "trial" : "direct";
        case "UpgradePaywallType": return "upgrade";
        default: return (0, u.unreachableCase)(e);
    } }
    function m(e, t, r, a = "USD", n) { let i = c(e); return { currencyCode: a, hasCoupon: e.some(e => (e.discount?.percentOff ?? 0) > 0), paywallLocation: r, paywallType: p(t, n), planType: i }; }
    e.s(["getFormattedGroupPaywallEvent", 0, function (e, t, r = "USD") { return { currencyCode: r, hasCoupon: false, paywallLocation: t, paywallType: "direct", planType: [{ amount: parseFloat(e.amount), discountRate: 0, recurringInterval: i.YEAR, recurringIntervalCount: 1, seatModel: s, tier: "premium" }] }; }, "getFormattedPaywallViewedEvent", 0, m, "getFormattedPlanCardClickedEvent", 0, function (e, t, r, a = "USD") { let n = c(e); return { currencyCode: a, paywallLocation: r, paywallType: p(t, undefined), planType: n }; }], 228460);
    let y = { name: "paywall_interval_toggled", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { currencyCode: { name: "currency_code", type: "string", required: true }, paywallExperimentArm: { name: "paywall_experiment_arm", type: "string", required: false }, paywallLocation: { name: "paywall_location", type: "enum", required: true, values: ["endstate", "mid_lesson", "modal", "nux", "page", "rux", "standalone"] }, paywallType: { name: "paywall_type", type: "string", required: true }, planType: { name: "plan_type", type: "list", required: true, items: "object", object: { fields: { amount: { key: "amount", name: "amount", type: "float", required: true }, discountRate: { key: "discountRate", name: "discount_rate", type: "float", required: true }, recurringInterval: { key: "recurringInterval", name: "recurring_interval", type: "enum", required: true, values: ["lifetime", "month", "year"] }, recurringIntervalCount: { key: "recurringIntervalCount", name: "recurring_interval_count", type: "integer", required: true }, seatModel: { key: "seatModel", name: "seat_model", type: "enum", required: true, values: ["family", "group", "individual"] }, tier: { key: "tier", name: "tier", type: "enum", required: true, values: ["core", "core_library", "math_foundations", "premium", "pro", "tutor"] } } } }, recurringInterval: { name: "recurring_interval", type: "enum", required: true, values: ["lifetime", "month", "year"] } } }, f = { name: "paywall_step_continue_clicked", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { currencyCode: { name: "currency_code", type: "string", required: true }, paywallExperimentArm: { name: "paywall_experiment_arm", type: "string", required: false }, paywallLocation: { name: "paywall_location", type: "enum", required: true, values: ["endstate", "mid_lesson", "modal", "nux", "page", "rux", "standalone"] }, paywallStep: { name: "paywall_step", type: "enum", required: true, values: ["comparison_table", "long", "plans", "privacy_notice", "rux_promo", "short", "timeline"] }, paywallType: { name: "paywall_type", type: "string", required: true }, planType: { name: "plan_type", type: "list", required: true, items: "object", object: { fields: { amount: { key: "amount", name: "amount", type: "float", required: true }, discountRate: { key: "discountRate", name: "discount_rate", type: "float", required: true }, recurringInterval: { key: "recurringInterval", name: "recurring_interval", type: "enum", required: true, values: ["lifetime", "month", "year"] }, recurringIntervalCount: { key: "recurringIntervalCount", name: "recurring_interval_count", type: "integer", required: true }, seatModel: { key: "seatModel", name: "seat_model", type: "enum", required: true, values: ["family", "group", "individual"] }, tier: { key: "tier", name: "tier", type: "enum", required: true, values: ["core", "core_library", "math_foundations", "premium", "pro", "tutor"] } } } } } }, g = { name: "paywall_viewed", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { currencyCode: { name: "currency_code", type: "string", required: false }, hasCoupon: { name: "has_coupon", type: "boolean", required: false }, multistepPaywallStep: { name: "multistep_paywall_step", type: "enum", required: false, values: ["comparison", "plan", "timeline"] }, paywallExperimentArm: { name: "paywall_experiment_arm", type: "string", required: false }, paywallLocation: { name: "paywall_location", type: "enum", required: true, values: ["endstate", "mid_lesson", "modal", "nux", "page", "rux", "standalone"] }, paywallStep: { name: "paywall_step", type: "enum", required: false, values: ["comparison_table", "long", "plans", "privacy_notice", "rux_promo", "short", "timeline"] }, paywallType: { name: "paywall_type", type: "string", required: true }, planType: { name: "plan_type", type: "list", required: true, items: "object", object: { fields: { amount: { key: "amount", name: "amount", type: "float", required: true }, discountRate: { key: "discountRate", name: "discount_rate", type: "float", required: true }, recurringInterval: { key: "recurringInterval", name: "recurring_interval", type: "enum", required: true, values: ["lifetime", "month", "year"] }, recurringIntervalCount: { key: "recurringIntervalCount", name: "recurring_interval_count", type: "integer", required: true }, seatModel: { key: "seatModel", name: "seat_model", type: "enum", required: true, values: ["family", "group", "individual"] }, tier: { key: "tier", name: "tier", type: "enum", required: true, values: ["core", "core_library", "math_foundations", "premium", "pro", "tutor"] } } } }, promoType: { name: "promo_type", type: "enum", required: false, values: ["back_to_school", "black_friday", "christmas", "cyber_monday", "mature_user_discount", "new_years", "pi_day", "premium", "trial"] } } };
    e.s(["paywallViewed", 0, g], 176856);
    let h = { name: "plan_card_clicked", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { currencyCode: { name: "currency_code", type: "string", required: true }, paywallExperimentArm: { name: "paywall_experiment_arm", type: "string", required: false }, paywallLocation: { name: "paywall_location", type: "enum", required: true, values: ["endstate", "mid_lesson", "modal", "nux", "page", "rux", "standalone"] }, paywallType: { name: "paywall_type", type: "string", required: true }, planType: { name: "plan_type", type: "list", required: true, items: "object", object: { fields: { amount: { key: "amount", name: "amount", type: "float", required: true }, discountRate: { key: "discountRate", name: "discount_rate", type: "float", required: true }, recurringInterval: { key: "recurringInterval", name: "recurring_interval", type: "enum", required: true, values: ["lifetime", "month", "year"] }, recurringIntervalCount: { key: "recurringIntervalCount", name: "recurring_interval_count", type: "integer", required: true }, seatModel: { key: "seatModel", name: "seat_model", type: "enum", required: true, values: ["family", "group", "individual"] }, tier: { key: "tier", name: "tier", type: "enum", required: true, values: ["core", "core_library", "math_foundations", "premium", "pro", "tutor"] } } } } } }, v = { name: "subscribe_clicked", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { currencyCode: { name: "currency_code", type: "string", required: true }, paywallCtaType: { name: "paywall_cta_type", type: "string", required: true }, paywallExperimentArm: { name: "paywall_experiment_arm", type: "string", required: false }, paywallType: { name: "paywall_type", type: "string", required: true }, planType: { name: "plan_type", type: "list", required: true, items: "object", object: { fields: { amount: { key: "amount", name: "amount", type: "float", required: true }, discountRate: { key: "discountRate", name: "discount_rate", type: "float", required: true }, recurringInterval: { key: "recurringInterval", name: "recurring_interval", type: "enum", required: true, values: ["lifetime", "month", "year"] }, recurringIntervalCount: { key: "recurringIntervalCount", name: "recurring_interval_count", type: "integer", required: true }, seatModel: { key: "seatModel", name: "seat_model", type: "enum", required: true, values: ["family", "group", "individual"] }, tier: { key: "tier", name: "tier", type: "enum", required: true, values: ["core", "core_library", "math_foundations", "premium", "pro", "tutor"] } } } } } };
    e.s(["subscribeClicked", 0, v], 622334);
    var C = e.i(186775), b = e.i(74357), w = e.i(962423), x = e.i(506583);
    function M(e, t) { if (null == t)
        return { amountDiscounted: null, totalAfterDiscount: null }; let r = "string" == typeof e ? parseFloat(e) : e, a = parseFloat(t) / 100; if (Number.isNaN(a) || a <= 0 || a >= 1)
        return { amountDiscounted: null, totalAfterDiscount: null }; let n = r * (1 - a); return { amountDiscounted: r - n, totalAfterDiscount: n }; }
    function F(e, t, r, a) { let i, l = parseFloat(e), { totalAfterDiscount: s } = M(i = t === n.RecurringInterval.Month ? 3 === r ? l / 3 : l : l / 12, a?.percentOffDecimal); return { discountedMonthlyAmount: s, originalMonthlyAmount: i }; }
    function T(e) { return JSON.stringify([e.planType, e.tier, e.interval ?? e.kind, e.intervalCount, e.numSeats, e.checkoutHref]); }
    function I(e) { let t = Number(e.amount) * (e.planType === n.ApiPlanType.Family ? e.numSeats ?? 1 : 1) / ((e.recurring?.interval === n.RecurringInterval.Year ? 12 : 1) * (e.recurring?.intervalCount ?? 1)), { totalAfterDiscount: r } = M(t, e.discount?.percentOffDecimal); return { discountedMonthlyAmount: r, originalMonthlyAmount: t }; }
    function _(e) { let t = e.filter(e => e.interval === n.RecurringInterval.Year), r = t.length ? t : e; return r.find(e => e.isHighlighted) ?? r[0]; }
    function A(e, t, r) { let a = e.filter(e => e.interval === t); return a.find(e => e.planType === r?.planType && e.tier === r?.tier) ?? a.find(e => e.isHighlighted) ?? a[0]; }
    function P(e, t, r = "USD", a = false, i = false) { let l = (0, x.useIntl)(), s = e => l.formatNumber(e, { currency: r, style: "currency", trailingZeroDisplay: "stripIfInteger" }), o = "UpgradePaywallType" === e && t.some(e => e.recurring?.interval === n.RecurringInterval.Year && "FAMILY" !== e.planType), d = "UpgradePaywallType" !== e || i ? undefined : t.find(e => e.recurring?.interval === n.RecurringInterval.Month && e.planType !== n.ApiPlanType.Family), c = "UpgradePaywallType" === e && t.some(e => "PRO" === e.planType), p = t.some(e => "FAMILY" === e.planType), m = t.some(e => e.recurring?.interval === n.RecurringInterval.Month), y = a && p; return t.reduce((t, r) => { let a = r.planType === n.ApiPlanType.Family, f = parseFloat(r.amount) * (a ? r.numSeats ?? 1 : 1), { amountDiscounted: g, totalAfterDiscount: h } = M(f, r.discount?.percentOffDecimal), v = function (e, t, r) { switch (e) {
        case "GroupPaywall": return true;
        case "UpgradePaywallType":
            if (r)
                return t.recurring?.interval === n.RecurringInterval.Year && "FAMILY" !== t.planType;
            return "FAMILY" === t.planType || t.recurring?.interval === n.RecurringInterval.Year;
        case "GiftPaywall":
        case "MaturePaywallType": return "FAMILY" !== t.planType && t.recurring?.interval === n.RecurringInterval.Year;
        case "StandardTrialPaywall": return "FAMILY" !== t.planType;
    } }(e, r, c), C = v; if (i) {
        (C = !a);
    } if (y) {
        (C = a);
    } let b = !i && (y ? C : v), w = function (e, t, r, a, i) { let l = t.recurring?.interval ?? null, s = t.recurring?.intervalCount ?? null; if (t.planType === n.ApiPlanType.Family)
        return r.formatMessage({ defaultMessage: "Family", id: "rzCvRt" }); switch (e) {
        case "GroupPaywall": return r.formatMessage({ defaultMessage: "Group", id: "HpoDwk" });
        case "GiftPaywall":
        case "MaturePaywallType": switch (l) {
            case null: return r.formatMessage({ defaultMessage: "Lifetime", id: "kIqo6h" });
            case n.RecurringInterval.Month:
                if (3 === s)
                    return r.formatMessage({ defaultMessage: "3 months", id: "D0xe/T" });
                if (t.planType === n.ApiPlanType.SingleChild)
                    return r.formatMessage({ defaultMessage: "Single Child Monthly", id: "CAf3+c" });
                return r.formatMessage({ defaultMessage: "Monthly", id: "wYsv4Z" });
            case n.RecurringInterval.Year:
                if (t.planType === n.ApiPlanType.SingleChild)
                    return r.formatMessage({ defaultMessage: "Single Child Annual", id: "od9/6+" });
                if (i)
                    return r.formatMessage({ defaultMessage: "Individual", id: "IgB6GU" });
                return r.formatMessage({ defaultMessage: "Annual", id: "2C6TrW" });
            default: (0, u.unreachableCase)(l);
        }
        case "UpgradePaywallType": switch (l) {
            case null: return r.formatMessage({ defaultMessage: "Lifetime", id: "kIqo6h" });
            case n.RecurringInterval.Year: return r.formatMessage({ defaultMessage: "Annual", id: "2C6TrW" });
            case n.RecurringInterval.Month: return r.formatMessage({ defaultMessage: "Monthly", id: "wYsv4Z" });
            default: (0, u.unreachableCase)(l);
        }
        case "StandardTrialPaywall":
            if (t.planType === n.ApiPlanType.SingleChild)
                return r.formatMessage({ defaultMessage: "Single Child", id: "mgBCty" });
            if (a)
                return r.formatMessage({ defaultMessage: "Individual", id: "IgB6GU" });
            return r.formatMessage({ defaultMessage: "Premium", id: "C5xzTC" });
        default: (0, u.unreachableCase)(e);
    } }(e, r, l, p, y && !m); if (i && !a) {
        (w = r.planType === n.ApiPlanType.SingleChild ? l.formatMessage({ defaultMessage: "Single Child", id: "mgBCty" }) : l.formatMessage({ defaultMessage: "Individual", id: "IgB6GU" }));
    } let x = { cardTitleOverride: i ? null : function (e, t, r, a, n) { if ("FAMILY" === t.planType && a)
            return n.formatMessage({ defaultMessage: "Recommended", id: "VKfWR3" }); if ("UpgradePaywallType" === e && "FAMILY" === t.planType)
            if (r)
                return "Best value";
            else
                return "Annual plan"; return null; }(e, r, o, y, l), checkoutHref: r.checkoutHref, description: null, discount: r.discount ?? null, familyPlanUpgradeMonthlyAmount: a && r.priceDisplayAmounts?.familyPlanUpgradeMonthlyAmount ? s(parseFloat(r.priceDisplayAmounts.familyPlanUpgradeMonthlyAmount)) : null, hasCardTitle: b, interval: r.recurring?.interval, intervalCount: r.recurring?.intervalCount, isHighlighted: C, isSingleChild: r.planType === n.ApiPlanType.SingleChild, name: w, planType: r.planType ?? undefined, requiresParentConsent: r.requiresParentConsent, tier: r.tier, trialPeriodDays: r.trialPeriodDays ?? null }, T = r.recurring?.interval ?? null, _ = r.recurring?.intervalCount ?? null; if (T === n.RecurringInterval.Month) {
        let e = i || a ? I(r) : F(String(f), T, _ ?? 1, r.discount);
        t.push({ ...x, discountAmount: g ? s(g) : null, kind: "month", monthlyAmount: s(e.originalMonthlyAmount), monthlyDiscountAmount: e.discountedMonthlyAmount ? s(e.discountedMonthlyAmount) : null, numSeats: r.numSeats ?? undefined });
    }
    else if (T === n.RecurringInterval.Year) {
        let e = i || a ? I(r) : F(String(f), T, _ ?? 1, r.discount), l = s(e.originalMonthlyAmount), o = e.discountedMonthlyAmount ? s(e.discountedMonthlyAmount) : null;
        if (!a && d && !o) {
            let e = F(d.amount, n.RecurringInterval.Month, 1, d.discount);
            o = l;
            l = s(e.originalMonthlyAmount);
        }
        t.push({ ...x, annualAmount: s(f), annualDiscountAmount: h ? s(h) : null, discountAmount: g ? s(g) : null, kind: "year", monthlyAmount: l, monthlyDiscountAmount: o, numSeats: r.numSeats ?? undefined, yearUpgradeMonthlyAmount: r.priceDisplayAmounts?.yearUpgradeMonthlyAmount ? s(parseFloat(r.priceDisplayAmounts.yearUpgradeMonthlyAmount)) : null });
    }
    else
        t.push({ ...x, amount: s(f), discountAmount: g ? s(g) : null, kind: "lifetime", lifetimeDiscountAmount: h ? s(h) : null }); return t; }, []); }
    e.s(["calculateDiscount", 0, M, "calculateMonthlyAmounts", 0, F, "formatCurrency", 0, (e, t, r = "USD", a) => e.formatNumber(t, { currency: r, style: "currency", trailingZeroDisplay: a })], 422362);
    e.s(["getDefaultOffer", 0, _, "getOfferForInterval", 0, A, "getOfferMonthlyAmounts", 0, I, "getPlanKey", 0, T, "hasAllPlanOffers", 0, function (e) { return !!e?.offers?.length; }], 529205);
    e.s(["formatGroupPlan", 0, function (e, t, r = "USD") { let a = e => t.formatNumber(e, { currency: r, style: "currency", trailingZeroDisplay: "stripIfInteger" }), i = parseFloat(e.amount), l = a(i), s = a(i / 12), { aboveXSeats: o, firstXSeats: u, numSeats: d } = function (e) { let t = e.find(e => null !== e.upTo), r = e.find(e => null === e.upTo); if (!t || !r)
            throw Error("Invalid price tier configuration - missing required tiers"); if (!t.upTo)
            throw Error("First tier must specify upTo value"); return { aboveXSeats: r, firstXSeats: t, numSeats: t.upTo ?? 3 }; }(e.priceTiers), c = parseFloat(o.amount), p = parseFloat(u.amount); return { aboveXSeatsMonthlyAmount: a(c / 12), annualAmount: l, annualDiscountAmount: null, checkoutHref: "", discount: null, discountAmount: null, firstXSeatsTotalAmount: a(p / 12 * d), hasCardTitle: true, interval: e.recurring?.interval, intervalCount: e.recurring?.intervalCount, isHighlighted: true, isSingleChild: false, kind: "year", monthlyAmount: s, monthlyDiscountAmount: null, name: "Group", requiresParentConsent: false, tier: n.Tier.Premium, upToNumSeats: d, yearUpgradeMonthlyAmount: null }; }, "useFormattedPlans", 0, P], 512446);
    let S = "mature-user-discount", E = "tutor-rux";
    function D(e) { return e?.__typename === "MaturePaywallType" && (e.proYear?.discount?.discountId === S || e.familyProYear?.discount?.discountId === S); }
    function k(e) { return e?.__typename === "MaturePaywallType" && !!e.proMonth && e.proYear?.discount?.discountId === S && e.familyProYear?.discount?.discountId === S; }
    e.s(["isMatureDiscountPaywall", 0, k, "isRuxDiscountPaywall", 0, function (e) { return null != e && (k(e) || ("StandardTrialPaywall" === e.__typename ? e.plan.discount?.discountId === E || e.family?.discount?.discountId === E : "MaturePaywallType" === e.__typename && (e.proYear?.discount?.discountId === E || e.familyProYear?.discount?.discountId === E))); }, "paywallHasMatureDiscount", 0, D], 359785);
    let j = (0, r.createContext)({ checkoutHref: "#", discount: null, formattedPlans: [], offers: null, paywall: null, paywallEventType: "", paywallType: undefined, selectedPlan: undefined, showDiscountApplied: false, onPaywallStepContinueClicked: () => undefined, onPaywallViewed: () => undefined, onSubscribeClicked: () => undefined, selectInterval: () => undefined, setSelectedPlan: () => undefined });
    function L(e) { let t = []; switch (e.__typename) {
        case "UpgradePaywallType": {
            let r = e.proMonth, a = e.proYear, n = e.familyProYear;
            if (r) {
                t.push(r);
            }
            if (a) {
                t.push(a);
            }
            if (e.lifetime) {
                t.push(e.lifetime);
            }
            if (n) {
                t.push(n);
            }
            break;
        }
        case "GiftPaywall":
            e.month && t.push(e.month), e.year && t.push(e.year), e.lifetime && t.push(e.lifetime);
            break;
        case "MaturePaywallType": {
            let r = e.proMonth, a = e.proYear, n = e.familyProYear;
            if (r) {
                t.push(r);
            }
            if (a) {
                t.push(a);
            }
            if (e.lifetime) {
                t.push(e.lifetime);
            }
            if (n) {
                t.push(n);
            }
            break;
        }
        case "StandardTrialPaywall": {
            t.push(e.plan);
            let r = e.family;
            if (r) {
                t.push(r);
            }
        }
    } return t; }
    function R(e, t) { let r = (e.numSeats ?? 0) > 1 || "upToNumSeats" in e ? s : o; e.planType === n.ApiPlanType.Family && (r = l); return t.planType.filter(t => e.kind === t.recurringInterval && t.seatModel === r && t.tier === e.tier.toLowerCase() && t.recurringIntervalCount === (e.intervalCount ?? 1)); }
    e.s(["PlansContext", 0, j, "PlansProvider", 0, ({ children: e, paywall: l, paywallLocation: s = C.PaywallLocation.STANDALONE }) => { let o = "GiftPaywall" !== l.__typename && l.offers?.length ? l.offers : null, u = (0, r.useMemo)(() => o ?? L(l), [o, l]), d = l && "currency" in l ? l.currency : "USD", c = l.__typename, p = "highlightFamily" in l && l.highlightFamily, x = k(l), M = D(l), F = P(c, u, d, p, !!o), I = "StandardTrialPaywall" === l.__typename ? l.trialLength : undefined, S = "allPlansExperimentKey" in l ? l.allPlansExperimentKey : null, { markPaywallViewed: E, paywallExperimentArm: B } = (0, w.useAllPlansPaywallAnalytics)(S), q = o ? _(F) : F.find(e => e.isHighlighted) ?? F[0], [O, N] = (0, r.useState)(q && T(q)), U = F.find(e => T(e) === O) ?? q, z = o ? U?.trialPeriodDays ?? undefined : I, H = (0, r.useCallback)(e => { if (!o || e === U?.interval)
            return; let t = A(F, e, U); if (!t)
            return; N(T(t)); let r = m(o.filter(t => t.recurring?.interval === e), c, s, d, t.trialPeriodDays ?? undefined); (0, b.track)(y, { currencyCode: d, paywallExperimentArm: B.current, paywallLocation: s, paywallType: r.paywallType, planType: r.planType, recurringInterval: i[e] }); }, [F, o, d, B, s, c, U]), G = (0, r.useMemo)(() => m(u, c, s, d, z), [u, c, s, d, z]), { paywallType: Z } = G, Y = (0, a.useEventCallback)(e => { E(); (0, b.track)(g, { ...G, paywallExperimentArm: B.current, paywallStep: e, promoType: M ? C.PromoType.MATURE_USER_DISCOUNT : undefined }); }), W = (0, r.useCallback)(e => { if (!U)
            return; let t = R(U, G); (0, b.track)(f, { currencyCode: d, paywallExperimentArm: B.current, paywallLocation: G.paywallLocation, paywallStep: e, paywallType: G.paywallType, planType: t }); }, [U, G, d, B]), V = (0, r.useCallback)(e => { if (!U)
            return; let t = R(U, G); if (t) {
            (0, b.track)(v, { currencyCode: d, paywallCtaType: e, paywallExperimentArm: B.current, paywallType: G.paywallType, planType: t });
        } }, [d, G, B, U]), $ = (0, r.useCallback)(e => { N(T(e)); let t = R(e, G); if (t) {
            (0, b.track)(h, { currencyCode: d, paywallExperimentArm: B.current, paywallLocation: G.paywallLocation, paywallType: G.paywallType, planType: t });
        } }, [d, G, B]), K = F.find(e => e.discount && (o || e.planType !== n.ApiPlanType.Family))?.discount ?? null, Q = (0, r.useMemo)(() => ({ checkoutHref: U?.checkoutHref ?? "#", discount: K, formattedPlans: F, offers: o, onPaywallStepContinueClicked: W, onPaywallViewed: Y, onSubscribeClicked: V, paywall: l, paywallEventType: Z, paywallType: c, selectedPlan: U, selectInterval: H, setSelectedPlan: $, showDiscountApplied: x }), [U, F, o, H, Y, $, V, W, Z, c, l, x, K]); return (0, t.jsx)(j.Provider, { value: Q, children: e }); }, "getPlansArray", 0, L, "getSelectedPlanType", 0, R], 549188);
};
