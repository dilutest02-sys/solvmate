// Chunk: 0iucou8z59vyq.js
// Module IDs: 216229
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    Object.defineProperty(r, "BloomFilter", { enumerable: true, get: function () { return a; } });
    class a {
        constructor(e, t = 1e-4) { this.numItems = e; this.errorRate = t; this.numBits = Math.ceil(-(e * Math.log(t)) / (Math.log(2) * Math.log(2))); this.numHashes = Math.ceil(this.numBits / e * Math.log(2)); this.bitArray = Array(this.numBits).fill(0); }
        static from(e, t = 1e-4) { let r = new a(e.length, t); for (let t of e)
            r.add(t); return r; }
        export() { return { numItems: this.numItems, errorRate: this.errorRate, numBits: this.numBits, numHashes: this.numHashes, bitArray: this.bitArray }; }
        import(e) { this.numItems = e.numItems; this.errorRate = e.errorRate; this.numBits = e.numBits; this.numHashes = e.numHashes; this.bitArray = e.bitArray; }
        add(e) { this.getHashValues(e).forEach(e => { this.bitArray[e] = 1; }); }
        contains(e) { return this.getHashValues(e).every(e => this.bitArray[e]); }
        getHashValues(e) { let t = []; for (let r = 1; r <= this.numHashes; r++) {
            let a = function (e) { let t = 0; for (let r = 0; r < e.length; r++)
                t = Math.imul(t ^ e.charCodeAt(r), 0x5bd1e995), t ^= t >>> 13, t = Math.imul(t, 0x5bd1e995); return t >>> 0; }(`${e}${r}`) % this.numBits;
            t.push(a);
        } return t; }
    }
};
