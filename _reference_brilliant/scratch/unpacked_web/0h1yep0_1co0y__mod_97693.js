// Chunk: 0h1yep0_1co0y.js
// Module IDs: 97693, 762681, 63075, 832531, 872675, 923123
const moduleFactory = e => {
    "use strict";
    var t = e.i(437256);
    let r = t.gql `
    fragment AnalyticsParts on Analytics {
  accountType
  analyticsIdentity
  anonIdentLatest
  client
}
    `;
    e.s(["AnalyticsPartsFragmentDoc", 0, r], 762681);
    let n = t.gql `
    fragment TrialOfferingParts on TrialOffering {
  expires
  lengthInDays
}
    `, i = t.gql `
    fragment StreakCalendarParts on StreakDay {
  code
  highlighted
  currentDay
  streakChargeUsed
}
    `, o = t.gql `
    fragment StreakParts on StreakInfo {
  currentStreakLength
  canIncreaseStreak
  problemsRequiredToday
  problemsAttemptedToday
  maxNumStreakCharges
  numAvailableStreakCharges
  longestStreakDays
  calendar {
    ...StreakCalendarParts
  }
}
    ${i}`;
    e.s(["StreakPartsFragmentDoc", 0, o], 63075);
    let a = t.gql `
    fragment ActivityParts on Activity {
  attemptsMade
  tries
  daysInactive
  lastLoginAt
  joinedAt
  lessonsCompleted
  streak {
    ...StreakParts
  }
}
    ${o}`, s = t.gql `
    fragment PaymentParts on PaymentInfo {
  canPurchasePremium
  canUpgradeToFamilyPlan
  isManagedSubscriptionOwner
  canUpgradeToProPlan
  hasBrilliantPremium
  shouldSeeNuxPaywall
}
    `, c = t.gql `
    fragment ActiveUserParts on ActiveUser {
  id
  email
  firstName
  lastName
  isStaff
  isCreator
  gradeLevel
  hideAdminFeatures
  profileUrl
  countryName
  isClassroomTeacher
  isClassroomStudent
  assignmentsOnly
  canAccessEducatorApp
  hasEducatorNextStep
  isMobileAppInstalled
  learningPathPinsInitialized
  hasBeenOnboardedToTutor
  accountType
  aiFeaturesEnabled
  capabilities {
    billingSurfaces {
      allowed
    }
  }
  activity {
    ...ActivityParts
  }
  payment {
    ...PaymentParts
  }
  plan {
    entitlement {
      hasAccess
      tier
    }
    payment {
      provider
      recurring {
        interval
      }
      cancelAtPeriodEnd
      trialEnd
    }
    actions {
      type
    }
    group {
      ownerType
    }
  }
  timezone
}
    ${a}
${s}`, u = t.gql `
    fragment PrivacyParts on PrivacyProperties {
  thirdPartyCookiesDisabled
  viewedPrivacyBanner
  under17
  onetrustJwt
  onetrustUserId
  isMinorAge
}
    `, l = t.gql `
    fragment ExperimentParts on Experiment {
  experimentName
  treatmentName
  experimentState
  isUserInPopulation
}
    `, f = t.gql `
    fragment UTMParamParts on UTMParams {
  gaMatch
  gaMatchLatest
  gaReferrer
  gaReferrerLatest
  utmCampaign
  utmCampaignLatest
  utmContent
  utmContentLatest
  utmMedium
  utmMediumLatest
  utmSource
  utmSourceLatest
  utmTerm
  utmTermLatest
}
    `;
    e.s(["UtmParamPartsFragmentDoc", 0, f], 832531);
    let h = t.gql `
    fragment SessionParts on Session {
  sessionId
  enableSoundEffects
  motionPreference
  trialOffering {
    ...TrialOfferingParts
  }
  activeUser {
    ...ActiveUserParts
  }
  privacy {
    ...PrivacyParts
  }
  experiments {
    ...ExperimentParts
  }
  utmParams {
    ...UTMParamParts
  }
  flags {
    name
    value
  }
  featureSwitches {
    name
    value
  }
  provisionalUser {
    id
  }
}
    ${n}
${c}
${u}
${l}
${f}`;
    e.s(["SessionPartsFragmentDoc", 0, h], 872675);
    let p = t.gql `
    fragment ContentMeteringParts on ContentMetering {
  quota
  quotaRemaining
  quotaResetsAt
}
    `;
    e.s(["ContentMeteringPartsFragmentDoc", 0, p], 923123);
    var d = e.i(531384);
    e.i(471001);
    e.i(893033);
    e.i(955992);
    let m = {}, g = t.gql `
    fragment CommonData on Queries {
  contentLocale
  uiStringCatalogRef {
    url
    catalogHash
  }
  analytics {
    ...AnalyticsParts
  }
  session {
    ...SessionParts
  }
  contentMetering {
    ...ContentMeteringParts
  }
  learningAccess {
    __typename
  }
  tutorPreferences {
    enableSound
    voiceName
  }
}
    ${r}
${h}
${p}`, y = t.gql `
    query GetCommonData {
  ...CommonData
}
    ${g}`;
    e.s(["GetCommonDataDocument", 0, y, "useGetCommonDataQuery", 0, function (e) { let t = { ...m, ...e }; return d.useQuery(y, t); }], 97693);
};
