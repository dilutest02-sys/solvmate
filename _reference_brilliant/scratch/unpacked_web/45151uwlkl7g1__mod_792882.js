// Chunk: 45151uwlkl7g1.js
// Module IDs: 792882
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "getImgProps", { enumerable: true, get: function () { return d; } });
    let i = e.r(850290), o = e.r(47650), a = e.r(477306), s = ["-moz-initial", "fill", "none", "scale-down", undefined];
    function n(e) { return undefined !== e.default; }
    function l(e) { return undefined === e ? e : "number" == typeof e ? Number.isFinite(e) ? e : NaN : "string" == typeof e && /^[0-9]+$/.test(e) ? parseInt(e, 10) : NaN; }
    function d({ src: e, sizes: t, unoptimized: r = false, priority: c = false, preload: u = false, loading: p, className: h, quality: f, width: m, height: g, fill: b = false, style: v, overrideSrc: y, onLoad: w, onLoadingComplete: x, placeholder: E = "empty", blurDataURL: _, fetchPriority: C, decoding: S = "async", layout: P, objectFit: j, objectPosition: R, lazyBoundary: O, lazyRoot: A, ...K }, I) {
        var D;
        let Y, z, B, { imgConf: M, showAltText: k, blurComplete: F, defaultLoader: T } = I, N = M || a.imageConfigDefault;
        if ("allSizes" in N)
            Y = N;
        else {
            let e = [...N.deviceSizes, ...N.imageSizes].sort((e, t) => e - t), t = N.deviceSizes.sort((e, t) => e - t), r = N.qualities?.sort((e, t) => e - t);
            Y = { ...N, allSizes: e, deviceSizes: t, qualities: r };
        }
        if (undefined === T)
            throw Object.defineProperty(Error("images.loaderFile detected but the file is missing default export.\nRead more: https://nextjs.org/docs/messages/invalid-images-config"), "__NEXT_ERROR_CODE", { value: "E163", enumerable: false, configurable: true });
        let L = K.loader || T;
        delete K.loader;
        delete K.srcSet;
        let W = "__next_img_default" in L;
        if (W) {
            if ("custom" === Y.loader)
                throw Object.defineProperty(Error(`Image with src "${e}" is missing "loader" prop.
Read more: https://nextjs.org/docs/messages/next-image-missing-loader`), "__NEXT_ERROR_CODE", { value: "E252", enumerable: false, configurable: true });
        }
        else {
            let e = L;
            L = t => { let { config: r, ...i } = t; return e(i); };
        }
        if (P) {
            if ("fill" === P) {
                (b = true);
            }
            let e = { intrinsic: { maxWidth: "100%", height: "auto" }, responsive: { width: "100%", height: "auto" } }[P];
            if (e) {
                (v = { ...v, ...e });
            }
            let r = { responsive: "100vw", fill: "100vw" }[P];
            if (r && !t) {
                (t = r);
            }
        }
        let U = "", V = l(m), $ = l(g);
        if ((D = e) && "object" == typeof D && (n(D) || undefined !== D.src)) {
            let t = n(e) ? e.default : e;
            if (!t.src)
                throw Object.defineProperty(Error(`An object should only be passed to the image component src parameter if it comes from a static image import. It must include src. Received ${JSON.stringify(t)}`), "__NEXT_ERROR_CODE", { value: "E460", enumerable: false, configurable: true });
            if (!t.height || !t.width)
                throw Object.defineProperty(Error(`An object should only be passed to the image component src parameter if it comes from a static image import. It must include height and width. Received ${JSON.stringify(t)}`), "__NEXT_ERROR_CODE", { value: "E48", enumerable: false, configurable: true });
            if (z = t.blurWidth, B = t.blurHeight, _ = _ || t.blurDataURL, U = t.src, !b)
                if (V || $) {
                    if (V && !$) {
                        let e = V / t.width;
                        $ = Math.round(t.height * e);
                    }
                    else if (!V && $) {
                        let e = $ / t.height;
                        V = Math.round(t.width * e);
                    }
                }
                else
                    V = t.width, $ = t.height;
        }
        let G = !c && !u && ("lazy" === p || undefined === p);
        if ((!(e = "string" == typeof e ? e : U) || e.startsWith("data:") || e.startsWith("blob:"))) {
            (r = true, G = false);
        }
        if (Y.unoptimized) {
            (r = true);
        }
        if (W && !Y.dangerouslyAllowSVG && e.split("?", 1)[0].endsWith(".svg")) {
            (r = true);
        }
        let q = l(f), H = Object.assign(b ? { position: "absolute", height: "100%", width: "100%", left: 0, top: 0, right: 0, bottom: 0, objectFit: j, objectPosition: R } : {}, k ? {} : { color: "transparent" }, v), X = F || "empty" === E ? null : "blur" === E ? `url("data:image/svg+xml;charset=utf-8,${(0, o.getImageBlurSvg)({ widthInt: V, heightInt: $, blurWidth: z, blurHeight: B, blurDataURL: _ || "", objectFit: H.objectFit })}")` : `url("${E}")`, J = s.includes(H.objectFit) ? "fill" === H.objectFit ? "100% 100%" : "cover" : H.objectFit, Z = X ? { backgroundSize: J, backgroundPosition: H.objectPosition || "50% 50%", backgroundRepeat: "no-repeat", backgroundImage: X } : {}, Q = function ({ config: e, src: t, unoptimized: r, width: o, quality: a, sizes: s, loader: n }) { if (r) {
            if (t.startsWith("/") && !t.startsWith("//")) {
                let e = (0, i.getDeploymentId)();
                if (t.includes("/_next/static/immutable") && !(0, i.getAssetToken)())
                    e = undefined;
                else if (e) {
                    let r = t.indexOf("?");
                    if (-1 !== r) {
                        let i = new URLSearchParams(t.slice(r + 1));
                        i.get("dpl") || (i.append("dpl", e), t = t.slice(0, r) + "?" + i.toString());
                    }
                    else
                        t += `?dpl=${e}`;
                }
            }
            return { src: t, srcSet: undefined, sizes: undefined };
        } let { widths: l, kind: d } = function ({ deviceSizes: e, allSizes: t }, r, i) { if (i) {
            let r = /(^|\s)(1?\d?\d)vw/g, o = [];
            for (let e; e = r.exec(i);)
                o.push(parseInt(e[2]));
            if (o.length) {
                let r = .01 * Math.min(...o);
                return { widths: t.filter(t => t >= e[0] * r), kind: "w" };
            }
            return { widths: t, kind: "w" };
        } return "number" != typeof r ? { widths: e, kind: "w" } : { widths: [...new Set([r, 2 * r].map(e => t.find(t => t >= e) || t[t.length - 1]))], kind: "x" }; }(e, o, s), c = l.length - 1; return { sizes: s || "w" !== d ? s : "100vw", srcSet: l.map((r, i) => `${n({ config: e, src: t, quality: a, width: r })} ${"w" === d ? r : i + 1}${d}`).join(", "), src: n({ config: e, src: t, quality: a, width: l[c] }) }; }({ config: Y, src: e, unoptimized: r, width: V, quality: q, sizes: t, loader: L }), ee = G ? "lazy" : p;
        return { props: { ...K, loading: ee, fetchPriority: C, width: V, height: $, decoding: S, className: h, style: { ...H, ...Z }, sizes: Q.sizes, srcSet: Q.srcSet, src: y || Q.src }, meta: { unoptimized: r, preload: u || c, placeholder: E, fill: b } };
    }
};
