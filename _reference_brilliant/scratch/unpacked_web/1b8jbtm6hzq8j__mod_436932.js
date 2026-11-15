// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 436932
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { getNamedMiddlewareRegex: function () { return m; }, getNamedRouteRegex: function () { return h; }, getRouteRegex: function () { return f; } };
    for (var a in n)
        Object.defineProperty(r, a, { enumerable: true, get: n[a] });
    let o = e.r(140267), i = e.r(663457), u = e.r(10788), c = e.r(393206), s = e.r(339126);
    function l(e, t, r) { let n = {}, a = 1, o = []; for (let l of (0, c.removeTrailingSlash)(e).slice(1).split("/")) {
        let e = i.INTERCEPTION_ROUTE_MARKERS.find(e => l.startsWith(e)), c = l.match(s.PARAMETER_PATTERN);
        if (e && c && c[2]) {
            let { key: t, optional: r, repeat: i } = (0, s.parseMatchedParameter)(c[2]);
            n[t] = { pos: a++, repeat: i, optional: r };
            o.push(`/${(0, u.escapeStringRegexp)(e)}([^/]+?)`);
        }
        else if (c && c[2]) {
            let { key: e, repeat: t, optional: i } = (0, s.parseMatchedParameter)(c[2]);
            n[e] = { pos: a++, repeat: t, optional: i };
            if (r && c[1]) {
                o.push(`/${(0, u.escapeStringRegexp)(c[1])}`);
            }
            let l = t ? i ? "(?:/(.+?))?" : "/(.+?)" : "/([^/]+?)";
            if (r && c[1]) {
                (l = l.substring(1));
            }
            o.push(l);
        }
        else
            o.push(`/${(0, u.escapeStringRegexp)(l)}`);
        if (t && c && c[3]) {
            o.push((0, u.escapeStringRegexp)(c[3]));
        }
    } return { parameterizedRoute: o.join(""), groups: n }; }
    function f(e, { includeSuffix: t = false, includePrefix: r = false, excludeOptionalTrailingSlash: n = false } = {}) { let { parameterizedRoute: a, groups: o } = l(e, t, r), i = a; n || (i += "(?:/)?"); return { re: RegExp(`^${i}$`), groups: o }; }
    function p({ interceptionMarker: e, getSafeRouteKey: t, segment: r, routeKeys: n, keyPrefix: a, backreferenceDuplicateKeys: o }) { let i, { key: c, optional: l, repeat: f } = (0, s.parseMatchedParameter)(r), d = c.replace(/\W/g, ""); if (a) {
        (d = `${a}${d}`);
    } let h = false; if ((0 === d.length || d.length > 30)) {
        (h = true);
    } isNaN(parseInt(d.slice(0, 1))) || (h = true); if (h) {
        (d = t());
    } let m = d in n; a ? n[d] = `${a}${c}` : n[d] = c; let _ = e ? (0, u.escapeStringRegexp)(e) : ""; i = m && o ? `\\k<${d}>` : f ? `(?<${d}>.+?)` : `(?<${d}>[^/]+?)`; return { key: c, pattern: l ? `(?:/${_}${i})?` : `/${_}${i}`, cleanedKey: d, optional: l, repeat: f }; }
    function d(e, t, r, n, a, l = { names: {}, intercepted: {} }) { let f, h = (f = 0, () => { let e = "", t = ++f; for (; t > 0;)
        e += String.fromCharCode(97 + (t - 1) % 26), t = Math.floor((t - 1) / 26); return e; }), m = {}, _ = [], E = []; for (let f of (l = structuredClone(l), (0, c.removeTrailingSlash)(e).slice(1).split("/"))) {
        let e, c = i.INTERCEPTION_ROUTE_MARKERS.some(e => f.startsWith(e)), d = f.match(s.PARAMETER_PATTERN), g = c ? d?.[1] : undefined;
        if (g && d?.[2] ? (e = t ? o.NEXT_INTERCEPTION_MARKER_PREFIX : undefined, l.intercepted[d[2]] = g) : e = d?.[2] && l.intercepted[d[2]] ? t ? o.NEXT_INTERCEPTION_MARKER_PREFIX : undefined : t ? o.NEXT_QUERY_PARAM_PREFIX : undefined, g && d && d[2]) {
            let { key: t, pattern: r, cleanedKey: n, repeat: o, optional: i } = p({ getSafeRouteKey: h, interceptionMarker: g, segment: d[2], routeKeys: m, keyPrefix: e, backreferenceDuplicateKeys: a });
            _.push(r);
            E.push(`/${d[1]}:${l.names[t] ?? n}${o ? i ? "*" : "+" : ""}`);
            l.names[t] ??= n;
        }
        else if (d && d[2]) {
            if (n && d[1]) {
                (_.push(`/${(0, u.escapeStringRegexp)(d[1])}`), E.push(`/${d[1]}`));
            }
            let { key: t, pattern: r, cleanedKey: o, repeat: i, optional: c } = p({ getSafeRouteKey: h, segment: d[2], routeKeys: m, keyPrefix: e, backreferenceDuplicateKeys: a }), s = r;
            if (n && d[1]) {
                (s = s.substring(1));
            }
            _.push(s);
            E.push(`/:${l.names[t] ?? o}${i ? c ? "*" : "+" : ""}`);
            l.names[t] ??= o;
        }
        else
            _.push(`/${(0, u.escapeStringRegexp)(f)}`), E.push(`/${f}`);
        if (r && d && d[3]) {
            (_.push((0, u.escapeStringRegexp)(d[3])), E.push(d[3]));
        }
    } return { namedParameterizedRoute: _.join(""), routeKeys: m, pathToRegexpPattern: E.join(""), reference: l }; }
    function h(e, t) { let r = d(e, t.prefixRouteKeys, t.includeSuffix ?? false, t.includePrefix ?? false, t.backreferenceDuplicateKeys ?? false, t.reference), n = r.namedParameterizedRoute; t.excludeOptionalTrailingSlash || (n += "(?:/)?"); return { ...f(e, t), namedRegex: `^${n}$`, routeKeys: r.routeKeys, pathToRegexpPattern: r.pathToRegexpPattern, reference: r.reference }; }
    function m(e, t) { let { parameterizedRoute: r } = l(e, false, false), { catchAll: n = true } = t; if ("/" === r)
        return { namedRegex: `^/${n ? ".*" : ""}$` }; let { namedParameterizedRoute: a } = d(e, false, false, false, false, undefined); return { namedRegex: `^${a}${n ? "(?:(/.*)?)" : ""}$` }; }
};
