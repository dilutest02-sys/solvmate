// Chunk: 1b8jbtm6hzq8j.js
// Module IDs: 328779
const moduleFactory = (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", { value: true });
    var n = { getSortedRouteObjects: function () { return u; }, getSortedRoutes: function () { return i; } };
    for (var a in n)
        Object.defineProperty(r, a, { enumerable: true, get: n[a] });
    class o {
        insert(e) { this._insert(e.split("/").filter(Boolean), [], false); }
        smoosh() { return this._smoosh(); }
        _smoosh(e = "/") { let t = [...this.children.keys()].sort(); if (null !== this.slugName) {
            t.splice(t.indexOf("[]"), 1);
        } if (null !== this.restSlugName) {
            t.splice(t.indexOf("[...]"), 1);
        } if (null !== this.optionalRestSlugName) {
            t.splice(t.indexOf("[[...]]"), 1);
        } let r = t.map(t => this.children.get(t)._smoosh(`${e}${t}/`)).reduce((e, t) => [...e, ...t], []); if (null !== this.slugName && r.push(...this.children.get("[]")._smoosh(`${e}[${this.slugName}]/`)), !this.placeholder) {
            let t = "/" === e ? "/" : e.slice(0, -1);
            if (null != this.optionalRestSlugName)
                throw Object.defineProperty(Error(`You cannot define a route with the same specificity as a optional catch-all route ("${t}" and "${t}[[...${this.optionalRestSlugName}]]").`), "__NEXT_ERROR_CODE", { value: "E458", enumerable: false, configurable: true });
            r.unshift(t);
        } null !== this.restSlugName && r.push(...this.children.get("[...]")._smoosh(`${e}[...${this.restSlugName}]/`)); null !== this.optionalRestSlugName && r.push(...this.children.get("[[...]]")._smoosh(`${e}[[...${this.optionalRestSlugName}]]/`)); return r; }
        _insert(e, t, r) { if (0 === e.length) {
            this.placeholder = false;
            return;
        } if (r)
            throw Object.defineProperty(Error("Catch-all must be the last part of the URL."), "__NEXT_ERROR_CODE", { value: "E392", enumerable: false, configurable: true }); let n = e[0]; if (n.startsWith("[") && n.endsWith("]")) {
            let o = n.slice(1, -1), i = false;
            if (o.startsWith("[") && o.endsWith("]") && (o = o.slice(1, -1), i = true), o.startsWith("…"))
                throw Object.defineProperty(Error(`Detected a three-dot character ('…') at ('${o}'). Did you mean ('...')?`), "__NEXT_ERROR_CODE", { value: "E147", enumerable: false, configurable: true });
            if (o.startsWith("...") && (o = o.substring(3), r = true), o.startsWith("[") || o.endsWith("]"))
                throw Object.defineProperty(Error(`Segment names may not start or end with extra brackets ('${o}').`), "__NEXT_ERROR_CODE", { value: "E421", enumerable: false, configurable: true });
            if (o.startsWith("."))
                throw Object.defineProperty(Error(`Segment names may not start with erroneous periods ('${o}').`), "__NEXT_ERROR_CODE", { value: "E288", enumerable: false, configurable: true });
            function a(e, r) { if (null !== e && e !== r)
                throw Object.defineProperty(Error(`You cannot use different slug names for the same dynamic path ('${e}' !== '${r}').`), "__NEXT_ERROR_CODE", { value: "E337", enumerable: false, configurable: true }); t.forEach(e => { if (e === r)
                throw Object.defineProperty(Error(`You cannot have the same slug name "${r}" repeat within a single dynamic path`), "__NEXT_ERROR_CODE", { value: "E247", enumerable: false, configurable: true }); if (e.replace(/\W/g, "") === n.replace(/\W/g, ""))
                throw Object.defineProperty(Error(`You cannot have the slug names "${e}" and "${r}" differ only by non-word symbols within a single dynamic path`), "__NEXT_ERROR_CODE", { value: "E499", enumerable: false, configurable: true }); }); t.push(r); }
            if (r)
                if (i) {
                    if (null != this.restSlugName)
                        throw Object.defineProperty(Error(`You cannot use both an required and optional catch-all route at the same level ("[...${this.restSlugName}]" and "${e[0]}" ).`), "__NEXT_ERROR_CODE", { value: "E299", enumerable: false, configurable: true });
                    a(this.optionalRestSlugName, o);
                    this.optionalRestSlugName = o;
                    n = "[[...]]";
                }
                else {
                    if (null != this.optionalRestSlugName)
                        throw Object.defineProperty(Error(`You cannot use both an optional and required catch-all route at the same level ("[[...${this.optionalRestSlugName}]]" and "${e[0]}").`), "__NEXT_ERROR_CODE", { value: "E300", enumerable: false, configurable: true });
                    a(this.restSlugName, o);
                    this.restSlugName = o;
                    n = "[...]";
                }
            else {
                if (i)
                    throw Object.defineProperty(Error(`Optional route parameters are not yet supported ("${e[0]}").`), "__NEXT_ERROR_CODE", { value: "E435", enumerable: false, configurable: true });
                a(this.slugName, o);
                this.slugName = o;
                n = "[]";
            }
        } this.children.has(n) || this.children.set(n, new o); this.children.get(n)._insert(e.slice(1), t, r); }
        constructor() { this.placeholder = true; this.children = new Map; this.slugName = null; this.restSlugName = null; this.optionalRestSlugName = null; }
    }
    function i(e) { let t = new o; e.forEach(e => t.insert(e)); return t.smoosh(); }
    function u(e, t) { let r = {}, n = []; for (let a = 0; a < e.length; a++) {
        let o = t(e[a]);
        r[o] = a;
        n[a] = o;
    } return i(n).map(t => e[r[t]]); }
};
