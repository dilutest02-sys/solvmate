// Chunk: 3-scrarlkhkk5.js
// Module IDs: 969296
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197);
    e.s(["setBoundVmValues", 0, function (e, t) {
            let r = e.viewModelInstance;
            if (r) {
                (Object.entries(t.numbers ?? {}).forEach(([e, t]) => {
                    let s = r.number(e);
                    if (s) {
                        (s.value = t);
                    }
                }), Object.entries(t.booleans ?? {}).forEach(([e, t]) => {
                    let s = r.boolean(e);
                    if (s) {
                        (s.value = t);
                    }
                }));
            }
        }, "useBoundVmTrigger", 0, function (e, r) { let s = (0, t.useRef)(e); (0, t.useEffect)(() => { s.current = e; }, [e]); return (0, t.useCallback)(() => s.current?.viewModelInstance?.trigger(r)?.trigger(), [r]); }]);
};
