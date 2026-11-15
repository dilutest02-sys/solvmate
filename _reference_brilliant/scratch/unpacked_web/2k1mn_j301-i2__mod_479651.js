// Chunk: 2k1mn_j301-i2.js
// Module IDs: 479651
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), a = e.i(588897);
    e.i(305826);
    var s = e.i(97693);
    e.s(["usePaywallModal", 0, function (e) { let { closePaywall: r, isOpen: i, openPaywall: o, prefetch: l } = (0, t.useContext)(a.PaywallModalContext), { data: n } = (0, s.useGetCommonDataQuery)(), d = !!n?.session?.activeUser, c = e?.context, g = e?.referrer; (0, t.useEffect)(() => { l({ context: c, referrer: g }); }, [l, c, g]); return { closePaywall: r, getModalLinkProps: (0, t.useCallback)(({ href: e, onClick: t, paywallOptions: a }) => ({ href: e, onClick: e => { t?.(e); e.defaultPrevented || d && (e.preventDefault(), o(a)); } }), [d, o]), isOpen: i, openPaywall: o }; }]);
};
