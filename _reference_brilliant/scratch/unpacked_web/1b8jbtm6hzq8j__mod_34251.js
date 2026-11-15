// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 34251
const moduleFactory = (e, t, r) => {
    "use strict";
    function n(e, t, r) { if (e) {
        for (let n of (r && (r = r.toLowerCase()), e))
            if (t === n.domain?.split(":", 1)[0].toLowerCase() || r === n.defaultLocale.toLowerCase() || n.locales?.some(e => e.toLowerCase() === r))
                return n;
    } }
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "detectDomainLocale", { enumerable: true, get: function () { return n; } });
};
