// Chunk: 0vv1eopc-_jyg.js
// Module IDs: 782209
const moduleFactory = e => {
    "use strict";
    class t extends Error {
        constructor(e) { super(e); Object.setPrototypeOf(this, new.target.prototype); }
    }
    class r extends t {
        constructor(e) { super(`Failed to load dynamically imported component: ${e}`); }
    }
    class n extends t {
        constructor(e = "Optimistic Endstate Error") { super(e); }
    }
    e.s(["AlreadyPlayingError", 0, class extends t {
            constructor() { super("Cannot play next: audio is already playing from this group"); }
        }, "BrilliantIncomingNativeBridgeExistsError", 0, class extends t {
            constructor(e = "BrilliantIncomingNativeBridge already exists. Are you using the useInitializeBrilliantIncomingNativeBridge hook more than once?") { super(e); }
        }, "DynamicComponentLoadError", 0, r, "FancyBridgeHandshakeFailed", 0, class extends t {
            name = "FancyBridgeHandshakeFailed";
            reason;
            constructor(e, t) { super(e); this.reason = t; }
        }, "LessonCompilationError", 0, class extends t {
            constructor(e = "Failed to compile Lesson") { super(e); }
        }, "MutationFailedError", 0, class extends t {
            constructor(e, t) { super(`Error invoking ${e} mutation: ${t});`); }
        }, "NothingScheduledError", 0, class extends t {
            constructor() { super("Cannot play next: no scheduled items for this group"); }
        }, "OptimisticEndstateError", 0, n, "OptimisticEndstateResultsExpiredError", 0, class extends n {
            constructor(e = "Fetched Optimistic Endstate has expired") { super(e); }
        }, "OptimisticEndstateResultsMissingError", 0, class extends n {
            constructor(e = "Failed to fetch Optimistic Endstate") { super(e); }
        }, "OptimisticEndstateStoreKeyError", 0, class extends n {
            constructor(e = "Unable to find matching live data for Optimistic Endstate") { super(e); }
        }, "OptimisticEndstateUserStateError", 0, class extends n {
            constructor(e = "Content did not record user state results") { super(e); }
        }, "StyleValueError", 0, class extends t {
            constructor(e = "Unexpected style value") { super(e); }
        }, "UnreachableCaseError", 0, class extends t {
            constructor(e = "Unexpected case occurred during runtime") { super(e); }
        }, "UnreachableOrMissingCaseError", 0, class extends t {
            constructor(e = "Unexpected or missing case occurred during runtime") { super(e); }
        }, "castToDynamicComponentLoadError", 0, function (e) { let t = new r(e.message); t.cause = e.cause; t.stack = e.stack; return t; }, "isLoadFailedError", 0, function (e) { return e instanceof Error && "TypeError" === e.name && "Load failed" === e.message; }]);
};
