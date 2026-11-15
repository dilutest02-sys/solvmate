// Chunk: 25y6l7ih9doig.js
// Module IDs: 798268
const moduleFactory = e => {
    "use strict";
    let t = [/Failed to read a named property '\w+' from 'Window'/, /Blocked a frame with origin/, /Permission denied to access property/], n = 0;
    e.s(["isRrwebCrossOriginSecurityError", 0, function (e) { if (0 === n)
            return false; let r = e.exception?.values?.[0]; if (r?.type !== "SecurityError" || "string" != typeof r.value)
            return false; let { value: i } = r; return t.some(e => e.test(i)); }, "markRrwebRecordingStarted", 0, function () { n += 1; }, "markRrwebRecordingStopped", 0, function () { n = Math.max(0, n - 1); }]);
};
