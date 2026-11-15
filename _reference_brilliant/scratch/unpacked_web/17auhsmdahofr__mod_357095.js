// Chunk: 17auhsmdahofr.js
// Module IDs: 357095
const moduleFactory = t => {
    "use strict";
    var e = t.i(130197), i = t.i(601667);
    t.s(["useIsPresent", 0, function () { var t; return null === (t = (0, e.useContext)(i.PresenceContext)) || t.isPresent; }, "usePresence", 0, function (t = true) { let s = (0, e.useContext)(i.PresenceContext); if (null === s)
            return [true, null]; let { isPresent: n, onExitComplete: r, register: a } = s, o = (0, e.useId)(); (0, e.useEffect)(() => { if (t)
            return a(o); }, [t]); let l = (0, e.useCallback)(() => t && r && r(o), [o, r, t]); return !n && r ? [false, l] : [true]; }]);
};
