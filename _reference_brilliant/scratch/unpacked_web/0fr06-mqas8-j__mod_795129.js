// Chunk: 0fr06-mqas8-j.js
// Module IDs: 795129
const moduleFactory = e => {
    "use strict";
    var r = e.i(130197);
    e.s(["useRefHeight", 0, function (e) { let [o, a] = (0, r.useState)(); (0, r.useEffect)(() => { if (!e.current)
            return; let r = new ResizeObserver(() => { a(e.current?.clientHeight); }); r.observe(e.current); return () => r.disconnect(); }, [e]); return o; }]);
};
