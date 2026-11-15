// Chunk: 08_ckwmt4dkvw.js
// Module IDs: 84410, 94208, 661966
const moduleFactory = e => {
    "use strict";
    e.i(305826);
    var t = e.i(437256);
    var a = e.i(394188);
    let r = {};
    let n = t.gql `
    mutation UpdateTutorPreferences($voiceName: String, $enableSound: Boolean) {
  updateTutorPreferences(
    input: {voiceName: $voiceName, enableSound: $enableSound}
  ) {
    __typename
    ... on UpdateTutorPreferencesPayload {
      tutorPreferences {
        voiceName
        enableSound
      }
    }
    ... on APIErrorInvalidInput {
      message
      fieldName
    }
  }
}
    `;
    e.s(["UpdateTutorPreferencesDocument", 0, n, "useUpdateTutorPreferencesMutation", 0, function (e) { let t = { ...r, ...e }; return a.useMutation(n, t); }], 94208);
    e.i(931896);
    var i = e.i(442776);
    async function s(e, t) { let a = await (0, i.summonApollo)().mutate({ context: { fetchOptions: { signal: t } }, mutation: n, variables: e }); return a.data?.updateTutorPreferences.__typename === "UpdateTutorPreferencesPayload"; }
    e.s(["runUpdateTutorPreferences", 0, s], 661966);
    var o = e.i(812644);
    var l = e.i(415217);
    var c = e.i(542971);
    var u = e.i(249669);
    let d = (0, c.createPreferenceStore)(true);
    let m = (0, o.createLastPersistedValue)(true);
    let g = (0, l.createLatestWins)((e, t) => (0, u.withRetry)(e => s({ enableSound: t }, e), { baseDelayMs: 300, retries: 3, signal: e }));
    function f(e) { d.setByUser(e); return g(e).then(t => (t && m.set(e), t)); }
    e.s(["isKojiNarrationMuted", 0, function () { return !d.getValue(); }, "kojiNarrationStore", 0, d, "revertKojiNarrationToLastPersisted", 0, function () { d.setByUser(m.get()); }, "seedKojiNarrationFromBackend", 0, function (e) { m.set(e); d.applySeed(e, c.PreferenceSource.Backend); }, "setKojiNarrationByUser", 0, f, "useKojiNarrationPreference", 0, function () { return { isEnabled: d.useValue(), isLoaded: d.useIsLoaded(), setEnabled: f }; }], 84410);
};
