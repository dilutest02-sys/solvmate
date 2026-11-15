// Webpack Module Index: 85
const webpackModule_85 = function (e, t, n) {
    (function (t) {
        e.exports = s;
        var r = n(27), o = n(86), i = n(87), c = n(93), a = t.env.RESET_APP_DATA_TIMER && parseInt(t.env.RESET_APP_DATA_TIMER, 10) || 12e4;
        function s(e, t, o) {
            var i = n(30)("algoliasearch"), c = n(13), a = n(28), s = n(29), l = "Usage: algoliasearch(applicationID, apiKey, opts)";
            if (true !== o._allowEmptyCredentials && !e)
                throw new r.AlgoliaSearchError("Please provide an application ID. " + l);
            if (true !== o._allowEmptyCredentials && !t)
                throw new r.AlgoliaSearchError("Please provide an API key. " + l);
            this.applicationID = e;
            this.apiKey = t;
            this.hosts = { read: [], write: [] };
            o = o || {};
            this._timeouts = o.timeouts || { connect: 1e3, read: 2e3, write: 3e4 };
            if (o.timeout) {
                (this._timeouts.connect = this._timeouts.read = this._timeouts.write = o.timeout);
            }
            var f = o.protocol || "https:";
            if (/:$/.test(f) || (f += ":"), "http:" !== f && "https:" !== f)
                throw new r.AlgoliaSearchError("protocol must be `http:` or `https:` (was `" + o.protocol + "`)");
            if (this._checkAppIdData(), o.hosts)
                a(o.hosts) ? (this.hosts.read = c(o.hosts), this.hosts.write = c(o.hosts)) : (this.hosts.read = c(o.hosts.read), this.hosts.write = c(o.hosts.write));
            else {
                var d = s(this._shuffleResult, (function (t) { return e + "-" + t + ".algolianet.com"; })), p = (false === o.dsn ? "" : "-dsn") + ".algolia.net";
                this.hosts.read = [this.applicationID + p].concat(d);
                this.hosts.write = [this.applicationID + ".algolia.net"].concat(d);
            }
            this.hosts.read = s(this.hosts.read, u(f));
            this.hosts.write = s(this.hosts.write, u(f));
            this.extraHeaders = {};
            this.cache = o._cache || {};
            this._ua = o._ua;
            this._useCache = !(undefined !== o._useCache && !o._cache) || o._useCache;
            this._useRequestCache = this._useCache && o._useRequestCache;
            this._useFallback = undefined === o.useFallback || o.useFallback;
            this._setTimeout = o._setTimeout;
            i("init done, %j", this);
        }
        function u(e) { return function (t) { return e + "//" + t.toLowerCase(); }; }
        function l(e) {
            if (undefined === Array.prototype.toJSON)
                return JSON.stringify(e);
            var t = Array.prototype.toJSON;
            delete Array.prototype.toJSON;
            var n = JSON.stringify(e);
            Array.prototype.toJSON = t;
            return n;
        }
        function f(e) {
            var t = {};
            for (var n in e) {
                var r;
                if (Object.prototype.hasOwnProperty.call(e, n))
                    r = "x-algolia-api-key" === n || "x-algolia-application-id" === n ? "**hidden for security purposes**" : e[n], t[n] = r;
            }
            return t;
        }
        s.prototype.initIndex = function (e) { return new i(this, e); };
        s.prototype.setExtraHeader = function (e, t) { this.extraHeaders[e.toLowerCase()] = t; };
        s.prototype.getExtraHeader = function (e) { return this.extraHeaders[e.toLowerCase()]; };
        s.prototype.unsetExtraHeader = function (e) { delete this.extraHeaders[e.toLowerCase()]; };
        s.prototype.addAlgoliaAgent = function (e) {
            var t = "; " + e;
            if (-1 === this._ua.indexOf(t)) {
                (this._ua += t);
            }
        };
        s.prototype._jsonRequest = function (e) {
            this._checkAppIdData();
            var t, i, c, a = n(30)("algoliasearch:" + e.url), s = e.additionalUA || "", u = e.cache, d = this, p = 0, h = false, b = d._useFallback && d._request.fallback && e.fallback;
            this.apiKey.length > 500 && undefined !== e.body && (undefined !== e.body.params || undefined !== e.body.requests) ? (e.body.apiKey = this.apiKey, c = this._computeRequestHeaders({ additionalUA: s, withApiKey: false, headers: e.headers })) : c = this._computeRequestHeaders({ additionalUA: s, headers: e.headers });
            if (undefined !== e.body) {
                (t = l(e.body));
            }
            a("request start");
            var v = [];
            function y(e, t, n) { return d._useCache && e && t && undefined !== t[n]; }
            function m(t, n) {
                if (y(d._useRequestCache, u, i) && t.catch((function () { delete u[i]; })), "function" != typeof e.callback)
                    return t.then(n);
                t.then((function (t) { o((function () { e.callback(null, n(t)); }), d._setTimeout || setTimeout); }), (function (t) { o((function () { e.callback(t); }), d._setTimeout || setTimeout); }));
            }
            if (d._useCache && d._useRequestCache && (i = e.url), d._useCache && d._useRequestCache && t && (i += "_body_" + t), y(d._useRequestCache, u, i)) {
                a("serving request from cache");
                var g = u[i];
                return m("function" != typeof g.then ? d._promise.resolve({ responseText: g }) : g, (function (e) { return JSON.parse(e.responseText); }));
            }
            var _ = function n(o, m) {
                d._checkAppIdData();
                var g = new Date;
                if (d._useCache && !d._useRequestCache && (i = e.url), d._useCache && !d._useRequestCache && t && (i += "_body_" + m.body), y(!d._useRequestCache, u, i)) {
                    a("serving response from cache");
                    var _ = u[i];
                    return d._promise.resolve({ body: JSON.parse(_), responseText: _ });
                }
                if (p >= d.hosts[e.hostType].length)
                    return !b || h ? (a("could not get any response"), d._promise.reject(new r.AlgoliaSearchError("Cannot connect to the AlgoliaSearch API. Send an email to support@algolia.com to report and resolve the issue. Application id was: " + d.applicationID, { debugData: v }))) : (a("switching to fallback"), p = 0, m.method = e.fallback.method, m.url = e.fallback.url, m.jsonBody = e.fallback.body, m.jsonBody && (m.body = l(m.jsonBody)), c = d._computeRequestHeaders({ additionalUA: s, headers: e.headers }), m.timeouts = d._getTimeoutsForRequest(e.hostType), d._setHostIndexByType(0, e.hostType), h = true, n(d._request.fallback, m));
                var j = d._getHostByType(e.hostType), O = j + m.url, w = { body: m.body, jsonBody: m.jsonBody, method: m.method, headers: c, timeouts: m.timeouts, debug: a, forceAuthHeaders: m.forceAuthHeaders };
                a("method: %s, url: %s, headers: %j, timeouts: %d", w.method, O, w.headers, w.timeouts);
                o === d._request.fallback && a("using fallback");
                return o.call(d, O, w).then((function (e) {
                    var n = e && e.body && e.body.message && e.body.status || e.statusCode || e && e.body && 200;
                    a("received response: statusCode: %s, computed statusCode: %d, headers: %j", e.statusCode, n, e.headers);
                    var o = 2 === Math.floor(n / 100), s = new Date;
                    if (v.push({ currentHost: j, headers: f(c), content: t || null, contentLength: undefined !== t ? t.length : null, method: m.method, timeouts: m.timeouts, url: m.url, startTime: g, endTime: s, duration: s - g, statusCode: n }), o)
                        return d._useCache && !d._useRequestCache && u && (u[i] = e.responseText), { responseText: e.responseText, body: e.body };
                    if (4 !== Math.floor(n / 100))
                        return p += 1, x();
                    a("unrecoverable error");
                    var l = new r.AlgoliaSearchError(e.body && e.body.message, { debugData: v, statusCode: n });
                    return d._promise.reject(l);
                }), (function (i) {
                    a("error: %s, stack: %s", i.message, i.stack);
                    var s = new Date;
                    v.push({ currentHost: j, headers: f(c), content: t || null, contentLength: undefined !== t ? t.length : null, method: m.method, timeouts: m.timeouts, url: m.url, startTime: g, endTime: s, duration: s - g });
                    i instanceof r.AlgoliaSearchError || (i = new r.Unknown(i && i.message, i));
                    if (p += 1, i instanceof r.Unknown || i instanceof r.UnparsableJSON || p >= d.hosts[e.hostType].length && (h || !b))
                        return i.debugData = v, d._promise.reject(i);
                    if (i instanceof r.RequestTimeout)
                        return a("retrying request with higher timeout"), d._incrementHostIndex(e.hostType), d._incrementTimeoutMultipler(), m.timeouts = d._getTimeoutsForRequest(e.hostType), n(o, m);
                    return x();
                }));
                function x() { a("retrying request"); d._incrementHostIndex(e.hostType); return n(o, m); }
            }(d._request, { url: e.url, method: e.method, body: t, jsonBody: e.body, timeouts: d._getTimeoutsForRequest(e.hostType), forceAuthHeaders: e.forceAuthHeaders });
            d._useCache && d._useRequestCache && u && (u[i] = _);
            return m(_, (function (e) { return e.body; }));
        };
        s.prototype._getSearchParams = function (e, t) {
            if (null == e)
                return t;
            for (var n in e)
                null !== n && undefined !== e[n] && e.hasOwnProperty(n) && (t += "" === t ? "" : "&", t += n + "=" + encodeURIComponent("[object Array]" === Object.prototype.toString.call(e[n]) ? l(e[n]) : e[n]));
            return t;
        };
        s.prototype._computeRequestHeaders = function (e) { var t = n(12), r = { "x-algolia-agent": e.additionalUA ? this._ua + "; " + e.additionalUA : this._ua, "x-algolia-application-id": this.applicationID }; false !== e.withApiKey && (r["x-algolia-api-key"] = this.apiKey); this.userToken && (r["x-algolia-usertoken"] = this.userToken); this.securityTags && (r["x-algolia-tagfilters"] = this.securityTags); t(this.extraHeaders, (function (e, t) { r[t] = e; })); e.headers && t(e.headers, (function (e, t) { r[t] = e; })); return r; };
        s.prototype.search = function (e, t, r) {
            var o = n(28), i = n(29);
            if (!o(e))
                throw new Error("Usage: client.search(arrayOfQueries[, callback])");
            "function" == typeof t ? (r = t, t = {}) : undefined === t && (t = {});
            var c = this, a = { requests: i(e, (function (e) { var t = ""; undefined !== e.query && (t += "query=" + encodeURIComponent(e.query)); return { indexName: e.indexName, params: c._getSearchParams(e.params, t) }; })) }, s = i(a.requests, (function (e, t) { return t + "=" + encodeURIComponent("/1/indexes/" + encodeURIComponent(e.indexName) + "?" + e.params); })).join("&");
            undefined !== t.strategy && (a.strategy = t.strategy);
            return this._jsonRequest({ cache: this.cache, method: "POST", url: "/1/indexes/*/queries", body: a, hostType: "read", fallback: { method: "GET", url: "/1/indexes/*", body: { params: s } }, callback: r });
        };
        s.prototype.searchForFacetValues = function (e) {
            var t = n(28), r = n(29), o = "Usage: client.searchForFacetValues([{indexName, params: {facetName, facetQuery, ...params}}, ...queries])";
            if (!t(e))
                throw new Error(o);
            var i = this;
            return i._promise.all(r(e, (function (e) {
                if (!e || undefined === e.indexName || undefined === e.params.facetName || undefined === e.params.facetQuery)
                    throw new Error(o);
                var t = n(13), r = n(63), c = e.indexName, a = e.params, s = a.facetName, u = r(t(a), (function (e) { return "facetName" === e; })), l = i._getSearchParams(u, "");
                return i._jsonRequest({ cache: i.cache, method: "POST", url: "/1/indexes/" + encodeURIComponent(c) + "/facets/" + encodeURIComponent(s) + "/query", hostType: "read", body: { params: l } });
            })));
        };
        s.prototype.setSecurityTags = function (e) {
            if ("[object Array]" === Object.prototype.toString.call(e)) {
                for (var t = [], n = 0; n < e.length; ++n)
                    if ("[object Array]" === Object.prototype.toString.call(e[n])) {
                        for (var r = [], o = 0; o < e[n].length; ++o)
                            r.push(e[n][o]);
                        t.push("(" + r.join(",") + ")");
                    }
                    else
                        t.push(e[n]);
                e = t.join(",");
            }
            this.securityTags = e;
        };
        s.prototype.setUserToken = function (e) { this.userToken = e; };
        s.prototype.clearCache = function () { this.cache = {}; };
        s.prototype.setRequestTimeout = function (e) {
            if (e) {
                (this._timeouts.connect = this._timeouts.read = this._timeouts.write = e);
            }
        };
        s.prototype.setTimeouts = function (e) { this._timeouts = e; };
        s.prototype.getTimeouts = function () { return this._timeouts; };
        s.prototype._getAppIdData = function () { var e = c.get(this.applicationID); null !== e && this._cacheAppIdData(e); return e; };
        s.prototype._setAppIdData = function (e) { e.lastChange = (new Date).getTime(); this._cacheAppIdData(e); return c.set(this.applicationID, e); };
        s.prototype._checkAppIdData = function () { var e = this._getAppIdData(), t = (new Date).getTime(); return null === e || t - e.lastChange > a ? this._resetInitialAppIdData(e) : e; };
        s.prototype._resetInitialAppIdData = function (e) {
            var t = e || {};
            t.hostIndexes = { read: 0, write: 0 };
            t.timeoutMultiplier = 1;
            t.shuffleResult = t.shuffleResult || function (e) {
                var t, n, r = e.length;
                for (; 0 !== r;)
                    n = Math.floor(Math.random() * r), t = e[r -= 1], e[r] = e[n], e[n] = t;
                return e;
            }([1, 2, 3]);
            return this._setAppIdData(t);
        };
        s.prototype._cacheAppIdData = function (e) { this._hostIndexes = e.hostIndexes; this._timeoutMultiplier = e.timeoutMultiplier; this._shuffleResult = e.shuffleResult; };
        s.prototype._partialAppIdDataUpdate = function (e) { var t = n(12), r = this._getAppIdData(); t(e, (function (e, t) { r[t] = e; })); return this._setAppIdData(r); };
        s.prototype._getHostByType = function (e) { return this.hosts[e][this._getHostIndexByType(e)]; };
        s.prototype._getTimeoutMultiplier = function () { return this._timeoutMultiplier; };
        s.prototype._getHostIndexByType = function (e) { return this._hostIndexes[e]; };
        s.prototype._setHostIndexByType = function (e, t) { var r = n(13)(this._hostIndexes); r[t] = e; this._partialAppIdDataUpdate({ hostIndexes: r }); return e; };
        s.prototype._incrementHostIndex = function (e) { return this._setHostIndexByType((this._getHostIndexByType(e) + 1) % this.hosts[e].length, e); };
        s.prototype._incrementTimeoutMultipler = function () { var e = Math.max(this._timeoutMultiplier + 1, 4); return this._partialAppIdDataUpdate({ timeoutMultiplier: e }); };
        s.prototype._getTimeoutsForRequest = function (e) { return { connect: this._timeouts.connect * this._timeoutMultiplier, complete: this._timeouts[e] * this._timeoutMultiplier }; };
    }).call(this, n(47));
};
