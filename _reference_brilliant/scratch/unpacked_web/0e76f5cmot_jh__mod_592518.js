// Chunk: 0e76f5cmot_jh.js
// Module IDs: 592518
const moduleFactory = e => {
    "use strict";
    e.s(["isUserEligibleForPremiumNudge", 0, function (e) { return !!e?.payment?.canPurchasePremium; }, "shouldAskParentToSubscribe", 0, function (e) { return !!e?.capabilities && !e.capabilities.billingSurfaces.allowed && !e.plan?.entitlement.hasAccess; }]);
};
