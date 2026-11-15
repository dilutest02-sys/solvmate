// Chunk: 3-scrarlkhkk5.js
// Module IDs: 798268
const moduleFactory = e => {
    "use strict";
    let t = [/Failed to read a named property '\w+' from 'Window'/, /Blocked a frame with origin/, /Permission denied to access property/], r = 0;
    e.s(["isRrwebCrossOriginSecurityError", 0, function (e) { if (0 === r)
            return false; let s = e.exception?.values?.[0]; if (s?.type !== "SecurityError" || "string" != typeof s.value)
            return false; let { value: i } = s; return t.some(e => e.test(i)); }, "markRrwebRecordingStarted", 0, function () { r += 1; }, "markRrwebRecordingStopped", 0, function () { r = Math.max(0, r - 1); }]);
};
