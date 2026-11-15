// Chunk: 13luznkw8jfga.js
// Module IDs: 82876
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(571056);
    let r = t[`useInsertionEffect${Math.random().toFixed(1)}`.slice(0, -3)], o = r && r !== t.useLayoutEffect ? r : e => e();
    function i() { let e = { next: undefined, callback: l, trampoline: (...t) => e.callback?.(...t), effect: () => { e.callback = e.next; } }; return e; }
    function l() { }
    e.s(["useStableCallback", 0, function (e) { let t = (0, n.useRefWithInit)(i).current; t.next = e; o(t.effect); return t.trampoline; }]);
};
