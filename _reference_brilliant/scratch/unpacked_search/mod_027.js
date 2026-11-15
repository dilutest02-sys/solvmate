// Webpack Module Index: 27
const webpackModule_27 = function (e, t, n) {
    "use strict";
    var r = n(61);
    function o(e, t) { var r = n(12), o = this; "function" == typeof Error.captureStackTrace ? Error.captureStackTrace(this, this.constructor) : o.stack = (new Error).stack || "Cannot get a stacktrace, browser is too old"; this.name = "AlgoliaSearchError"; this.message = e || "Unknown error"; if (t) {
        r(t, (function (e, t) { o[t] = e; }));
    } }
    function i(e, t) { function n() { var n = Array.prototype.slice.call(arguments, 0); if ("string" != typeof n[0]) {
        n.unshift(t);
    } o.apply(this, n); this.name = "AlgoliaSearch" + e + "Error"; } r(n, o); return n; }
    r(o, Error);
    e.exports = { AlgoliaSearchError: o, UnparsableJSON: i("UnparsableJSON", "Could not parse the incoming response as JSON, see err.more for details"), RequestTimeout: i("RequestTimeout", "Request timed out before getting a response"), Network: i("Network", "Network issue, see err.more for details"), JSONPScriptFail: i("JSONPScriptFail", "<script> was loaded but did not call our provided callback"), ValidUntilNotFound: i("ValidUntilNotFound", "The SecuredAPIKey does not have a validUntil parameter."), JSONPScriptError: i("JSONPScriptError", "<script> unable to load due to an `error` event on it"), ObjectNotFound: i("ObjectNotFound", "Object not found"), Unknown: i("Unknown", "Unknown error occured") };
};
