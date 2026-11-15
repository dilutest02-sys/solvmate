// Chunk: 1k1ptx2u6_6s8.js
// Module IDs: 872981
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "default", { enumerable: true, get: function () { return a; } });
    let n = e.r(840769)._(e.r(267091));
    class o {
        constructor(e, t, r) { this.name = e; this.attributes = t.attributes ?? {}; this.startTime = t.startTime ?? Date.now(); this.onSpanEnd = r; this.state = { state: "inprogress" }; }
        end(e) { if ("ended" === this.state.state)
            throw Object.defineProperty(Error("Span has already ended"), "__NEXT_ERROR_CODE", { value: "E17", enumerable: false, configurable: true }); this.state = { state: "ended", endTime: e ?? Date.now() }; this.onSpanEnd(this); }
    }
    let a = new class {
        startSpan(e, t) { return new o(e, t, this.handleSpanEnd); }
        onSpanEnd(e) { this._emitter.on("spanend", e); return () => { this._emitter.off("spanend", e); }; }
        constructor() { this._emitter = (0, n.default)(); this.handleSpanEnd = e => { this._emitter.emit("spanend", e); }; }
    };
    if (("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && undefined === r.default.__esModule) {
        (Object.defineProperty(r.default, "__esModule", { value: true }), Object.assign(r.default, r), t.exports = r.default);
    }
};
