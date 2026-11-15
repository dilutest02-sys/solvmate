// Chunk: 0xl4_q3xpb6i6.js
// Module IDs: 860238
const moduleFactory = e => {
    "use strict";
    var t = { ceil: Math.ceil, round: Math.round, floor: Math.floor, trunc: function (e) { return e < 0 ? Math.ceil(e) : Math.floor(e); } };
    e.s(["getRoundingMethod", 0, function (e) { return e ? t[e] : t.trunc; }]);
};
