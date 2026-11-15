// Webpack Module Index: 14
const webpackModule_14 = function (e, t, n) {
    "use strict";
    Object.defineProperty(t, "__esModule", { value: true });
    var r = n(5), o = n(24), i = r.__importDefault(n(49));
    function c(e) {
        for (var t = [], n = 1; n < arguments.length; n++)
            t[n - 1] = arguments[n];
        var r = function (e) { return Array.isArray(e) ? "<Array>" : "string" == typeof e ? e.startsWith('{"') ? "'" + e + "'" : JSON.stringify(e) : e.toString(); };
        return e + "(" + t.map(r).join(", ") + ")";
    }
    function a(e, t, n) { console.log(e + ": " + c.apply(undefined, r.__spread([t], n))); }
    function s(e, t, n) {
        var o = n.value, i = t;
        n.value = function () {
            for (var e, t = [], n = 0; n < arguments.length; n++)
                t[n] = arguments[n];
            (e = this).send.apply(e, r.__spread([i], t));
            return o.apply(this, t);
        };
    }
    var u = function () {
        function e() { }
        e.prototype.send = function (e) {
            for (var t = [], n = 1; n < arguments.length; n++)
                t[n - 1] = arguments[n];
            if ("android" !== o.Platform.Android)
                a("Event sent via the event bridge is not allowed for this platform", e, t);
            else {
                var r = i.default(t[0]);
                console.log("send(" + e + ", args: " + r + ")");
                window.Android.send(e, r);
            }
        };
        e.prototype.viewPagerEnabled = function (e) { };
        e.prototype.zoom = function (e) { };
        r.__decorate([s], e.prototype, "viewPagerEnabled", null);
        r.__decorate([s], e.prototype, "zoom", null);
        return e;
    }(), l = function () {
        function e() { }
        e.prototype.send = function (e) {
            for (var t = [], n = 1; n < arguments.length; n++)
                t[n - 1] = arguments[n];
            if ("android" !== o.Platform.iOS)
                a("Event sent via the event bridge is not allowed for this platform", e, t);
            else {
                var r = i.default(t[0]);
                window.webkit.messageHandlers.main.postMessage([e, r]);
            }
        };
        e.prototype.filterFeed = function (e) { };
        e.prototype.haptic = function () { };
        e.prototype.intro = function (e) { };
        e.prototype.loaded = function () { };
        e.prototype.loadMoreProblems = function () { };
        e.prototype.openArchives = function () { };
        e.prototype.openProblem = function (e) { };
        e.prototype.showReminders = function () { };
        e.prototype.tappedAnnual = function () { };
        e.prototype.tappedBack = function () { };
        e.prototype.tappedClose = function () { };
        e.prototype.tappedCourseMap = function () { };
        e.prototype.tappedCourseMapItem = function (e) { };
        e.prototype.tappedDownload = function () { };
        e.prototype.tappedEndstateMainButton = function () { };
        e.prototype.tappedEndstateSecondaryButton = function () { };
        e.prototype.tappedMonthly = function () { };
        e.prototype.tappedNotifyMe = function (e) { };
        e.prototype.tappedPremiumButton = function () { };
        e.prototype.tappedPrivacy = function () { };
        e.prototype.tappedQuizCard = function (e) { };
        e.prototype.tappedLessonCard = function (e) { };
        e.prototype.tappedTos = function () { };
        e.prototype.playSound = function (e) { };
        e.prototype.startFirstLessonTapped = function () { };
        e.prototype.startOrContinueTapped = function () { };
        r.__decorate([s], e.prototype, "filterFeed", null);
        r.__decorate([s], e.prototype, "haptic", null);
        r.__decorate([s], e.prototype, "intro", null);
        r.__decorate([s], e.prototype, "loaded", null);
        r.__decorate([s], e.prototype, "loadMoreProblems", null);
        r.__decorate([s], e.prototype, "openArchives", null);
        r.__decorate([s], e.prototype, "openProblem", null);
        r.__decorate([s], e.prototype, "showReminders", null);
        r.__decorate([s], e.prototype, "tappedAnnual", null);
        r.__decorate([s], e.prototype, "tappedBack", null);
        r.__decorate([s], e.prototype, "tappedClose", null);
        r.__decorate([s], e.prototype, "tappedCourseMap", null);
        r.__decorate([s], e.prototype, "tappedCourseMapItem", null);
        r.__decorate([s], e.prototype, "tappedDownload", null);
        r.__decorate([s], e.prototype, "tappedEndstateMainButton", null);
        r.__decorate([s], e.prototype, "tappedEndstateSecondaryButton", null);
        r.__decorate([s], e.prototype, "tappedMonthly", null);
        r.__decorate([s], e.prototype, "tappedNotifyMe", null);
        r.__decorate([s], e.prototype, "tappedPremiumButton", null);
        r.__decorate([s], e.prototype, "tappedPrivacy", null);
        r.__decorate([s], e.prototype, "tappedQuizCard", null);
        r.__decorate([s], e.prototype, "tappedLessonCard", null);
        r.__decorate([s], e.prototype, "tappedTos", null);
        r.__decorate([s], e.prototype, "playSound", null);
        r.__decorate([s], e.prototype, "startFirstLessonTapped", null);
        r.__decorate([s], e.prototype, "startOrContinueTapped", null);
        return e;
    }(), f = function () {
        function e() { this.Android = new u; this.IOS = new l; }
        e.prototype.send = function (e) {
            for (var t, n, i = [], c = 1; c < arguments.length; c++)
                i[c - 1] = arguments[c];
            "android" === o.Platform.Android ? (t = this.Android).send.apply(t, r.__spread([e], i)) : (n = this.IOS).send.apply(n, r.__spread([e], i));
        };
        e.prototype.analyticsEvent = function (e) { };
        e.prototype.blockIndexChanged = function (e) { };
        e.prototype.checkInteractiveState = function (e, t) { };
        e.prototype.closeLesson = function () { };
        e.prototype.codexAjaxRequest = function (e, t, n) { };
        e.prototype.lessonParsed = function (e) { };
        e.prototype.loaded = function () { };
        e.prototype.openDailyChallenge = function () { };
        e.prototype.openLearningPath = function (e) { };
        e.prototype.openLesson = function (e) { };
        e.prototype.openLessonV2 = function (e) { };
        e.prototype.reportBug = function () { };
        e.prototype.saveState = function (e) { };
        e.prototype.sendAnalytics = function (e) { };
        e.prototype.sendFeedback = function (e, t) { };
        e.prototype.showEndstate = function () { };
        e.prototype.showPaywall = function () { };
        e.prototype.showSolution = function (e) { };
        e.prototype.showWiki = function () { };
        e.prototype.submitAnswer = function (e, t) { };
        e.prototype.submitLessonReport = function (e) { };
        e.prototype.tappedContinue = function () { };
        e.prototype.tappedCourseLink = function (e) { };
        e.prototype.tappedKeepReadingLink = function () { };
        e.prototype.tappedSeriesItem = function (e) { };
        e.prototype.tappedCourseSearchCourse = function (e) { };
        e.prototype.tappedCourseSearchQuiz = function (e) { };
        e.prototype.tappedClose = function () { };
        e.prototype.playSound = function (e) { };
        r.__decorate([s], e.prototype, "analyticsEvent", null);
        r.__decorate([s], e.prototype, "blockIndexChanged", null);
        r.__decorate([s], e.prototype, "checkInteractiveState", null);
        r.__decorate([s], e.prototype, "closeLesson", null);
        r.__decorate([s], e.prototype, "codexAjaxRequest", null);
        r.__decorate([s], e.prototype, "lessonParsed", null);
        r.__decorate([s], e.prototype, "loaded", null);
        r.__decorate([s], e.prototype, "openDailyChallenge", null);
        r.__decorate([s], e.prototype, "openLearningPath", null);
        r.__decorate([s], e.prototype, "openLesson", null);
        r.__decorate([s], e.prototype, "openLessonV2", null);
        r.__decorate([s], e.prototype, "reportBug", null);
        r.__decorate([s], e.prototype, "saveState", null);
        r.__decorate([s], e.prototype, "sendAnalytics", null);
        r.__decorate([s], e.prototype, "sendFeedback", null);
        r.__decorate([s], e.prototype, "showEndstate", null);
        r.__decorate([s], e.prototype, "showPaywall", null);
        r.__decorate([s], e.prototype, "showSolution", null);
        r.__decorate([s], e.prototype, "showWiki", null);
        r.__decorate([s], e.prototype, "submitAnswer", null);
        r.__decorate([s], e.prototype, "submitLessonReport", null);
        r.__decorate([s], e.prototype, "tappedContinue", null);
        r.__decorate([s], e.prototype, "tappedCourseLink", null);
        r.__decorate([s], e.prototype, "tappedKeepReadingLink", null);
        r.__decorate([s], e.prototype, "tappedSeriesItem", null);
        r.__decorate([s], e.prototype, "tappedCourseSearchCourse", null);
        r.__decorate([s], e.prototype, "tappedCourseSearchQuiz", null);
        r.__decorate([s], e.prototype, "tappedClose", null);
        r.__decorate([s], e.prototype, "playSound", null);
        return e;
    }();
    t.default = new f;
};
