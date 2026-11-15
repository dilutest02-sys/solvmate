// Chunk: 3y-4ubnmv18ty.js
// Module IDs: 639874
const moduleFactory = e => {
    "use strict";
    var t = e.i(566806), r = e.i(738619), s = e.i(724656);
    e.i(135548);
    var i = e.i(77511), a = e.i(410006), n = e.i(505509);
    e.s(["ResponsiveModal", 0, ({ children: e, drawerBodyProps: l, drawerBodyStyles: o, drawerContentProps: u, drawerContentStyles: c, drawerRootProps: d, isOpen: p, modalBodyProps: h, modalBodyStyles: C, modalContentProps: m, modalContentStyles: f, modalRootProps: g, onClose: v, showCloseButton: x = true }) => { let j = (0, r.useMediaQuery)(`(min-width: ${n.breakpoints.md})`, { initializeWithValue: false }), y = e => { e || v(); }; return j ? (0, t.jsxs)(a.Modal, { ...g, open: p, onOpenChange: y, children: [g?.modal !== false && (0, t.jsx)(a.ModalOverlay, {}), (0, t.jsxs)(a.ModalContent, { ...m, styles: f, children: [x && (0, t.jsx)(a.ModalClose, {}), (0, t.jsx)(i.Box, { ...h, styles: C, children: e })] })] }) : (0, t.jsx)(s.Drawer, { ...d, open: p, onOpenChange: y, children: (0, t.jsxs)(s.DrawerContent, { ...u, hideBackdrop: d?.modal === false, styles: c, children: [x && (0, t.jsx)(s.DrawerClose, {}), (0, t.jsx)(s.DrawerBody, { ...l, styles: o, children: e })] }) }); }]);
};
