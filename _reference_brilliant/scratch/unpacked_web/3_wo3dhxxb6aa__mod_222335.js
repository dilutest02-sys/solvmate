// Chunk: 3_wo3dhxxb6aa.js
// Module IDs: 222335, 740448, 211584
const moduleFactory = e => {
    "use strict";
    let t, r = "u" > typeof crypto && crypto.randomUUID && crypto.randomUUID.bind(crypto), n = new Uint8Array(16);
    function i() { if (!t) {
        if ("u" < typeof crypto || !crypto.getRandomValues)
            throw Error("crypto.getRandomValues() not supported. See https://github.com/uuidjs/uuid#getrandomvalues-not-supported");
        t = crypto.getRandomValues.bind(crypto);
    } return t(n); }
    e.s(["default", 0, i], 740448);
    let a = [];
    for (let e = 0; e < 256; ++e)
        a.push((e + 256).toString(16).slice(1));
    function o(e, t = 0) { return (a[e[t + 0]] + a[e[t + 1]] + a[e[t + 2]] + a[e[t + 3]] + "-" + a[e[t + 4]] + a[e[t + 5]] + "-" + a[e[t + 6]] + a[e[t + 7]] + "-" + a[e[t + 8]] + a[e[t + 9]] + "-" + a[e[t + 10]] + a[e[t + 11]] + a[e[t + 12]] + a[e[t + 13]] + a[e[t + 14]] + a[e[t + 15]]).toLowerCase(); }
    e.s(["unsafeStringify", 0, o], 211584);
    e.s(["v4", 0, function (e, t, n) { if (r && !t && !e)
            return r(); let a = (e = e || {}).random ?? e.rng?.() ?? i(); if (a.length < 16)
            throw Error("Random bytes length must be >= 16"); if (a[6] = 15 & a[6] | 64, a[8] = 63 & a[8] | 128, t) {
            if ((n = n || 0) < 0 || n + 16 > t.length)
                throw RangeError(`UUID byte range ${n}:${n + 15} is out of buffer bounds`);
            for (let e = 0; e < 16; ++e)
                t[n + e] = a[e];
            return t;
        } return o(a); }], 222335);
};
