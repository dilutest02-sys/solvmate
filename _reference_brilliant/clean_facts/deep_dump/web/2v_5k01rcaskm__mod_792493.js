// Chunk: 2v_5k01rcaskm.js
// Module IDs: 792493
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197);
    var a = e.i(733373);
    e.s(["useStableVmBoolean", 0, function (e, i) { let s = (0, a.useViewModelInstanceBoolean)(e, i); let r = (0, t.useRef)(s.setValue); (0, t.useEffect)(() => { r.current = s.setValue; }, [s.setValue]); return (0, t.useCallback)(e => r.current?.(e), []); }, "useStableVmNumber", 0, function (e, i) { let s = (0, a.useViewModelInstanceNumber)(e, i); let r = (0, t.useRef)(s.setValue); (0, t.useEffect)(() => { r.current = s.setValue; }, [s.setValue]); return (0, t.useCallback)(e => r.current?.(e), []); }, "useStableVmTrigger", 0, function (e, i) { let s = (0, a.useViewModelInstanceTrigger)(e, i); let r = (0, t.useRef)(s.trigger); (0, t.useEffect)(() => { r.current = s.trigger; }, [s.trigger]); return (0, t.useCallback)(() => r.current?.(), []); }]);
};
