// Chunk: 3-scrarlkhkk5.js
// Module IDs: 983455
const moduleFactory = e => {
    "use strict";
    e.s(["isFPSEvent", 0, function (e) { return e.startsWith("FPS Snapshot ") || e.startsWith("FPS Monitor "); }, "markEnd", 0, function (e) { return `${e}-end`; }, "markStart", 0, function (e) { return `${e}-start`; }, "measureEvent", 0, function (e) { return `${e}-duration`; }]);
};
