# Brilliant.org Reverse-Engineered Feature Catalog

> **Purpose:** Authoritative technical digest of the 1,615 reverse-engineered research dump files in `_reference_brilliant/`.  
> **Target Audience:** Input context for ChatGPT 6.1 Soul Wayfinder planning and architectural decision-making.  
> **Extraction Date:** November 2026  
> **Scope:** Clean extracted facts across web bundles, Android APK decompilations, GraphQL contracts, and SSR snapshots.

---

## 1. Lesson Content AST & Multi-Block Component System

- **Category**: Interaction Logic / Data Model
- **Source files**: 
  - `_reference_brilliant/clean_facts/clean_facts/task1_facts.txt` (MOD 524779)
  - `_reference_brilliant/clean_facts/exact_extract/lesson__0vv1eopc-_jyg__mod_524779.js`
  - `_reference_brilliant/clean_facts/exact_extract/lesson__0vv1eopc-_jyg__mod_333818.js`
  - `_reference_brilliant/clean_facts/exact_extract/lesson__0vv1eopc-_jyg__mod_526719.js`
- **What Brilliant does**: 
  Brilliant models every interactive lesson as an ordered array of `pages`, where each page contains an array of polymorphic `components`. Pages are strictly classified as either `"check"` (contains an active problem), `"continue"` (informational/worked-example), or `"none"` (choice selection).
- **Key technical details**:
  - Implemented via TypeScript / Zod discriminated unions on `type`:
    - `text`: `{ type: "text", text: string }`
    - `image`: `{ type: "image", authoredName: string, url: string, alt: string, caption?: string, width: number | "auto", forceLightMode?: boolean }`
    - `video`: `{ type: "video", authoredName: string, url: string, behavior: string, poster?: string, forceLightMode?: boolean }`
    - `table`: `{ type: "table", border: boolean, rows: string[][] }`
    - `conceptBox`: `{ type: "conceptBox", contents: string | (text | explorableInteractive)[], icon?: { alt: string, url: string } }`
    - `explorableInteractive`: `{ type: "explorableInteractive", authoredName: string, interactiveLabel: string, forceLightMode?: boolean }`
    - `problem`: `{ type: "problem", authoredName: string, difficulty: "basic" | "hard", questionText: (text | image | video | table | explorableInteractive)[], interactiveLabel: string, explanation: steppableNonInteractiveExplanation | steppableInteractiveExplanation }`
    - `choice`: `{ type: "choice", choices: { label: string, response: string | null }[], selectedChoice?: number }`
    - `steppableNonInteractiveExplanation`: `{ type: "steppableNonInteractiveExplanation", steps: (text | image | video | table | explorableInteractive)[][] }`
    - `steppableInteractiveExplanation`: `{ type: "steppableInteractiveExplanation", authoredName: string, interactiveLabel: string }`
    - `continue`: `{ type: "continue" }`
    - `setAnalyticsIds`: `{ type: "setAnalyticsIds", blockId: string, stepId: string }`
  - Position mapping: `createProblemPositionMap()` indexes check pages to 1-based problem numbers; `createInteractivePageIndexMap()` tracks interactive asset locations across pages.
- **Solvmate relevance**: 
  Directly relevant to Solvmate's Lesson Runner. Solvmate currently uses an orphaned `InteractiveSlideDeck.tsx` and a legacy `SandboxedNodeHtmlViewer`. Adopting Brilliant's discriminated union AST gives Solvmate a clean, typed schema for step-by-step worked examples, concept boxes, and check pages.
- **Implementation complexity**: Medium

---

## 2. Winding Learning Path (`GameboardV2`)

- **Category**: UI Pattern / Data Model
- **Source files**: 
  - `_reference_brilliant/scratch/ssr_payloads/lesson.next_data.json`
  - `_reference_brilliant/scratch/ssr_payloads/pre_algebra.next_data.json`
  - `_reference_brilliant/clean_facts/clean_facts/task1_vms_and_ast.txt`
  - `_reference_brilliant/clean_facts/deep_dump/course_search_app_all.js`
