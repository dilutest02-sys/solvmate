// Chunk: 29qnnd350byv1.js
// Module IDs: 956561
const moduleFactory = e => {
    "use strict";
    let t = (0, e.i(836971).makeVar)({});
    e.s(["addToOptimisticEndstateTotalPracticeXp", 0, function (e, r) { let n = t(), i = n[e]; if (i?.computedValues) {
            t({ ...n, [e]: { ...i, computedValues: { ...i.computedValues, totalPracticeXp: i.computedValues.totalPracticeXp + r } } });
        } }, "isGetOptimisticEndstateQueryVariables", 0, function (e) { return "string" == typeof e.chapterSlug && "string" == typeof e.contentSlug && "string" == typeof e.contentType && "string" == typeof e.courseSlug && (undefined === e.learningPathSlug || null === e.learningPathSlug || "string" == typeof e.learningPathSlug); }, "markOptimisticEndstateLeaguesCurrent", 0, function (e) { let r = t(); t({ ...r, [e]: { ...r[e], leaguesIncludeCurrentCompletion: true } }); }, "optimisticEndstateVar", 0, t, "toKey", 0, function ({ chapterSlug: e, contentSlug: t, contentType: r, courseSlug: n, learningPathSlug: i }) { return "string" == typeof i ? `${r}_${n}_${e}_${t}_${i}` : `${r}_${n}_${e}_${t}`; }, "updateOptimisticEndstateCheckSetScore", 0, function (e, r) { let n = t(); t({ ...n, [e]: { ...n[e], checkSetScore: r } }); }, "updateOptimisticEndstateLastQueryTimestamp", 0, function (e) { let r = t(), n = r[e]; t({ ...r, [e]: { ...n, lastQueryTimestamp: new Date } }); }, "updateOptimisticEndstateLevelCheckOutcome", 0, function (e, r, n = false) { let i = t(); t({ ...i, [e]: { ...i[e], hasCompletedDiagnosticTestlet: n, levelCheckOutcome: r } }); }, "updateOptimisticEndstateLevelInsertion", 0, function (e, r) { let n = t(); t({ ...n, [e]: { ...n[e], levelInsertion: r } }); }]);
};
