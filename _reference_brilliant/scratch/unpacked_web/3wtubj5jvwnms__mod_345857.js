// Chunk: 3wtubj5jvwnms.js
// Module IDs: 345857
const moduleFactory = s => {
    "use strict";
    var t = s.i(130197), e = s.i(905125);
    s.s(["useColorModePreference", 0, function () { let s = (0, t.useSyncExternalStore)(e.subscribe, e.getColorMode, e.getServerColorMode), a = (0, t.useCallback)(s => { (0, e.setColorMode)(s); }, []); return (0, t.useMemo)(() => ({ colorMode: s, updateColorMode: a }), [s, a]); }]);
};
