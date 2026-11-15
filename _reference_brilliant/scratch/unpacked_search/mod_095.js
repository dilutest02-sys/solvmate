// Webpack Module Index: 95
const webpackModule_95 = function (e, t) { var n = 1e3, r = 6e4, o = 60 * r, i = 24 * o; function c(e, t, n) { if (!(e < t))
    return e < 1.5 * t ? Math.floor(e / t) + " " + n : Math.ceil(e / t) + " " + n + "s"; } e.exports = function (e, t) { t = t || {}; var a, s = typeof e; if ("string" === s && e.length > 0)
    return function (e) { if ((e = String(e)).length > 100)
        return; var t = /^((?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|years?|yrs?|y)?$/i.exec(e); if (!t)
        return; var c = parseFloat(t[1]); switch ((t[2] || "ms").toLowerCase()) {
        case "years":
        case "year":
        case "yrs":
        case "yr":
        case "y": return 315576e5 * c;
        case "days":
        case "day":
        case "d": return c * i;
        case "hours":
        case "hour":
        case "hrs":
        case "hr":
        case "h": return c * o;
        case "minutes":
        case "minute":
        case "mins":
        case "min":
        case "m": return c * r;
        case "seconds":
        case "second":
        case "secs":
        case "sec":
        case "s": return c * n;
        case "milliseconds":
        case "millisecond":
        case "msecs":
        case "msec":
        case "ms": return c;
        default: return;
    } }(e); if ("number" === s && false === isNaN(e))
    return t.long ? c(a = e, i, "day") || c(a, o, "hour") || c(a, r, "minute") || c(a, n, "second") || a + " ms" : function (e) { if (e >= i)
        return Math.round(e / i) + "d"; if (e >= o)
        return Math.round(e / o) + "h"; if (e >= r)
        return Math.round(e / r) + "m"; if (e >= n)
        return Math.round(e / n) + "s"; return e + "ms"; }(e); throw new Error("val is not a non-empty string or a valid number. val=" + JSON.stringify(e)); }; };