- **What Brilliant does**: 
  Brilliant organizes courses into a structured, gamified learning path called `gameboardV2`. The board is divided into sequential chapters (`levels`), each containing a chain of interactive nodes: standard lesson nodes, review/practice nodes, and mandatory gating level checks.
- **Key technical details**:
  - GraphQL schema:
    ```graphql
    type Gameboard {
      levels: [GameboardLevel!]!
      currentNodeKey: String!
      personalizedPractice: PersonalizedPractice
    }

    type GameboardLevel {
      slug: String!
      name: String!
      contentAccessStatus: ContentAccessStatus! # AVAILABLE | LOCKED
      descriptionBullet1: String
      descriptionBullet2: String
      nodesV2: [GameboardNodeUnion!]! # GameboardLessonNode | GameboardLevelCheckNode
    }

    type GameboardLessonNode {
      nodeKey: String!
      lessonSlug: String!
      title: String!
      contentUrl: String!
      hasOverviewVideo: Boolean!
      isMeterLocked: Boolean!
      isPremiumLocked: Boolean!
      lessonNodeStatus: String! # NOT_STARTED | IN_PROGRESS | COMPLETED
      lessonNodeAction: String! # LOGGED_OUT | RESUME | START
      lessonVersionName: String
      nextPracticeSlug: String
      gatingLevelCheck: GatingLevelCheck
    }

    type GameboardLevelCheckNode {
      nodeKey: String!
      title: String!
      contentUrl: String!
      practiceSlug: String!
      numPreviousAttempts: Int!
      levelCheckNodeStatus: String! # NOT_STARTED | PASSED | NEEDS_RETRY
      levelCheckNodeAction: String!
    }
    ```
- **Solvmate relevance**: 
  Solvmate already implemented a cubic-bezier path in `components/curriculum/SteppingStonePath.tsx` (V5), but its node data is bound to mock local state in `solvmate-live-store.ts`. Aligning the data model to `gameboardV2` (levels, lesson nodes, and level-check gating nodes) allows clean integration into Solvmate's Production V1 schema.
- **Implementation complexity**: Small (UI exists; data contract needs alignment)

---

## 3. Two-Way Native-to-WebView Communication ("Fancy Bridge")

- **Category**: Infrastructure / Interaction Logic
- **Source files**: 
  - `_reference_brilliant/clean_facts/exact_extract/bridge__08_ckwmt4dkvw__mod_485210.js`
  - `_reference_brilliant/clean_facts/clean_facts/task4_facts.txt` (`pk/b.java`, `pk/c.java`, `org/brilliant/android/ui/web/a.java`)
- **What Brilliant does**: 
  Brilliant renders complex interactive simulations inside an embedded WebView and coordinates two-way communication between the native mobile shell (Kotlin/Swift) and the web content via a version-negotiated protocol called "Fancy Bridge".
- **Key technical details**:
  - Handshake negotiation: WebView sends `{ eventName: "handshake", payload: { maxBridgeProtocolVersion: 1 }, version: 1 }`. Native shell responds with `supportedMessages` and `safeAreaInsets`.
  - Dynamic viewport sizing: Native shell emits `safeAreaInsets.changed` events; web code listens and automatically executes `setRootSafeAreaCssVars()`, eliminating notch and gesture bar layout glitches.
  - Outgoing Web-to-Native events (`sendMessageAcrossFancyBridge`):
    - `lesson.ready`: Signals that WebView DOM and assets are fully hydrated.
    - `audio.play`: Requests native audio engine playback.
    - `showStreakShare`: Triggers native OS share sheet for streak achievements.
    - `showNativePaywall`: Triggers native in-app subscription sheet.
    - `tappedCourseSearchQuiz` / `tappedClose`: Course navigation commands.
    - `sendAnalytics`: Batches client telemetry into native analytics queue.
  - Incoming Native-to-Web events (`dispatchNativeEvent`):
    - `audio.amplitude`: Sends real-time voice decibel levels into WebView for waveform animation.
    - `audio.clipEnded` / `audio.clipFailed`: Audio lifecycle callbacks.
    - `sfx.clipEnded` / `sfx.clipFailed`: Sound effect completion callbacks.
  - Platform injection: Checks `window.brilliantBridge.send()` (Android) and `window.webkit.messageHandlers.brilliantBridge.postMessage()` (iOS), with fallback to legacy `window.Android.send()`.
