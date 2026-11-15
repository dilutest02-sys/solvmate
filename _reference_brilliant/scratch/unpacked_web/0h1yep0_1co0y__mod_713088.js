// Chunk: 0h1yep0_1co0y.js
// Module IDs: 713088, 318408
const moduleFactory = e => {
    "use strict";
    var t = e.i(309919), r = e.i(293500), n = e.i(703271);
    e.s(["createConsoleFormatter", 0, () => e => { if ((0, n.isDevelopment)()) {
            let t;
            switch (e.level) {
                case "debug":
                    t = r.debug.debug;
                    break;
                case "info":
                    t = r.debug.info;
                    break;
                case "warn":
                    t = r.debug.warn;
                    break;
                case "error":
                    t = r.debug.error;
                    break;
                default: t = r.debug.log;
            }
            t(e.message, e.fields);
        } return e; }, "createNameFormatter", 0, e => t => ({ ...t, fields: { logger: e ?? "no-name", ...t.fields } }), "createSentryBreadcrumbFormatter", 0, () => e => { let r; switch (e.level) {
            case "debug":
            case "info":
            case "error":
                r = e.level;
                break;
            case "warn":
                r = "warning";
                break;
            default: r = "log";
        } t.addBreadcrumb({ category: e.fields?.logger, data: e.fields, level: r, message: e.message }); return e; }], 713088);
    var i = e.i(468865);
    e.s(["createPiiRedactionFormatter", 0, () => e => (e.fields && (0, i.redactPiiFields)(e.fields), e)], 318408);
};
