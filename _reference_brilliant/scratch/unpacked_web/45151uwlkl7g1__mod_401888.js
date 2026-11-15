// Chunk: 45151uwlkl7g1.js
// Module IDs: 401888
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var i = { default: function () { return c; }, getImageProps: function () { return d; } };
    for (var o in i)
        Object.defineProperty(r, o, { enumerable: true, get: i[o] });
    let a = e.r(840769), s = e.r(792882), n = e.r(35932), l = a._(e.r(931641));
    function d(e) { let { props: t } = (0, s.getImgProps)(e, { defaultLoader: l.default, imgConf: { deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840], imageSizes: [32, 48, 64, 96, 128, 256, 384], qualities: [75, 90], path: "/_next/image/", loader: "custom", dangerouslyAllowSVG: false, unoptimized: false } }); for (let [e, r] of Object.entries(t))
        undefined === r && delete t[e]; return { props: t }; }
    let c = n.Image;
};
