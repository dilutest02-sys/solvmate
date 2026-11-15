// Chunk: 0xl4_q3xpb6i6.js
// Module IDs: 566661
const moduleFactory = e => {
    "use strict";
    e.s(["buildCompetitorsWithMe", 0, (e, t, s) => e.map(e => { let a = e.uuid === t, r = a && s ? e.activeCohortXp - s : undefined; return { ...e, me: a, prevRank: e.prevRank ?? undefined, prevXp: r }; })]);
};
