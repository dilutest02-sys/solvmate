// Webpack Module Index: 96
const webpackModule_96 = function (e, t, n) {
    "use strict";
    var r = n(97), o = r.Promise || n(98).Promise;
    e.exports = function (e, t) {
        var i = n(61), c = n(27), a = n(99), s = n(100), u = n(101);
        function l(e, t, r) { (r = n(13)(r || {}))._ua = r._ua || l.ua; return new d(e, t, r); }
        t = t || "";
        l.version = n(104);
        l.ua = "Algolia for JavaScript (" + l.version + "); " + t;
        l.initPlaces = u(l);
        r.__algolia = { debug: n(30), algoliasearch: l };
        var f = { hasXMLHttpRequest: "XMLHttpRequest" in r, hasXDomainRequest: "XDomainRequest" in r };
        function d() { e.apply(this, arguments); }
        f.hasXMLHttpRequest && (f.cors = "withCredentials" in new XMLHttpRequest);
        i(d, e);
        d.prototype._request = function (e, t) {
            return new o((function (n, r) {
                if (f.cors || f.hasXDomainRequest) {
                    e = a(e, t.headers);
                    var o, i, s = t.body, u = f.cors ? new XMLHttpRequest : new XDomainRequest, l = false;
                    o = setTimeout(d, t.timeouts.connect);
                    u.onprogress = function () { l || p(); };
                    if ("onreadystatechange" in u) {
                        (u.onreadystatechange = function () {
                            if (!l && u.readyState > 1) {
                                p();
                            }
                        });
                    }
                    u.onload = function () {
                        if (i)
                            return;
                        var e;
                        clearTimeout(o);
                        try {
                            e = { body: JSON.parse(u.responseText), responseText: u.responseText, statusCode: u.status, headers: u.getAllResponseHeaders && u.getAllResponseHeaders() || {} };
                        }
                        catch (t) {
                            e = new c.UnparsableJSON({ more: u.responseText });
                        }
                        e instanceof c.UnparsableJSON ? r(e) : n(e);
                    };
                    u.onerror = function (e) {
                        if (i)
                            return;
                        clearTimeout(o);
                        r(new c.Network({ more: e }));
                    };
                    u instanceof XMLHttpRequest ? (u.open(t.method, e, true), t.forceAuthHeaders && (u.setRequestHeader("x-algolia-application-id", t.headers["x-algolia-application-id"]), u.setRequestHeader("x-algolia-api-key", t.headers["x-algolia-api-key"]))) : u.open(t.method, e);
                    if (f.cors) {
                        (s && ("POST" === t.method ? u.setRequestHeader("content-type", "application/x-www-form-urlencoded") : u.setRequestHeader("content-type", "application/json")), u.setRequestHeader("accept", "application/json"));
                    }
                    s ? u.send(s) : u.send();
                }
                else
                    r(new c.Network("CORS not supported"));
                function d() { i = true; u.abort(); r(new c.RequestTimeout); }
                function p() { l = true; clearTimeout(o); o = setTimeout(d, t.timeouts.complete); }
            }));
        };
        d.prototype._request.fallback = function (e, t) { e = a(e, t.headers); return new o((function (n, r) { s(e, t, (function (e, t) { e ? r(e) : n(t); })); })); };
        d.prototype._promise = { reject: function (e) { return o.reject(e); }, resolve: function (e) { return o.resolve(e); }, delay: function (e) { return new o((function (t) { setTimeout(t, e); })); }, all: function (e) { return o.all(e); } };
        return l;
    };
};