- **Solvmate relevance**: 
  High value. Solvmate's lesson viewer currently uses a basic React Native WebView `postMessage` bridge that lacks version handshake and safe-area sync. Adopting this protocol ensures rock-solid communication for interactive HTML widgets and audio clips.
- **Implementation complexity**: Small

---

## 4. Koji Socratic AI Tutor & Companion System

- **Category**: Interaction Logic / UI Pattern
- **Source files**: 
  - `_reference_brilliant/clean_facts/exact_extract/all_web_graphql.json` (`UpdateTutorPreferences`)
  - `_reference_brilliant/clean_facts/exact_extract/koji__06wf90zl3s8a2__mod_370923.js`
  - `_reference_brilliant/clean_facts/clean_facts/task1_facts.txt` (MOD 511452)
  - `_reference_brilliant/clean_facts/clean_facts/task1_vms_and_ast.txt` (MOD 180462, 320585)
- **What Brilliant does**: 
  Brilliant integrates "Koji", an animated Socratic AI companion, directly into the lesson player. Koji guides students through mistakes using step-by-step conversational nudges rather than revealing answers, with customizable voice and sound preferences.
- **Key technical details**:
  - Backend API Gateway: Dedicated microservice at `https://brilliant.org/smarts`:
    - `/smarts/chat`: Multi-turn conversational Socratic dialogue.
    - `/smarts/narrate`: Speech synthesis and narration generation.
    - `/smarts/content-router`: Evaluates student performance and routes to remedial sub-lessons.
    - `/smarts/nux/parse`, `/smarts/nux/plan`, `/smarts/nux/reveal`: Diagnostic onboarding tutoring.
  - GraphQL settings: `mutation UpdateTutorPreferences($voiceName: String, $enableSound: Boolean)`.
  - Layered UI integration (Z-Index system):
    - `inContentMobileTutorSheet` (z-index 860): Sliding bottom sheet for chat drawer.
    - `inContentMobileTutorTrigger` (z-index 861): Floating Koji avatar button.
    - `inContentInteractiveShield` (z-index 25): Dimmer overlay preventing accidental clicks during tutoring.
    - `tutorSidebar` (z-index 95): Desktop right-hand chat drawer.
  - Socratic guidance state machine: 3 progressive stages (Observation $\rightarrow$ Experimentation $\rightarrow$ Synthesis).
- **Solvmate relevance**: 
  Solvmate already has a 3-Stage `SocraticTutorDrawer` in `lesson-unit.tsx` and a Zero-AI 65% Anchor Matcher (`lib/evaluation/higher-order-matcher.ts`). Adopting Koji's z-index architecture, voice preference contract, and prompt structure provides a cleaner integration for Solvmate's Curious Guy Viva tutor.
- **Implementation complexity**: Medium

---

## 5. Rive Animation Integration Architecture

- **Category**: Animation/Media / UI Pattern
- **Source files**: 
  - `_reference_brilliant/clean_facts/deep_dump/rive_snippets.json`
  - `_reference_brilliant/clean_facts/exact_extract/koji__0a_ljp4ajq8em__mod_180462.js`
  - `_reference_brilliant/clean_facts/clean_facts/task1_vms_and_ast.txt` (MOD 776636, 231931)
- **What Brilliant does**: 
  Brilliant replaces heavy MP4/GIF animations with lightweight, interactive Rive vector binaries (`.riv`) for mascot reactions, level transitions, streak celebrations, and loaders, rendering them via WebGL with WASM fallbacks.
- **Key technical details**:
  - Runtime: `@rive-app/webgl2` (version 2.43.0) with fallback to `@rive-app/canvas`.
  - Asset catalog (28 distinct `.riv` animations):
    - Mascot & Tutoring: `ask_koji.riv`, `koji-speech-bubble.riv`, `koji-gameboard.riv`, `koji-jump-back-in.riv`, `nux-koji.riv`, `nux_koji_reactions_v2.riv`.
    - Gamification & Milestones: `leagues-badges.riv`, `endstates.riv`, `lightning.riv`, `ondemand-gamified.riv`.
    - Assessment & Path: `level-check.riv`, `progress-check.riv`, `level-check-assessment-intro.riv`, `icp-node.riv`, `lesson-loader.riv`.
  - State machine hooks: `useBufferedRiveFile(url)` for async asset caching, `useRiveObservable` with offscreen canvas rendering, and inputs for `darkMode`, `events`, `playAnimation`, and `endAnimation`.
  - Accessibility: Injects dynamic ARIA labels (`role="region"`, `aria-label`) and semantic geometry descriptions into the DOM.
