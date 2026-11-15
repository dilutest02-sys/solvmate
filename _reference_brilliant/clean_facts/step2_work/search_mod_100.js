// Webpack Module Index: 100
const webpackModule_100 = function (e, t, n) {
    "use strict";
    e.exports = function (e, t, n) {
        if ("GET" !== t.method)
            return void n(new Error("Method " + t.method + " " + e + " is not supported by JSONP."));
        t.debug("JSONP: start");
        var i = false, c = false;
        o += 1;
        var a = document.getElementsByTagName("head")[0], s = document.createElement("script"), u = "algoliaJSONP_" + o, l = false;
        window[u] = function (e) {
            !function () {
                try {
                    delete window[u];
                    delete window[u + "_loaded"];
                }
                catch (e) {
                    window[u] = window[u + "_loaded"] = undefined;
                }
            }();
            c ? t.debug("JSONP: Late answer, ignoring") : (i = true, p(), n(null, { body: e, responseText: JSON.stringify(e) }));
        };
        e += "&callback=" + u;
        if (t.jsonBody && t.jsonBody.params) {
            (e += "&" + t.jsonBody.params);
        }
        var f = setTimeout((function () { t.debug("JSONP: Script timeout"); c = true; p(); n(new r.RequestTimeout); }), t.timeouts.complete);
        function d() { t.debug("JSONP: success"); l || c || (l = true, i || (t.debug("JSONP: Fail. Script loaded but did not call the callback"), p(), n(new r.JSONPScriptFail))); }
        function p() { clearTimeout(f); s.onload = null; s.onreadystatechange = null; s.onerror = null; a.removeChild(s); }
        s.onreadystatechange = function () { "loaded" !== this.readyState && "complete" !== this.readyState || d(); };
        s.onload = d;
        s.onerror = function () { t.debug("JSONP: Script error"); l || c || (p(), n(new r.JSONPScriptError)); };
        s.async = true;
        s.defer = true;
        s.src = e;
        a.appendChild(s);
    };
    var r = n(27), o = 0;
};
