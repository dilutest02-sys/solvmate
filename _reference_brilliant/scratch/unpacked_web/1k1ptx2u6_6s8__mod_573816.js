// Chunk: 1k1ptx2u6_6s8.js
// Module IDs: 573816
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    e.r(359689);
    e.r(194667);
    let n = e.r(104381);
    window.next = { version: n.version, turbopack: true, get router() { return n.router; }, emitter: n.emitter };
    self.__next_set_public_path__ = () => { };
    self.__webpack_hash__ = "";
    (0, n.initialize)({}).then(() => (self.__turbopack_load_page_chunks__ = (t, r) => { Promise.all(r.map(t => e.l(t))).catch(e => console.error("failed to load chunks for page " + t, e)); }, (0, n.hydrate)())).catch(e => { console.error("Error was not caught", e); });
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
