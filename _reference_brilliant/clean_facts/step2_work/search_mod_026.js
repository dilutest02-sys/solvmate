// Webpack Module Index: 26
const webpackModule_26 = function (e, t, n) {
    "use strict";
    Object.defineProperty(t, "__esModule", { value: true });
    var r = n(5), o = n(3), i = r.__importDefault(n(83)), c = n(65), a = r.__importDefault(n(48)), s = r.__importDefault(n(105)), u = r.__importDefault(n(66)), l = r.__importDefault(n(113)), f = r.__importDefault(n(116)), d = r.__importDefault(n(14)), p = function (e) {
        function t() { var t = null !== e && e.apply(this, arguments) || this; t.client = new i.default; t.query = ""; t.usingPopularQuery = false; t.suggestedQueries = ["python", "logic", "probability", "algebra", "physics", "calculus", "computer science", "math", "quantum", "chemistry"]; t.showSearchResults = false; t.showNoResults = false; return t; }
        r.__extends(t, e);
        t.prototype.data = function () { return window.initialData; };
        t.prototype.usePopularQuery = function (e) { this.usingPopularQuery = true; this.query = e; };
        t.prototype.search = function () {
            var e;
            return r.__awaiter(this, undefined, undefined, (function () {
                var t;
                return r.__generator(this, (function (n) {
                    switch (n.label) {
                        case 0: return t = this, [4, i.default.search(this.query, null !== (e = this.identity) && undefined !== e ? e : "")];
                        case 1: return t.searchResults = n.sent(), this.showSearchResults = true, this.searchResults.analytics.from_suggested_search = this.usingPopularQuery, d.default.sendAnalytics(this.searchResults.analytics), this.usingPopularQuery = false, this.showNoResults = 0 === this.searchResults.analytics.hits, this.$forceUpdate(), this.$nextTick(this.adjustSearchDropdownHeight), [2];
                    }
                }));
            }));
        };
        t.prototype.clearResults = function () { this.query = ""; this.showSearchResults = false; this.$refs.search.value = ""; this.$refs.search.focus(); this.searchResults = undefined; };
        t.prototype.onQueryChanged = function (e) { e.length > 0 ? this.search() : this.clearResults(); };
        t.prototype.tappedCourse = function (e, t) { var n = { course_id: e.course_id, course_search_position: t, action: c.CourseSearchEventAction.ClickedCourseCard, query_id: e.queryID }; d.default.tappedCourseSearchCourse({ courseUrl: e.course_url, analytics: n }); };
        t.prototype.tappedQuiz = function (e, t) { var n = { course_id: e.course_id, quiz_id: e.quiz_id, query_id: e.queryID, quiz_position_clicked: t, action: c.CourseSearchEventAction.ClickedQuizCard }; d.default.tappedCourseSearchQuiz({ quizUrl: e.quiz_url, analytics: n }); };
        t.prototype.tappedClose = function () { 0 === this.query.length ? d.default.tappedClose() : this.clearResults(); };
        t.prototype.handleScroll = function () { this.$refs.search.blur(); };
        t.prototype.adjustSearchDropdownHeight = function () {
            var e = this;
            window.requestAnimationFrame((function () {
                var t = e.$refs.searchDropdown;
                if (t) {
                    var n = parseInt(window.getComputedStyle(t).marginBottom, 10) + 18, r = t.getBoundingClientRect().top, o = window.innerHeight;
                    t.style.maxHeight = o - r - n + "px";
                }
            }));
        };
        t.prototype.tappedOutsideSearch = function () { d.default.tappedClose(); };
        t.prototype.mounted = function () { this.$refs.search.focus(); document.addEventListener("click", this.tappedOutsideSearch); };
        t.prototype.destroyed = function () { window.removeEventListener("scroll", this.handleScroll); };
        return t = r.__decorate([o.Options({ components: { App: a.default, CourseSearchGroup: s.default, CourseSearchCard: u.default, QuizSearchCard: l.default, CourseSearchNoResults: f.default }, watch: { query: function (e) { this.onQueryChanged(e); } } })], t);
    }(o.Vue);
    t.default = p;
};
