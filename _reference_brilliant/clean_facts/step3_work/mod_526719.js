// Chunk: 0vv1eopc-_jyg.js
// Module IDs: 526719
const moduleFactory = e => {
    "use strict";
    let t = (0, e.i(397884).createLogger)("lesson-content-helpers");
    e.s(["getPageType", 0, function (e) { let r = e.components.at(e.components.length - 1); return r ? "LessonProblem" === r.__typename ? "check" : "LessonChoice" === r.__typename ? "none" : "continue" : (t.warn("found empty page"), "continue"); }]);
};