- **Solvmate relevance**: 
  Low priority for initial V1 launch. Solvmate currently uses lightweight Ionicons and Lucide icons. While Rive animations make the app look polished like Brilliant, creating or licensing `.riv` files is design-heavy.
- **Implementation complexity**: Large (requires custom Rive asset creation)

---

## 6. Daily Streak, Streak Charges & Habit Engine

- **Category**: Interaction Logic / Data Model
- **Source files**: 
  - `_reference_brilliant/clean_facts/exact_extract/all_web_graphql.json` (`StreakParts`, `StreakCalendarParts`, `ActivityParts`)
  - `_reference_brilliant/clean_facts/clean_facts/task2_apk_graphql.txt`
- **What Brilliant does**: 
  Brilliant drives student retention using a daily streak system with visual calendar history, daily problem targets, and "Streak Charges" (freezes) that automatically protect streaks on missed days.
- **Key technical details**:
  - GraphQL data contract:
    ```graphql
    fragment StreakCalendarParts on StreakDay {
      code: String! # e.g. "2026-11-16"
      highlighted: Boolean!
      currentDay: Boolean!
      streakChargeUsed: Boolean!
    }

    fragment StreakParts on StreakInfo {
      currentStreakLength: Int!
      longestStreakDays: Int!
      canIncreaseStreak: Boolean!
      problemsRequiredToday: Int!
      problemsAttemptedToday: Int!
      maxNumStreakCharges: Int!
      numAvailableStreakCharges: Int!
      calendar: [StreakDay!]!
    }

    fragment ActivityParts on Activity {
      attemptsMade: Int!
      tries: Int!
      daysInactive: Int!
      lastLoginAt: DateTime!
      joinedAt: DateTime!
      lessonsCompleted: Int!
      streak: StreakParts!
    }
    ```
- **Solvmate relevance**: 
  Directly applicable. Solvmate has a streak counter and an active/accumulated Study Debt engine (`lib/habit/`). Adopting the `StreakDay` calendar model and `StreakCharge` (freeze shield) contract gives Solvmate's student dashboard an exact, proven retention UI.
- **Implementation complexity**: Small

---

## 7. Competitive Leagues & Weekly Cohort Leaderboard

- **Category**: UI Pattern / Data Model
- **Source files**: 
  - `_reference_brilliant/clean_facts/exact_extract/all_web_graphql.json` (`GetMobileLeagues`, `MobileLeaguesData`, `GetLeaguesHeader`)
  - `_reference_brilliant/clean_facts/clean_facts/task4_facts.txt` (`org/brilliant/android/ui/leagues/state/l.java`)
- **What Brilliant does**: 
  Brilliant runs weekly 30-player competitive cohorts where students earn XP to climb leagues (e.g. Bronze, Silver, Gold), with automated end-of-week promotion to higher tiers and demotion to lower tiers.
- **Key technical details**:
  - Three top-level states: `LeaguesLocked` (shows XP required to unlock), `LeaguesInactive` (between cohorts), and `LeaguesActive`.
  - Active League structure:
    - `currentLeague`: `{ level: Int, name: String, iconUrl: String }`
    - `currentWeek`: `{ startedAt: DateTime, endsAt: DateTime, joinBy: DateTime }`
    - `leaderboard`: `[{ rank: Int, uuid: String, name: String, activeCohortXp: Int, avatarColor: String }]`
    - Promotion/Demotion bands: `lowestRankToPromote` (e.g. top 7), `highestRankToDemote` (e.g. bottom 5), `maxPlayers` (30).
    - `previousCohortResults`: Summary card displayed at Monday login showing previous week's promotion/demotion outcome.
