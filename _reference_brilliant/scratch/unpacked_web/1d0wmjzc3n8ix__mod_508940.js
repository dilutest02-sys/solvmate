// Chunk: 1d0wmjzc3n8ix.js
// Module IDs: 508940
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), a = e.i(130197);
    let s = (0, a.createContext)({ banner: null, bannerHeight: 0, hasBanner: false, setBanner: () => undefined, setBannerHeight: () => undefined });
    e.s(["BannerProvider", 0, ({ children: e }) => { let [i, r] = a.default.useState(null), [l, n] = a.default.useState(0), o = (0, a.useMemo)(() => ({ banner: i, bannerHeight: l, hasBanner: !!i, setBanner: r, setBannerHeight: n }), [i, l]); return (0, t.jsx)(s.Provider, { value: o, children: e }); }, "useBanner", 0, () => { let e = (0, a.useContext)(s); if (undefined === e)
            throw Error("useBanner must be used within a BannerProvider"); return e; }]);
};
