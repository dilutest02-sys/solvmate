// Chunk: 29qnnd350byv1.js
// Module IDs: 703271
const moduleFactory = e => {
    "use strict";
    var t = e.i(338095);
    function r() { return "preview" === (t.default.env.VERCEL_ENV ?? t.default.env.NEXT_PUBLIC_VERCEL_ENV) ? "Preview" : "Production"; }
    e.s(["currentEnvironment", 0, r, "isDevelopment", 0, function () { return "Development" === r(); }, "isDuringBuild", 0, function () { return "true" === t.default.env.BUILD; }, "isProduction", 0, function () { return "Production" === r(); }]);
};
