// Webpack Module Index: 12
const webpackModule_12 = function (e, t) { var n = Object.prototype.hasOwnProperty, r = Object.prototype.toString; e.exports = function (e, t, o) { if ("[object Function]" !== r.call(t))
    throw new TypeError("iterator must be a function"); var i = e.length; if (i === +i)
    for (var c = 0; c < i; c++)
        t.call(o, e[c], c, e);
else
    for (var a in e)
        n.call(e, a) && t.call(o, e[a], a, e); }; };
