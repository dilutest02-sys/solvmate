// Chunk: 0xl4_q3xpb6i6.js
// Module IDs: 63196
const moduleFactory = e => {
    "use strict";
    e.i(305826);
    var t = e.i(97693), s = e.i(437256), a = e.i(531384);
    e.i(471001);
    e.i(893033);
    e.i(955992);
    let r = {}, i = s.gql `
    query GetSingleChildUpgradeState {
  session {
    activeUser {
      id
      children {
        id
      }
      payment {
        subscriptionIsActiveTrial
      }
    }
  }
}
    `;
    var n = e.i(430815);
    e.s(["useSingleChildFamilyUpgrade", 0, function () { var e; let s, { data: o } = (0, t.useGetCommonDataQuery)({}), l = o?.session?.activeUser, d = !!l?.payment?.isManagedSubscriptionOwner, { data: c, loading: u } = (e = { skip: !d }, s = { ...r, ...e }, a.useQuery(i, s)); if (!d)
            return { canUpgrade: false, isSingleChildOwner: d, loading: false }; let g = c?.session?.activeUser; return { canUpgrade: null !== function ({ canUpgradeToFamilyPlan: e, isManagedSubscriptionOwner: t, provider: s }) { return t ? s === n.PlanPaymentProvider.Stripe ? e ? "stripe" : null : s === n.PlanPaymentProvider.Apple || s === n.PlanPaymentProvider.Google ? "app" : null : null; }({ canUpgradeToFamilyPlan: !!l?.payment?.canUpgradeToFamilyPlan, isManagedSubscriptionOwner: true, provider: l?.plan?.payment?.provider }) && (g?.children.length ?? 0) > 0 && !g?.payment.subscriptionIsActiveTrial, isSingleChildOwner: d, loading: u }; }], 63196);
};
