// Chunk: 17auhsmdahofr.js
// Module IDs: 979465
const moduleFactory = t => {
    "use strict";
    var e = t.i(539932);
    t.i(281180);
    var i = t.i(831853);
    t.s(["delay", 0, function (t, s) { let n = e.time.now(), r = ({ timestamp: e }) => { let a = e - n; if (a >= s) {
            ((0, i.cancelFrame)(r), t(a - s));
        } }; i.frame.setup(r, true); return () => (0, i.cancelFrame)(r); }]);
};
