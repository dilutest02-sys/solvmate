# Production data authority and legacy cutover plan

2026-11-14 · Owner approved the inventory recommendations and staged approach with “proceed with this.” Planning is recorded here; individual implementation units remain subject to scoped feature specs and verification. Phase 1 is incomplete.

## Accepted outcome

- Production starts with an empty real curriculum and fresh student accounts/history. No prototype curriculum, student progress, mastery, reviews, rewards or career conclusions are imported.
- After the full app is complete, the Owner adds real Lessons one by one. Sign-ups may wait without study obligations, Study Debt or missed-day penalties.
- Activation requires at least 60 minutes of available published Lessons on the Course Path, sufficient for that student's first Daily Study Plan. Drafts, withdrawn editions and inaccessible Lessons do not satisfy availability.
- Activation grants immediate access; required study begins on the Owner-chosen First Required Study Date, defaulting to the following IST day. Earlier participation earns normal completion, evidence and eligible rewards without pre-start missed-day penalties/debt. Minutes belong to the day performed and cannot reduce a future day's target. Completed Lessons remain complete; later plans use suitable next work.
- The Owner may reschedule before required study begins. Later changes are recorded corrections with old/new dates, reason and explicit debt adjustment, preserving completed work and earned rewards. Remove only debt caused by the corrected mistake.
- Split eligible credited time at IST midnight, counting each portion on its own date exactly once. Continue the Lesson and preserve saved answers; midnight is neither a restart nor completion. After validating a late save, credit its eligible activity to the original day and reconcile affected debt/streak once, without also crediting the new day. Work stays pending until confirmation; official completion/rewards require server acceptance.
- Preserve and evaluate usable answers under normal access/evidence rules when claimed timing is unverifiable. Leave uncertain time uncredited, explain why and offer separate Owner debt review. Adjusting debt cannot invent time, mastery or reward eligibility.
- Retain demo roles and important testing aids throughout development. Tests move onto each verified production replacement so obsolete screens can retire without losing test coverage.
- Keep useful product capabilities, components, parsers and evaluators. Retire obsolete multi-course/co-teacher/tier/2+5/six-hour-debt behavior and fabricated official results.
- Production requests use current verified identity and each module's authoritative server state. Failure does not select sample data, local demo authority or invented success. Already accepted temporary-disconnection rules still preserve recoverable work pending server confirmation.

The detailed disposition of P01–P37 and testing aids T01–T10 is in [the approved inventory](prototype-experience-inventory.md). It is a list of capabilities to preserve, replace or retire, not an instruction to delete every referenced source file.

## Work sequence and stop conditions

