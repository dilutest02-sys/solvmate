// Chunk: 0w4c6n2k4130-.js
// Module IDs: 212414, 98546
const moduleFactory = e => {
    "use strict";
    (t = r || (r = {}))[t.loading = 1] = "loading";
    t[t.setVariables = 2] = "setVariables";
    t[t.fetchMore = 3] = "fetchMore";
    t[t.refetch = 4] = "refetch";
    t[t.poll = 6] = "poll";
    t[t.ready = 7] = "ready";
    t[t.error = 8] = "error";
    e.s(["NetworkStatus", 0, r, "isNetworkRequestInFlight", 0, function (e) { return !!e && e < 7; }], 212414);
    var t, r, n = Object.prototype.toString;
    e.s(["cloneDeep", 0, function (e) { return function e(t, r) { switch (n.call(t)) {
            case "[object Array]":
                if ((r = r || new Map).has(t))
                    return r.get(t);
                var i = t.slice(0);
                return r.set(t, i), i.forEach(function (t, n) { i[n] = e(t, r); }), i;
            case "[object Object]":
                if ((r = r || new Map).has(t))
                    return r.get(t);
                var s = Object.create(Object.getPrototypeOf(t));
                return r.set(t, s), Object.keys(t).forEach(function (n) { s[n] = e(t[n], r); }), s;
            default: return t;
        } }(e); }], 98546);
};
