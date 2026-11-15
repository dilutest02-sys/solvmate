// Chunk: 0a_ljp4ajq8em.js
// Module IDs: 868803
const moduleFactory = e => {
    "use strict";
    var t = e.i(401537);
    let r = (0, e.i(397884).createLogger)("unlock-audio");
    async function n(e = true) { let i = (0, t.getAudioContext)(); if (!i)
        return null; try {
        let r, n;
        e && "suspended" === i.state && await i.resume();
        r = i.createBuffer(1, 1, i.sampleRate);
        (n = i.createBufferSource()).buffer = r;
        n.connect(i.destination);
        n.start(0);
        await (0, t.primeSilentAudioElement)();
        return i;
    }
    catch (e) {
        r.warn("Unable to unlock AudioContext in this browser environment.", { error: e });
        return null;
    } }
    e.s(["unlockAudioContext", 0, n]);
};
