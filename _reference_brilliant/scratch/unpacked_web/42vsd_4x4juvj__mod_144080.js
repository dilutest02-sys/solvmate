// Chunk: 42vsd_4x4juvj.js
// Module IDs: 144080
const moduleFactory = (e, n, t) => {
    "use strict";
    function r(e, n) { var t = e.length; for (e.push(n); 0 < t;) {
        var r = t - 1 >>> 1, l = e[r];
        if (0 < u(l, n))
            e[r] = n, e[t] = l, t = r;
        else
            break;
    } }
    function l(e) { return 0 === e.length ? null : e[0]; }
    function a(e) { if (0 === e.length)
        return null; var n = e[0], t = e.pop(); if (t !== n) {
        e[0] = t;
        for (var r = 0, l = e.length, a = l >>> 1; r < a;) {
            var o = 2 * (r + 1) - 1, i = e[o], s = o + 1, c = e[s];
            if (0 > u(i, t))
                s < l && 0 > u(c, i) ? (e[r] = c, e[s] = t, r = s) : (e[r] = i, e[o] = t, r = o);
            else if (s < l && 0 > u(c, t))
                e[r] = c, e[s] = t, r = s;
            else
                break;
        }
    } return n; }
    function u(e, n) { var t = e.sortIndex - n.sortIndex; return 0 !== t ? t : e.id - n.id; }
    if ("object" == typeof performance && "function" == typeof performance.now) {
        var o, i = performance;
        t.unstable_now = function () { return i.now(); };
    }
    else {
        var s = Date, c = s.now();
        t.unstable_now = function () { return s.now() - c; };
    }
    var f = [], d = [], p = 1, m = null, h = 3, g = false, v = false, y = false, b = "function" == typeof setTimeout ? setTimeout : null, k = "function" == typeof clearTimeout ? clearTimeout : null, w = "u" > typeof setImmediate ? setImmediate : null;
    function S(e) { for (var n = l(d); null !== n;) {
        if (null === n.callback)
            a(d);
        else if (n.startTime <= e)
            a(d), n.sortIndex = n.expirationTime, r(f, n);
        else
            break;
        n = l(d);
    } }
    function x(e) { if (y = false, S(e), !v)
        if (null !== l(f))
            v = true, R(E);
        else {
            var n = l(d);
            if (null !== n) {
                D(x, n.startTime - e);
            }
        } }
    function E(e, n) { v = false; if (y) {
        (y = false, k(z), z = -1);
    } g = true; var r = h; try {
        for (S(n), m = l(f); null !== m && (!(m.expirationTime > n) || e && !T());) {
            var u = m.callback;
            if ("function" == typeof u) {
                m.callback = null;
                h = m.priorityLevel;
                var o = u(m.expirationTime <= n);
                n = t.unstable_now();
                "function" == typeof o ? m.callback = o : m === l(f) && a(f);
                S(n);
            }
            else
                a(f);
            m = l(f);
        }
        if (null !== m)
            var i = true;
        else {
            var s = l(d);
            if (null !== s) {
                D(x, s.startTime - n);
            }
            i = false;
        }
        return i;
    }
    finally {
        m = null;
        h = r;
        g = false;
    } }
    if ("u" > typeof navigator && undefined !== navigator.scheduling && undefined !== navigator.scheduling.isInputPending) {
        navigator.scheduling.isInputPending.bind(navigator.scheduling);
    }
    var C = false, _ = null, z = -1, N = 5, P = -1;
    function T() { return !(t.unstable_now() - P < N); }
    function L() { if (null !== _) {
        var e = t.unstable_now();
        P = e;
        var n = true;
        try {
            n = _(true, e);
        }
        finally {
            n ? o() : (C = false, _ = null);
        }
    }
    else
        C = false; }
    if ("function" == typeof w)
        o = function () { w(L); };
    else if ("u" > typeof MessageChannel) {
        var M = new MessageChannel, F = M.port2;
        M.port1.onmessage = L;
        o = function () { F.postMessage(null); };
    }
    else
        o = function () { b(L, 0); };
    function R(e) { _ = e; C || (C = true, o()); }
    function D(e, n) { z = b(function () { e(t.unstable_now()); }, n); }
    t.unstable_IdlePriority = 5;
    t.unstable_ImmediatePriority = 1;
    t.unstable_LowPriority = 4;
    t.unstable_NormalPriority = 3;
    t.unstable_Profiling = null;
    t.unstable_UserBlockingPriority = 2;
    t.unstable_cancelCallback = function (e) { e.callback = null; };
    t.unstable_continueExecution = function () { v || g || (v = true, R(E)); };
    t.unstable_forceFrameRate = function (e) { 0 > e || 125 < e ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : N = 0 < e ? Math.floor(1e3 / e) : 5; };
    t.unstable_getCurrentPriorityLevel = function () { return h; };
    t.unstable_getFirstCallbackNode = function () { return l(f); };
    t.unstable_next = function (e) { switch (h) {
        case 1:
        case 2:
        case 3:
            var n = 3;
            break;
        default: n = h;
    } var t = h; h = n; try {
        return e();
    }
    finally {
        h = t;
    } };
    t.unstable_pauseExecution = function () { };
    t.unstable_requestPaint = function () { };
    t.unstable_runWithPriority = function (e, n) { switch (e) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5: break;
        default: e = 3;
    } var t = h; h = e; try {
        return n();
    }
    finally {
        h = t;
    } };
    t.unstable_scheduleCallback = function (e, n, a) { var u = t.unstable_now(); switch (a = "object" == typeof a && null !== a && "number" == typeof (a = a.delay) && 0 < a ? u + a : u, e) {
        case 1:
            var o = -1;
            break;
        case 2:
            o = 250;
            break;
        case 5:
            o = 0x3fffffff;
            break;
        case 4:
            o = 1e4;
            break;
        default: o = 5e3;
    } o = a + o; e = { id: p++, callback: n, priorityLevel: e, startTime: a, expirationTime: o, sortIndex: -1 }; a > u ? (e.sortIndex = a, r(d, e), null === l(f) && e === l(d) && (y ? (k(z), z = -1) : y = true, D(x, a - u))) : (e.sortIndex = o, r(f, e), v || g || (v = true, R(E))); return e; };
    t.unstable_shouldYield = T;
    t.unstable_wrapCallback = function (e) { var n = h; return function () { var t = h; h = n; try {
        return e.apply(this, arguments);
    }
    finally {
        h = t;
    } }; };
};
