// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 994962
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { cancelIdleCallback: function () { return i; }, requestIdleCallback: function () { return o; } };
    for (var a in n)
        Object.defineProperty(r, a, { enumerable: true, get: n[a] });
    let o = "u" > typeof self && self.requestIdleCallback && self.requestIdleCallback.bind(window) || function (e) { let t = Date.now(); return self.setTimeout(function () { e({ didTimeout: false, timeRemaining: function () { return Math.max(0, 50 - (Date.now() - t)); } }); }, 1); }, i = "u" > typeof self && self.cancelIdleCallback && self.cancelIdleCallback.bind(window) || function (e) { return clearTimeout(e); };
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
