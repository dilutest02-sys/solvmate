// Chunk: 0h1yep0_1co0y.js
// Module IDs: 574715
const moduleFactory = e => {
    "use strict";
    var t = e.i(785389);
    e.s(["projectTelemetryReferrer", 0, function (e) { if (!e || e.startsWith("/"))
            return ""; try {
            let t = /^https?:\/\//i.test(e);
            if (/^[a-z][a-z\d+.-]*:/i.test(e) && !t)
                return "";
            return new URL(t ? e : `https://${e}`).hostname;
        }
        catch {
            return "";
        } }, "projectTelemetryUrl", 0, function (e) { try {
            if (/^https?:\/\//i.test(e)) {
                let r = new URL(e), n = (0, t.projectTelemetryQuery)(r.searchParams);
                return `${r.origin}${r.pathname}${n ? `?${n}` : ""}`;
            }
            if (e.startsWith("/") && !e.startsWith("//")) {
                let r = new URL(e, "https://telemetry.invalid"), n = (0, t.projectTelemetryQuery)(r.searchParams);
                return `${r.pathname}${n ? `?${n}` : ""}`;
            }
        }
        catch { } return ""; }]);
};
