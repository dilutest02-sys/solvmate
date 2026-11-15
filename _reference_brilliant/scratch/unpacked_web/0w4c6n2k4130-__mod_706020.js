// Chunk: 0w4c6n2k4130-.js
// Module IDs: 706020
const moduleFactory = e => {
    "use strict";
    var t = e.i(165807);
    e.i(961604);
    var r = e.i(333364), n = Symbol(), i = function (e) { var n = (0, t.__spreadArray)((0, t.__spreadArray)((0, t.__spreadArray)([], e.graphQLErrors, true), e.clientErrors, true), e.protocolErrors, true); e.networkError && n.push(e.networkError); return n.map(function (e) { return (0, r.isNonNullObject)(e) && e.message || "Error message not found."; }).join("\n"); }, s = function (e) { function r(n) { var s = n.graphQLErrors, o = n.protocolErrors, a = n.clientErrors, l = n.networkError, u = n.errorMessage, c = n.extraInfo, h = e.call(this, u) || this; h.name = "ApolloError"; h.graphQLErrors = s || []; h.protocolErrors = o || []; h.clientErrors = a || []; h.networkError = l || null; h.message = u || i(h); h.extraInfo = c; h.cause = (0, t.__spreadArray)((0, t.__spreadArray)((0, t.__spreadArray)([l], s || [], true), o || [], true), a || [], true).find(function (e) { return !!e; }) || null; h.__proto__ = r.prototype; return h; } (0, t.__extends)(r, e); return r; }(Error);
    e.s(["ApolloError", 0, s, "PROTOCOL_ERRORS_SYMBOL", 0, n, "graphQLResultHasProtocolErrors", 0, function (e) { return !!e.extensions && Array.isArray(e.extensions[n]); }, "isApolloError", 0, function (e) { return e.hasOwnProperty("graphQLErrors"); }]);
};
