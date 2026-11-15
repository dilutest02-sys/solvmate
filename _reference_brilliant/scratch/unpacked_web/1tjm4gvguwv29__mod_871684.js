// Chunk: 1tjm4gvguwv29.js
// Module IDs: 871684
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), a = e.i(61739), s = e.i(506583);
    e.i(862996);
    var i = e.i(513257);
    e.i(622015);
    var l = e.i(252333);
    let r = l.css.raw({ bg: "yellow.400", borderRadius: "sm", color: "yellow.900", display: "inline-block", fontSize: "xs", fontWeight: "bold", px: "1", py: "0.5", textTransform: "uppercase" }), n = l.css.raw({ whiteSpace: "nowrap" });
    e.s(["DiscountTag", 0, ({ discount: { name: e, percentOffDecimal: o }, renderByName: d = false, styles: c }) => { let u = (0, s.useIntl)().formatMessage({ defaultMessage: "Limited time", id: "tNtnts" }); return (0, t.jsx)(i.Span, { styles: l.css.raw(r, c), children: (0, t.jsx)(i.Span, { styles: n, children: (0, t.jsx)(a.FormattedMessage, { defaultMessage: "{description} {percentOff}% off", id: "95h/3d", values: { description: d && e ? e : u, percentOff: parseFloat(o) } }) }) }); }]);
};
