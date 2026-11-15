// Webpack Module Index: 106
const webpackModule_106 = function (e, t, n) {
    /*! lozad.js - v1.15.0 - 2020-05-23
    * https://github.com/ApoorvSaxena/lozad.js
    * Copyright (c) 2020 Apoorv Saxena; Licensed MIT */
    e.exports = function () {
        "use strict";
        var e = "undefined" != typeof document && document.documentMode, t = { rootMargin: "0px", threshold: 0, load: function (t) { if ("picture" === t.nodeName.toLowerCase()) {
                var n = document.createElement("img");
                if (e && t.getAttribute("data-iesrc")) {
                    (n.src = t.getAttribute("data-iesrc"));
                }
                if (t.getAttribute("data-alt")) {
                    (n.alt = t.getAttribute("data-alt"));
                }
                t.append(n);
            } if ("video" === t.nodeName.toLowerCase() && !t.getAttribute("data-src") && t.children) {
                for (var r = t.children, o = undefined, i = 0; i <= r.length - 1; i++)
                    (o = r[i].getAttribute("data-src")) && (r[i].src = o);
                t.load();
            } if (t.getAttribute("data-poster")) {
                (t.poster = t.getAttribute("data-poster"));
            } if (t.getAttribute("data-src")) {
                (t.src = t.getAttribute("data-src"));
            } if (t.getAttribute("data-srcset")) {
                t.setAttribute("srcset", t.getAttribute("data-srcset"));
            } var c = ","; if (t.getAttribute("data-background-delimiter") && (c = t.getAttribute("data-background-delimiter")), t.getAttribute("data-background-image"))
                t.style.backgroundImage = "url('" + t.getAttribute("data-background-image").split(c).join("'),url('") + "')";
            else if (t.getAttribute("data-background-image-set")) {
                var a = t.getAttribute("data-background-image-set").split(c), s = a[0].substr(0, a[0].indexOf(" ")) || a[0];
                s = -1 === s.indexOf("url(") ? "url(" + s + ")" : s;
                1 === a.length ? t.style.backgroundImage = s : t.setAttribute("style", (t.getAttribute("style") || "") + "background-image: " + s + "; background-image: -webkit-image-set(" + a + "); background-image: image-set(" + a + ")");
            } if (t.getAttribute("data-toggle-class")) {
                t.classList.toggle(t.getAttribute("data-toggle-class"));
            } }, loaded: function () { } };
        function n(e) { e.setAttribute("data-loaded", true); }
        var r = function (e) { return "true" === e.getAttribute("data-loaded"); };
        return function () { var e, o, i = 0 < arguments.length && undefined !== arguments[0] ? arguments[0] : ".lozad", c = 1 < arguments.length && undefined !== arguments[1] ? arguments[1] : {}, a = Object.assign({}, t, c), s = a.root, u = a.rootMargin, l = a.threshold, f = a.load, d = a.loaded, p = undefined; "undefined" != typeof window && window.IntersectionObserver && (p = new IntersectionObserver((e = f, o = d, function (t, i) { t.forEach((function (t) { if ((0 < t.intersectionRatio || t.isIntersecting)) {
            (i.unobserve(t.target), r(t.target) || (e(t.target), n(t.target), o(t.target)));
        } })); }), { root: s, rootMargin: u, threshold: l })); return { observe: function () { for (var e = function (e) { var t = 1 < arguments.length && undefined !== arguments[1] ? arguments[1] : document; return e instanceof Element ? [e] : e instanceof NodeList ? e : t.querySelectorAll(e); }(i, s), t = 0; t < e.length; t++)
                r(e[t]) || (p ? p.observe(e[t]) : (f(e[t]), n(e[t]), d(e[t]))); }, triggerLoad: function (e) { r(e) || (f(e), n(e), d(e)); }, observer: p }; };
    }();
};
