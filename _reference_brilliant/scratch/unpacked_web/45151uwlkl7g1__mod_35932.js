// Chunk: 45151uwlkl7g1.js
// Module IDs: 35932
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "Image", { enumerable: true, get: function () { return x; } });
    let i = e.r(840769), o = e.r(127851), a = e.r(566806), s = o._(e.r(130197)), n = i._(e.r(473832)), l = i._(e.r(292743)), d = e.r(792882), c = e.r(477306), u = e.r(806516), p = e.r(579939), h = i._(e.r(931641)), f = e.r(653845), m = { deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840], imageSizes: [32, 48, 64, 96, 128, 256, 384], qualities: [75, 90], path: "/_next/image/", loader: "custom", dangerouslyAllowSVG: false, unoptimized: false };
    function g(e, t, r, i, o, a, s) { let n = e?.src; if (e && e["data-loaded-src"] !== n) {
        (e["data-loaded-src"] = n, ("decode" in e ? e.decode() : Promise.resolve()).catch(() => { }).then(() => { if (e.parentElement && e.isConnected) {
            if ("empty" !== t && o(true), r?.current) {
                let t = new Event("load");
                Object.defineProperty(t, "target", { writable: false, value: e });
                let i = false, o = false;
                r.current({ ...t, nativeEvent: t, currentTarget: e, target: e, isDefaultPrevented: () => i, isPropagationStopped: () => o, persist: () => { }, preventDefault: () => { i = true; t.preventDefault(); }, stopPropagation: () => { o = true; t.stopPropagation(); } });
            }
            if (i?.current) {
                i.current(e);
            }
        } }));
    } }
    function b(e) { return s.use ? { fetchPriority: e } : { fetchpriority: e }; }
    if ("u" < typeof window) {
        (globalThis.__NEXT_IMAGE_IMPORTED = true);
    }
    let v = "u" < typeof window ? s.useEffect : s.useLayoutEffect, y = (0, s.forwardRef)(({ src: e, srcSet: t, sizes: r, height: i, width: o, decoding: n, className: l, style: d, fetchPriority: c, placeholder: u, loading: p, unoptimized: h, fill: m, onLoadRef: y, onLoadingCompleteRef: w, setBlurComplete: x, setShowAltText: E, sizesInput: _, onLoad: C, onError: S, ...P }, j) => { let R = (0, s.useRef)(false), O = (0, s.useRef)(null); v(() => { let { current: e } = R, { current: t } = O; e || null === t || (S && (t.src = t.src), t.complete && g(t, u, y, w, x, h, _), R.current = true); }, [e, u, y, w, S, h, _]); let A = (0, f.useMergedRef)(j, O); return (0, a.jsx)("img", { ...P, ...b(c), loading: p, width: o, height: i, decoding: n, "data-nimg": m ? "fill" : "1", className: l, style: d, sizes: r, srcSet: t, src: e, ref: A, onLoad: e => { g(e.currentTarget, u, y, w, x, h, _); }, onError: e => { E(true); if ("empty" !== u) {
            x(true);
        } if (S) {
            S(e);
        } } }); });
    function w({ isAppRouter: e, imgAttributes: t }) { let r = { as: "image", imageSrcSet: t.srcSet, imageSizes: t.sizes, crossOrigin: t.crossOrigin, referrerPolicy: t.referrerPolicy, ...b(t.fetchPriority) }; return e && n.default.preload ? (n.default.preload(t.src, r), null) : (0, a.jsx)(l.default, { children: (0, a.jsx)("link", { rel: "preload", href: t.srcSet ? undefined : t.src, ...r }, "__nimg-" + t.src + t.srcSet + t.sizes) }); }
    let x = (0, s.forwardRef)((e, t) => { let r = (0, s.useContext)(p.RouterContext), i = (0, s.useContext)(u.ImageConfigContext), o = (0, s.useMemo)(() => { let e = m || i || c.imageConfigDefault, t = [...e.deviceSizes, ...e.imageSizes].sort((e, t) => e - t), r = e.deviceSizes.sort((e, t) => e - t), o = e.qualities?.sort((e, t) => e - t); return { ...e, allSizes: t, deviceSizes: r, qualities: o, localPatterns: "u" < typeof window ? i?.localPatterns : e.localPatterns }; }, [i]), { onLoad: n, onLoadingComplete: l } = e, f = (0, s.useRef)(n); (0, s.useEffect)(() => { f.current = n; }, [n]); let g = (0, s.useRef)(l); (0, s.useEffect)(() => { g.current = l; }, [l]); let [b, v] = (0, s.useState)(false), [x, E] = (0, s.useState)(false), { props: _, meta: C } = (0, d.getImgProps)(e, { defaultLoader: h.default, imgConf: o, blurComplete: b, showAltText: x }); return (0, a.jsxs)(a.Fragment, { children: [(0, a.jsx)(y, { ..._, unoptimized: C.unoptimized, placeholder: C.placeholder, fill: C.fill, onLoadRef: f, onLoadingCompleteRef: g, setBlurComplete: v, setShowAltText: E, sizesInput: e.sizes, ref: t }), C.preload ? (0, a.jsx)(w, { isAppRouter: !r, imgAttributes: _ }) : null] }); });
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
