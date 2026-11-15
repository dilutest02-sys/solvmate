// Chunk: 2v_5k01rcaskm.js
// Module IDs: 292305
const moduleFactory = e => {
    "use strict";
    var t = e.i(437256);
    let a = t.gql `
    mutation UpdateMotionPreference($motionPreference: MotionPreference!) {
  sessionMutation {
    updateMotionPreference(input: {motionPreference: $motionPreference}) {
      __typename
      ... on UpdateMotionPreferencePayload {
        motionPreference
      }
      ... on APIErrorNoActiveUser {
        message
      }
    }
  }
}
    `;
    e.s(["UpdateMotionPreferenceDocument", 0, a]);
};
