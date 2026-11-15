// Chunk: 1tjm4gvguwv29.js
// Module IDs: 890002
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), a = e.i(130197), s = e.i(185322);
    let i = { name: "paywall_modal_closed", queue: "action_ui", flag: "is_action_ui", destinations: ["amplitude", "kinesis"], props: { currencyCode: { name: "currency_code", type: "string", required: false }, hasCoupon: { name: "has_coupon", type: "boolean", required: false }, multistepPaywallStep: { name: "multistep_paywall_step", type: "enum", required: false, values: ["comparison", "plan", "timeline"] }, paywallLocation: { name: "paywall_location", type: "enum", required: false, values: ["endstate", "mid_lesson", "modal", "nux", "page", "rux", "standalone"] }, paywallStep: { name: "paywall_step", type: "enum", required: false, values: ["comparison_table", "long", "plans", "privacy_notice", "rux_promo", "short", "timeline"] }, paywallType: { name: "paywall_type", type: "string", required: false }, planType: { name: "plan_type", type: "list", required: false, items: "object", object: { fields: { amount: { key: "amount", name: "amount", type: "float", required: true }, discountRate: { key: "discountRate", name: "discount_rate", type: "float", required: true }, recurringInterval: { key: "recurringInterval", name: "recurring_interval", type: "enum", required: true, values: ["lifetime", "month", "year"] }, recurringIntervalCount: { key: "recurringIntervalCount", name: "recurring_interval_count", type: "integer", required: true }, seatModel: { key: "seatModel", name: "seat_model", type: "enum", required: true, values: ["family", "group", "individual"] }, tier: { key: "tier", name: "tier", type: "enum", required: true, values: ["core", "core_library", "math_foundations", "premium", "pro", "tutor"] } } } } } };
    var l = e.i(186775), r = e.i(74357), n = e.i(61580);
    let o = (0, a.createContext)({ closeHref: "#", isModal: false, isNUXModal: false, isRenderedInEndstate: false, onCloseCallback: () => () => undefined, trackPaywallModalClosed: () => undefined });
    e.s(["ModalContext", 0, o, "ModalProvider", 0, ({ children: e, closePath: d, isModal: c = false, paywallLocation: u = l.PaywallLocation.STANDALONE }) => { let p = (0, s.useRouter)(), m = (0, n.useBaseUrl)(), x = (!p.query.close_path || Array.isArray(p.query.close_path) ? undefined : p.query.close_path) ?? d, y = x ? function (e, t) { try {
            let a = new URL(e, t);
            if (a.origin !== t)
                return;
            return a.href;
        }
        catch {
            return;
        } }(x, m) : undefined, [g] = (0, a.useState)(!!y || c), f = u === l.PaywallLocation.ENDSTATE || p.query.context === l.PaywallLocation.ENDSTATE, h = !f && g, w = (0, a.useCallback)(e => { (0, r.track)(i, { paywallStep: e }); }, []), b = (0, a.useCallback)(e => () => { if (g && y) {
            (w(e), p.push(y));
        } }, [g, y, w, p]), j = (0, a.useMemo)(() => ({ closeHref: y, isModal: g, isNUXModal: h, isRenderedInEndstate: f, onCloseCallback: b, trackPaywallModalClosed: w }), [g, h, f, y, b, w]); return (0, t.jsx)(o.Provider, { value: j, children: e }); }], 890002);
};
