// Chunk: 3-bat9eyb3j00.js
// Module IDs: 853461, 496607
const moduleFactory = e => {
    "use strict";
    var r = e.i(186775);
    function t() { return { browserLanguagePreference: navigator.language.toLowerCase().split("-")[0] || "unknown", colorSchemePreference: window.matchMedia("(prefers-color-scheme: dark)").matches ? r.ColorSchemePreference.DARK : window.matchMedia("(prefers-color-scheme: light)").matches ? r.ColorSchemePreference.LIGHT : r.ColorSchemePreference.UNKNOWN, devicePixelRatio: window.devicePixelRatio, reducedMotionPreference: window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(prefers-reduced-motion)").matches ? r.ReducedMotionPreference.REDUCE : window.matchMedia("(prefers-reduced-motion: no-preference)").matches ? r.ReducedMotionPreference.NO_PREFERENCE : r.ReducedMotionPreference.UNKNOWN }; }
    e.s(["getDeviceTrackingBasicProperties", 0, t, "getDeviceTrackingProperties", 0, function () { return { ...t(), fontSizePreference: getComputedStyle(document.documentElement).fontSize, screenHeight: window.screen.height, screenWidth: window.screen.width, windowHeight: window.innerHeight, windowWidth: window.innerWidth }; }], 853461);
    var n = e.i(589320), u = e.i(348264), i = e.i(817868), o = e.i(299967);
    e.s(["snakefyKeys", 0, function e(r) { return (0, o.default)(r, (r, t, o, a) => { r[(0, n.default)(a) ? o : (0, i.default)(o)] = (0, u.default)(t) ? e(t) : t; }); }], 496607);
};
