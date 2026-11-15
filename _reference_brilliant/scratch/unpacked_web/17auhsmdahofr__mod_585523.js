// Chunk: 17auhsmdahofr.js
// Module IDs: 585523
const moduleFactory = t => {
    "use strict";
    t.s(["WithPromise", 0, class {
            constructor() { this.updateFinished(); }
            get finished() { return this._finished; }
            updateFinished() { this._finished = new Promise(t => { this.resolve = t; }); }
            notifyFinished() { this.resolve(); }
            then(t, e) { return this.finished.then(t, e); }
        }]);
};
