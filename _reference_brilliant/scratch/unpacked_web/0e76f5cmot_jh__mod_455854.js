// Chunk: 0e76f5cmot_jh.js
// Module IDs: 455854
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), r = e.i(907287), a = e.i(117944);
    let n = { allowLocalStorage: false }, o = () => { let { csrVariantsState: e, experimentContext: a } = (0, t.useContext)(r.AmplitudeExperimentationContext), n = "loading" === e; return { isLoadingContentExperiment: n, trackContentExperimentExposure: (e, t) => { if (!n && a && t) {
            Object.entries(a.all()).filter(([r, a]) => Array.isArray(a.payload?.content?.exposure?.[e]) && a.payload.content.exposure?.[e].includes(t)).forEach(([e]) => a.exposure(e));
        } } }; }, i = (e, r) => { let { trackContentExperimentExposure: a } = o(); (0, t.useEffect)(() => { a(e, r); }, [r, e, a]); };
    e.s(["useContentExperimentTracker", 0, o, "useExperiment", 0, function (e, o = n) { let { csrVariantsState: i, experimentContext: l, ssrVariantsAndDeviceId: s } = (0, t.useContext)(r.AmplitudeExperimentationContext), { allowLocalStorage: u } = { ...n, ...o }, c = (0, t.useRef)(null), d = e.key, f = l?.variant(d), m = f && Object.keys(f).length > 0 && "off" !== f.key && f.value, p = m ? f : undefined, g = () => { if ("loading" === i || !m)
            return; let e = Date.now(); if ((!c.current || e - c.current > 3e4)) {
            (c.current = e, setTimeout(() => l?.exposure(d), 1));
        } }; return s && ((0, a.isServer)() || "loading" === i) ? { isLoading: false, trackExperimentExposure: g, variant: p } : u || s || "loading" !== i ? { isLoading: "loading" === i, trackExperimentExposure: g, variant: p } : { isLoading: true, trackExperimentExposure: g, variant: undefined }; }, "useTrackExposureForContentExperiment", 0, i, "useTrackExposureForCourseContentExperiment", 0, e => { i("courses", !e || e.previouslyEnrolled ? undefined : e.slug); }]);
};
