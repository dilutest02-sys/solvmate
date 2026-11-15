// Chunk: 0r67x3csql1x4.js
// Module IDs: 276948, 795735
const moduleFactory = e => {
    "use strict";
    var t = e.i(520371), i = e.i(448089);
    let r = (e, t) => { e.name = "$ZodError"; Object.defineProperty(e, "_zod", { value: e._zod, enumerable: false }); Object.defineProperty(e, "issues", { value: t, enumerable: false }); e.message = JSON.stringify(t, i.jsonStringifyReplacer, 2); Object.defineProperty(e, "toString", { value: () => e.message, enumerable: false }); }, n = (0, t.$constructor)("$ZodError", r), a = (0, t.$constructor)("$ZodError", r, { Parent: Error });
    function o(e) { let t = []; for (let i of e.map(e => "object" == typeof e ? e.key : e))
        "number" == typeof i ? t.push(`[${i}]`) : "symbol" == typeof i ? t.push(`[${JSON.stringify(String(i))}]`) : /[^\w$]/.test(i) ? t.push(`[${JSON.stringify(i)}]`) : (t.length && t.push("."), t.push(i)); return t.join(""); }
    e.s(["$ZodError", 0, n, "$ZodRealError", 0, a, "flattenError", 0, function (e, t = e => e.message) { let i = {}, r = []; for (let n of e.issues)
            n.path.length > 0 ? (i[n.path[0]] = i[n.path[0]] || [], i[n.path[0]].push(t(n))) : r.push(t(n)); return { formErrors: r, fieldErrors: i }; }, "formatError", 0, function (e, t) { let i = t || function (e) { return e.message; }, r = { _errors: [] }, n = e => { for (let t of e.issues)
            if ("invalid_union" === t.code && t.errors.length)
                t.errors.map(e => n({ issues: e }));
            else if ("invalid_key" === t.code)
                n({ issues: t.issues });
            else if ("invalid_element" === t.code)
                n({ issues: t.issues });
            else if (0 === t.path.length)
                r._errors.push(i(t));
            else {
                let e = r, n = 0;
                for (; n < t.path.length;) {
                    let r = t.path[n];
                    n === t.path.length - 1 ? (e[r] = e[r] || { _errors: [] }, e[r]._errors.push(i(t))) : e[r] = e[r] || { _errors: [] };
                    e = e[r];
                    n++;
                }
            } }; n(e); return r; }, "prettifyError", 0, function (e) { let t = []; for (let i of [...e.issues].sort((e, t) => (e.path ?? []).length - (t.path ?? []).length))
            t.push(`✖ ${i.message}`), i.path?.length && t.push(`  → at ${o(i.path)}`); return t.join("\n"); }, "toDotPath", 0, o, "treeifyError", 0, function (e, t) { let i = t || function (e) { return e.message; }, r = { errors: [] }, n = (e, t = []) => { var a, o; for (let u of e.issues)
            if ("invalid_union" === u.code && u.errors.length)
                u.errors.map(e => n({ issues: e }, u.path));
            else if ("invalid_key" === u.code)
                n({ issues: u.issues }, u.path);
            else if ("invalid_element" === u.code)
                n({ issues: u.issues }, u.path);
            else {
                let e = [...t, ...u.path];
                if (0 === e.length) {
                    r.errors.push(i(u));
                    continue;
                }
                let n = r, s = 0;
                for (; s < e.length;) {
                    let t = e[s], r = s === e.length - 1;
                    "string" == typeof t ? (n.properties ?? (n.properties = {}), (a = n.properties)[t] ?? (a[t] = { errors: [] }), n = n.properties[t]) : (n.items ?? (n.items = []), (o = n.items)[t] ?? (o[t] = { errors: [] }), n = n.items[t]);
                    if (r) {
                        n.errors.push(i(u));
                    }
                    s++;
                }
            } }; n(e); return r; }], 795735);
    let u = e => (r, n, a, o) => { let u = a ? Object.assign(a, { async: false }) : { async: false }, s = r._zod.run({ value: n, issues: [] }, u); if (s instanceof Promise)
        throw new t.$ZodAsyncError; if (s.issues.length) {
        let r = new (o?.Err ?? e)(s.issues.map(e => i.finalizeIssue(e, u, t.config())));
        throw i.captureStackTrace(r, o?.callee), r;
    } return s.value; }, s = u(a), l = e => async (r, n, a, o) => { let u = a ? Object.assign(a, { async: true }) : { async: true }, s = r._zod.run({ value: n, issues: [] }, u); if (s instanceof Promise && (s = await s), s.issues.length) {
        let r = new (o?.Err ?? e)(s.issues.map(e => i.finalizeIssue(e, u, t.config())));
        throw i.captureStackTrace(r, o?.callee), r;
    } return s.value; }, c = l(a), d = e => (r, a, o) => { let u = o ? { ...o, async: false } : { async: false }, s = r._zod.run({ value: a, issues: [] }, u); if (s instanceof Promise)
        throw new t.$ZodAsyncError; return s.issues.length ? { success: false, error: new (e ?? n)(s.issues.map(e => i.finalizeIssue(e, u, t.config()))) } : { success: true, data: s.value }; }, m = d(a), f = e => async (r, n, a) => { let o = a ? Object.assign(a, { async: true }) : { async: true }, u = r._zod.run({ value: n, issues: [] }, o); u instanceof Promise && (u = await u); return u.issues.length ? { success: false, error: new e(u.issues.map(e => i.finalizeIssue(e, o, t.config()))) } : { success: true, data: u.value }; }, p = f(a);
    e.s(["_parse", 0, u, "_parseAsync", 0, l, "_safeParse", 0, d, "_safeParseAsync", 0, f, "parse", 0, s, "parseAsync", 0, c, "safeParse", 0, m, "safeParseAsync", 0, p], 276948);
};
