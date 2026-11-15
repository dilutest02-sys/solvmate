// Chunk: 2v_5k01rcaskm.js
// Module IDs: 776636
const moduleFactory = e => {
    "use strict";
    e.i(212576);
    var t = e.i(130197), a = e.i(733373), i = e.i(425594);
    e.s(["useBufferedRiveFile", 0, e => {
            let [a, s] = (0, t.useState)();
            (0, t.useEffect)(() => {
                if (!e)
                    return;
                let t = async () => {
                    try {
                        let t = await fetch(e), a = await t.arrayBuffer();
                        s(a);
                    }
                    catch (t) {
                        if (!t)
                            return;
                        let e = `${t}`;
                        if ("TypeError: Load failed" === e || e.includes("AbortError"))
                            return;
                        i.captureException(`Error fetching Rive file: ${e}`);
                    }
                };
                a || t();
            }, [a, e]);
            return a;
        }, "useRiveObservable", 0, (e, t) => {
            let s = { useOffscreenRenderer: true, ...t };
            return (0, a.useRive)(e ? { ...e, onLoadError: t => {
                    let a = t.data;
                    "string" != typeof a || ["Problem loading file; may be corrupt!", "Attempt to use file after calling cleanup.", "Unable to create the renderer, your environment may not support WebGL. Try the @rive-app/canvas runtime as an alternative."].includes(a) || i.captureMessage(`Error loading Rive: ${a}`);
                    if (e?.onLoadError) {
                        e.onLoadError(t);
                    }
                } } : undefined, s);
        }]);
};
