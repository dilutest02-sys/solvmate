// Chunk: 0h1yep0_1co0y.js
// Module IDs: 785389
const moduleFactory = e => {
    "use strict";
    let t = new Set(["auth_error", "auth_provider", "cta_persona", "from_llp", "jump_ahead", "sem", "skip_nux", "source", "subject", "via"]);
    e.s(["projectTelemetryQuery", 0, function (e) { let r = new URLSearchParams("string" == typeof e ? e.split("#", 1)[0] : e), n = new URLSearchParams; r.forEach((e, r) => { if (t.has(r)) {
            n.append(r, e);
        } }); return n.toString(); }]);
};
