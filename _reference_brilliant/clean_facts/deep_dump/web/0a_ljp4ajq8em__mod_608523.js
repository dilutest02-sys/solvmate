// Chunk: 0a_ljp4ajq8em.js
// Module IDs: 608523
const moduleFactory = e => {
    "use strict";
    var t = e.i(425594);
    var r = e.i(9627);
    function n(e) { return { as: "fetch", crossOrigin: "anonymous", href: e, rel: "preload" }; }
    function i(e) { return { as: "image", href: e, rel: "preload" }; }
    let a = { as: "fetch", crossOrigin: "anonymous", href: e.i(238561).riveWasmHref, rel: "preload" };
    e.s(["getPreloadByExtension", 0, function (e) {
            let r = e.split(".").pop();
            switch (r) {
                case "riv": return n(e);
                case "mp4": return { as: "video", href: e, rel: "preload" };
                case "mp3": return { as: "fetch", crossOrigin: "anonymous", href: e, rel: "preload" };
                case "svg":
                case "gif":
                case "webp":
                case "jpg":
                case "jpeg":
                case "png": return i(e);
                default: return t.captureMessage(`No explicit case implemented for handling preloads with file extension '.${r}'. (Falling back to handling it as an image).`), i(e);
            }
        }, "getPreloadForImage", 0, i, "getPreloadForNextImage", 0, function (e) { let { props: { sizes: t, src: n, srcSet: i } } = (0, r.getImageProps)({ ...e, alt: "" }); return { as: "image", href: n, imageSizes: t, imageSrcSet: i, rel: "preload" }; }, "getPreloadForRiveAsset", 0, n, "riveWasmPreload", 0, a]);
};
