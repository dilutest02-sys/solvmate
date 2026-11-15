// Chunk: 0w4c6n2k4130-.js
// Module IDs: 437256, 867736, 474779, 104501, 947226, 650110
const moduleFactory = e => {
    "use strict";
    var t;
    var r;
    var n;
    var i;
    var s;
    var o;
    var a;
    var l;
    var u;
    var c = e.i(165807);
    let h = /\r\n|[\n\r]/g;
    function f(e, t) {
        let r = 0;
        let n = 1;
        for (let i of e.body.matchAll(h)) {
            if ("number" == typeof i.index || function (e) {
                if (!e)
                    throw Error("Unexpected invariant triggered.");
            }(false), i.index >= t)
                break;
            r = i.index + i[0].length;
            n += 1;
        }
        return { line: n, column: t + 1 - r };
    }
    function p(e, t) {
        let r = e.locationOffset.column - 1;
        let n = "".padStart(r) + e.body;
        let i = t.line - 1;
        let s = e.locationOffset.line - 1;
        let o = t.line + s;
        let a = 1 === t.line ? r : 0;
        let l = t.column + a;
        let u = `${e.name}:${o}:${l}
`;
        let c = n.split(/\r\n|[\n\r]/g);
        let h = c[i];
        if (h.length > 120) {
            let e = Math.floor(l / 80);
            let t = [];
            for (let e = 0; e < h.length; e += 80)
                t.push(h.slice(e, e + 80));
            return u + d([[`${o} |`, t[0]], ...t.slice(1, e + 1).map(e => ["|", e]), ["|", "^".padStart(l % 80)], ["|", t[e + 1]]]);
        }
        return u + d([[`${o - 1} |`, c[i - 1]], [`${o} |`, h], ["|", "^".padStart(l)], [`${o + 1} |`, c[i + 1]]]);
    }
    function d(e) { let t = e.filter(([e, t]) => undefined !== t); let r = Math.max(...t.map(([e]) => e.length)); return t.map(([e, t]) => e.padStart(r) + (t ? " " + t : "")).join("\n"); }
    class y extends Error {
        constructor(e, ...t) { var r; var n; var i; const { nodes: s, source: o, positions: a, path: l, originalError: u, extensions: c } = function (e) { let t = e[0]; return null == t || "kind" in t || "length" in t ? { nodes: t, source: e[1], positions: e[2], path: e[3], originalError: e[4], extensions: e[5] } : t; }(t); super(e); this.name = "GraphQLError"; this.path = null != l ? l : undefined; this.originalError = null != u ? u : undefined; this.nodes = v(Array.isArray(s) ? s : s ? [s] : undefined); const h = v(null == (r = this.nodes) ? undefined : r.map(e => e.loc).filter(e => null != e)); this.source = null != o ? o : null == h || null == (n = h[0]) ? undefined : n.source; this.positions = null != a ? a : null == h ? undefined : h.map(e => e.start); this.locations = a && o ? a.map(e => f(o, e)) : null == h ? undefined : h.map(e => f(e.source, e.start)); const p = !function (e) { return "object" == typeof e && null !== e; }(null == u ? undefined : u.extensions) || null == u ? undefined : u.extensions; this.extensions = null != (i = null != c ? c : p) ? i : Object.create(null); Object.defineProperties(this, { message: { writable: true, enumerable: true }, name: { enumerable: false }, nodes: { enumerable: false }, source: { enumerable: false }, positions: { enumerable: false }, originalError: { enumerable: false } }); null != u && u.stack ? Object.defineProperty(this, "stack", { value: u.stack, writable: true, configurable: true }) : Error.captureStackTrace ? Error.captureStackTrace(this, y) : Object.defineProperty(this, "stack", { value: Error().stack, writable: true, configurable: true }); }
        get [Symbol.toStringTag]() { return "GraphQLError"; }
        toString() {
            let e = this.message;
            if (this.nodes)
                for (let r of this.nodes) {
                    var t;
                    if (r.loc) {
                        (e += "\n\n" + p((t = r.loc).source, f(t.source, t.start)));
                    }
                }
            else if (this.source && this.locations)
                for (let t of this.locations)
                    e += "\n\n" + p(this.source, t);
            return e;
        }
        toJSON() { let e = { message: this.message }; null != this.locations && (e.locations = this.locations); null != this.path && (e.path = this.path); null != this.extensions && Object.keys(this.extensions).length > 0 && (e.extensions = this.extensions); return e; }
    }
    function v(e) { return undefined === e || 0 === e.length ? undefined : e; }
    function m(e, t, r) { return new y(`Syntax Error: ${r}`, { source: e, positions: [t] }); }
    class g {
        constructor(e, t, r) { this.start = e.start; this.end = t.end; this.startToken = e; this.endToken = t; this.source = r; }
        get [Symbol.toStringTag]() { return "Location"; }
        toJSON() { return { start: this.start, end: this.end }; }
    }
    class b {
        constructor(e, t, r, n, i, s) { this.kind = e; this.start = t; this.end = r; this.line = n; this.column = i; this.value = s; this.prev = null; this.next = null; }
        get [Symbol.toStringTag]() { return "Token"; }
        toJSON() { return { kind: this.kind, value: this.value, line: this.line, column: this.column }; }
    }
    let E = { Name: [], Document: ["definitions"], OperationDefinition: ["name", "variableDefinitions", "directives", "selectionSet"], VariableDefinition: ["variable", "type", "defaultValue", "directives"], Variable: ["name"], SelectionSet: ["selections"], Field: ["alias", "name", "arguments", "directives", "selectionSet"], Argument: ["name", "value"], FragmentSpread: ["name", "directives"], InlineFragment: ["typeCondition", "directives", "selectionSet"], FragmentDefinition: ["name", "variableDefinitions", "typeCondition", "directives", "selectionSet"], IntValue: [], FloatValue: [], StringValue: [], BooleanValue: [], NullValue: [], EnumValue: [], ListValue: ["values"], ObjectValue: ["fields"], ObjectField: ["name", "value"], Directive: ["name", "arguments"], NamedType: ["name"], ListType: ["type"], NonNullType: ["type"], SchemaDefinition: ["description", "directives", "operationTypes"], OperationTypeDefinition: ["type"], ScalarTypeDefinition: ["description", "name", "directives"], ObjectTypeDefinition: ["description", "name", "interfaces", "directives", "fields"], FieldDefinition: ["description", "name", "arguments", "type", "directives"], InputValueDefinition: ["description", "name", "type", "defaultValue", "directives"], InterfaceTypeDefinition: ["description", "name", "interfaces", "directives", "fields"], UnionTypeDefinition: ["description", "name", "directives", "types"], EnumTypeDefinition: ["description", "name", "directives", "values"], EnumValueDefinition: ["description", "name", "directives"], InputObjectTypeDefinition: ["description", "name", "directives", "fields"], DirectiveDefinition: ["description", "name", "arguments", "locations"], SchemaExtension: ["directives", "operationTypes"], ScalarTypeExtension: ["name", "directives"], ObjectTypeExtension: ["name", "interfaces", "directives", "fields"], InterfaceTypeExtension: ["name", "interfaces", "directives", "fields"], UnionTypeExtension: ["name", "directives", "types"], EnumTypeExtension: ["name", "directives", "values"], InputObjectTypeExtension: ["name", "directives", "fields"] };
    let _ = new Set(Object.keys(E));
    function T(e) { return 9 === e || 32 === e; }
    function N(e) { return e >= 48 && e <= 57; }
    function k(e) { return e >= 97 && e <= 122 || e >= 65 && e <= 90; }
    function O(e) { return k(e) || 95 === e; }
    function I(e) {
        var t;
        var r;
        let n = Number.MAX_SAFE_INTEGER;
        let i = null;
        let s = -1;
        for (let t = 0; t < e.length; ++t) {
            let o = e[t];
            let a = function (e) {
                let t = 0;
                for (; t < e.length && T(e.charCodeAt(t));)
                    ++t;
                return t;
            }(o);
            if (a !== o.length) {
                (i = null != (r = i) ? r : t, s = t, 0 !== t && a < n && (n = a));
            }
        }
        return e.map((e, t) => 0 === t ? e : e.slice(n)).slice(null != (t = i) ? t : 0, s + 1);
    }
    (t = o || (o = {})).QUERY = "query";
    t.MUTATION = "mutation";
    t.SUBSCRIPTION = "subscription";
    e.s(["Location", 0, g, "OperationTypeNode", 0, o, "QueryDocumentKeys", 0, E, "Token", 0, b, "isNode", 0, function (e) { let t = null == e ? undefined : e.kind; return "string" == typeof t && _.has(t); }], 867736);
    (r = a || (a = {})).QUERY = "QUERY";
    r.MUTATION = "MUTATION";
    r.SUBSCRIPTION = "SUBSCRIPTION";
    r.FIELD = "FIELD";
    r.FRAGMENT_DEFINITION = "FRAGMENT_DEFINITION";
    r.FRAGMENT_SPREAD = "FRAGMENT_SPREAD";
    r.INLINE_FRAGMENT = "INLINE_FRAGMENT";
    r.VARIABLE_DEFINITION = "VARIABLE_DEFINITION";
    r.SCHEMA = "SCHEMA";
    r.SCALAR = "SCALAR";
    r.OBJECT = "OBJECT";
    r.FIELD_DEFINITION = "FIELD_DEFINITION";
    r.ARGUMENT_DEFINITION = "ARGUMENT_DEFINITION";
    r.INTERFACE = "INTERFACE";
    r.UNION = "UNION";
    r.ENUM = "ENUM";
    r.ENUM_VALUE = "ENUM_VALUE";
    r.INPUT_OBJECT = "INPUT_OBJECT";
    r.INPUT_FIELD_DEFINITION = "INPUT_FIELD_DEFINITION";
    (n = l || (l = {})).NAME = "Name";
    n.DOCUMENT = "Document";
    n.OPERATION_DEFINITION = "OperationDefinition";
    n.VARIABLE_DEFINITION = "VariableDefinition";
    n.SELECTION_SET = "SelectionSet";
    n.FIELD = "Field";
    n.ARGUMENT = "Argument";
    n.FRAGMENT_SPREAD = "FragmentSpread";
    n.INLINE_FRAGMENT = "InlineFragment";
    n.FRAGMENT_DEFINITION = "FragmentDefinition";
    n.VARIABLE = "Variable";
    n.INT = "IntValue";
    n.FLOAT = "FloatValue";
    n.STRING = "StringValue";
    n.BOOLEAN = "BooleanValue";
    n.NULL = "NullValue";
    n.ENUM = "EnumValue";
    n.LIST = "ListValue";
    n.OBJECT = "ObjectValue";
    n.OBJECT_FIELD = "ObjectField";
    n.DIRECTIVE = "Directive";
    n.NAMED_TYPE = "NamedType";
    n.LIST_TYPE = "ListType";
    n.NON_NULL_TYPE = "NonNullType";
    n.SCHEMA_DEFINITION = "SchemaDefinition";
    n.OPERATION_TYPE_DEFINITION = "OperationTypeDefinition";
    n.SCALAR_TYPE_DEFINITION = "ScalarTypeDefinition";
    n.OBJECT_TYPE_DEFINITION = "ObjectTypeDefinition";
    n.FIELD_DEFINITION = "FieldDefinition";
    n.INPUT_VALUE_DEFINITION = "InputValueDefinition";
    n.INTERFACE_TYPE_DEFINITION = "InterfaceTypeDefinition";
    n.UNION_TYPE_DEFINITION = "UnionTypeDefinition";
    n.ENUM_TYPE_DEFINITION = "EnumTypeDefinition";
    n.ENUM_VALUE_DEFINITION = "EnumValueDefinition";
    n.INPUT_OBJECT_TYPE_DEFINITION = "InputObjectTypeDefinition";
    n.DIRECTIVE_DEFINITION = "DirectiveDefinition";
    n.SCHEMA_EXTENSION = "SchemaExtension";
    n.SCALAR_TYPE_EXTENSION = "ScalarTypeExtension";
    n.OBJECT_TYPE_EXTENSION = "ObjectTypeExtension";
    n.INTERFACE_TYPE_EXTENSION = "InterfaceTypeExtension";
    n.UNION_TYPE_EXTENSION = "UnionTypeExtension";
    n.ENUM_TYPE_EXTENSION = "EnumTypeExtension";
    n.INPUT_OBJECT_TYPE_EXTENSION = "InputObjectTypeExtension";
    e.s(["Kind", 0, l], 474779);
    e.s(["dedentBlockStringLines", 0, I, "printBlockString", 0, function (e, t) { let r = e.replace(/"""/g, '\\"""'); let n = r.split(/\r\n|[\n\r]/g); let i = 1 === n.length; let s = n.length > 1 && n.slice(1).every(e => 0 === e.length || T(e.charCodeAt(0))); let o = r.endsWith('\\"""'); let a = e.endsWith('"') && !o; let l = e.endsWith("\\"); let u = a || l; let c = !(null != t && t.minimize) && (!i || e.length > 70 || u || s || o); let h = ""; let f = i && T(e.charCodeAt(0)); (c && !f || s) && (h += "\n"); h += r; (c || u) && (h += "\n"); return '"""' + h + '"""'; }], 104501);
    (i = u || (u = {})).SOF = "<SOF>";
    i.EOF = "<EOF>";
    i.BANG = "!";
    i.DOLLAR = "$";
    i.AMP = "&";
    i.PAREN_L = "(";
    i.PAREN_R = ")";
    i.SPREAD = "...";
    i.COLON = ":";
    i.EQUALS = "=";
    i.AT = "@";
    i.BRACKET_L = "[";
    i.BRACKET_R = "]";
    i.BRACE_L = "{";
    i.PIPE = "|";
    i.BRACE_R = "}";
    i.NAME = "Name";
    i.INT = "Int";
    i.FLOAT = "Float";
    i.STRING = "String";
    i.BLOCK_STRING = "BlockString";
    i.COMMENT = "Comment";
    class A {
        constructor(e) { const t = new b(u.SOF, 0, 0, 0, 0); this.source = e; this.lastToken = t; this.token = t; this.line = 1; this.lineStart = 0; }
        get [Symbol.toStringTag]() { return "Lexer"; }
        advance() { this.lastToken = this.token; return this.token = this.lookahead(); }
        lookahead() {
            let e = this.token;
            if (e.kind !== u.EOF)
                do
                    if (e.next)
                        e = e.next;
                    else {
                        let t = function (e, t) {
                            let r = e.source.body;
                            let n = r.length;
                            let i = t;
                            for (; i < n;) {
                                let t = r.charCodeAt(i);
                                switch (t) {
                                    case 65279:
                                    case 9:
                                    case 32:
                                    case 44:
                                        ++i;
                                        continue;
                                    case 10:
                                        ++i, ++e.line, e.lineStart = i;
                                        continue;
                                    case 13:
                                        10 === r.charCodeAt(i + 1) ? i += 2 : ++i, ++e.line, e.lineStart = i;
                                        continue;
                                    case 35: return function (e, t) {
                                        let r = e.source.body;
                                        let n = r.length;
                                        let i = t + 1;
                                        for (; i < n;) {
                                            let e = r.charCodeAt(i);
                                            if (10 === e || 13 === e)
                                                break;
                                            if (D(e))
                                                ++i;
                                            else if (S(r, i))
                                                i += 2;
                                            else
                                                break;
                                        }
                                        return F(e, u.COMMENT, t, i, r.slice(t + 1, i));
                                    }(e, i);
                                    case 33: return F(e, u.BANG, i, i + 1);
                                    case 36: return F(e, u.DOLLAR, i, i + 1);
                                    case 38: return F(e, u.AMP, i, i + 1);
                                    case 40: return F(e, u.PAREN_L, i, i + 1);
                                    case 41: return F(e, u.PAREN_R, i, i + 1);
                                    case 46:
                                        if (46 === r.charCodeAt(i + 1) && 46 === r.charCodeAt(i + 2))
                                            return F(e, u.SPREAD, i, i + 3);
                                        break;
                                    case 58: return F(e, u.COLON, i, i + 1);
                                    case 61: return F(e, u.EQUALS, i, i + 1);
                                    case 64: return F(e, u.AT, i, i + 1);
                                    case 91: return F(e, u.BRACKET_L, i, i + 1);
                                    case 93: return F(e, u.BRACKET_R, i, i + 1);
                                    case 123: return F(e, u.BRACE_L, i, i + 1);
                                    case 124: return F(e, u.PIPE, i, i + 1);
                                    case 125: return F(e, u.BRACE_R, i, i + 1);
                                    case 34:
                                        if (34 === r.charCodeAt(i + 1) && 34 === r.charCodeAt(i + 2))
                                            return function (e, t) {
                                                let r = e.source.body;
                                                let n = r.length;
                                                let i = e.lineStart;
                                                let s = t + 3;
                                                let o = s;
                                                let a = "";
                                                let l = [];
                                                for (; s < n;) {
                                                    let n = r.charCodeAt(s);
                                                    if (34 === n && 34 === r.charCodeAt(s + 1) && 34 === r.charCodeAt(s + 2)) {
                                                        a += r.slice(o, s);
                                                        l.push(a);
                                                        let n = F(e, u.BLOCK_STRING, t, s + 3, I(l).join("\n"));
                                                        e.line += l.length - 1;
                                                        e.lineStart = i;
                                                        return n;
                                                    }
                                                    if (92 === n && 34 === r.charCodeAt(s + 1) && 34 === r.charCodeAt(s + 2) && 34 === r.charCodeAt(s + 3)) {
                                                        a += r.slice(o, s);
                                                        o = s + 1;
                                                        s += 4;
                                                        continue;
                                                    }
                                                    if (10 === n || 13 === n) {
                                                        a += r.slice(o, s);
                                                        l.push(a);
                                                        13 === n && 10 === r.charCodeAt(s + 1) ? s += 2 : ++s;
                                                        a = "";
                                                        o = s;
                                                        i = s;
                                                        continue;
                                                    }
                                                    if (D(n))
                                                        ++s;
                                                    else if (S(r, s))
                                                        s += 2;
                                                    else
                                                        throw m(e.source, s, `Invalid character within String: ${C(e, s)}.`);
                                                }
                                                throw m(e.source, s, "Unterminated string.");
                                            }(e, i);
                                        return function (e, t) {
                                            let r = e.source.body;
                                            let n = r.length;
                                            let i = t + 1;
                                            let s = i;
                                            let o = "";
                                            for (; i < n;) {
                                                let n = r.charCodeAt(i);
                                                if (34 === n)
                                                    return o += r.slice(s, i), F(e, u.STRING, t, i + 1, o);
                                                if (92 === n) {
                                                    o += r.slice(s, i);
                                                    let t = 117 === r.charCodeAt(i + 1) ? 123 === r.charCodeAt(i + 2) ? function (e, t) {
                                                        let r = e.source.body;
                                                        let n = 0;
                                                        let i = 3;
                                                        for (; i < 12;) {
                                                            let e = r.charCodeAt(t + i++);
                                                            if (125 === e) {
                                                                if (i < 5 || !D(n))
                                                                    break;
                                                                return { value: String.fromCodePoint(n), size: i };
                                                            }
                                                            if ((n = n << 4 | P(e)) < 0)
                                                                break;
                                                        }
                                                        throw m(e.source, t, `Invalid Unicode escape sequence: "${r.slice(t, t + i)}".`);
                                                    }(e, i) : function (e, t) {
                                                        let r = e.source.body;
                                                        let n = L(r, t + 2);
                                                        if (D(n))
                                                            return { value: String.fromCodePoint(n), size: 6 };
                                                        if (w(n) && 92 === r.charCodeAt(t + 6) && 117 === r.charCodeAt(t + 7)) {
                                                            let e = L(r, t + 8);
                                                            if (x(e))
                                                                return { value: String.fromCodePoint(n, e), size: 12 };
                                                        }
                                                        throw m(e.source, t, `Invalid Unicode escape sequence: "${r.slice(t, t + 6)}".`);
                                                    }(e, i) : function (e, t) {
                                                        let r = e.source.body;
                                                        switch (r.charCodeAt(t + 1)) {
                                                            case 34: return { value: '"', size: 2 };
                                                            case 92: return { value: "\\", size: 2 };
                                                            case 47: return { value: "/", size: 2 };
                                                            case 98: return { value: "\b", size: 2 };
                                                            case 102: return { value: "\f", size: 2 };
                                                            case 110: return { value: "\n", size: 2 };
                                                            case 114: return { value: "\r", size: 2 };
                                                            case 116: return { value: "	", size: 2 };
                                                        }
                                                        throw m(e.source, t, `Invalid character escape sequence: "${r.slice(t, t + 2)}".`);
                                                    }(e, i);
                                                    o += t.value;
                                                    i += t.size;
                                                    s = i;
                                                    continue;
                                                }
                                                if (10 === n || 13 === n)
                                                    break;
                                                if (D(n))
                                                    ++i;
                                                else if (S(r, i))
                                                    i += 2;
                                                else
                                                    throw m(e.source, i, `Invalid character within String: ${C(e, i)}.`);
                                            }
                                            throw m(e.source, i, "Unterminated string.");
                                        }(e, i);
                                }
                                if (N(t) || 45 === t)
                                    return function (e, t, r) {
                                        let n = e.source.body;
                                        let i = t;
                                        let s = r;
                                        let o = false;
                                        if (45 === s && (s = n.charCodeAt(++i)), 48 === s) {
                                            if (N(s = n.charCodeAt(++i)))
                                                throw m(e.source, i, `Invalid number, unexpected digit after 0: ${C(e, i)}.`);
                                        }
                                        else
                                            i = R(e, i, s), s = n.charCodeAt(i);
                                        if (46 === s && (o = true, s = n.charCodeAt(++i), i = R(e, i, s), s = n.charCodeAt(i)), (69 === s || 101 === s) && (o = true, (43 === (s = n.charCodeAt(++i)) || 45 === s) && (s = n.charCodeAt(++i)), i = R(e, i, s), s = n.charCodeAt(i)), 46 === s || O(s))
                                            throw m(e.source, i, `Invalid number, expected digit but got: ${C(e, i)}.`);
                                        return F(e, o ? u.FLOAT : u.INT, t, i, n.slice(t, i));
                                    }(e, i, t);
                                if (O(t))
                                    return function (e, t) {
                                        let r = e.source.body;
                                        let n = r.length;
                                        let i = t + 1;
                                        for (; i < n;) {
                                            var s;
                                            if (k(s = r.charCodeAt(i)) || N(s) || 95 === s)
                                                ++i;
                                            else
                                                break;
                                        }
                                        return F(e, u.NAME, t, i, r.slice(t, i));
                                    }(e, i);
                                throw m(e.source, i, 39 === t ? "Unexpected single quote character ('), did you mean to use a double quote (\")?" : D(t) || S(r, i) ? `Unexpected character: ${C(e, i)}.` : `Invalid character: ${C(e, i)}.`);
                            }
                            return F(e, u.EOF, n, n);
                        }(this, e.end);
                        e.next = t;
                        t.prev = e;
                        e = t;
                    }
                while (e.kind === u.COMMENT);
            return e;
        }
    }
    function D(e) { return e >= 0 && e <= 55295 || e >= 57344 && e <= 1114111; }
    function S(e, t) { return w(e.charCodeAt(t)) && x(e.charCodeAt(t + 1)); }
    function w(e) { return e >= 55296 && e <= 56319; }
    function x(e) { return e >= 56320 && e <= 57343; }
    function C(e, t) {
        let r = e.source.body.codePointAt(t);
        if (undefined === r)
            return u.EOF;
        if (r >= 32 && r <= 126) {
            let e = String.fromCodePoint(r);
            return '"' === e ? "'\"'" : `"${e}"`;
        }
        return "U+" + r.toString(16).toUpperCase().padStart(4, "0");
    }
    function F(e, t, r, n, i) { let s = e.line; let o = 1 + r - e.lineStart; return new b(t, r, n, s, o, i); }
    function R(e, t, r) {
        if (!N(r))
            throw m(e.source, t, `Invalid number, expected digit but got: ${C(e, t)}.`);
        let n = e.source.body;
        let i = t + 1;
        for (; N(n.charCodeAt(i));)
            ++i;
        return i;
    }
    function L(e, t) { return P(e.charCodeAt(t)) << 12 | P(e.charCodeAt(t + 1)) << 8 | P(e.charCodeAt(t + 2)) << 4 | P(e.charCodeAt(t + 3)); }
    function P(e) { return e >= 48 && e <= 57 ? e - 48 : e >= 65 && e <= 70 ? e - 55 : e >= 97 && e <= 102 ? e - 87 : -1; }
    function M(e, t) {
        if (!e)
            throw Error(t);
    }
    function j(e) {
        return function e(t, r) {
            switch (typeof t) {
                case "string": return JSON.stringify(t);
                case "function": return t.name ? `[function ${t.name}]` : "[function]";
                case "object": return function (t, r) {
                    let n;
                    if (null === t)
                        return "null";
                    if (r.includes(t))
                        return "[Circular]";
                    let i = [...r, t];
                    if ("function" == typeof t.toJSON) {
                        let r = t.toJSON();
                        if (r !== t)
                            return "string" == typeof r ? r : e(r, i);
                    }
                    else if (Array.isArray(t)) {
                        var s;
                        var o;
                        var a = t;
                        var l = i;
                        if (0 === a.length)
                            return "[]";
                        if (l.length > 2)
                            return "[Array]";
                        let r = Math.min(10, a.length);
                        let n = a.length - r;
                        let u = [];
                        for (let t = 0; t < r; ++t)
                            u.push(e(a[t], l));
                        1 === n ? u.push("... 1 more item") : n > 1 && u.push(`... ${n} more items`);
                        return "[" + u.join(", ") + "]";
                    }
                    s = t;
                    o = i;
                    return 0 === (n = Object.entries(s)).length ? "{}" : o.length > 2 ? "[" + function (e) {
                        let t = Object.prototype.toString.call(e).replace(/^\[object /, "").replace(/]$/, "");
                        if ("Object" === t && "function" == typeof e.constructor) {
                            let t = e.constructor.name;
                            if ("string" == typeof t && "" !== t)
                                return t;
                        }
                        return t;
                    }(s) + "]" : "{ " + n.map(([t, r]) => t + ": " + e(r, o)).join(", ") + " }";
                }(t, r);
                default: return String(t);
            }
        }(e, []);
    }
    e.s(["devAssert", 0, M], 947226);
    e.s(["inspect", 0, j], 650110);
    let V = globalThis.process && 1 ? function (e, t) { return e instanceof t; } : function (e, t) {
        if (e instanceof t)
            return true;
        if ("object" == typeof e && null !== e) {
            var r;
            let n = t.prototype[Symbol.toStringTag];
            if (n === (Symbol.toStringTag in e ? e[Symbol.toStringTag] : null == (r = e.constructor) ? undefined : r.name)) {
                let t = j(e);
                throw Error(`Cannot use ${n} "${t}" from another module or realm.

Ensure that there is only one instance of "graphql" in the node_modules
directory. If different versions of "graphql" are the dependencies of other
relied on modules, use "resolutions" to ensure only one version is installed.

https://yarnpkg.com/en/docs/selective-version-resolutions

Duplicate "graphql" modules cannot be used at the same time since different
versions may have different capabilities and behavior. The data from one
version used in the function from another could produce confusing and
spurious results.`);
            }
        }
        return false;
    };
    class q {
        constructor(e, t = "GraphQL request", r = { line: 1, column: 1 }) { "string" == typeof e || M(false, `Body must be a string. Received: ${j(e)}.`); this.body = e; this.name = t; this.locationOffset = r; this.locationOffset.line > 0 || M(false, "line in locationOffset is 1-indexed and must be positive."); this.locationOffset.column > 0 || M(false, "column in locationOffset is 1-indexed and must be positive."); }
        get [Symbol.toStringTag]() { return "Source"; }
    }
    class U {
        constructor(e, t = {}) { const r = !function (e) { return V(e, q); }(e) ? new q(e) : e; this._lexer = new A(r); this._options = t; this._tokenCounter = 0; }
        get tokenCount() { return this._tokenCounter; }
        parseName() { let e = this.expectToken(u.NAME); return this.node(e, { kind: l.NAME, value: e.value }); }
        parseDocument() { return this.node(this._lexer.token, { kind: l.DOCUMENT, definitions: this.many(u.SOF, this.parseDefinition, u.EOF) }); }
        parseDefinition() {
            if (this.peek(u.BRACE_L))
                return this.parseOperationDefinition();
            let e = this.peekDescription();
            let t = e ? this._lexer.lookahead() : this._lexer.token;
            if (t.kind === u.NAME) {
                switch (t.value) {
                    case "schema": return this.parseSchemaDefinition();
                    case "scalar": return this.parseScalarTypeDefinition();
                    case "type": return this.parseObjectTypeDefinition();
                    case "interface": return this.parseInterfaceTypeDefinition();
                    case "union": return this.parseUnionTypeDefinition();
                    case "enum": return this.parseEnumTypeDefinition();
                    case "input": return this.parseInputObjectTypeDefinition();
                    case "directive": return this.parseDirectiveDefinition();
                }
                if (e)
                    throw m(this._lexer.source, this._lexer.token.start, "Unexpected description, descriptions are supported only on type definitions.");
                switch (t.value) {
                    case "query":
                    case "mutation":
                    case "subscription": return this.parseOperationDefinition();
                    case "fragment": return this.parseFragmentDefinition();
                    case "extend": return this.parseTypeSystemExtension();
                }
            }
            throw this.unexpected(t);
        }
        parseOperationDefinition() {
            let e;
            let t = this._lexer.token;
            if (this.peek(u.BRACE_L))
                return this.node(t, { kind: l.OPERATION_DEFINITION, operation: o.QUERY, name: undefined, variableDefinitions: [], directives: [], selectionSet: this.parseSelectionSet() });
            let r = this.parseOperationType();
            this.peek(u.NAME) && (e = this.parseName());
            return this.node(t, { kind: l.OPERATION_DEFINITION, operation: r, name: e, variableDefinitions: this.parseVariableDefinitions(), directives: this.parseDirectives(false), selectionSet: this.parseSelectionSet() });
        }
        parseOperationType() {
            let e = this.expectToken(u.NAME);
            switch (e.value) {
                case "query": return o.QUERY;
                case "mutation": return o.MUTATION;
                case "subscription": return o.SUBSCRIPTION;
            }
            throw this.unexpected(e);
        }
        parseVariableDefinitions() { return this.optionalMany(u.PAREN_L, this.parseVariableDefinition, u.PAREN_R); }
        parseVariableDefinition() { return this.node(this._lexer.token, { kind: l.VARIABLE_DEFINITION, variable: this.parseVariable(), type: (this.expectToken(u.COLON), this.parseTypeReference()), defaultValue: this.expectOptionalToken(u.EQUALS) ? this.parseConstValueLiteral() : undefined, directives: this.parseConstDirectives() }); }
        parseVariable() { let e = this._lexer.token; this.expectToken(u.DOLLAR); return this.node(e, { kind: l.VARIABLE, name: this.parseName() }); }
        parseSelectionSet() { return this.node(this._lexer.token, { kind: l.SELECTION_SET, selections: this.many(u.BRACE_L, this.parseSelection, u.BRACE_R) }); }
        parseSelection() { return this.peek(u.SPREAD) ? this.parseFragment() : this.parseField(); }
        parseField() { let e; let t; let r = this._lexer.token; let n = this.parseName(); this.expectOptionalToken(u.COLON) ? (e = n, t = this.parseName()) : t = n; return this.node(r, { kind: l.FIELD, alias: e, name: t, arguments: this.parseArguments(false), directives: this.parseDirectives(false), selectionSet: this.peek(u.BRACE_L) ? this.parseSelectionSet() : undefined }); }
        parseArguments(e) { let t = e ? this.parseConstArgument : this.parseArgument; return this.optionalMany(u.PAREN_L, t, u.PAREN_R); }
        parseArgument(e = false) { let t = this._lexer.token; let r = this.parseName(); this.expectToken(u.COLON); return this.node(t, { kind: l.ARGUMENT, name: r, value: this.parseValueLiteral(e) }); }
        parseConstArgument() { return this.parseArgument(true); }
        parseFragment() { let e = this._lexer.token; this.expectToken(u.SPREAD); let t = this.expectOptionalKeyword("on"); return !t && this.peek(u.NAME) ? this.node(e, { kind: l.FRAGMENT_SPREAD, name: this.parseFragmentName(), directives: this.parseDirectives(false) }) : this.node(e, { kind: l.INLINE_FRAGMENT, typeCondition: t ? this.parseNamedType() : undefined, directives: this.parseDirectives(false), selectionSet: this.parseSelectionSet() }); }
        parseFragmentDefinition() { let e = this._lexer.token; return (this.expectKeyword("fragment"), true === this._options.allowLegacyFragmentVariables) ? this.node(e, { kind: l.FRAGMENT_DEFINITION, name: this.parseFragmentName(), variableDefinitions: this.parseVariableDefinitions(), typeCondition: (this.expectKeyword("on"), this.parseNamedType()), directives: this.parseDirectives(false), selectionSet: this.parseSelectionSet() }) : this.node(e, { kind: l.FRAGMENT_DEFINITION, name: this.parseFragmentName(), typeCondition: (this.expectKeyword("on"), this.parseNamedType()), directives: this.parseDirectives(false), selectionSet: this.parseSelectionSet() }); }
        parseFragmentName() {
            if ("on" === this._lexer.token.value)
                throw this.unexpected();
            return this.parseName();
        }
        parseValueLiteral(e) {
            let t = this._lexer.token;
            switch (t.kind) {
                case u.BRACKET_L: return this.parseList(e);
                case u.BRACE_L: return this.parseObject(e);
                case u.INT: return this.advanceLexer(), this.node(t, { kind: l.INT, value: t.value });
                case u.FLOAT: return this.advanceLexer(), this.node(t, { kind: l.FLOAT, value: t.value });
                case u.STRING:
                case u.BLOCK_STRING: return this.parseStringLiteral();
                case u.NAME: switch ((this.advanceLexer(), t.value)) {
                    case "true": return this.node(t, { kind: l.BOOLEAN, value: true });
                    case "false": return this.node(t, { kind: l.BOOLEAN, value: false });
                    case "null": return this.node(t, { kind: l.NULL });
                    default: return this.node(t, { kind: l.ENUM, value: t.value });
                }
                case u.DOLLAR:
                    if (e) {
                        if (this.expectToken(u.DOLLAR), this._lexer.token.kind === u.NAME) {
                            let e = this._lexer.token.value;
                            throw m(this._lexer.source, t.start, `Unexpected variable "$${e}" in constant value.`);
                        }
                        throw this.unexpected(t);
                    }
                    return this.parseVariable();
                default: throw this.unexpected();
            }
        }
        parseConstValueLiteral() { return this.parseValueLiteral(true); }
        parseStringLiteral() { let e = this._lexer.token; this.advanceLexer(); return this.node(e, { kind: l.STRING, value: e.value, block: e.kind === u.BLOCK_STRING }); }
        parseList(e) { let t = () => this.parseValueLiteral(e); return this.node(this._lexer.token, { kind: l.LIST, values: this.any(u.BRACKET_L, t, u.BRACKET_R) }); }
        parseObject(e) { let t = () => this.parseObjectField(e); return this.node(this._lexer.token, { kind: l.OBJECT, fields: this.any(u.BRACE_L, t, u.BRACE_R) }); }
        parseObjectField(e) { let t = this._lexer.token; let r = this.parseName(); this.expectToken(u.COLON); return this.node(t, { kind: l.OBJECT_FIELD, name: r, value: this.parseValueLiteral(e) }); }
        parseDirectives(e) {
            let t = [];
            for (; this.peek(u.AT);)
                t.push(this.parseDirective(e));
            return t;
        }
        parseConstDirectives() { return this.parseDirectives(true); }
        parseDirective(e) { let t = this._lexer.token; this.expectToken(u.AT); return this.node(t, { kind: l.DIRECTIVE, name: this.parseName(), arguments: this.parseArguments(e) }); }
        parseTypeReference() {
            let e;
            let t = this._lexer.token;
            if (this.expectOptionalToken(u.BRACKET_L)) {
                let r = this.parseTypeReference();
                this.expectToken(u.BRACKET_R);
                e = this.node(t, { kind: l.LIST_TYPE, type: r });
            }
            else
                e = this.parseNamedType();
            return this.expectOptionalToken(u.BANG) ? this.node(t, { kind: l.NON_NULL_TYPE, type: e }) : e;
        }
        parseNamedType() { return this.node(this._lexer.token, { kind: l.NAMED_TYPE, name: this.parseName() }); }
        peekDescription() { return this.peek(u.STRING) || this.peek(u.BLOCK_STRING); }
        parseDescription() {
            if (this.peekDescription())
                return this.parseStringLiteral();
        }
        parseSchemaDefinition() { let e = this._lexer.token; let t = this.parseDescription(); this.expectKeyword("schema"); let r = this.parseConstDirectives(); let n = this.many(u.BRACE_L, this.parseOperationTypeDefinition, u.BRACE_R); return this.node(e, { kind: l.SCHEMA_DEFINITION, description: t, directives: r, operationTypes: n }); }
        parseOperationTypeDefinition() { let e = this._lexer.token; let t = this.parseOperationType(); this.expectToken(u.COLON); let r = this.parseNamedType(); return this.node(e, { kind: l.OPERATION_TYPE_DEFINITION, operation: t, type: r }); }
        parseScalarTypeDefinition() { let e = this._lexer.token; let t = this.parseDescription(); this.expectKeyword("scalar"); let r = this.parseName(); let n = this.parseConstDirectives(); return this.node(e, { kind: l.SCALAR_TYPE_DEFINITION, description: t, name: r, directives: n }); }
        parseObjectTypeDefinition() { let e = this._lexer.token; let t = this.parseDescription(); this.expectKeyword("type"); let r = this.parseName(); let n = this.parseImplementsInterfaces(); let i = this.parseConstDirectives(); let s = this.parseFieldsDefinition(); return this.node(e, { kind: l.OBJECT_TYPE_DEFINITION, description: t, name: r, interfaces: n, directives: i, fields: s }); }
        parseImplementsInterfaces() { return this.expectOptionalKeyword("implements") ? this.delimitedMany(u.AMP, this.parseNamedType) : []; }
        parseFieldsDefinition() { return this.optionalMany(u.BRACE_L, this.parseFieldDefinition, u.BRACE_R); }
        parseFieldDefinition() { let e = this._lexer.token; let t = this.parseDescription(); let r = this.parseName(); let n = this.parseArgumentDefs(); this.expectToken(u.COLON); let i = this.parseTypeReference(); let s = this.parseConstDirectives(); return this.node(e, { kind: l.FIELD_DEFINITION, description: t, name: r, arguments: n, type: i, directives: s }); }
        parseArgumentDefs() { return this.optionalMany(u.PAREN_L, this.parseInputValueDef, u.PAREN_R); }
        parseInputValueDef() {
            let e;
            let t = this._lexer.token;
            let r = this.parseDescription();
            let n = this.parseName();
            this.expectToken(u.COLON);
            let i = this.parseTypeReference();
            if (this.expectOptionalToken(u.EQUALS)) {
                (e = this.parseConstValueLiteral());
            }
            let s = this.parseConstDirectives();
            return this.node(t, { kind: l.INPUT_VALUE_DEFINITION, description: r, name: n, type: i, defaultValue: e, directives: s });
        }
        parseInterfaceTypeDefinition() { let e = this._lexer.token; let t = this.parseDescription(); this.expectKeyword("interface"); let r = this.parseName(); let n = this.parseImplementsInterfaces(); let i = this.parseConstDirectives(); let s = this.parseFieldsDefinition(); return this.node(e, { kind: l.INTERFACE_TYPE_DEFINITION, description: t, name: r, interfaces: n, directives: i, fields: s }); }
        parseUnionTypeDefinition() { let e = this._lexer.token; let t = this.parseDescription(); this.expectKeyword("union"); let r = this.parseName(); let n = this.parseConstDirectives(); let i = this.parseUnionMemberTypes(); return this.node(e, { kind: l.UNION_TYPE_DEFINITION, description: t, name: r, directives: n, types: i }); }
        parseUnionMemberTypes() { return this.expectOptionalToken(u.EQUALS) ? this.delimitedMany(u.PIPE, this.parseNamedType) : []; }
        parseEnumTypeDefinition() { let e = this._lexer.token; let t = this.parseDescription(); this.expectKeyword("enum"); let r = this.parseName(); let n = this.parseConstDirectives(); let i = this.parseEnumValuesDefinition(); return this.node(e, { kind: l.ENUM_TYPE_DEFINITION, description: t, name: r, directives: n, values: i }); }
        parseEnumValuesDefinition() { return this.optionalMany(u.BRACE_L, this.parseEnumValueDefinition, u.BRACE_R); }
        parseEnumValueDefinition() { let e = this._lexer.token; let t = this.parseDescription(); let r = this.parseEnumValueName(); let n = this.parseConstDirectives(); return this.node(e, { kind: l.ENUM_VALUE_DEFINITION, description: t, name: r, directives: n }); }
        parseEnumValueName() {
            if ("true" === this._lexer.token.value || "false" === this._lexer.token.value || "null" === this._lexer.token.value)
                throw m(this._lexer.source, this._lexer.token.start, `${B(this._lexer.token)} is reserved and cannot be used for an enum value.`);
            return this.parseName();
        }
        parseInputObjectTypeDefinition() { let e = this._lexer.token; let t = this.parseDescription(); this.expectKeyword("input"); let r = this.parseName(); let n = this.parseConstDirectives(); let i = this.parseInputFieldsDefinition(); return this.node(e, { kind: l.INPUT_OBJECT_TYPE_DEFINITION, description: t, name: r, directives: n, fields: i }); }
        parseInputFieldsDefinition() { return this.optionalMany(u.BRACE_L, this.parseInputValueDef, u.BRACE_R); }
        parseTypeSystemExtension() {
            let e = this._lexer.lookahead();
            if (e.kind === u.NAME)
                switch (e.value) {
                    case "schema": return this.parseSchemaExtension();
                    case "scalar": return this.parseScalarTypeExtension();
                    case "type": return this.parseObjectTypeExtension();
                    case "interface": return this.parseInterfaceTypeExtension();
                    case "union": return this.parseUnionTypeExtension();
                    case "enum": return this.parseEnumTypeExtension();
                    case "input": return this.parseInputObjectTypeExtension();
                }
            throw this.unexpected(e);
        }
        parseSchemaExtension() {
            let e = this._lexer.token;
            this.expectKeyword("extend");
            this.expectKeyword("schema");
            let t = this.parseConstDirectives();
            let r = this.optionalMany(u.BRACE_L, this.parseOperationTypeDefinition, u.BRACE_R);
            if (0 === t.length && 0 === r.length)
                throw this.unexpected();
            return this.node(e, { kind: l.SCHEMA_EXTENSION, directives: t, operationTypes: r });
        }
        parseScalarTypeExtension() {
            let e = this._lexer.token;
            this.expectKeyword("extend");
            this.expectKeyword("scalar");
            let t = this.parseName();
            let r = this.parseConstDirectives();
            if (0 === r.length)
                throw this.unexpected();
            return this.node(e, { kind: l.SCALAR_TYPE_EXTENSION, name: t, directives: r });
        }
        parseObjectTypeExtension() {
            let e = this._lexer.token;
            this.expectKeyword("extend");
            this.expectKeyword("type");
            let t = this.parseName();
            let r = this.parseImplementsInterfaces();
            let n = this.parseConstDirectives();
            let i = this.parseFieldsDefinition();
            if (0 === r.length && 0 === n.length && 0 === i.length)
                throw this.unexpected();
            return this.node(e, { kind: l.OBJECT_TYPE_EXTENSION, name: t, interfaces: r, directives: n, fields: i });
        }
        parseInterfaceTypeExtension() {
            let e = this._lexer.token;
            this.expectKeyword("extend");
            this.expectKeyword("interface");
            let t = this.parseName();
            let r = this.parseImplementsInterfaces();
            let n = this.parseConstDirectives();
            let i = this.parseFieldsDefinition();
            if (0 === r.length && 0 === n.length && 0 === i.length)
                throw this.unexpected();
            return this.node(e, { kind: l.INTERFACE_TYPE_EXTENSION, name: t, interfaces: r, directives: n, fields: i });
        }
        parseUnionTypeExtension() {
            let e = this._lexer.token;
            this.expectKeyword("extend");
            this.expectKeyword("union");
            let t = this.parseName();
            let r = this.parseConstDirectives();
            let n = this.parseUnionMemberTypes();
            if (0 === r.length && 0 === n.length)
                throw this.unexpected();
            return this.node(e, { kind: l.UNION_TYPE_EXTENSION, name: t, directives: r, types: n });
        }
        parseEnumTypeExtension() {
            let e = this._lexer.token;
            this.expectKeyword("extend");
            this.expectKeyword("enum");
            let t = this.parseName();
            let r = this.parseConstDirectives();
            let n = this.parseEnumValuesDefinition();
            if (0 === r.length && 0 === n.length)
                throw this.unexpected();
            return this.node(e, { kind: l.ENUM_TYPE_EXTENSION, name: t, directives: r, values: n });
        }
        parseInputObjectTypeExtension() {
            let e = this._lexer.token;
            this.expectKeyword("extend");
            this.expectKeyword("input");
            let t = this.parseName();
            let r = this.parseConstDirectives();
            let n = this.parseInputFieldsDefinition();
            if (0 === r.length && 0 === n.length)
                throw this.unexpected();
            return this.node(e, { kind: l.INPUT_OBJECT_TYPE_EXTENSION, name: t, directives: r, fields: n });
        }
        parseDirectiveDefinition() { let e = this._lexer.token; let t = this.parseDescription(); this.expectKeyword("directive"); this.expectToken(u.AT); let r = this.parseName(); let n = this.parseArgumentDefs(); let i = this.expectOptionalKeyword("repeatable"); this.expectKeyword("on"); let s = this.parseDirectiveLocations(); return this.node(e, { kind: l.DIRECTIVE_DEFINITION, description: t, name: r, arguments: n, repeatable: i, locations: s }); }
        parseDirectiveLocations() { return this.delimitedMany(u.PIPE, this.parseDirectiveLocation); }
        parseDirectiveLocation() {
            let e = this._lexer.token;
            let t = this.parseName();
            if (Object.prototype.hasOwnProperty.call(a, t.value))
                return t;
            throw this.unexpected(e);
        }
        node(e, t) { true !== this._options.noLocation && (t.loc = new g(e, this._lexer.lastToken, this._lexer.source)); return t; }
        peek(e) { return this._lexer.token.kind === e; }
        expectToken(e) {
            let t = this._lexer.token;
            if (t.kind === e)
                return this.advanceLexer(), t;
            throw m(this._lexer.source, t.start, `Expected ${z(e)}, found ${B(t)}.`);
        }
        expectOptionalToken(e) { return this._lexer.token.kind === e && (this.advanceLexer(), true); }
        expectKeyword(e) {
            let t = this._lexer.token;
            if (t.kind === u.NAME && t.value === e)
                this.advanceLexer();
            else
                throw m(this._lexer.source, t.start, `Expected "${e}", found ${B(t)}.`);
        }
        expectOptionalKeyword(e) { let t = this._lexer.token; return t.kind === u.NAME && t.value === e && (this.advanceLexer(), true); }
        unexpected(e) { let t = null != e ? e : this._lexer.token; return m(this._lexer.source, t.start, `Unexpected ${B(t)}.`); }
        any(e, t, r) {
            this.expectToken(e);
            let n = [];
            for (; !this.expectOptionalToken(r);)
                n.push(t.call(this));
            return n;
        }
        optionalMany(e, t, r) {
            if (this.expectOptionalToken(e)) {
                let e = [];
                do
                    e.push(t.call(this));
                while (!this.expectOptionalToken(r));
                return e;
            }
            return [];
        }
        many(e, t, r) {
            this.expectToken(e);
            let n = [];
            do
                n.push(t.call(this));
            while (!this.expectOptionalToken(r));
            return n;
        }
        delimitedMany(e, t) {
            this.expectOptionalToken(e);
            let r = [];
            do
                r.push(t.call(this));
            while (this.expectOptionalToken(e));
            return r;
        }
        advanceLexer() {
            let { maxTokens: e } = this._options;
            let t = this._lexer.advance();
            if (t.kind !== u.EOF && (++this._tokenCounter, undefined !== e && this._tokenCounter > e))
                throw m(this._lexer.source, t.start, `Document contains more that ${e} tokens. Parsing aborted.`);
        }
    }
    function B(e) { let t = e.value; return z(e.kind) + (null != t ? ` "${t}"` : ""); }
    function z(e) { return e === u.BANG || e === u.DOLLAR || e === u.AMP || e === u.PAREN_L || e === u.PAREN_R || e === u.SPREAD || e === u.COLON || e === u.EQUALS || e === u.AT || e === u.BRACKET_L || e === u.BRACKET_R || e === u.BRACE_L || e === u.PIPE || e === u.BRACE_R ? `"${e}"` : e; }
    var K = new Map;
    var Q = new Map;
    var G = true;
    var $ = false;
    function Y(e) { return e.replace(/[\s,]+/g, " ").trim(); }
    function J(e) {
        for (var t = [], r = 1; r < arguments.length; r++)
            t[r - 1] = arguments[r];
        if ("string" == typeof e) {
            (e = [e]);
        }
        var n = e[0];
        t.forEach(function (t, r) { t && "Document" === t.kind ? n += t.loc.source.body : n += t; n += e[r + 1]; });
        return function (e) {
            var t = Y(e);
            if (!K.has(t)) {
                let l;
                let u;
                var r;
                var n;
                var i;
                var s;
                var o;
                var a = (Object.defineProperty(u = (l = new U(e, { experimentalFragmentVariables: $, allowLegacyFragmentVariables: $ })).parseDocument(), "tokenCount", { enumerable: false, value: l.tokenCount }), u);
                if (!a || "Document" !== a.kind)
                    throw Error("Not a valid GraphQL document.");
                K.set(t, ((s = new Set((r = new Set, n = [], a.definitions.forEach(function (e) {
                    if ("FragmentDefinition" === e.kind) {
                        var t;
                        var i = e.name.value;
                        var s = Y((t = e.loc).source.body.substring(t.start, t.end));
                        var o = Q.get(i);
                        o && !o.has(s) ? G && console.warn("Warning: fragment with name " + i + " already exists.\ngraphql-tag enforces all fragment names across your application to be unique; read more about\nthis in the docs: http://dev.apollodata.com/core/fragments.html#unique-names") : o || Q.set(i, o = new Set);
                        o.add(s);
                        r.has(s) || (r.add(s), n.push(e));
                    }
                    else
                        n.push(e);
                }), i = (0, c.__assign)((0, c.__assign)({}, a), { definitions: n })).definitions)).forEach(function (e) {
                    if (e.loc) {
                        delete e.loc;
                    }
                    Object.keys(e).forEach(function (t) {
                        var r = e[t];
                        if (r && "object" == typeof r) {
                            s.add(r);
                        }
                    });
                }), (o = i.loc) && (delete o.startToken, delete o.endToken), i));
            }
            return K.get(t);
        }(n);
    }
    var W = J;
    (s = J || (J = {})).gql = W;
    s.resetCaches = function () { K.clear(); Q.clear(); };
    s.disableFragmentWarnings = function () { G = false; };
    s.enableExperimentalFragmentVariables = function () { $ = true; };
    s.disableExperimentalFragmentVariables = function () { $ = false; };
    J.default = J;
    e.s(["gql", 0, J], 437256);
};