- **Solvmate relevance**: 
  Deferred. Solvmate's agreed V1 scope explicitly prioritizes single-student mastery and NEET/JEE retention over public leaderboards. However, the data contracts can be referenced for Phase 3/4 gamification.
- **Implementation complexity**: Large (requires weekly cron job & cohort partitioning)

---

## 8. Mobile Local Storage & Offline Database Architecture

- **Category**: Data Model / Infrastructure
- **Source files**: 
  - `_reference_brilliant/clean_facts/clean_facts/task2_db_rest.txt` (`BrDatabase.java`, `BrDatabase_Impl.java`)
  - `_reference_brilliant/clean_facts/discovery/apk_categories.json`
- **What Brilliant does**: 
  Brilliant's Android app uses an offline-first Room (SQLite) database with 7 core tables to cache courses, chapters, lessons, practice sessions, and user progress, allowing fast startup and zero-latency path browsing.
- **Key technical details**:
  - Exact SQLite schema (Room DB v32):
    1. `Course`: `(slug TEXT PK, name TEXT, intro TEXT, blurb TEXT, imageUrl TEXT, numLessons INT, percentComplete INT, prerequisites TEXT, nextSteps TEXT, whatShouldYouKnow TEXT, collaborators TEXT)`
    2. `Chapter`: `(slug TEXT PK, courseSlug TEXT, index INT, name TEXT, blurb TEXT, imageUrl TEXT, chapterNumber INT, isPublished INT, isCompleted INT, isNotify INT, isStarted INT)` — Index on `courseSlug`.
    3. `LearningPath`: `(slug TEXT PK, recommendedIndex INT, popularIndex INT, name TEXT, imageUrl TEXT, description TEXT, blurb TEXT, isMostPopular INT, numCourses INT, courseSlugs TEXT, progress TEXT)`
    4. `Lesson`: `(slug TEXT, chapterSlug TEXT, courseSlug TEXT, versionId INT, name TEXT, description TEXT, imageUrl TEXT, nextLessonSlug TEXT, lessonNumber INT, lessonId INT, isPublished INT, isLocked INT, progress REAL, PK(slug, chapterSlug, courseSlug))`
    5. `PracticeLesson`: `(slug TEXT, lessonSlug TEXT, chapterSlug TEXT, courseSlug TEXT, versionId INT, name TEXT, description TEXT, imageUrl TEXT, nextLessonSlug TEXT, lessonNumber INT, lessonId INT, isPublished INT, isLocked INT, progress REAL, PK(slug, lessonSlug, chapterSlug, courseSlug))`
    6. `CourseCategory`: `(category TEXT PK, index INT, subject TEXT, showOnPaywall INT, courseSlugs TEXT)`
    7. `AnalyticsEvent`: `(messageId TEXT PK, payloadType TEXT, timestamp TEXT, userId TEXT, event TEXT, properties TEXT, osVersion TEXT, locale TEXT, timezone TEXT)`
- **Solvmate relevance**: 
  High value. Solvmate's local state is currently scattered across `@solvmate:*` AsyncStorage keys and Prisma models. Adopting this normalized schema for local caching establishes a clean offline foundation.
- **Implementation complexity**: Medium

---

## 9. Course Versioning & Seamless Progress Migration

- **Category**: Data Model / Interaction Logic
- **Source files**: 
  - `_reference_brilliant/clean_facts/exact_extract/all_web_graphql.json` (`ClaimCourseProgressCopyOffer`, `CopyCourseProgress`, `GetCourseProgressCopyOffer`)
  - `_reference_brilliant/scratch/ssr_payloads/landing.next_data.json` (Course version experiments: `V24` $\rightarrow$ `V25`)
- **What Brilliant does**: 
  When Brilliant updates course curriculum (e.g. updating Pre-Algebra from `V24` to `V25`), they do not break existing student progress. The system detects when a student opens an updated course and offers an atomic "Progress Copy" migration that maps completed lessons to the new edition.
