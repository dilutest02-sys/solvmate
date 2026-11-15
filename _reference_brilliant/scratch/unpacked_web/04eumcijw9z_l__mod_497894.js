// Chunk: 04eumcijw9z_l.js
// Module IDs: 497894
const moduleFactory = e => {
    "use strict";
    let t = "u" > typeof navigator, n = function () { if (!t)
        return { platform: "", maxTouchPoints: -1 }; let e = navigator.userAgentData; return e?.platform ? { platform: e.platform, maxTouchPoints: navigator.maxTouchPoints } : { platform: navigator.platform ?? "", maxTouchPoints: navigator.maxTouchPoints ?? -1 }; }(), r = function () { if (!t)
        return ""; let e = navigator.userAgentData; return e?.platform ? e.platform : navigator.platform ?? ""; }(), i = function () { if (!t)
        return ""; let e = navigator.userAgentData; return e && Array.isArray(e.brands) ? e.brands.map(({ brand: e, version: t }) => `${e}/${t}`).join(" ") : navigator.userAgent; }(), s = "u" > typeof CSS && !!CSS.supports && CSS.supports("-webkit-backdrop-filter:none"), o = "MacIntel" === n.platform && n.maxTouchPoints > 1 || /iP(hone|ad|od)|iOS/.test(n.platform), a = t && /firefox/i.test(i), u = t && /apple/i.test(navigator.vendor);
    if (t) {
        /Edg/i.test(i);
    }
    let l = t && /android/i.test(r) || /android/i.test(i), c = t && r.toLowerCase().startsWith("mac") && !navigator.maxTouchPoints, d = i.includes("jsdom/");
    e.s(["isAndroid", 0, l, "isFirefox", 0, a, "isIOS", 0, o, "isJSDOM", 0, d, "isMac", 0, c, "isSafari", 0, u, "isWebKit", 0, s]);
};
