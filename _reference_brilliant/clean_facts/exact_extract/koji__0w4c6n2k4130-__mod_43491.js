// Chunk: 0w4c6n2k4130-.js
// Module IDs: 43491, 25787, 928269
const moduleFactory = e => {
    "use strict";
    var t = e.i(939486);
    var r = e.i(844648);
    var n = new WeakSet;
    function i(e) {
        if (!(e.size <= (e.max || -1))) {
            (n.has(e) || (n.add(e), setTimeout(function () { e.clean(); n.delete(e); }, 100)));
        }
    }
    e.s(["AutoCleanedStrongCache", 0, function (e, t) { var n = new r.StrongCache(e, t); n.set = function (e, t) { var n = r.StrongCache.prototype.set.call(this, e, t); i(this); return n; }; return n; }, "AutoCleanedWeakCache", 0, function (e, r) { var n = new t.WeakCache(e, r); n.set = function (e, r) { var n = t.WeakCache.prototype.set.call(this, e, r); i(this); return n; }; return n; }], 43491);
    var s = e.i(165807);
    e.i(961604);
    var o = e.i(497080);
    var o = o;
    var a = Symbol.for("apollo.cacheSize");
    var l = (0, s.__assign)({}, o.default[a]);
    e.s(["cacheSizes", 0, l], 25787);
    var u = {};
    var c = false !== globalThis.__DEV__ ? function () {
        var e;
        var t;
        var r;
        var n;
        var i;
        if (false === globalThis.__DEV__)
            throw Error("only supported in development mode");
        return { limits: Object.fromEntries(Object.entries({ parser: 1e3, canonicalStringify: 1e3, print: 2e3, "documentTransform.cache": 2e3, "queryManager.getDocumentInfo": 2e3, "PersistedQueryLink.persistedQueryHashes": 2e3, "fragmentRegistry.transform": 2e3, "fragmentRegistry.lookup": 1e3, "fragmentRegistry.findFragmentSpreads": 4e3, "cache.fragmentQueryDocuments": 1e3, "removeTypenameFromVariables.getVariableDefinitions": 2e3, "inMemoryCache.maybeBroadcastWatch": 5e3, "inMemoryCache.executeSelectionSet": 5e4, "inMemoryCache.executeSubSelectedArray": 1e4 }).map(function (e) { var t = e[0]; var r = e[1]; return [t, l[t] || r]; })), sizes: (0, s.__assign)({ print: null == (e = u.print) ? undefined : e.call(u), parser: null == (t = u.parser) ? undefined : t.call(u), canonicalStringify: null == (r = u.canonicalStringify) ? undefined : r.call(u), links: function e(t) { var r; return t ? (0, s.__spreadArray)((0, s.__spreadArray)([null == (r = null == t ? undefined : t.getMemoryInternals) ? undefined : r.call(t)], e(null == t ? undefined : t.left), true), e(null == t ? undefined : t.right), true).filter(y) : []; }(this.link), queryManager: { getDocumentInfo: this.queryManager.transformCache.size, documentTransforms: v(this.queryManager.documentTransform) } }, null == (i = (n = this.cache).getMemoryInternals) ? undefined : i.call(n)) };
    } : undefined;
    var h = false !== globalThis.__DEV__ ? function () { var e = this.config.fragments; return (0, s.__assign)((0, s.__assign)({}, p.apply(this)), { addTypenameDocumentTransform: v(this.addTypenameTransform), inMemoryCache: { executeSelectionSet: d(this.storeReader.executeSelectionSet), executeSubSelectedArray: d(this.storeReader.executeSubSelectedArray), maybeBroadcastWatch: d(this.maybeBroadcastWatch) }, fragmentRegistry: { findFragmentSpreads: d(null == e ? undefined : e.findFragmentSpreads), lookup: d(null == e ? undefined : e.lookup), transform: d(null == e ? undefined : e.transform) } }); } : undefined;
    var f = false !== globalThis.__DEV__ ? p : undefined;
    function p() { return { cache: { fragmentQueryDocuments: d(this.getFragmentDoc) } }; }
    function d(e) { return e && "dirtyKey" in e ? e.size : undefined; }
    function y(e) { return null != e; }
    function v(e) { return (function e(t) { return t ? (0, s.__spreadArray)((0, s.__spreadArray)([d(null == t ? undefined : t.performWork)], e(null == t ? undefined : t.left), true), e(null == t ? undefined : t.right), true).filter(y) : []; })(e).map(function (e) { return { cache: e }; }); }
    e.s(["getApolloCacheMemoryInternals", 0, f, "getApolloClientMemoryInternals", 0, c, "getInMemoryCacheMemoryInternals", 0, h, "registerGlobalCache", 0, function (e, t) { u[e] = t; }], 928269);
};
