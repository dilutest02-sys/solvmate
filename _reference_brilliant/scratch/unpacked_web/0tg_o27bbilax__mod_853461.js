// Chunk: 0tg_o27bbilax.js
// Module IDs: 853461, 496607
const moduleFactory = e => {
    "use strict";
    var t = e.i(186775);
    function r() { return { browserLanguagePreference: navigator.language.toLowerCase().split("-")[0] || "unknown", colorSchemePreference: window.matchMedia("(prefers-color-scheme: dark)").matches ? t.ColorSchemePreference.DARK : window.matchMedia("(prefers-color-scheme: light)").matches ? t.ColorSchemePreference.LIGHT : t.ColorSchemePreference.UNKNOWN, devicePixelRatio: window.devicePixelRatio, reducedMotionPreference: window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(prefers-reduced-motion)").matches ? t.ReducedMotionPreference.REDUCE : window.matchMedia("(prefers-reduced-motion: no-preference)").matches ? t.ReducedMotionPreference.NO_PREFERENCE : t.ReducedMotionPreference.UNKNOWN }; }
    e.s(["getDeviceTrackingBasicProperties", 0, r, "getDeviceTrackingProperties", 0, function () { return { ...r(), fontSizePreference: getComputedStyle(document.documentElement).fontSize, screenHeight: window.screen.height, screenWidth: window.screen.width, windowHeight: window.innerHeight, windowWidth: window.innerWidth }; }], 853461);
    var n = e.i(589320), u = e.i(348264), o = e.i(817868), i = e.i(299967);
    e.s(["snakefyKeys", 0, function e(t) { return (0, i.default)(t, (t, r, i, a) => { t[(0, n.default)(a) ? i : (0, o.default)(i)] = (0, u.default)(r) ? e(r) : r; }); }], 496607);
};
