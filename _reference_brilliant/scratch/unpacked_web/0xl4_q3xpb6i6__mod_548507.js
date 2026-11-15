// Chunk: 0xl4_q3xpb6i6.js
// Module IDs: 548507
const moduleFactory = e => {
    "use strict";
    var t = e.i(437256), s = e.i(531384);
    e.i(471001);
    e.i(893033);
    e.i(955992);
    let a = {}, r = t.gql `
    query HasLearnerAssignments {
  hasLearnerAssignments
  learnerAssignmentsOnly
}
    `;
    e.s(["useHasLearnerAssignmentsQuery", 0, function (e) { let t = { ...a, ...e }; return s.useQuery(r, t); }]);
};
