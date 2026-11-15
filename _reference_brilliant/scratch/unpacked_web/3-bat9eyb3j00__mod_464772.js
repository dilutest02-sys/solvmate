// Chunk: 3-bat9eyb3j00.js
// Module IDs: 464772
const moduleFactory = (e, r, t) => { var n = e.r(420266), u = e.r(775765); r.exports = function (e, r, t, i) { var o = t.length, a = o, c = !i; if (null == e)
    return !a; for (e = Object(e); o--;) {
    var f = t[o];
    if (c && f[2] ? f[1] !== e[f[0]] : !(f[0] in e))
        return false;
} for (; ++o < a;) {
    var s = (f = t[o])[0], E = e[s], _ = f[1];
    if (c && f[2]) {
        if (undefined === E && !(s in e))
            return false;
    }
    else {
        var l = new n;
        if (i)
            var d = i(E, _, s, e, r, l);
        if (!(undefined === d ? u(_, E, 3, i, l) : d))
            return false;
    }
} return true; }; };
