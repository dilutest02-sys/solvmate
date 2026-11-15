// Chunk: 3mf_9h2u02pik.js
// Module IDs: 203211, 570800
const moduleFactory = e => {
    "use strict";
    var t = e.i(665399), n = e.i(590065), r = e.i(338124), i = e.i(646605);
    function o(e, t) { let [n, r] = e, i = false, o = t.length; for (let e = 0, l = o - 1; e < o; l = e++) {
        let [o, s] = t[e] || [0, 0], [a, u] = t[l] || [0, 0];
        if (s >= r != u >= r && n <= (a - o) * (r - s) / (u - s) + o) {
            (i = !i);
        }
    } return i; }
    e.s(["safePolygon", 0, function (e = {}) { let { buffer: l = .5, blockPointerEvents: s = false, requireIntent: a = true } = e, u = new n.Timeout, c = false, f = null, g = null, d = "u" > typeof performance ? performance.now() : 0, m = ({ x: e, y: n, placement: s, elements: m, onClose: p, nodeId: h, tree: E }) => function (v) { function y() { u.clear(); p(); } if (u.clear(), !m.domReference || !m.floating || null == s || null == e || null == n)
            return; let { clientX: b, clientY: S } = v, T = [b, S], R = (0, r.getTarget)(v), C = "mouseleave" === v.type, x = (0, r.contains)(m.floating, R), w = (0, r.contains)(m.domReference, R), M = m.domReference.getBoundingClientRect(), A = m.floating.getBoundingClientRect(), P = s.split("-")[0], I = e > A.right - A.width / 2, O = n > A.bottom - A.height / 2, L = T[0] >= M.x && T[0] <= M.x + M.width && T[1] >= M.y && T[1] <= M.y + M.height, k = A.width > M.width, D = A.height > M.height, H = (k ? M : A).left, $ = (k ? M : A).right, N = (D ? M : A).top, V = (D ? M : A).bottom; if (x && (c = true, !C))
            return; if (w && (c = false), w && !C) {
            c = true;
            return;
        } if (C && (0, t.isElement)(v.relatedTarget) && (0, r.contains)(m.floating, v.relatedTarget) || E && (0, i.getNodeChildren)(E.nodesRef.current, h).some(({ context: e }) => e?.open))
            return; if ("top" === P && n >= M.bottom - 1 || "bottom" === P && n <= M.top + 1 || "left" === P && e >= M.right - 1 || "right" === P && e <= M.left + 1)
            return y(); let B = []; switch (P) {
            case "top":
                B = [[H, M.top + 1], [H, A.bottom - 1], [$, A.bottom - 1], [$, M.top + 1]];
                break;
            case "bottom":
                B = [[H, A.top + 1], [H, M.bottom - 1], [$, M.bottom - 1], [$, A.top + 1]];
                break;
            case "left":
                B = [[A.right - 1, V], [A.right - 1, N], [M.left + 1, N], [M.left + 1, V]];
                break;
            case "right": B = [[M.right - 1, V], [M.right - 1, N], [A.left + 1, N], [A.left + 1, V]];
        } if (!o([b, S], B)) {
            if (c && !L)
                return y();
            if (!C && a) {
                let e = function (e, t) { let n = performance.now(), r = n - d; if (null === f || null === g || 0 === r)
                    return f = e, g = t, d = n, null; let i = e - f, o = t - g, l = Math.sqrt(i * i + o * o); f = e; g = t; d = n; return l / r; }(v.clientX, v.clientY);
                if (null !== e && e < .1)
                    return y();
            }
            o([b, S], function ([e, t]) { switch (P) {
                case "top": {
                    let n = [[A.left, I || k ? A.bottom - l : A.top], [A.right, I ? k ? A.bottom - l : A.top : A.bottom - l]];
                    return [[k ? e + l / 2 : I ? e + 4 * l : e - 4 * l, t + l + 1], [k ? e - l / 2 : I ? e + 4 * l : e - 4 * l, t + l + 1], ...n];
                }
                case "bottom": {
                    let n = [[A.left, I || k ? A.top + l : A.bottom], [A.right, I ? k ? A.top + l : A.bottom : A.top + l]];
                    return [[k ? e + l / 2 : I ? e + 4 * l : e - 4 * l, t - l], [k ? e - l / 2 : I ? e + 4 * l : e - 4 * l, t - l], ...n];
                }
                case "left": return [[O || D ? A.right - l : A.left, A.top], [O ? D ? A.right - l : A.left : A.right - l, A.bottom], [e + l + 1, D ? t + l / 2 : O ? t + 4 * l : t - 4 * l], [e + l + 1, D ? t - l / 2 : O ? t + 4 * l : t - 4 * l]];
                case "right": {
                    let n = [[O || D ? A.left + l : A.right, A.top], [O ? D ? A.left + l : A.right : A.left + l, A.bottom]];
                    return [[e - l, D ? t + l / 2 : O ? t + 4 * l : t - 4 * l], [e - l, D ? t - l / 2 : O ? t + 4 * l : t - 4 * l], ...n];
                }
                default: return [];
            } }([e, n])) ? !c && a && u.start(40, y) : y();
        } }; m.__options = { blockPointerEvents: s }; return m; }], 203211);
    e.i(130197);
    var l = e.i(201735), s = e.i(145340), a = e.i(771704);
    (0, s.createAttribute)("safe-polygon");
    a.TYPEABLE_SELECTOR;
    e.s(["getDelay", 0, function (e, t, n) { if (n && !(0, l.isMouseLikePointerType)(n))
            return 0; if ("number" == typeof e)
            return e; if ("function" == typeof e) {
            let n = e();
            return "number" == typeof n ? n : n?.[t];
        } return e?.[t]; }], 570800);
};
