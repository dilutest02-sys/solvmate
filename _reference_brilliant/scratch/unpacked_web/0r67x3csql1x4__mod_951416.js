// Chunk: 0r67x3csql1x4.js
// Module IDs: 951416, 188858, 641135
const moduleFactory = e => {
    "use strict";
    var t = e.i(520371), i = e.i(448089);
    function r() { let e, t; return { localeError: (e = { string: { unit: "characters", verb: "to have" }, file: { unit: "bytes", verb: "to have" }, array: { unit: "items", verb: "to have" }, set: { unit: "items", verb: "to have" } }, t = { regex: "input", email: "email address", url: "URL", emoji: "emoji", uuid: "UUID", uuidv4: "UUIDv4", uuidv6: "UUIDv6", nanoid: "nanoid", guid: "GUID", cuid: "cuid", cuid2: "cuid2", ulid: "ULID", xid: "XID", ksuid: "KSUID", datetime: "ISO datetime", date: "ISO date", time: "ISO time", duration: "ISO duration", ipv4: "IPv4 address", ipv6: "IPv6 address", cidrv4: "IPv4 range", cidrv6: "IPv6 range", base64: "base64-encoded string", base64url: "base64url-encoded string", json_string: "JSON string", e164: "E.164 number", jwt: "JWT", template_literal: "input" }, r => { switch (r.code) {
            case "invalid_type": return `Invalid input: expected ${r.expected}, received ${(e => { let t = typeof e; switch (t) {
                case "number": return Number.isNaN(e) ? "NaN" : "number";
                case "object":
                    if (Array.isArray(e))
                        return "array";
                    if (null === e)
                        return "null";
                    if (Object.getPrototypeOf(e) !== Object.prototype && e.constructor)
                        return e.constructor.name;
            } return t; })(r.input)}`;
            case "invalid_value":
                if (1 === r.values.length)
                    return `Invalid input: expected ${i.stringifyPrimitive(r.values[0])}`;
                return `Invalid option: expected one of ${i.joinValues(r.values, "|")}`;
            case "too_big": {
                let t = r.inclusive ? "<=" : "<", i = e[r.origin] ?? null;
                if (i)
                    return `Too big: expected ${r.origin ?? "value"} to have ${t}${r.maximum.toString()} ${i.unit ?? "elements"}`;
                return `Too big: expected ${r.origin ?? "value"} to be ${t}${r.maximum.toString()}`;
            }
            case "too_small": {
                let t = r.inclusive ? ">=" : ">", i = e[r.origin] ?? null;
                if (i)
                    return `Too small: expected ${r.origin} to have ${t}${r.minimum.toString()} ${i.unit}`;
                return `Too small: expected ${r.origin} to be ${t}${r.minimum.toString()}`;
            }
            case "invalid_format":
                if ("starts_with" === r.format)
                    return `Invalid string: must start with "${r.prefix}"`;
                if ("ends_with" === r.format)
                    return `Invalid string: must end with "${r.suffix}"`;
                if ("includes" === r.format)
                    return `Invalid string: must include "${r.includes}"`;
                if ("regex" === r.format)
                    return `Invalid string: must match pattern ${r.pattern}`;
                return `Invalid ${t[r.format] ?? r.format}`;
            case "not_multiple_of": return `Invalid number: must be a multiple of ${r.divisor}`;
            case "unrecognized_keys": return `Unrecognized key${r.keys.length > 1 ? "s" : ""}: ${i.joinValues(r.keys, ", ")}`;
            case "invalid_key": return `Invalid key in ${r.origin}`;
            case "invalid_union":
            default: return "Invalid input";
            case "invalid_element": return `Invalid value in ${r.origin}`;
        } }) }; }
    e.s(["default", 0, r], 188858);
    (0, t.config)(r());
    e.s([], 951416);
    e.s([], 641135);
};
