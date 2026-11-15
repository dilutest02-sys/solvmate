// Chunk: 08_ckwmt4dkvw.js
// Module IDs: 516485
const moduleFactory = e => {
    "use strict";
    var t = e.i(324229);
    var a = e.i(928145);
    var r = e.i(661966);
    var n = e.i(812644);
    var i = e.i(415217);
    var s = e.i(542971);
    var o = e.i(249669);
    let l = (0, s.createPreferenceStore)(a.DEFAULT_VOICE_NAME);
    let c = (0, n.createLastPersistedValue)(a.DEFAULT_VOICE_NAME);
    let u = (0, i.createLatestWins)((e, t) => (0, o.withRetry)(e => (0, r.runUpdateTutorPreferences)({ voiceName: t }, e), { baseDelayMs: 300, retries: 3, signal: e }));
    function d(e) { l.setByUser(e); return u(e).then(t => (t && c.set(e), t)); }
    e.s(["kojiVoiceStore", 0, l, "revertKojiVoiceToLastPersisted", 0, function () { l.setByUser(c.get()); }, "seedKojiVoiceFromBackend", 0, function (e) { let r = t.VOICE_NAMES.find(t => t === e) ?? a.DEFAULT_VOICE_NAME; c.set(r); l.applySeed(r, s.PreferenceSource.Backend); }, "setKojiVoiceByUser", 0, d, "useKojiVoicePreference", 0, function () { return { isLoaded: l.useIsLoaded(), setVoice: d, voice: l.useValue() }; }]);
};
