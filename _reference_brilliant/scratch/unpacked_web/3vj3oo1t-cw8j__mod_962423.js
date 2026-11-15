// Chunk: 3vj3oo1t-cw8j.js
// Module IDs: 962423
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), r = e.i(907287), a = e.i(455854), n = e.i(45991);
    let i = [n.EXPERIMENTS.out_all_plans_paywall_09_2026, n.EXPERIMENTS.out_all_plans_paywall_mature_09_2026, n.EXPERIMENTS.olw_nux_price_10_2026, n.EXPERIMENTS.olw_rux_price_10_2026], l = () => undefined, s = e => { let t, r = i.find(t => t.key === e), s = r ?? n.EXPERIMENTS.out_all_plans_paywall_09_2026, o = (0, a.useExperiment)(s), u = o.variant?.value, d = undefined === u || s.variants.some(e => e === u); null != r && (t = d ? u : "control"); return { experimentArm: t, trackExperimentExposure: d ? o.trackExperimentExposure : l }; };
    e.s(["useAllPlansPaywallAnalytics", 0, e => { let { experimentArm: a, trackExperimentExposure: n } = s(e), { csrVariantsState: i } = (0, t.useContext)(r.AmplitudeExperimentationContext), l = "loading" !== i, o = (0, t.useRef)(undefined); o.current = a ?? undefined; let [u, d] = (0, t.useState)(false), c = (0, t.useRef)(false); (0, t.useEffect)(() => { if (u && null != a && l && !c.current) {
            (c.current = true, n());
        } }, [l, a, u, n]); return { markPaywallViewed: (0, t.useCallback)(() => d(true), []), paywallExperimentArm: o }; }, "useAllPlansPaywallExperiment", 0, s]);
};