| Unit | Work and dependencies | Verification / stop condition |
|---|---|---|
| A — Development testing shell | First scoped testing spec. Preserve working demo role access; consolidate persona/environment/scenario indication and links to existing test screens. Keep legacy routes behind their development adapter. Retain existing reset/rollover controls until replacements exist. No learning-authority switch, new Parent backend or database reset. | Owner, Student and Parent demo access remains usable where already supported; clear test-data indicator; real identity/session remains separate; production cannot enter a demo through UI, deep link or persisted demo preference. Current identity/import/build checks pass. |
| B — Current-model fixtures and scenarios | Follow A in separate small specs. Replace sprawling sample catalogs with a compact disposable test course covering all ten approved archetypes, practice and breaks as those capabilities land. Add new/pending/active/revoked states and empty/draft/59-/60-minute paths. Expand signed-in Parent scenarios when that module exists. | Fixtures reset repeatably, are visibly synthetic and never seed real production curriculum or enrollments. Existing accepted Lesson contracts are exercised; fixtures do not introduce a new curriculum policy. |
| C — Phase 1 readiness | Complete identity-enabled deployment, real Clerk/native verification, P1-04 visual review, observability/CI and applicable existing Phase 1 gates under their own specs. Replace the old import-mapping deliverable with read-only legacy dependency/fixture classification and proof that production does not require prototype data. | Phase 1 gates pass with their verification limits recorded. A local demo cannot substitute for real identity/authorization or deployed/native checks. No Phase 2 cutover before this gate. |
| D — Authoring, path and Lesson authority | Phase 2 module specs own production drafts/publication, shared path reads, player, completion and awards. Switch each connected set of readers/writers together. Move Studio preview and test journeys onto the new modules; preserve preview isolation. | Path authoring, student projection and successor lookup agree; no duplicate path authority. Server-confirmed completion/rewards are duplicate-safe. Adversarial old HTML messages cannot self-award. Replaced legacy routes are unreachable in production and removable after tests move. |
| E — Learning, timing, reviews and rewards | Phase 3 module specs replace seeded Brain Vault, workouts, local mastery/FSRS ownership, time/debt and reward state. Preserve verified pure helpers; align with accepted current policy. | Controlled clock covers day changes, breaks, Viva eligibility and debt boundaries. Network retry/two-device cases reject stale or duplicate credit. Real states replace fixed grades, peers, mastery badges and rewards. |
| F — Voice, reports and Parent authority | Phase 4 specs replace simulated provider success, local client AI keys, synthetic official reports and parent child switching. Build the accepted signed-in one-child Parent model and Owner publication. | Genuine provider tests are distinguishable from simulations. Missing/failed evidence cannot become verified mastery or an official career conclusion. Revoked/unpublished/cross-child access fails. |
| G — Release cleanup and launch rehearsal | After the full app's scoped gates pass, remove remaining obsolete runtime routes/dependencies and development entry points from production. Keep the development testing setup and permanent automated/staging tests separately. Verify a fresh production curriculum, waiting sign-ups and the 60-minute activation condition. | Full Owner/Student/Parent staging journeys pass on supported platforms. Production has no demo authorization, starter-data fallback, obsolete role/tier/course controls, fake provider success or locally awarded official outcomes. Blank/insufficient curriculum stays safe. No prototype data is imported. |

Units A/B do not waive C, and their fixtures grow only when the module under test exists. Do not implement all ten test aids or a parallel demo application in the first spec. Each unit may require multiple narrow feature specs; only one spec is active at a time.

## Testing aids assigned to the module that needs them

- A: T01 testing panel and existing demo controls; begin T02 with already implemented identities/states.
- B/D: T03 archetype fixtures, T04 path readiness and T09 isolated draft preview.
- E: T05 controlled clock, T08 sandbox reward/prize scenarios.
- D–F: T06 failure/retry and T07 multiple-device scenarios at the actual service boundaries; T09 report preview when reports exist.
- Every unit: T10 confined test resets and applicable release assertions. Existing automated engine, identity, database, HTTP, import-boundary and deployment checks remain permanent.

Local demo roles prove UI behavior, not server authorization. Use separate real staging identities and disposable staging data to prove Clerk, Owner activation, Parent access, persistence and provider integration. A simulated reward or viva result is never written into real student records.

## Per-module retirement record

Each implementation spec records: inventory IDs addressed; old routes/readers/writers; replacement owner/service; retained UI/helpers/tests; fixture location and reset scope; proof of production isolation; verification results; and remaining old dependencies. Remove old files only after their required imports/tests have moved. Preserve unrelated workspace changes.

Before first real writes, code/config rollback may restore the previous non-student-serving version. After real authoritative writes begin, rollback must preserve those writes and use forward repair or a reviewed restore; stale local state never regains authority. An operational maintenance window is specified when a later rollout actually needs one, not for a nonexistent legacy student import.

## Explicitly outside this plan's execution

No deployment, cloud credential change, migration, data reset or database/file deletion has been performed. Retirement of source/runtime behavior does not imply disposal of legacy databases, assets, local archives or credentials. A later disposal spec must identify exact targets and preservation needs before destructive operations.

Accepted Q7: preserve existing prototype databases/files until the Owner reviews the exact cleanup list. They remain excluded from production authority during that preservation period.

All policy branches discussed through Q13 are settled; final shared-design confirmation is pending. This plan does not declare implementation or any phase gate complete; remaining environment-specific rollout and disposal details belong to later scoped work.
