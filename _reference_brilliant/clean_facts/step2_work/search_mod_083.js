// Webpack Module Index: 83
const webpackModule_83 = function (e, t, n) {
    "use strict";
    Object.defineProperty(t, "__esModule", { value: true });
    var r = n(5), o = r.__importDefault(n(84)), i = n(65), c = o.default("XRSHSPDRBU", "de2a5a4e3450e1ba35822a37457eac88");
    function a(e) { var t, n, r, o, c = e[0], a = e[1], s = e[2]; o = c.hits.length > 0 ? a.hits.length > 0 ? i.CourseSearchResultType.SearchGroupAndQuizzes : i.CourseSearchResultType.SearchGroup : a.hits.length > 0 && s.hits.length > 0 ? i.CourseSearchResultType.CoursesAndQuizzes : a.hits.length > 0 ? i.CourseSearchResultType.Courses : s.hits.length > 0 ? i.CourseSearchResultType.Quizzes : i.CourseSearchResultType.NoResults; return { is_course_search: true, course_query_id: null !== (t = s.queryID) && undefined !== t ? t : "", quiz_query_id: null !== (n = a.queryID) && undefined !== n ? n : "", course_search_group_query_id: null !== (r = c.queryID) && undefined !== r ? r : "", course_search_results_type: o, hits: c.hits.length + s.hits.length + a.hits.length, from_suggested_search: false, search_type: "course_search" }; }
    var s = function () {
        function e() { }
        e.search = function (e, t, n) {
            undefined === n && (n = false);
            return r.__awaiter(this, undefined, undefined, (function () {
                return r.__generator(this, (function (t) {
                    return [2, new Promise((function (t) {
                            var o = { clickAnalytics: true, userToken: "demouser" }, i = n ? [{ params: o, indexName: "brilliant-course-search-groups", query: e }, { params: o, indexName: "brilliant-course-quizzes-staff-only", query: e }, { params: o, indexName: "brilliant-courses-staff-only", query: e }] : [{ params: o, indexName: "brilliant-course-search-groups", query: e }, { params: o, indexName: "brilliant-course-quizzes", query: e }, { params: o, indexName: "brilliant-courses", query: e }];
                            c.search(i, (function (e, n) {
                                var o, i = n.results, c = i[0].hits, s = i[1].hits, u = i[2].hits;
                                s.forEach((function (e) {
                                    if (undefined !== i[1].queryID) {
                                        (e.queryID = i[1].queryID);
                                    }
                                }));
                                u.forEach((function (e) {
                                    if (undefined !== i[2].queryID) {
                                        (e.queryID = i[2].queryID);
                                    }
                                }));
                                if (c.length > 0) {
                                    ((o = r.__read(c, 1)[0]).queryID = i[0].queryID);
                                }
                                t({ courseSearchGroup: o, quizzes: s, courses: u, analytics: a(i) });
                            }));
                        }))];
                }));
            }));
        };
        return e;
    }();
    t.default = s;
};
