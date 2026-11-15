// Chunk: 2hflcpw09dklt.js
// Module IDs: 675651
const moduleFactory = e => {
    "use strict";
    var t = e.i(642410);
    let n = Symbol.for("Dexie"), r = globalThis[n] || (globalThis[n] = t.default);
    if (t.default.semVer !== r.semVer)
        throw Error(`Two different versions of Dexie loaded in the same app: ${t.default.semVer} and ${r.semVer}`);
    let { liveQuery: o, mergeRanges: i, rangesOverlap: a, RangeSet: u, cmp: s, Entity: c, PropModification: l, replacePrefix: f, add: h, remove: p, DexieYProvider: d } = r;
    e.s(["default", 0, r]);
};
