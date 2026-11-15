// Chunk: 0vv1eopc-_jyg.js
// Module IDs: 511452
const moduleFactory = e => {
  
    "use strict";
  
    var t = e.i(425594),
   r = e.i(524779);
  
    e.i(305826);
  
    var n = e.i(430815),
   a = e.i(571587),
   s = e.i(919038),
   o = e.i(581068);
  
    let i = "jump_ahead",
   l = "review_all",
   c = {
     from: "parent-dashboard" 
  },
   u = "/settings/groups/",
   p = "/settings/family-management/",
   d = (0,
   o.updateQueryParams)(p,
   c);
  
    (0,
   o.updateQueryParams)(u,
   c);
  
    let m = "/welcome/",
   g = "https://brilliant.org/smarts",
   h = `${g}/narrate`,
   b = `${g}/chat`,
   y = `${g}/content-router`,
   _ = `${g}/nux/parse`,
   f = `${g}/nux/plan`,
   U = `${g}/nux/reveal`,
   v = "https://apps.apple.com/app/apple-store/id913335252?pt=105095803&ct=nux_qr_code&mt=8",
   P = "https://play.google.com/store/apps/details?id=org.brilliant.android&listing=try-brilliant-app",
   L = ({
     ignoreCompletion: e,
     lessonRuntime: t,
     lessonSlug: r,
     versionName: n 
  }) => (0,
   o.updateQueryParams)(`/courses/none/none/${r}/`,
   {
     ignoreCompletion: e,
     lessonRuntime: t,
     version_name: n 
  }),
   x = ({
     chapterSlug: e,
     courseSlug: t,
     courseVersionName: r,
     from: n,
     learningPathSlug: a,
     page: s,
     slug: i,
     versionName: l 
  }) => {
     let c = `/courses/${t}/${e}/${s}/${i}/`;
     return (0,
     o.updateQueryParams)(c,
     {
       course_version_name: r,
       from: n,
       from_llp: a,
       version: l 
    });
     
  },
   $ = ({
     chapterSlug: e,
     courseSlug: t,
     courseVersionName: r,
     from: n,
     learningPathSlug: a,
     practiceSlug: s,
     versionName: o 
  }) => x({
     chapterSlug: e,
     courseSlug: t,
     courseVersionName: r,
     from: n,
     learningPathSlug: a,
     page: "practice",
     slug: s,
     versionName: o 
  }),
   S = ({
     chapterSlug: e,
     courseSlug: t,
     from: r,
     justCompletedContentSlugs: n,
     learningPathSlug: a,
     selectedLessonSlug: s 
  }) => {
     let i = n && n.length > 0 && n.every(e => !!e),
     l = e ? `/courses/${t}/${e}/` : `/courses/${t}/`;
     return (0,
     o.updateQueryParams)(l,
     {
       from: r,
       from_llp: a || undefined,
       just_completed: i ? n : undefined,
       lesson: s || undefined 
    });
     
  },
   E = ({
     courseSlug: e,
     versionName: t 
  }) => (0,
   o.updateQueryParams)(S({
     courseSlug: e,
     learningPathSlug: null 
  }),
   {
     version_name: t 
  }),
   R = ({
     chapterSlug: e,
     courseSlug: t,
     courseVersionName: r,
     forceRuntime: n,
     from: a,
     learningPathSlug: s,
     lessonSlug: i,
     versionName: l 
  }) => (0,
   o.updateQueryParams)((({
     chapterSlug: e,
     courseSlug: t,
     lessonSlug: r 
  }) => `${S({ courseSlug: t, learningPathSlug: null })}${e}/${r}/`)({
     chapterSlug: e,
     courseSlug: t,
     lessonSlug: i 
  }),
   {
     course_version_name: r,
     from: a,
     from_llp: s,
     lessonRuntime: n,
     version_name: l 
  }),
   w = (e,
   {
     tab: t 
  } = {
    
  }) => (0,
   o.updateQueryParams)(`/authors/courses/${e}/`,
   {
     tab: t 
  }),
   z = (e,
   t) => `/authors/courses/${e}/${t}`;
  
    e.s(["APPLE_SUPPORT_SUBSCRIPTIONS_URL",
   0,
   "https://support.apple.com/en-us/HT202039/?newwindow=true",
   "CHAT_URL",
   0,
   b,
   "CHILD_CREATED_PARAM",
   0,
   "child_created",
   "CONTENT_ROUTER_URL",
   0,
   y,
   "DOWNLOAD_APP_QR_URL",
   0,
   "https://brilliant.org/f/external/download-app",
   "FAMILY_MANAGEMENT_SHOW_PAYWALL_PARAM",
   0,
   "show_paywall",
   "GOOGLE_PLAY_STORE_URL",
   0,
   P,
   "GOOGLE_PLAY_SUBSCRIPTIONS_URL",
   0,
   "https://play.google.com/store/account/subscriptions/",
   "IOS_APP_STORE_URL",
   0,
   v,
   "LEAGUES_QUERY_PARAM",
   0,
   "show_leagues",
   "LEVEL_CHECK_JUMP_AHEAD_PARAM",
   0,
   i,
   "LEVEL_CHECK_REVIEW_ALL",
   0,
   l,
   "NARRATE_URL",
   0,
   h,
   "NUX_ROUTER_KOJI_PARSE_URL",
   0,
   _,
   "NUX_ROUTER_KOJI_PLAN_URL",
   0,
   f,
   "NUX_SAVED_PLAN_REVEAL_URL",
   0,
   U,
   "aboutUrl",
   0,
   "/about/",
   "accountDeactivationUrl",
   0,
   "/settings/deactivate/",
   "accountLoginUrl",
   0,
   "/account/login/",
   "accountSettingsUrl",
   0,
   "/settings/account/",
   "assessmentsUrl",
   0,
   "/assessments/",
   "assignmentsUrl",
   0,
   "/assignments/",
   "buildAccountSignupUrl",
   0,
   e => `/account/signup/?signup=true&next=${encodeURIComponent(e)}`,
   "buildAllCanvasesUrl",
   0,
   ({
     courseSlug: e 
  } = {
    
  }) => (0,
   o.updateQueryParams)("/authors/canvases",
   {
     course: e 
  }),
   "buildAuthorCourseContextUrl",
   0,
   ({
     courseSlug: e,
     courseVersionName: t 
  }) => e ? t ? z(e,
   t) : w(e) : null,
   "buildAuthorCourseProbesUrl",
   0,
   () => "/authors/course-sequences/probes/",
   "buildAuthorCourseSequencesUrl",
   0,
   () => "/authors/course-sequences/",
   "buildAuthorCourseVersionsUrl",
   0,
   w,
   "buildAuthorLearningPathVersionsUrl",
   0,
   e => `/authors/learning-paths/${e}/`,
   "buildAuthorLearningPathsUrl",
   0,
   () => "/authors/learning-paths/",
   "buildAuthorLessonsCatalogUrl",
   0,
   ({
     search: e 
  } = {
    
  }) => (0,
   o.updateQueryParams)("/authors/lessons/",
   {
     search: e 
  }),
   "buildAuthorPracticeSetsCatalogUrl",
   0,
   ({
     search: e 
  } = {
    
  }) => (0,
   o.updateQueryParams)("/authors/practice-sets/browse/",
   {
     search: e 
  }),
   "buildAuthorPracticeTestSpecUrl",
   0,
   e => `/authors/practice-test-specs/${encodeURIComponent(e)}/`,
   "buildAuthorPracticeTestSpecsUrl",
   0,
   ({
     create: e 
  } = {
    
  }) => (0,
   o.updateQueryParams)("/authors/practice-test-specs/",
   {
     create: e ? "1" : undefined 
  }),
   "buildBugTriageUrl",
   0,
   ({
     after: e,
     courseSlug: t 
  }) => `https://retool.brilliant.org/rr/app/bug-triage?search=${encodeURIComponent(JSON.stringify({ after: e, course: [t] }))}`,
   "buildBulkReviewUrl",
   0,
   ({
     content: e,
     courseSlug: t,
     taskSlug: r 
  }) => {
     let a = new URLSearchParams({
       taskSlug: r 
    });
     t && a.set("course",
     t);
     e && a.set(e.type === n.ContentType.PracticeSet ? "practice" : "lesson",
     e.slug);
     return `/authors/bulk-review?${a}`;
     
  },
   "buildContentReviewUrl",
   0,
   ({
     taskSlug: e 
  }) => {
     let t = new URLSearchParams({
       taskSlug: e 
    });
     return `/authors/content-review?${t}`;
     
  },
   "buildContentUrlFromLihpContentItem",
   0,
   (e,
   a) => {
     switch (e.contentType) {
      
            case n.ContentType.Lesson: return R({
         chapterSlug: e.chapterSlug,
         courseSlug: a,
         from: r.LearningExperience.LihpRecommendation,
         learningPathSlug: null,
         lessonSlug: e.contentSlug 
      });
      
            case n.ContentType.PracticeSet: return x({
         chapterSlug: e.chapterSlug,
         courseSlug: a,
         from: r.LearningExperience.LihpRecommendation,
         learningPathSlug: null,
         page: e.practiceSetFlavor === n.PracticeSetFlavor.LevelCheckNode ? "level-check" : "practice",
         slug: e.contentSlug 
      });
      
            default: {
        
                let r = e.contentType;
        
                t.captureException(`Unhandled content type: ${r}`);
        
                return S({
           courseSlug: a,
           learningPathSlug: null 
        });
        
            
      }
        
    } 
  },
   "buildCourseInfoAdminUrl",
   0,
   e => `/nexus/admin/courses/courseinfo/${e}/change/`,
   "buildCoursePreviewUrl",
   0,
   E,
   "buildCourseUrl",
   0,
   S,
   "buildCourseVersionAdminUrl",
   0,
   e => `/nexus/admin/courses/courseversion/${e}/change/`,
   "buildCreateLearningPathAdminUrl",
   0,
   () => "/nexus/admin/categories/categoryinfo/add/",
   "buildCreatorDashboardUrl",
   0,
   () => "/creator",
   "buildEditCourseVersion",
   0,
   z,
   "buildLearningPathInfoAdminUrl",
   0,
   e => `/nexus/admin/categories/categoryinfo/${e}/change/`,
   "buildLearningPathVersionAdminUrl",
   0,
   e => `/nexus/admin/categories/categoryversion/${e}/change/`,
   "buildLessonEditorUrl",
   0,
   ({
     assetAlias: e,
     componentIndex: t,
     courseSlug: r,
     courseVersionName: n,
     lessonSlug: a,
     levelSlug: i,
     pageIndex: l,
     versionName: c 
  }) => {
     let u;
     undefined !== l && undefined !== t ? u = (0,
     s.formatLessonEditorSelection)({
       componentIndex: t,
       pageIndex: l 
    }) : undefined !== l && (u = (0,
     s.formatLessonEditorSelection)({
       pageIndex: l 
    }));
     return (0,
     o.updateQueryParams)("/authors/lessons/edit/",
     {
       asset_alias: e,
       course_slug: r,
       course_version: n,
       lesson_slug: a,
       lesson_version: c,
       level_slug: i,
       selection: u 
    });
     
  },
   "buildLessonInfoAdminUrl",
   0,
   e => `/nexus/admin/courses/lessoninfo/${e}/change/`,
   "buildLessonPreviewUrl",
   0,
   L,
   "buildLessonScreenshotUrl",
   0,
   ({
     lessonSlug: e,
     mode: t,
     problemId: r,
     versionName: n 
  }) => `/staff/screenshots/lesson/${e}/${n}/${r}/${t}/`,
   "buildLessonUrl",
   0,
   R,
   "buildLevelCheckReviewAllUrl",
   0,
   e => (0,
   o.updateQueryParams)(e,
   {
     [l]: true 
  }),
   "buildLevelCheckUrl",
   0,
   (e,
   {
     courseVersionName: t,
     from: r,
     isJumpAhead: n = false 
  }) => (0,
   o.updateQueryParams)(e,
   {
     course_version_name: t,
     from: r,
     [i]: !!n || undefined 
  }),
   "buildLoginUrl",
   0,
   e => `/login/?next=${encodeURIComponent(e)}`,
   "buildMultiStepPremiumUrl",
   0,
   ({
     closeButtonType: e,
     closePath: t,
     context: r,
     isMultiStep: n,
     multiStepReferrer: a,
     skipMultiStepComparisonTable: s,
     ...i 
  }) => (0,
   o.updateQueryParams)("/subscribe/",
   {
     ...e && {
       close_button_type: e 
    },
     close_path: t,
     context: r,
     is_multi_step: n,
     multi_step_referrer: a,
     skip_multi_step_comparison_table: s,
     ...i 
  }),
   "buildNuxWelcomeUrl",
   0,
   ({
     ctaPersona: e,
     from: t,
     sem: r 
  }) => (0,
   o.updateQueryParams)(m,
   {
     cta_persona: e,
     from: t,
     sem: r 
  }),
   "buildPasswordResetUrl",
   0,
   e => (0,
   o.updateQueryParams)("/password/reset/",
   e ? {
     next: e 
  } : {
    
  }),
   "buildPersonalizedPracticeUrl",
   0,
   ({
     courseSlug: e,
     from: t,
     practiceSlug: r 
  }) => {
     let n = `/courses/${e}/none/practice/${r}/`;
     return (0,
     o.updateQueryParams)(n,
     {
       from: t 
    });
     
  },
   "buildPracticeScreenshotUrl",
   0,
   ({
     mode: e,
     practiceSlug: t,
     questionIndex: r,
     versionName: n 
  }) => `/staff/screenshots/practice/${t}/${n}/${r}/${e}/`,
   "buildPracticeSetAuthoringUrl",
   0,
   ({
     courseSlug: e,
     courseVersionName: t,
     lessonSlug: r,
     lessonVersionName: n,
     levelSlug: a,
     practiceSetSlug: s,
     practiceSetVersion: i,
     problemIndex: l,
     terminalNodeType: c 
  }) => (0,
   o.updateQueryParams)("/authors/practice-sets/",
   {
     course_slug: e,
     course_version: t,
     lesson_slug: r,
     lesson_version: n,
     level_slug: a,
     practice_set_slug: s,
     practice_set_version: i,
     problem_idx: l,
     terminal_node_type: c 
  }),
   "buildPracticeSetUrl",
   0,
   (e,
   t) => {
     let {
       host: r 
    } = window.location,
     n = r.includes("localhost") ? "http://" : "https://",
     a = t ? `?version=${t}` : "";
     return `${n}${r}/courses/none/none/practice/${e}${a}`;
     
  },
   "buildPracticeTestUrl",
   0,
   (e,
   {
     courseVersionName: t,
     from: r,
     learningPathSlug: n 
  }) => (0,
   o.updateQueryParams)(e,
   {
     course_version_name: t,
     from: r,
     from_llp: n 
  }),
   "buildPracticeUrl",
   0,
   $,
   "buildPremiumSuccessUrl",
   0,
   ({
     gift: e 
  } = {
    
  }) => {
     let t = "/premium/success/";
     return e ? (0,
     o.updateQueryParams)(t,
     {
       gift: e 
    }) : t;
     
  },
   "buildPremiumUrl",
   0,
   ({
     closePath: e,
     context: t,
     ...r 
  } = {
    
  }) => (0,
   o.updateQueryParams)("/subscribe/",
   {
     close_path: e,
     context: t,
     ...r 
  }),
   "buildPreviewUrl",
   0,
   ({
     forceRuntime: e,
     ignoreCompletion: t,
     lessonSlug: r,
     versionName: n 
  }) => L({
     ignoreCompletion: t,
     lessonRuntime: e,
     lessonSlug: r,
     versionName: n 
  }),
   "buildRedeemGiftSubscriptionUrl",
   0,
   ({
     autoAccept: e,
     code: t 
  }) => {
     let r = `/accept-gift-subscription/${t}/`;
     return e ? (0,
     o.updateQueryParams)(r,
     {
       "auto-accept": "yes" 
    }) : r;
     
  },
   "buildReviewedContentUrl",
   0,
   ({
     kind: e,
     slug: t,
     versionName: r 
  }) => {
     let n = r?.trim() || null;
     return "lesson" === e ? R({
       chapterSlug: "none",
       courseSlug: "none",
       from: null,
       learningPathSlug: null,
       lessonSlug: t,
       versionName: n 
    }) : "practice" === e ? $({
       chapterSlug: "none",
       courseSlug: "none",
       from: null,
       learningPathSlug: null,
       practiceSlug: t,
       versionName: n 
    }) : n ? E({
       courseSlug: t,
       versionName: n 
    }) : S({
       courseSlug: t,
       learningPathSlug: null 
    });
     
  },
   "buildScreenshotCanvasUrl",
   0,
   ({
     canvasId: e 
  }) => `/authors/canvases/${e}`,
   "buildScreenshotUrl",
   0,
   e => {
     let {
       contentSlug: t,
       contentType: r,
       contentVersion: n,
       courseSlug: a,
       courseVersion: s,
       identifier: o,
       source: i 
    } = e,
     l = `/staff/screenshots/course/${a}/${s}/${i}/${r}/${t}/${n}`;
     return "scenegraphs" === e.screenshotType ? `${l}/scenegraphs/${o}/` : `${l}/${e.mode}/${e.screenshotType}/${o}/`;
     
  },
   "buildSignupUrl",
   0,
   ({
     skipNux: e,
     via: t,
     ...r 
  } = {
    
  }) => (0,
   o.updateQueryParams)("/signup/",
   {
     ...r,
     skip_nux: e,
     via: t 
  }),
   "buildSinglePageLessonViewerUrl",
   0,
   ({
     lessonSlug: e,
     versionName: t 
  }) => (0,
   o.updateQueryParams)("/authors/single-page-lesson",
   {
     lesson_slug: e,
     version_name: t 
  }),
   "buildSocialAuthUrl",
   0,
   (e,
   t,
   r) => (0,
   o.updateQueryParams)(`/account/${e.toLowerCase()}/login/`,
   {
     intent: r,
     next: t 
  }),
   "buildTriggerEndstateUrl",
   0,
   ({
     contentUrl: e,
     demoConfig: t,
     endstateNodeIds: n 
  }) => (0,
   o.updateQueryParams)(e,
   {
     blockId: 9999,
     complete_all: true,
     from: r.LearningExperience.IcpNode,
     skip_context: true,
     trigger_endstate: n.join(","),
     ...t ? (0,
     a.progressPercentileDemoConfigToParams)(t) : {
      
    } 
  }),
   "buildUniViteContextUrl",
   0,
   ({
     packageName: e,
     version: t 
  }) => e && t ? `https://uni-vite.tailfcf7e.ts.net/${e}/${t}/Default` : null,
   "careersUrl",
   0,
   "/careers/",
   "codingSkillsArticleUrl",
   0,
   "/coding-skills/",
   "coursesUrl",
   0,
   "/courses",
   "educatorsPrivacyUrl",
   0,
   "/educators/privacy/",
   "educatorsUrl",
   0,
   "/educators/?from=brilliant",
   "emailVerificationSuccessUrl",
   0,
   "/welcome/email-verification/success/",
   "emailVerificationUrl",
   0,
   "/email/verify/",
   "familyManagementUrl",
   0,
   p,
   "getAppDownloadUrl",
   0,
   e => "apple" === e ? v : "google" === e ? P : "https://brilliant.org/download-app",
   "giftPremiumUrl",
   0,
   "/gift-premium/",
   "givePremiumMessageUrl",
   0,
   "/gift-premium/message",
   "groupAddAdultUrl",
   0,
   "/settings/groups/add-adult/",
   "groupAddChildUrl",
   0,
   "/settings/groups/add-child/",
   "groupInviteProfileUrl",
   0,
   e => `/settings/groups/invite/${e}/`,
   "groupManagementUrl",
   0,
   u,
   "groupMemberUrl",
   0,
   e => `/settings/groups/member/${e}/`,
   "handCraftedMachineMadeBlogUrl",
   0,
   "https://blog.brilliant.org/hand-crafted-machine-made/",
   "helpUrl",
   0,
   "/help/",
   "homeUrl",
   0,
   "/home/",
   "isParentDashboardManagementEntry",
   0,
   e => e.from === c.from,
   "kojiUrl",
   0,
   "/koji/",
   "loginUrl",
   0,
   "/login/",
   "nuxRecommendationsUrl",
   0,
   "/welcome/recommendations/",
   "nuxWelcomeUrl",
   0,
   m,
   "parentDashboardFamilyManagementUrl",
   0,
   d,
   "passwordResetCompleteUrl",
   0,
   "/password/reset/complete/",
   "passwordResetDoneUrl",
   0,
   "/password/reset/done/",
   "phoneUploadUrl",
   0,
   e => `/phone-upload/#${e}`,
   "preferencesSettingsUrl",
   0,
   "/settings/preferences/",
   "privacyPolicy20260209Url",
   0,
   "/privacy/02-09-2026/",
   "privacyUrl",
   0,
   "/privacy/",
   "rootUrl",
   0,
   "/",
   "signupEmailVerificationUrl",
   0,
   "/signup/verification/",
   "solvingEquationsBlogUrl",
   0,
   "https://blog.brilliant.org/solving-equations/",
   "streakChargesFAQUrl",
   0,
   "https://brilliant.org/help/using-brilliant/what-is-a-streak-charge/",
   "stripeUpgradeToFamilyProUrl",
   0,
   "/stripe-upgrade-to-family-pro/",
   "subscriptionSettingsUrl",
   0,
   "/settings/subscription/",
   "termsOfUseUrl",
   0,
   "/terms-of-use/",
   "thinkingInCodeBlogUrl",
   0,
   "https://blog.brilliant.org/thinking-in-code/",
   "tutorPreviewUrl",
   0,
   "/tutor-preview",
   "viewedLeaguesPreviousWeekResults",
   0,
   "/api/v4/leagues/viewed_endstate/",
   "viewedStreakAnimationApiUrl",
   0,
   "/api/v1/profile_card/streak-animation/",
   "viewedStreakChargeApiUrl",
   0,
   "/api/v1/profile_card/viewed-streak-charge/",
   "viewedWelcomeToLeaguesApiUrl",
   0,
   "/api/v4/leagues/welcome_to_leagues_dismissed/",
   "youUrl",
   0,
   "/you/"]);
  

};

