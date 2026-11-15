// Chunk: 17auhsmdahofr.js
// Module IDs: 526270
const moduleFactory = t => {
    "use strict";
    let e = t => e => "string" == typeof e && e.startsWith(t), i = e("--"), s = e("var(--"), n = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
    t.s(["containsCSSVariable", 0, function (t) { return "string" == typeof t && t.split("/*")[0].includes("var(--"); }, "isCSSVariableName", 0, i, "isCSSVariableToken", 0, t => !!s(t) && n.test(t.split("/*")[0].trim())]);
};
