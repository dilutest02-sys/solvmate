// Chunk: 13luznkw8jfga.js
// Module IDs: 910517
const moduleFactory = e => {
    "use strict";
    var t = e.i(130197), n = e.i(566806);
    let r = t.forwardRef(function (e, t) {
        let r, { cutout: o, ...i } = e;
        if (o) {
            let e = o?.getBoundingClientRect();
            r = `polygon(
      0% 0%,
      100% 0%,
      100% 100%,
      0% 100%,
      0% 0%,
      ${e.left}px ${e.top}px,
      ${e.left}px ${e.bottom}px,
      ${e.right}px ${e.bottom}px,
      ${e.right}px ${e.top}px,
      ${e.left}px ${e.top}px
    )`;
        }
        return (0, n.jsx)("div", { ref: t, role: "presentation", "data-base-ui-inert": "", ...i, style: { position: "fixed", inset: 0, userSelect: "none", WebkitUserSelect: "none", clipPath: r } });
    });
    e.s(["InternalBackdrop", 0, r]);
};
