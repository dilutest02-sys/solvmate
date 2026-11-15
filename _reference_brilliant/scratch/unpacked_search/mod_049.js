// Webpack Module Index: 49
const webpackModule_49 = function (e, t) { function n(e, t) { var n = [], r = []; null == t && (t = function (e, t) { return n[0] === t ? "[Circular ~]" : "[Circular ~." + r.slice(0, n.indexOf(t)).join(".") + "]"; }); return function (o, i) { if (n.length > 0) {
    var c = n.indexOf(this);
    ~c ? n.splice(c + 1) : n.push(this);
    ~c ? r.splice(c, 1 / 0, o) : r.push(o);
    if (~n.indexOf(i)) {
        (i = t.call(this, o, i));
    }
}
else
    n.push(i); return null == e ? i : e.call(this, o, i); }; } (e.exports = function (e, t, r, o) { return JSON.stringify(e, n(t, o), r); }).getSerialize = n; };
