// Chunk: 0w4c6n2k4130-.js
// Module IDs: 277213, 349427
const moduleFactory = e => {
    "use strict";
    e.s(["iterateObserversSafely", 0, function (e, t, r) { var n = []; e.forEach(function (e) { return e[t] && n.push(e); }); n.forEach(function (e) { return e[t](r); }); }], 277213);
    var t = e.i(144980), r = e.i(282472);
    e.s(["fixObservableSubclass", 0, function (e) { function n(r) { Object.defineProperty(e, r, { value: t.Observable }); } r.canUseSymbol && Symbol.species && n(Symbol.species); n("@@species"); return e; }], 349427);
};