- **Key technical details**:
  - GraphQL API contracts:
    ```graphql
    query GetCourseProgressCopyOffer($destinationCourseSlug: String!) {
      courseProgressCopyOffer(destinationCourseSlug: $destinationCourseSlug) {
        sourceCourseSlug
        sourceCourseTitle
        destinationCourseSlug
        destinationCourseTitle
        lessonCount
      }
    }

    mutation CopyCourseProgress($input: CopyCourseProgressInput!) {
      courseMutation {
        copyCourseProgress(input: $input) {
          newDestinationPercentComplete
          counts { lessonUserStates }
          affectedLessons { lessonSlug versionName }
        }
      }
    }
    ```
- **Solvmate relevance**: 
  Directly matches Solvmate's accepted architectural design in ADR 0004 ("Emergency Lesson Withdrawal") and ADR 0007 ("Preserve Published Lesson Contracts"). Solvmate needs this exact mechanism when teachers publish new editions of curriculum chapters.
- **Implementation complexity**: Medium

---

## 10. Design System, Typography & Semantic Token Architecture

- **Category**: UI Pattern
- **Source files**: 
  - `_reference_brilliant/clean_facts/clean_facts/task1_vms_and_ast.txt` (MOD 320585)
  - `_reference_brilliant/clean_facts/exact_extract/koji__0fr06-mqas8-j__mod_320585.js`
- **What Brilliant does**: 
  Brilliant uses an enterprise-grade Panda CSS token system with strict automatic light/dark mode flipping, semantic color palettes (e.g. `papaya`, `pear`, `mint`, `oat`, `quip`), specialized interactive feedback states, and mathematical typography.
- **Key technical details**:
  - Fonts: `CoFo Brilliant` (primary branding), `CoFo Robert` (body), `CoFo Semi Mono` (code/labels), `KaTeX_Main` (mathematical formulas).
  - Semantic Color Palettes:
    - Base scales (50 to 950): `blue`, `green`, `teal`, `cyan`, `mint`, `yellow`, `orange`, `papaya`, `pear`, `pink`, `purple`, `red`, `gray`.
    - Autoflip tokens: `colors.autoflip.black.*`, `colors.autoflip.white.*` (auto-inverts in dark mode).
    - Educational feedback tokens:
      - `colors.special.lesson.feedback.correct` (`#29CC57`)
      - `colors.special.lesson.feedback.incorrect` (`#FF5D5D`)
      - `colors.special.lesson.feedback.retryable` (`#F7C325`)
      - `colors.special.tutor.bg` (`#383838`)
      - `colors.special.scratchpad.*` (chalkboard drawing tools)
    - Signature gradients: `gradients.iridescentBgLight`, `gradients.iridescentFrame`, `gradients.kojiSendButton`.
- **Solvmate relevance**: 
  High value. Solvmate's `constants/theme.ts` already has Light Mode tokens (`#1E3A8A`, `#0D9488`), but lacks specialized educational tokens for interactive feedback (retryable warning, scratchpad backgrounds, socratic drawer surfaces).
- **Implementation complexity**: Trivial (pure token mapping in `theme.ts`)

---

## 11. Diagnostic Assessment & Adaptive Placement ("Level Check")

- **Category**: Interaction Logic / UI Pattern
- **Source files**: 
  - `_reference_brilliant/clean_facts/exact_extract/all_web_graphql.json` (`ResetLevelCheckState`)
  - `_reference_brilliant/clean_facts/clean_facts/task1_vms_and_ast.txt` (`levelCheckAssessmentIntroRiveHref`, `levelInsertionAcceptanceRiveHref`)
  - `_reference_brilliant/scratch/ssr_payloads/lesson.next_data.json` (`GameboardLevelCheckNode`)
- **What Brilliant does**: 
  When starting a new subject, students can take an upfront diagnostic "Level Check". Based on performance, the system dynamically jumps students past foundational lessons directly to intermediate nodes ("Level Insertion").
- **Key technical details**:
  - Gating node on path: `GameboardLevelCheckNode` with status `NOT_STARTED` | `PASSED` | `NEEDS_RETRY`.
  - State reset mutation: `mutation ResetLevelCheckState($input: ResetLevelCheckStateInput!)`.
  - Visual intro & acceptance screens with animated intro dialogs.
- **Solvmate relevance**: 
  Directly matches Solvmate's Stage 1 Prerequisite Check and diagnostic placement goals for NEET/JEE students entering with prior coaching knowledge.
