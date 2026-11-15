// Chunk: 2k1mn_j301-i2.js
// Module IDs: 97866
const moduleFactory = e => {
    "use strict";
    let t = "https://brilliant.org";
    function a(e) { return `/${e}/`; }
    function s(e, t) { return `${a(e)}${t}/`; }
    function r(e, t, s) { return `${a(e)}${t}/${s}/`; }
    e.s(["getHubArticlePath", 0, r, "getHubArticleUrl", 0, function (e, a, s) { return `${t}${r(e, a, s)}`; }, "getHubCategoryPath", 0, s, "getHubCategoryUrl", 0, function (e, a) { return `${t}${s(e, a)}`; }, "getHubIndexPath", 0, a, "getHubIndexUrl", 0, function (e) { return `${t}${a(e)}`; }]);
};
