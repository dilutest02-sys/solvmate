// Chunk: 08_ckwmt4dkvw.js
// Module IDs: 153939
const moduleFactory = e => {
    "use strict";
    e.i(305826);
    var t = e.i(437256);
    let a = t.gql `
    mutation UpdateSoundEffects($enableSoundEffects: Boolean!) {
  sessionMutation {
    updateSoundEffectsSetting(input: {enableSoundEffects: $enableSoundEffects}) {
      ... on UpdateSoundEffectsSettingPayload {
        __typename
      }
      ... on APIErrorNoActiveUser {
        __typename
        message
      }
    }
  }
}
    `;
    e.i(931896);
    var r = e.i(442776), n = e.i(812644), i = e.i(415217), s = e.i(542971), o = e.i(249669);
    let l = (0, s.createPreferenceStore)(true), c = (0, n.createLastPersistedValue)(true);
    async function u(e, t) { let n = await (0, r.summonApollo)().mutate({ context: { fetchOptions: { signal: t } }, mutation: a, variables: { enableSoundEffects: e } }); return n.data?.sessionMutation.updateSoundEffectsSetting.__typename === "UpdateSoundEffectsSettingPayload"; }
    let d = (0, i.createLatestWins)((e, t) => (0, o.withRetry)(e => u(t, e), { baseDelayMs: 300, retries: 3, signal: e }));
    function m(e) { l.setByUser(e); return d(e).then(t => (t && c.set(e), t)); }
    e.s(["revertSoundEffectsToLastPersisted", 0, function () { l.setByUser(c.get()); }, "seedSoundEffectsFromBackend", 0, function (e) { c.set(e); l.applySeed(e, s.PreferenceSource.Backend); }, "soundEffectsStore", 0, l, "useSoundEffectsPreference", 0, function () { return { isEnabled: l.useValue(), isLoaded: l.useIsLoaded(), setEnabled: m }; }], 153939);
};