- **Implementation complexity**: Medium

---

## 12. Bundled Offline Course Search WebView App

- **Category**: Infrastructure / UI Pattern
- **Source files**: 
  - `_reference_brilliant/clean_facts/clean_facts/task3_facts.txt` (`course_search_html.html`, `course-search.bundle.js`)
  - `_reference_brilliant/clean_facts/deep_dump/course_search_app_all.js`
  - `_reference_brilliant/clean_facts/clean_facts/task4_facts.txt` (`pk/b.java`)
- **What Brilliant does**: 
  Instead of building native search screens on both iOS and Android, Brilliant bundles an entire Vue.js single-page application into local Android assets (`file:///android_asset/js/course-search.bundle.js`). The app loads instantly in an offline WebView and handles full-text course search.
- **Key technical details**:
  - Embedded HTML: `<div id="app"></div><script src="file:///android_asset/js/course-search.bundle.js"></script>`.
  - Native bridge interface: Dispatches `tappedCourseSearchCourse` and `tappedCourseSearchQuiz` to the native shell to open native screens.
- **Solvmate relevance**: 
  Zero relevance. Solvmate is built natively with React Native / Expo Router, so an embedded Vue.js search app is redundant and unnecessary.
- **Implementation complexity**: N/A (Do Not Implement)

---

## 13. Content Metering & Freemium Paywall Gating

- **Category**: Infrastructure / API Contract
- **Source files**: 
  - `_reference_brilliant/clean_facts/exact_extract/all_web_graphql.json` (`ContentMeteringParts`, `PaymentParts`, `TrialOfferingParts`)
  - `_reference_brilliant/scratch/ssr_payloads/landing.next_data.json`
- **What Brilliant does**: 
  Brilliant tracks anonymous and free user interactions via a server-side content meter (`quota`, `quotaRemaining`, `quotaResetsAt`). When the daily limit of interactive problems is reached, lessons freeze with a modal upsell to Brilliant Premium.
- **Key technical details**:
  - GraphQL fragment: `ContentMeteringParts { quota, quotaRemaining, quotaResetsAt }`.
  - Paywall trigger: `isMeterLocked: true` or `isPremiumLocked: true` on `GameboardLessonNode`.
- **Solvmate relevance**: 
  Out of scope for V1. Solvmate V1 is an invitation/mentor-activated coaching product without consumer paywalls or billing meters.
- **Implementation complexity**: Requires-Backend (Out of Scope)

---

## 14. Synthesized Sound Effects & Haptic Audio Feedback

- **Category**: UI Pattern / Interaction Logic
- **Source files**: 
  - `_reference_brilliant/clean_facts/exact_extract/all_web_graphql.json` (`UpdateSoundEffects`)
  - `_reference_brilliant/clean_facts/exact_extract/bridge__08_ckwmt4dkvw__mod_485210.js` (`sfx.clipEnded`, `audio.amplitude`)
- **What Brilliant does**: 
  Brilliant provides crisp, satisfying audio cues on user interactions (button taps, choice toggle, correct answer chime, lesson completion fanfare) with a user preference toggle that syncs across web and mobile.
- **Key technical details**:
  - Events: `audio.play`, `audio.amplitude`, `audio.clipEnded`, `sfx.clipEnded`.
  - Settings mutation: `mutation UpdateSoundEffects($enableSoundEffects: Boolean!)`.
- **Solvmate relevance**: 
  Solvmate already has a Web Audio synthesized sound engine in `lib/audio/sound-engine.ts` (click, switch, success, celebration). Connecting it to the lesson runner and path nodes matches Brilliant's audio experience at $0 asset cost.
- **Implementation complexity**: Trivial

---

## Summary

### Total Distinct Features Identified: 14

