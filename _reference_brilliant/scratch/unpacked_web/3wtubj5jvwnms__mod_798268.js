// Chunk: 3wtubj5jvwnms.js
// Module IDs: 798268
const moduleFactory = s => {
    "use strict";
    let t = [/Failed to read a named property '\w+' from 'Window'/, /Blocked a frame with origin/, /Permission denied to access property/], e = 0;
    s.s(["isRrwebCrossOriginSecurityError", 0, function (s) { if (0 === e)
            return false; let a = s.exception?.values?.[0]; if (a?.type !== "SecurityError" || "string" != typeof a.value)
            return false; let { value: c } = a; return t.some(s => s.test(c)); }, "markRrwebRecordingStarted", 0, function () { e += 1; }, "markRrwebRecordingStopped", 0, function () { e = Math.max(0, e - 1); }]);
};
