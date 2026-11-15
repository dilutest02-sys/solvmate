// Chunk: 1tjm4gvguwv29.js
// Module IDs: 186622, 190078
const moduleFactory = e => {
    "use strict";
    var t = e.i(437256);
    let a = t.gql `
    fragment BannerFull on Banner {
  bannerClass
  countdownRemainingSeconds
  comparisonDiscount {
    percentOff
  }
  discountId
  discountName
  discountPercentOff
  sponsorPromotionName
  theme
}
    `;
    e.s(["BannerFullFragmentDoc", 0, a], 190078);
    var s = e.i(531384);
    e.i(471001);
    e.i(893033);
    e.i(955992);
    let i = {}, l = t.gql `
    query GetBanner($route: String!) {
  banner(route: $route) {
    ...BannerFull
  }
}
    ${a}`;
    e.s(["useGetBannerQuery", 0, function (e) { let t = { ...i, ...e }; return s.useQuery(l, t); }], 186622);
};