| # | Feature Name | Category | Solvmate V1 Recommendation |
|---|---|---|---|
| 1 | **Lesson Content AST & Zod Discriminator** | Interaction Logic | **RECOMMENDED (P1)** — Standardize typed slide/check data |
| 2 | **Winding Learning Path (`GameboardV2`)** | UI Pattern / Data | **RECOMMENDED (P1)** — Bind existing S-curve path to this schema |
| 3 | **Two-Way Native-to-WebView Bridge** | Infrastructure | **RECOMMENDED (P1)** — Fix safe area & audio synchronization |
| 4 | **Koji Socratic Tutor Architecture** | Interaction Logic | **RECOMMENDED (P2)** — Adopt 3-stage drawer & voice preference |
| 5 | **Rive Vector Animation Framework** | Animation / Media | **DEFER (P4)** — Too heavy for initial release; use Lucide/Ionicons |
| 6 | **Streak Charges & Calendar Habit Engine** | Interaction Logic | **RECOMMENDED (P2)** — Upgrade student habit dashboard |
| 7 | **Competitive Leagues & Leaderboard** | UI Pattern | **DEFER (P4)** — Out of scope for V1 mentor-activation model |
| 8 | **Room SQLite Offline Mobile Cache** | Data Model | **RECOMMENDED (P2)** — Normalize local storage schemas |
| 9 | **Course Versioning & Progress Copy** | Data Model | **RECOMMENDED (P2)** — Implements ADR 0004 edition upgrades |
| 10 | **Design System & Educational Color Tokens** | UI Pattern | **RECOMMENDED (P1)** — Add feedback & drawer tokens to `theme.ts` |
| 11 | **Diagnostic Level Check Assessment** | Interaction Logic | **RECOMMENDED (P3)** — Stage 1 prerequisite gating |
| 12 | **Bundled Offline Vue.js Search App** | Infrastructure | **REJECT (Out of Scope)** — Redundant in React Native |
| 13 | **Content Metering & Paywall Gating** | Infrastructure | **REJECT (Out of Scope)** — Solvmate is mentor-activated V1 |
| 14 | **Synthesized Audio & Haptic Cues** | UI Pattern | **RECOMMENDED (P1)** — Wire `sound-engine.ts` into lesson runner |

---

### Features with Direct Solvmate Applicability (7 High-Yield Adaptations):
1. **Lesson Content AST (Feature 1):** Adopt Zod schemas for steppable explanations, concept boxes, and check pages.
2. **GameboardV2 Schema (Feature 2):** Connect `SteppingStonePath.tsx` to `GameboardLevel` and `GameboardLessonNode`.
3. **Educational Theme Tokens (Feature 10):** Add feedback colors (`correct`, `incorrect`, `retryable`, `scratchpad`) to `theme.ts`.
4. **Fancy Bridge Protocol (Feature 3):** Two-way safe-area sync and event callbacks for interactive HTML widgets.
5. **Streak Calendar & Charges (Feature 6):** Visual streak calendar with freeze shields.
6. **Course Edition Migration (Feature 9):** Progress copy offer when new chapter editions publish (ADR 0004).
7. **Synthesized Audio Wireup (Feature 14):** Connect existing `sound-engine.ts` into lesson navigation.

---

### Infrastructure-Only / Out of Scope (No Value to Copy):
- **Feature 5 (Rive Binaries):** Missing raw binary assets; requires custom animation design.
- **Feature 7 (Competitive Leagues):** Conflicts with Solvmate's single-student mastery and mentor focus.
- **Feature 12 (Vue.js Search App):** Legacy Android workaround, unneeded in Expo Router.
- **Feature 13 (Paywalls & Content Metering):** Solvmate uses mentor/school activation, not consumer subscriptions.

---

### Recommended Priority Order for Wayfinder Review:

```mermaid
flowchart TD
    P1["Priority 1: Core Learning Foundations<br/>• Feature 1: Lesson Content AST<br/>• Feature 2: GameboardV2 Path Schema<br/>• Feature 10: Educational Theme Tokens<br/>• Feature 14: Audio Engine Wireup"] --> P2["Priority 2: Persistence & Contracts<br/>• Feature 3: Fancy Bridge Protocol<br/>• Feature 6: Streak Calendar & Freezes<br/>• Feature 8: Normalized Local Cache<br/>• Feature 9: Course Edition Migration"]
    P2 --> P3["Priority 3: Intelligent Guidance<br/>• Feature 4: Koji Socratic Tutor Integration<br/>• Feature 11: Diagnostic Level Check Gates"]
```
