// Chunk: 0vv1eopc-_jyg.js
// Module IDs: 755226
const moduleFactory = e => {
    "use strict";
    var t = e.i(425594), r = e.i(397884), n = e.i(782209);
    let a = (0, r.createLogger)("unreachable-case");
    e.s(["isUnreachableValue", 0, function (e) { }, "unreachableCase", 0, function (e) { throw new n.UnreachableCaseError(`Unexpected case: ${JSON.stringify(e)}`); }, "unreachableFallback", 0, function ({ destination: e = "sentry", message: r, unreachableValue: s }) { let o = r ?? `Unexpected case: ${JSON.stringify(s)}`; "sentry" === e ? t.captureException(new n.UnreachableCaseError(o), { extra: { unreachableValue: s } }) : a.error(o, { unreachableValue: s }); }]);
};
