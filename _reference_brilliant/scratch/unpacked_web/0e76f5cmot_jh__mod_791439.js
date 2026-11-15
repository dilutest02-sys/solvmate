// Chunk: 0e76f5cmot_jh.js
// Module IDs: 791439
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806);
    e.i(862996);
    var r = e.i(828836), a = e.i(473247);
    e.i(622015);
    var n = e.i(252333), o = e.i(176019);
    let i = `mailto:${o.SUPPORT_EMAIL}`, l = n.css.raw({ color: "inherit", textDecoration: "underline", _hover: { color: "text.link" } });
    function s({ children: e, color: n, plain: o = false, styles: l }) { return o ? (0, t.jsx)(r.A, { href: i, styles: l, children: e }) : (0, t.jsx)(a.Link, { href: i, color: n, styles: l, children: e }); }
    e.s(["SupportEmailLink", 0, s, "formatInheritedSupportEmailLink", 0, e => (0, t.jsx)(s, { styles: l, children: e }, "support")]);
};
