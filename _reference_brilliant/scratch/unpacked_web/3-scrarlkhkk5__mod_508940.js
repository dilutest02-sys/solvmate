// Chunk: 3-scrarlkhkk5.js
// Module IDs: 508940
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), r = e.i(130197);
    let s = (0, r.createContext)({ banner: null, bannerHeight: 0, hasBanner: false, setBanner: () => undefined, setBannerHeight: () => undefined });
    e.s(["BannerProvider", 0, ({ children: e }) => { let [i, a] = r.default.useState(null), [n, l] = r.default.useState(0), o = (0, r.useMemo)(() => ({ banner: i, bannerHeight: n, hasBanner: !!i, setBanner: a, setBannerHeight: l }), [i, n]); return (0, t.jsx)(s.Provider, { value: o, children: e }); }, "useBanner", 0, () => { let e = (0, r.useContext)(s); if (undefined === e)
            throw Error("useBanner must be used within a BannerProvider"); return e; }]);
};
