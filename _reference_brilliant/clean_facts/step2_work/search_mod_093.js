// Webpack Module Index: 93
const webpackModule_93 = function (e, t, n) {
    (function (t) {
        var r, o = n(30)("algoliasearch:src/hostIndexState.js"), i = { state: {}, set: function (e, t) { this.state[e] = t; return this.state[e]; }, get: function (e) { return this.state[e] || null; } }, c = { set: function (e, n) {
                i.set(e, n);
                try {
                    var r = JSON.parse(t.localStorage["algoliasearch-client-js"]);
                    r[e] = n;
                    t.localStorage["algoliasearch-client-js"] = JSON.stringify(r);
                    return r[e];
                }
                catch (t) {
                    return a(e, t);
                }
            }, get: function (e) {
                try {
                    return JSON.parse(t.localStorage["algoliasearch-client-js"])[e] || null;
                }
                catch (t) {
                    return a(e, t);
                }
            } };
        function a(e, n) {
            o("localStorage failed with", n);
            (function () {
                try {
                    t.localStorage.removeItem("algoliasearch-client-js");
                }
                catch (e) { }
            })();
            return (r = i).get(e);
        }
        function s(e, t) { return 1 === arguments.length ? r.get(e) : r.set(e, t); }
        function u() {
            try {
                return "localStorage" in t && null !== t.localStorage && (t.localStorage["algoliasearch-client-js"] || t.localStorage.setItem("algoliasearch-client-js", JSON.stringify({})), true);
            }
            catch (e) {
                return false;
            }
        }
        r = u() ? c : i;
        e.exports = { get: s, set: s, supportsLocalStorage: u };
    }).call(this, n(11));
};
