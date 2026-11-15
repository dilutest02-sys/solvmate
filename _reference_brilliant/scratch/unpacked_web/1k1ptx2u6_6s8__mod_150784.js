// Chunk: 1k1ptx2u6_6s8.js
// Module IDs: 150784
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "ReadonlyURLSearchParams", { enumerable: true, get: function () { return o; } });
    class n extends Error {
        constructor() { super("Method unavailable on `ReadonlyURLSearchParams`. Read more: https://nextjs.org/docs/app/api-reference/functions/use-search-params#updating-searchparams"); Object.defineProperty(this, "__NEXT_ERROR_CODE", { value: "E1174", enumerable: false, configurable: true }); }
    }
    class o extends URLSearchParams {
        append() { throw new n; }
        delete() { throw new n; }
        set() { throw new n; }
        sort() { throw new n; }
    }
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
