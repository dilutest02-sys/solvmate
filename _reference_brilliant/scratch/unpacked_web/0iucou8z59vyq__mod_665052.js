// Chunk: 0iucou8z59vyq.js
// Module IDs: 665052
const moduleFactory = (e, t, r) => {
    "use strict";
    let a;
    function n(e) { return (undefined === a && "u" > typeof window && (a = window.trustedTypes?.createPolicy("nextjs", { createHTML: e => e, createScript: e => e, createScriptURL: e => e }) || null), a)?.createScriptURL(e) || e; }
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "__unsafeCreateTrustedScriptURL", { enumerable: true, get: function () { return n; } });
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
