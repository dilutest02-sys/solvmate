// Chunk: 3_wo3dhxxb6aa.js
// Module IDs: 710934
const moduleFactory = e => {
    "use strict";
    function t() { return "u" > typeof navigator; }
    function r() { return t() ? navigator : undefined; }
    e.s(["navigatorIsDefined", 0, t, "safeNavigator", 0, r, "safeNetworkClass", 0, function () { let e = r(); if (!e || !("connection" in e))
            return; let { connection: t } = e; if ("object" != typeof t || null === t || !("effectiveType" in t))
            return; let { effectiveType: n } = t; return "string" == typeof n ? n : undefined; }]);
};
