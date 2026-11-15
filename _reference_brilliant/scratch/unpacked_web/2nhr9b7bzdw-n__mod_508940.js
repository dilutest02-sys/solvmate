// Chunk: 2nhr9b7bzdw-n.js
// Module IDs: 508940
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), r = e.i(130197);
    let n = (0, r.createContext)({ banner: null, bannerHeight: 0, hasBanner: false, setBanner: () => undefined, setBannerHeight: () => undefined });
    e.s(["BannerProvider", 0, ({ children: e }) => { let [i, a] = r.default.useState(null), [s, o] = r.default.useState(0), l = (0, r.useMemo)(() => ({ banner: i, bannerHeight: s, hasBanner: !!i, setBanner: a, setBannerHeight: o }), [i, s]); return (0, t.jsx)(n.Provider, { value: l, children: e }); }, "useBanner", 0, () => { let e = (0, r.useContext)(n); if (undefined === e)
            throw Error("useBanner must be used within a BannerProvider"); return e; }]);
};
