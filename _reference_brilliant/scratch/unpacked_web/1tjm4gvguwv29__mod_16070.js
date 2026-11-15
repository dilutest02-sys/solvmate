// Chunk: 1tjm4gvguwv29.js
// Module IDs: 16070
const moduleFactory = e => {
    "use strict";
    let t = (e, t) => { let a = t.map(e => `${e.color} ${e.percent}%`).join(", "); return `linear-gradient(${e}deg, ${a})`; };
    e.s(["buildLinearGradient", 0, t, "getDirectionalGradient", 0, (e, a, s = "white") => { switch (a) {
            case "right": return t(90, [{ color: s, percent: 0 }, { color: e, percent: 100 }]);
            case "left": return t(90, [{ color: e, percent: 0 }, { color: s, percent: 100 }]);
            case "up": return t(0, [{ color: e, percent: 0 }, { color: s, percent: 100 }]);
        } }]);
};
