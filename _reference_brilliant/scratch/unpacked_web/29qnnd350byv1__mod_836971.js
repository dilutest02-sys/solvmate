// Chunk: 29qnnd350byv1.js
// Module IDs: 836971
const moduleFactory = e => {
    "use strict";
    e.i(412253);
    var t = e.i(675999), r = new (e.i(727870)).Slot, n = new WeakMap;
    function i(e) { var r = n.get(e); r || n.set(e, r = { vars: new Set, dep: (0, t.dep)() }); return r; }
    e.s(["cacheSlot", 0, r, "forgetCache", 0, function (e) { i(e).vars.forEach(function (t) { return t.forgetCache(e); }); }, "makeVar", 0, function (e) { var t = new Set, n = new Set, a = function (s) { if (arguments.length > 0) {
            if (e !== s) {
                e = s;
                t.forEach(function (e) { var t; i(e).dep.dirty(a); if ((t = e).broadcastWatches) {
                    t.broadcastWatches();
                } });
                var c = Array.from(n);
                n.clear();
                c.forEach(function (t) { return t(e); });
            }
        }
        else {
            var u = r.getValue();
            if (u) {
                (o(u), i(u).dep(a));
            }
        } return e; }; a.onNextChange = function (e) { n.add(e); return function () { n.delete(e); }; }; var o = a.attachCache = function (e) { t.add(e); i(e).vars.add(a); return a; }; a.forgetCache = function (e) { return t.delete(e); }; return a; }, "recallCache", 0, function (e) { i(e).vars.forEach(function (t) { return t.attachCache(e); }); }]);
};
