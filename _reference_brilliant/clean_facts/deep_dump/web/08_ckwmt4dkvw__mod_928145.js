// Chunk: 08_ckwmt4dkvw.js
// Module IDs: 928145, 324229
const moduleFactory = e => {
    "use strict";
    e.s(["TILE_COLORS", 0, ["blue", "purple", "teal"], "VOICE_NAMES", 0, ["melodic", "deep"]], 324229);
    var t = e.i(503671);
    var a = e.i(407471);
    let r = { age: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46", "47", "48", "49", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59", "60", "61", "62", "63", "64", "65", "66", "67", "68", "69", "70", "71", "72", "73", "74", "75", "76", "77", "78", "79", "80", "81", "82", "83", "84", "85", "86", "87", "88", "89", "90", "91", "92", "93", "94", "95", "96", "97", "98", "99", "100"], "cs-level": ["cs-beginner", "cs-novice", "cs-intermediate", "cs-advanced"], "daily-goal": ["daily-goal-10", "daily-goal-20", "daily-goal-30", "daily-goal-60"], "data-level": ["data-beginner", "data-novice", "data-intermediate", "data-advanced"], "diagnostic-1": ["yes", "no", "maybe"], "diagnostic-2": ["yes", "no", "maybe"], "diagnostic-3": ["yes", "no", "maybe"], "grade-level": ["grade-level-3-below", "grade-level-4", "grade-level-5", "grade-level-6", "grade-level-7", "grade-level-8", "grade-level-9", "grade-level-10", "grade-level-11", "grade-level-12", "grade-level-college-1", "grade-level-college-2", "grade-level-college-3", "grade-level-college-4", "grade-level-graduate"], "habit-time": ["morning-habit-time", "midday-habit-time", "evening-habit-time", "other-habit-time"], interest: ["tech-achiever", "hobby-explorer", "game-player", "math-refresher", "other", "student-interest", "parent-child-learning", "teacher-class-learning", "child-excel-in-school", "child-challenge-curriculum", "child-improve-grades", "child-homeschool", "teacher-materials"], "koji-voice": ["melodic", "deep"], "learning-goal": ["learning-goal-catch-up", "learning-goal-keep-up", "learning-goal-get-ahead", "learning-goal-something-specific", "learning-goal-dont-know", "learning-goal-test-prep", "learning-goal-something-new"], "lol-recs": ["circuits", "programming-with-functions", "scientific-thinking", "solving-equations", "thinking-in-code", "visual-algebra"], "math-class": ["math-class-prealgebra", "math-class-algebra-1", "math-class-integrated-math-1", "math-class-geometry", "math-class-integrated-math-2", "math-class-algebra-2", "math-class-integrated-math-3", "math-class-precalculus", "math-class-integrated-math-4", "math-class-statistics", "math-class-calculus-ab", "math-class-calculus-1", "math-class-calculus-bc", "math-class-calculus-2", "math-class-other"], "math-level": ["arithmetic", "basic-algebra", "intermediate-algebra", "calculus"], persona: ["student-persona", "professional-persona", "lifelong-learner-persona", "parent-persona", "homeschool-persona", "teacher-persona", "other-persona"], "router-koji-intake": ["router-koji-intake-skipped-own-level", "router-koji-intake-skipped-derived-level"], "rux-content": ["continue-learning", "something-new"], "school-level": ["school-level-3-below", "school-level-4-5", "school-level-middle-school", "school-level-high-school", "school-level-college", "school-level-graduate"], topic: ["topic-math", "topic-science", "topic-computer-science", "topic-data-science-analysis"], "where-to-start": ["advanced-algebra", "calculus"] };
    let n = "melodic";
    let i = new Set(["parent-persona", "homeschool-persona"]);
    let s = e => "string" == typeof e && i.has(e);
    let o = new Set(["professional-persona", "lifelong-learner-persona"]);
    let l = e => "string" == typeof e && o.has(e);
    function c() {
        let e = (0, a.safeStorage)("localStorage");
        let n = { ...JSON.parse(e?.getItem(t.KEYS.NUX_ANSWERS) || "{}") };
        return (e => {
            if ("object" != typeof e || null === e)
                return false;
            let t = Object.keys(e);
            return Object.keys(r).every(e => t.includes(e));
        })(n) ? n : { age: null, "cs-level": null, "daily-goal": null, "data-level": null, "diagnostic-1": null, "diagnostic-2": null, "diagnostic-3": null, "grade-level": null, "habit-time": null, interest: null, "koji-voice": null, "learning-goal": null, "lol-recs": null, "math-class": null, "math-level": null, persona: null, "router-koji-intake": null, "rux-content": null, "school-level": null, topic: null, "where-to-start": null };
    }
    let u = ["math-class", "learning-goal"];
    e.s(["AUTO_NUX_ANSWERS", 0, { age: null, "cs-level": null, "daily-goal": "daily-goal-10", "data-level": null, "diagnostic-1": null, "diagnostic-2": null, "diagnostic-3": null, "grade-level": null, "habit-time": "morning-habit-time", interest: "tech-achiever", "koji-voice": n, "learning-goal": null, "lol-recs": null, "math-class": null, "math-level": "arithmetic", persona: "professional-persona", "router-koji-intake": null, "rux-content": null, "school-level": null, topic: "topic-math", "where-to-start": null }, "DEFAULT_VOICE_NAME", 0, n, "QuestionsAndAnswers", 0, r, "getInitialAnswerState", 0, c, "getInitialFreeformAnswers", 0, function () {
            let e = (0, a.safeStorage)("localStorage");
            try {
                let a = JSON.parse(e?.getItem(t.KEYS.NUX_FREEFORM_ANSWERS) || "{}");
                let r = {};
                u.forEach(e => {
                    if ("string" == typeof a[e]) {
                        (r[e] = a[e]);
                    }
                });
                return r;
            }
            catch {
                return {};
            }
        }, "getPersona", 0, e => s(e.persona) ? "parent" : "default", "getStoredNuxAnswerSlugs", 0, function () { return Object.values(c()).filter(e => "string" == typeof e); }, "hasParentPersona", 0, e => e.some(e => s(e)), "isAdultLearnerPersona", 0, l, "isComfortLevelAdult", 0, (e, t) => l(e) && null != t, "isParentPersona", 0, s], 928145);
};
