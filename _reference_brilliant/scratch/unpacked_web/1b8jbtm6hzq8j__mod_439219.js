// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 439219
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "InvariantError", { enumerable: true, get: function () { return n; } });
    class n extends Error {
        constructor(e, t) { super(`Invariant: ${e.endsWith(".") ? e : e + "."} This is a bug in Next.js.`, t); Object.defineProperty(this, "__NEXT_ERROR_CODE", { value: "E1179", enumerable: false, configurable: true }); this.name = "InvariantError"; }
    }
};
