// Chunk: 2k1mn_j301-i2.js
// Module IDs: 860179
const moduleFactory = e => {
    "use strict";
    e.s(["getPracticeRootPath", 0, () => "/practice/", "getPracticeTopicGlyphPath", 0, e => `/images/practice-hub/topics/${e}.svg`, "getPracticeUrl", 0, e => new URL(e, "https://brilliant.org").toString(), "getPracticeWorksheetPath", 0, (e, t, a) => { let s = `/practice/worksheet/${e}/`, r = new URLSearchParams; if (undefined !== t) {
            r.set("count", String(t));
        } if (undefined !== a) {
            r.set("seed", String(a));
        } let i = r.toString(); return i ? `${s}?${i}` : s; }]);
};
