# V1-P1-06 — Development testing shell

## Status

Implemented. Verification remains in progress. November 15 evidence covers the automated gates, local web interaction, nested lesson-player shell access, storage-failure retry, production-export exclusion and Android emulator demo checks. The [December 3 protected staging evidence](#2026-12-03-protected-staging-web-evidence) covers specific signed-in Owner and Student web journeys. The [December 30 staging-connected web record](v1-p1-02_clerk_identity_and_onboarding.md#2026-12-30-staging-connected-web-and-android-verification-partial) adds active, awaiting-activation, unonboarded and revoked-session web scenarios; native Android, iOS and TalkBack/VoiceOver verification are explicitly deferred per [ADR 0011](../../docs/adr/0011-multi-course-lms-and-interactive-html5-lessons.md). The `/onboarding` UI **Sign out** control is now implemented (awaiting live re-check). Phase 1 **Mobile-Web Gate: PASSED** (native/iOS/VoiceOver deferred per ADR 0011). The inactive fixture and P1-04 visual review remain open.

## Objective

Give the Owner one clearly labelled development panel for entering existing Owner, Student and Parent previews and returning to sign-in. Preserve useful demo testing until the app is complete without building another product experience or changing production learning authority.

Implements Unit A of [the approved cutover plan](../production-authority-and-legacy-cutover-plan.md), primarily T01 and the existing-persona portion of T02. Addresses P01/P30 while retaining the legacy adapter from P27. The remaining inventory recommendations are not part of this spec.

## Existing behavior to preserve

- `lib/auth-context.tsx` already supports development-only Student, teacher/admin and Parent demo profiles, remembered demo selection and profile overrides. `teacher` is the compatibility value for the product's Owner preview; no new role is needed.
- Sign-in exposes Student/Teacher preview buttons. Student and Parent screens contain additional role switches; teacher settings contains existing demo reset controls. Do not remove a useful entry point until the shared panel is reachable from the same journey.
- `app/_layout.tsx` has separate demo and verified-principal routing. Real Clerk users stay on current V1 routes. Identity loading/recovery and failed sign-out must keep blocking protected content.
- Root rendering currently requires a configured Clerk publishable key. This spec retains that prerequisite and must not introduce production fallback when the key is absent.
- Legacy screens may still use local/Supabase adapters and incomplete policies. The testing shell does not certify those screens as production-ready or fully isolated from every legacy integration. Test legacy integrations only against disposable development targets; no real provider call is required by this shell.

## Scope and accepted behavior

### One development panel

1. Provide one shared, accessible modal/panel, mounted in the existing auth-aware app shell rather than a new product tab or a new family of routes. Reuse theme tokens and existing UI primitives. No new packages.
2. In development, make it reachable from sign-in and while a demo persona is active. A demo session always shows a compact “TEST DATA” indicator and an accessible “Testing” control; it must remain reachable in nested legacy screens without disrupting lesson navigation.
3. Show the current mode and selected persona: signed out, Owner preview, Student preview or Parent preview. Describe the selected scenario honestly as the existing legacy sample, not an implemented production lifecycle state.
4. Provide three persona actions labelled Owner, Student and Parent. Reuse the existing demo-selection operation, with pending/disabled/error behavior so repeated taps cannot commit out of order. Product labels must not introduce Admin, co-teacher or VIP as additional roles.
5. Provide “Return to sign-in” using the existing sign-out lifecycle. Do not navigate ahead of a failed/incomplete sign-out. Close or clear the panel's transient state on account/session change.
6. Provide an Owner-preview shortcut to the existing teacher settings/demo-reset screen. Keep its current confirmation and explicitly describe it as a legacy partial progress reset. Do not present it as clearing every fixture, every store or cloud data. Other existing reset/rollover controls remain available where already implemented; do not duplicate them here.
7. Keep the panel a small collection of controls, not a sample-course browser, report dashboard, feature-status board or separate demo application. No controls for unimplemented scenarios are required.

### Identity and environment boundary

1. Both rendering and action execution require development mode. A production client must ignore persisted demo selection and reject demo entry even if an action is called directly. Do not rely only on hiding a button.
2. Do not allow entering a demo while a real Clerk session is signed in or identity/session resolution is incomplete. The user must finish normal sign-out first. The same check belongs at the shared demo-selection operation so existing role buttons cannot bypass it. Keep demo-to-demo switching available.
3. Production deep links continue to use the verified-principal route guard. This spec adds no testing route and no public setting/query parameter that enables demos.
4. Panel actions create no Clerk session, membership, enrollment, server audit event, provider request or database mutation. No real student IDs or tokens are placed in demo storage. Keep production identity generation/order protections intact when adding the development checks.
5. The environment label says “Development preview,” not “Staging connected” or “Production verified.” Show no credentials, secret values, full API origins or provider-key configuration in this panel.
6. The panel must not auto-open, auto-select a persona or replace the sign-in/configuration/recovery screens after a network error. Demo entry remains an explicit development action.

## Allowed implementation surface

- A small client-only development panel/indicator under `components/development/` and a helper under `lib/development/` only if it owns meaningful policy or state.
- `lib/auth-context.tsx` for current-session/demo-entry checks and existing state adaptation; the identity lifecycle only if an identified integration need cannot be handled at that adapter.
- `app/_layout.tsx` for shared panel placement without changing production route destinations.
- `app/(auth)/sign-in.tsx` and existing demo entry points only to expose the shared panel or apply its entry protections. Teacher settings may receive accurate legacy-reset wording if necessary.
- `app/(teacher)/_layout.tsx` only to restore the required existing settings shortcut and valid nested navigator registration while preserving the two visible studio tabs.
- `app/(student)/_layout.tsx` only to keep the existing nested curriculum/player navigable without adding a visible tab, so the required nested preview shell journey can be verified.
- Focused tests, the relevant package test command if needed, and this spec/progress tracker.

Do not pre-create helper files merely to match this list. Prefer the existing auth lifecycle and UI primitives over a second session manager or a second global store.

## Outside this unit

- No fixture catalog rewrite, new Course Path content, ten-archetype fixture course or change to actual curriculum.
- No simulated activation/debt/rewards/time/provider outcomes and no implementation of pending/active/revoked/Parent server scenarios. Those arrive with their owning modules.
- No backend authorization/schema/API changes, Supabase-to-Prisma cutover, cloud target changes, credential setup, deployment or production data import.
- No blanket AsyncStorage clear, database/file deletion, reset-to-clean-slate expansion or merging legacy state into real students.
- No premature removal of legacy layouts/screens, tier columns or old domain data. Their retirement follows later verified replacements.
- No claim that the 60-minute activation gate is implemented by this shell. It remains an accepted requirement for the relevant content/activation spec.

## Verification Checklist

- [x] Development sign-in exposes one shared panel; source/SSR checks and local browser clicks confirm Owner, Student and Parent controls and existing route integration.
- [ ] The test-data indicator/control remains reachable on nested preview screens; modal scrolls at narrow widths and with larger text. Dismissal, focus and button labels work with keyboard/screen-reader interaction where supported.
- [x] Production rendering exposes no new panel/indicator/control; behavioral checks reject direct demo entry/restore without reading or writing storage. Production output has none of the three new panel control labels. Existing principal route guards remain in force.
- [x] Shared entry policy rejects real Clerk sessions, unresolved identity and incomplete sign-out. Existing shortcuts use the same operation; existing identity/recovery tests pass.
- [x] Behavioral checks cover competing profile loads, delayed persisted writes, invalidation, sign-out, account changes and storage-failure retry. Panel operation/session fencing was source-reviewed; local browser fault injection verified the selection-error alert and successful retry without premature navigation.
- [x] New selection controls invoke only the local profile/storage adapter; SSR navigation adapter throws on accidental navigation during render. Source review confirms exit uses the existing lifecycle and settings navigation adds no backend/provider writes. Retained legacy screens are not certified network-free.
- [x] Owner shortcut uses the existing settings route and confirmation; wording explicitly describes a partial reset. Local browser verification opened the settings screen and existing reset confirmation, then cancelled without executing the reset. No new reset operation or automatic data clear was introduced.
- [x] Existing identity/navigation/recovery suites pass; added behavioral coverage for entry policy and asynchronous ordering.
- [x] `npm test`, `npm run check:server-imports`, `npm run typecheck` and `npm run build:web` pass. Production output/control exclusion and SSR branches were inspected in addition to the existing secret scan.
- [ ] Review development UI and production exclusion at available web/native surfaces; record unavailable checks explicitly. Do not substitute local persona previews for real Clerk/native integration verification.
- [x] Protected staging web on December 3 exercised the signed-in Owner and pending-to-active Student journeys recorded below.
- [ ] Gather required native Clerk, TalkBack/VoiceOver and P1-04 visual evidence. Staging-connected web evidence now covers active, awaiting-activation, unonboarded and revoked-session scenarios (see 2026-12-30 record); native Clerk deep-link completion, iOS and TalkBack/VoiceOver are deferred until Mobile Web is complete and proven per [ADR 0011](../../docs/adr/0011-multi-course-lms-and-interactive-html5-lessons.md). The inactive fixture and P1-04 visual review remain open.
- [x] Update this spec and the progress tracker with actual results and limitations. Phase 1 Mobile-Web Gate is recorded as PASSED in the progress tracker (native/iOS/VoiceOver deferred per ADR 0011).
- [x] Native Android emulator (emulator-5554, Pixel_9_Pro Android 35, Expo Go 58.0.5): app bundles/runs; Development preview banner ("Signed out", "Testing") visible at sign-in; Development testing panel opens with HUD "TEST DATA"/"Student preview"; Native font_scale=2.0 scales text without truncation; 320dp width panel (wm size 960x1920@480dpi) scrolls to reveal reset shortcut, "Return to sign-in", "Close"; Parent preview loads; Android Back key (keyevent 4) dismisses modal cleanly.

## Implementation and verification record

2026-11-14:

- Added `components/development/DevelopmentTestingShell.tsx` inside the existing auth-aware root guard. A persistent development bar provides the shared Testing control; active demos show TEST DATA and the selected persona. The scrollable modal offers Owner/Student/Parent, Owner legacy reset settings and lifecycle-owned return to sign-in. It uses existing tokens/UI primitives, a 44-pixel opener/close target, Modal focus handling, initial close-button focus and opener restoration; no new route, tab or dependency.
- Added `lib/development/demo-entry.ts` for entry policy, stale-operation rejection and ordered local role writes/clears. The existing auth adapter rejects real/unresolved Clerk sessions, masks demos synchronously on account change, and prevents delayed selection/restore from reviving after sign-out. Failed local cleanup participates in existing sign-out recovery; Clerk sign-out still starts even when local cleanup fails. Legacy role shortcuts remain usable through the same protected operation.
- Replaced duplicate sign-in preview buttons with shared shell access. Existing settings reset behavior is unchanged; its wording now accurately identifies the partial local scope. No legacy learning-authority switch, fixture rewrite, provider call, schema change, cloud operation or data disposal.
- `npm run test:development`: 22 behavioral checks and six SSR rendering checks pass, using the existing installed build/runtime tooling and isolated adapters. SSR checks render the actual shell for signed-out/three-demo modes, real-identity exclusion and production exclusion, preserving the child application. These are not browser-click or native-device tests.
- `npm test` passes including all prior engine/identity/HTTP suites and the new development checks. `npm run check:server-imports` passes across 115 source files. `npm run typecheck` passes with zero errors. `npm run build:web` exports successfully and its 42-file client-secret scan passes. A separate scan of exported client JavaScript finds none of the new Open development testing, Close development testing or Open legacy demo reset settings labels. Whitespace checks pass on touched tracked runtime files.
- Browser/native limitation: computer-use inventory returned no enabled surfaces and reported the browser access host and native pipe unavailable. No interactive click journey, narrow/wide screenshot, large-text layout, keyboard/screen-reader interaction or native run is claimed. Source layout review and SSR passed. Keep this unit's interactive checklist items pending until a working browser/device is available; Phase 1 is not complete.

## Implementation handoff

The dated follow-ups record what was known in each environment at the time. Use the current status and checklist above for open work.

### 2026-11-15 local browser follow-up

- Reproduced signed-out `/study` ending at `/(v1)` with an Unmatched Route page. Expo Router's default protected-route fallback selected a pathless group. Added an explicit `Stack.Protected.redirectTo` using the existing principal route policy; no legacy screen, service, credential or data authority was changed.
- In an isolated local browser context on port 8091, `/study`, `/(student)/study`, `/(teacher)/settings` and `/(parent)` each reach `/sign-in`, with no Unmatched Route or TEST DATA in the settled page. These checks do not instrument transient mounts or module-import effects.
- Clicked Student, Owner and Parent preview entries, waited for navigation, confirmed the selected preview and TEST DATA indicator, and returned each to sign-in. Observed destinations were `/study`, `/curriculum` and `/` respectively. Existing legacy layout warnings remain outside this patch.
- Earlier partial browser review confirmed panel fit at 320x640, initial Close focus and focus restoration on dismissal. This is not full large-text, keyboard, screen-reader, nested-player or native verification. Real Clerk account states and production browser exclusion remain unverified interactively.
- `npm run test:identity` passes, including eight navigation checks and a matrix covering all three blocked legacy groups across seven principal states. `npm run test:development` passes (22 behavioral and six SSR checks); `npm run typecheck` passes after narrowing the route policy's return type to its existing literal destinations. Full tests and production build passed before this follow-up patch, not as fresh proof of this patch.

### 2026-11-15 extended local verification

- On port 8092, verified keyboard opening with Enter, initial Close focus, Escape dismissal, opener focus restoration and a Tab cycle contained within the panel. At 320x640 there was no horizontal document overflow and controls were 44 pixels high. At 320x360 the panel scrolled to its Close control (334-pixel viewport, 400-pixel content). These are browser checks, not actual screen-reader or OS large-text verification; changing the root CSS font size did not meaningfully scale React Native Web's pixel-sized text.
- Student preview retained the shared indicator/control on `/study`, `/curriculum`, `/topics`, `/profile` and `/study/session` after hydration. Attempts to open `/curriculum/lesson-unit?stage=concept&unit=1` and `/curriculum/evidence-drill` redirected to `/study`; `/concept/c1` redirected to `/study?id=c1`. These redirects do not prove nested lesson-player coverage.
- Reproduced the Owner shortcut reaching `/curriculum` instead of settings. In installed Expo Router 58.0.23, Tabs converts `href: null` to `hidden: true`, with redirect behavior. Replaced that option for settings/decks with null-rendering tab buttons, retaining route reachability without adding visible tabs. Corrected child names to the existing `students` and `decks` nested layouts rather than nonexistent leaf registrations. Layout-child warnings disappeared. Added executable layout-configuration checks for registered names and the two hidden-button routes; these are not router integration tests.
- In a fresh isolated context, Preview Owner reached `/students`; the shared shortcut reached `/settings`. Screenshot review confirmed visible Teacher Settings and the two existing studio tabs. Opened the existing partial-reset confirmation and cancelled; no reset was executed. The curriculum tab reached the Owner curriculum screen. Bare `/curriculum` cold navigation in an existing Owner context still passed through `/study` to `/students`; the shared teacher/student URL remains a legacy routing limitation, not a verified deep-link journey.
- Retained tab content also appeared in the accessibility snapshot behind the visible settings screen. Full screen-reader behavior remains unverified. Browser logs included Clerk protection-probe DNS failures and a legacy Supabase roster request returning 400 for the demo teacher ID. No legacy network-isolation claim is made, and this unit did not alter provider configuration or legacy services.
- Fresh post-fix gates passed: `npm test` (including 22 development behavioral checks, six SSR checks and the new teacher-layout checks), `npm run typecheck`, `npm run check:server-imports` (115 files), and `npm run build:web` with its 42-file client-secret scan. Exported client JavaScript contained none of the three new panel control labels.
- Served the fresh production export locally with `npx expo serve --port 8093`. In an isolated browser context with `@solvmate:demo_role` set to `teacher`, `/sign-in`, `/study`, `/(teacher)/settings` and `/(parent)` all settled at `/sign-in`, rendered Clerk's email input and exposed no shared testing opener, TEST DATA or Unmatched Route. This verifies the local production bundle, not a deployed identity-enabled environment; Clerk still used the configured development instance.
- Outstanding: actual native/device runs, OS large-text and screen-reader review, genuine nested lesson-player coverage, interactive failure presentation and real signed-in Clerk account-state journeys. Local previews and automated identity adapters do not replace those checks. P1-06 verification and Phase 1 remain incomplete. No deployment, database migration, production authority switch or prototype-data cleanup occurred.

### 2026-11-15 nested-player and failure follow-up

- Reproduced the actual Student Path journey, rather than relying only on deep links: selecting Newton's 2nd Law and Start Lesson navigated to `/curriculum/lesson-unit?unitId=node-b2-subnotes&unitTitle=...&nodeType=interactive_html_note`, then immediately returned to `/study`. History instrumentation captured both replacements and no lesson iframe remained. The Student Tabs `curriculum` declaration also used `href: null`, the same installed-router redirect behavior found in teacher settings.
- Changed only the Student curriculum tab option to `tabBarButton: () => null`. The three visible Student tabs remain unchanged; no lesson content, completion/evidence/reward handling, other hidden routes or services were modified. Extended the executable layout configuration test to prevent restoring a redirecting/hidden curriculum route.
- Repeated Path, Newton lesson, Start Lesson after the correction: the nested URL settled with the actual legacy lesson iframe and AI Tutor header. TEST DATA and the shared Testing control remained available. Opened the shared panel, checked the three personas/return/close controls, dismissed with Escape and confirmed opener focus restoration, unchanged URL and unchanged iframe source. This proves shell reachability/dismissal in the legacy player, not lesson completion, production player contracts, full progress preservation or provider integration.
- Diagnosed the separate Owner URL ambiguity: in the same Owner context, `/(teacher)/curriculum` loaded the Owner curriculum, while bare `/curriculum` loaded the competing Student route and eventually reached `/students`. Both role groups define a curriculum URL and the root demo guard rejects the wrong group. No broad route renaming or role-aware deep-link rewrite was introduced in this shell patch; the explicit Owner tab/group-qualified journey remains available.
- In a fresh isolated browser context, temporarily made only `Storage.prototype.setItem` for `@solvmate:demo_role` throw. Selecting Student kept `/sign-in`, left the panel open, exposed the existing alert and re-enabled retry without TEST DATA. Restoring the browser storage method and retrying entered `/study`, showed TEST DATA and closed the panel. The injected fault was removed; no application implementation was changed for this test.
- Fresh post-correction `npm test`, `npm run typecheck`, `npm run check:server-imports` (115 files) and `npm run build:web` passed, including the 42-file client-secret scan. Served that fresh export on port 8093; both bare and group-qualified nested lesson URLs settled at `/sign-in` with Clerk's email input and no player, Testing opener or TEST DATA despite a persisted Student demo selection.
- Remaining required review: actual native/device, OS large-text, screen-reader and real signed-in Clerk account-state journeys. Earlier pending nested-player shell access and selection-error presentation now have browser evidence. Other legacy hidden-route behavior and the Owner bare-URL ambiguity are not certified fixed. P1-06 verification and Phase 1 remain incomplete; no deployment, migration, data cleanup or authority cutover occurred.

### 2026-11-15 native Android verification

- Ran on `emulator-5554` (Pixel_9_Pro, Android 35) with Expo Go 58.0.5. App bundles and launches; Development preview banner ("Signed out", "Testing") visible at sign-in. Opened the shared testing panel; Preview Student reached native `/study` with HUD and "TEST DATA" / "Student preview". Tested `font_scale=2.0` via `settings put global font_scale 2.0`: text scaled cleanly without truncating the opener. Tested 320dp width (`wm size 960x1920` at 480dpi): ScrollView scrolled to reveal the legacy reset settings shortcut, "Return to sign-in" and "Close". Preview Parent loaded from the panel. Pressed Android Back (`adb -s emulator-5554 shell input keyevent 4`): modal dismissed cleanly. Restored `font_scale=1.0` and screen size (`wm size reset`).
- Temporary verification artifacts (`p106-large-text.png`, `p106-ui.xml`) were deleted. The Expo dev server on port 8081 was stopped.
- Clerk Backend API was used to create four isolated test accounts (`active`, `pending`, `inactive`, `unonboarded` test identities with `solvmate_test_kind` metadata); all remain unverified through real sign-in flows.
- Still unverified: OS screen-reader (TalkBack/VoiceOver) accessibility tree review, real signed-in Clerk account-state journeys (active/pending/inactive/unonboarded, session recovery). Native verification does not substitute for those checks. P1-06 verification and Phase 1 remain incomplete.

### 2026-11-16 clerk account-state blocker

- Clerk Backend API responded 200; four test users created and persisted via API.
- Full real sign-in journey verification blocked at database layer: `npx prisma migrate status` failed P1001, cannot reach Neon PostgreSQL at `ep-red-pond-aoyp8hu1-...:5432` from this execution environment. Real Clerk account-state journeys therefore cannot be exercised against live app identity/database state here.

### 2026-12-03 protected staging web evidence

The signed-in acceptance run used candidate `118948c` on Vercel deployment `dpl_28xhgiqPLwkHjHQaHHfG1Ya6QyCy` at the protected staging alias `solvmate-preview-itsadilkp-3247.vercel.app`.

- **Owner web.** `/api/auth/me` returned an authorized Owner and the root reached Lab Studio. The Owner activated a pending Student and later approved and revoked a lab grant.
- **Student web.** Before activation, `/home` and `/student` both redirected to `/pending-activation`. On the tested revision, the activated Student landed on `/home` from the root and could reach `/student`. The Student requested lab access and saw the approved grant. Student calls to Owner-only endpoints returned 403 and a second active Student saw neither the grant nor the request.
- **Evidence and limits.** The [signed-in acceptance record](https://github.com/dilutest02-sys/solvmate/pull/19#issuecomment-7369594927) lists the observed outcomes and the follow-ups, including the landing route on that revision. The run supports those web scenarios. The native Clerk account-state flows, TalkBack and VoiceOver, P1-04 visual review, and account states or recovery scenarios outside this record still require evidence.

### 2026-12-30 staging-connected local web follow-up

At revision `f732f48b3f3c5af3cc1a088e485e926bf59c9159` (branch `phase1-gate`), the local Expo web app on `http://localhost:8081` connected to the staging Clerk development instance and staging Neon database, exercised with isolated synthetic fixtures and one-time sign-in tokens in Chrome `159.0.8154.113`:

- **Active student (onboarded/enrolled): 10/10 checks.** Sign-in landed on `/student`; reload and cold Chrome restart restored the Clerk session and re-fetched `/api/auth/me`; Back to home reached `/home`; Sign out cleared Clerk and the principal; signed-out `/student` returned to `/sign-in`; anonymous `/api/auth/me` returned `401`.
- **Awaiting-activation student: 10/10 checks.** Sign-in landed on `/pending-activation`; `/student`, `/home` and `/` redirected there; refresh and reload re-fetched the principal and stayed pending; Sign out cleared the session.
- **Unonboarded student: 9/11 initial checks.** First sign-in provisioned exactly one synthetic User, Membership and Student (`awaiting_activation`, no onboarding, no enrollment) and landed on `/onboarding`; all protected and pending routes redirected there; reload re-fetched the principal; second ticket reused the same rows. The two failures were the absent Sign out control on `/onboarding` and the resulting missing UI sign-out. A programmatic `window.Clerk.signOut()` follow-up passed 3/3 (cleared session, returned to `/sign-in`, reload stayed signed out, fresh ticket reused the same provisioned rows). Onboarding submission was not exercised. **Follow-up (Batch 1):** the UI **Sign out** control is now implemented in `app/(v1)/onboarding.tsx` using `useAuth().signOut` (awaiting live re-check).
- **Revoked session (active fixture).** Backend API revocation succeeded; reload returned to `/sign-in`, and after the 60-second JWT expiry the revoked session could not reach protected content. A cached pre-revocation JWT could still be accepted by stateless `/api/auth/me` until expiry (one immediate refresh showed home, another returned to `/sign-in`).
- **Native Android & iOS (deferred per ADR 0011).** Expo Go `58.0.5` on `emulator-5554` (Pixel_9_Pro, Android 15/API 35, 1280x2856 at 480 dpi) bundled the app and opened the Clerk hosted Account Portal in a Chrome Custom Tab from **Continue with Clerk**. The redirect URL is `solvmate:///hosted-auth-callback`, which has no registered handler in Expo Go; **iOS** is unavailable on this Windows host. Both and TalkBack/VoiceOver are deferred until Mobile Web is complete and proven per [ADR 0011](../../docs/adr/0011-multi-course-lms-and-interactive-html5-lessons.md).
- **Other limits and gates.** The `inactive` fixture remained unverified; no Owner token/session was used and no onboarding mutation was performed. Local gates passed at `f732f48`: `npm run typecheck`, `npm test`, `npm run check:server-imports` (122 files), `npm run build:web` (44-file client output check) and `npm run test:deployment:local` (local adapter only). Full scenario detail is in the [P1-02 evidence record](v1-p1-02_clerk_identity_and_onboarding.md#2026-12-30-staging-connected-web-and-android-verification-partial).

### Follow-up handoff

For follow-up work, start with [AGENTS.md](../../AGENTS.md) and follow the [task-based reading requirements](../ai-workflow-rules.md#reading-by-task), including this full spec when it governs the task. Keep follow-up within this unit's scope and record each remaining required check here before closing the unit.
