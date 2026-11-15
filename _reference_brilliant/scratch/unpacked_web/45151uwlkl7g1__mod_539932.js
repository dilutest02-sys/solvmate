// Chunk: 45151uwlkl7g1.js
// Module IDs: 539932
const moduleFactory = e => {
    "use strict";
    let t;
    var r = e.i(680225), i = e.i(831853);
    function o() { t = undefined; }
    let a = { now: () => (undefined === t && a.set(i.frameData.isProcessing || r.MotionGlobalConfig.useManualTiming ? i.frameData.timestamp : performance.now()), t), set: e => { t = e; queueMicrotask(o); } };
    e.s(["time", 0, a]);
};
