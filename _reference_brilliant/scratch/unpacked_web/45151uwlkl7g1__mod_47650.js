// Chunk: 45151uwlkl7g1.js
// Module IDs: 47650
const moduleFactory = (e, t, r) => {
    "use strict";
    function i({ widthInt: e, heightInt: t, blurWidth: r, blurHeight: o, blurDataURL: a, objectFit: s }) { let n = r ? 40 * r : e, l = o ? 40 * o : t, d = n && l ? `viewBox='0 0 ${n} ${l}'` : ""; return `%3Csvg xmlns='http://www.w3.org/2000/svg' ${d}%3E%3Cfilter id='b' color-interpolation-filters='sRGB'%3E%3CfeGaussianBlur stdDeviation='20'/%3E%3CfeColorMatrix values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 100 -1' result='s'/%3E%3CfeFlood x='0' y='0' width='100%25' height='100%25'/%3E%3CfeComposite operator='out' in='s'/%3E%3CfeComposite in2='SourceGraphic'/%3E%3CfeGaussianBlur stdDeviation='20'/%3E%3C/filter%3E%3Cimage width='100%25' height='100%25' x='0' y='0' preserveAspectRatio='${d ? "none" : "contain" === s ? "xMidYMid" : "cover" === s ? "xMidYMid slice" : "none"}' style='filter: url(%23b);' href='${a}'/%3E%3C/svg%3E`; }
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "getImageBlurSvg", { enumerable: true, get: function () { return i; } });
};
