// Chunk: 0a_ljp4ajq8em.js
// Module IDs: 776636
const moduleFactory = e => {
    "use strict";
    e.i(212576);
    var t = e.i(130197);
    var r = e.i(733373);
    var n = e.i(425594);
    e.s(["useBufferedRiveFile", 0, e => {
            let [r, i] = (0, t.useState)();
            (0, t.useEffect)(() => {
                if (!e)
                    return;
                let t = async () => {
                    try {
                        let t = await fetch(e);
                        let r = await t.arrayBuffer();
                        i(r);
                    }
                    catch (t) {
                        if (!t)
                            return;
                        let e = `${t}`;
                        if ("TypeError: Load failed" === e || e.includes("AbortError"))
                            return;
                        n.captureException(`Error fetching Rive file: ${e}`);
                    }
                };
                r || t();
            }, [r, e]);
            return r;
        }, "useRiveObservable", 0, (e, t) => {
            let i = { useOffscreenRenderer: true, ...t };
            return (0, r.useRive)(e ? { ...e, onLoadError: t => {
                    let r = t.data;
                    "string" != typeof r || ["Problem loading file; may be corrupt!", "Attempt to use file after calling cleanup.", "Unable to create the renderer, your environment may not support WebGL. Try the @rive-app/canvas runtime as an alternative."].includes(r) || n.captureMessage(`Error loading Rive: ${r}`);
                    if (e?.onLoadError) {
                        e.onLoadError(t);
                    }
                } } : undefined, i);
        }]);
};
