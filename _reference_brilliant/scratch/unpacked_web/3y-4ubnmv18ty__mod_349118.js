// Chunk: 3y-4ubnmv18ty.js
// Module IDs: 349118
const moduleFactory = e => {
    "use strict";
    e.i(305826);
    var t = e.i(430815), r = e.i(186775), s = e.i(853461), i = e.i(496607);
    function a(e) { switch (e) {
        case t.PracticeSetFlavor.AdHoc: return "ad_hoc";
        case t.PracticeSetFlavor.LessonNode: return "lesson_node";
        case t.PracticeSetFlavor.LevelCheckNode: return "level_check_node";
        case t.PracticeSetFlavor.LevelReviewNode: return "level_review_node";
        case t.PracticeSetFlavor.Personalized: return "personalized";
        case t.PracticeSetFlavor.PracticeTest: return "practice_test";
        case t.PracticeSetFlavor.WarmUp: return "warm_up";
    } }
    e.s(["convertPracticeSetFlavorToAnalytics", 0, a, "getPracticeSetTrackingPropertiesForElmEvent", 0, function (e) { return (0, i.snakefyKeys)(function ({ chapterSlug: e, courseSlug: i, courseTitle: n, courseVersionName: l, practiceSet: o }) { return { chapterSlug: e, contentSlug: o.slug, contentType: r.ContentType.PRACTICE, contentVersion: o.versionInfo.versionName, courseName: n, courseSlug: i, courseVersionName: l, draft: o.versionInfo.state === t.PracticeSetVersionState.Draft, practiceSetFlavor: a(o.flavor), ...(0, s.getDeviceTrackingProperties)() }; }(e)); }]);
};
