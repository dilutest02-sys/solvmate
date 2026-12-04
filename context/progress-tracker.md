# SOLVMATE — PROGRESS TRACKER

Current state only. Design interviews, the decision log and every execution log live in
[progress-tracker-archive.md](progress-tracker-archive.md); open it for the reasoning behind a
past choice, never to learn where the project stands.

## Where the project is now

- **Current phase:** Production V1 — Phase 1 foundation (the V5 runtime stays live during additive setup). Phase 1 is **not** complete.
- **In progress:** [P1-06 development testing shell](feature-specs/v1-p1-06_development_testing_shell.md) — IMPLEMENTED, verification IN PROGRESS. Still open: screen-reader passes (TalkBack/VoiceOver), P1-02 native Clerk, P1-04 visual review; the signed-in web journeys were captured on staging on 2026-12-03.
- **Last completed:** [P1-05 API and Vercel framework](feature-specs/v1-p1-05_api_and_vercel_framework.md) (2026-11-14) — shared HTTP boundary, Vercel adapter, validated native origins, local and live smoke.
- **Next:** finish P1-06 verification; then #26 real lab delivery and the scoped specs for identity-enabled deployment, Sentry/CI/CodeRabbit, and a read-only legacy dependency inventory. The Brilliant adaptation resumes in a separate session at its map #1, decision #2 (launch outcome and adaptation boundaries). No Phase 2 runtime cutover until the Phase 1 gate passes.
- **Accepted design:** [Owner, Student and Parent Account Authorization](account-authorization-design.md) (Q1–Q19, 2026-11-15); [Course Path, Lesson Editions and Lesson Player](course-path-and-study-session-design.md) stays in force.
- **Pilot:** Brain Mastery paid course — Milestone 2 access (activation, assignment, student course list) implemented and verified on the hosted web preview (2026-12-03); the interactive hosted phone flow is still pending.
- **Database reachability:** the staging Neon host resolves through public DNS but is refused by the local router resolver (`Query refused`), which surfaces as Prisma `P1001`. Point the adapter at `1.1.1.1` / `8.8.8.8` before concluding the database is down; the Prisma CLI resolves DNS inside its own engine, so migrations deploy through CI rather than this machine.

## Solvmate Owner access and student permissions

[Wayfinder map](https://github.com/dilutest02-sys/solvmate/issues/11). Owner is the `itsadilkp@gmail.com` Clerk account; the founder account is revoked by design and now receives `403 owner_not_bootstrapped`.

| ticket | state | outcome |
| --- | --- | --- |
| #12 Verify the staging Owner identity | CLOSED | staging identity evidence captured |
| #13 Choose authenticated landing routes | CLOSED | Owner → Lab Studio, pending → onboarding/activation; active-student landing superseded by #20 to `/(v1)/student` |
| #14 Define resource approval and revocation | CLOSED | five defaults approved 2026-12-02; schema, guard and nine database checks shipped; migration `202612020001_lab_access` applied to staging 2026-12-02 |
| #15 Choose the staging Owner identity | CLOSED | permanent Owner is the itsadilkp account, one Owner per tenant |
| #16 Implement the audited Owner transfer command | CLOSED | executed 2026-12-02; the preview session returns `kind: teacher`, `isOwner: true`, `tenantId: solvmate_main` |
| #20 Confirm the active-student landing route | CLOSED | active student lands on `/(v1)/student`; `/(v1)/home` stays a secondary dashboard and explicit deep link; pending never sees either; guard tests cover Owner/active/pending |
| #25 Configure the founder email for bootstrap | CLOSED | `FOUNDER_EMAIL` operator config replaces the source constant; bootstrap fails closed when unset; runtime authority still `Tenant.ownerUserId` + live membership |
| #24 Concurrent Owner decisions | CLOSED | conditional pending claim; loser gets 409; revoke is idempotent with one audit per grant cycle; 55 database checks |
| #22 Approval duration ends at end of day IST | CLOSED | calendar days in Asia/Kolkata, today included; every duration ends at 23:59:59.999 IST; exact expiry previewed before approving and shown in IST; 5 unit + 1 database check |
| #23 Denial visibility and re-request cooldown | CLOSED | reason and decision time visible in IST for 30 days; exact retry time replaces generic failure; Owner sees prior denial; 3 database checks |
| #21 Provision lab resources | CLOSED | Owner-only create/archive with audit; archived resources leave the student catalogue and revoke live grants; repeatable seed; 4 database checks and signed-in UI evidence |
| #26 Real lab delivery | OPEN | mailbox/browser provider, credentials and session lifecycle |

Routing: `lib/identity/navigation.ts` sends teachers to `/(v1)/lab-studio`, which carries the Owner decision screen. An active student lands on `/(v1)/student` (the Student area / Lab Studio). `/(v1)/home` remains a secondary dashboard and is preserved when it is an explicit deep link or reached by **Back to home**; it is never the default landing. Root, sign-in completion, reload, onboarding and legacy deep links resolve to `/(v1)/student`. A pending student never sees either surface; they remain on onboarding or pending activation. The post-activation redirect and the guard tests enforce this policy.

Approval durations are calendar days in `Asia/Kolkata`, today included: `1 day` ends at 23:59:59.999 IST today, `7 days` on the seventh day and `31 days` on the thirty-first. Every grant stores that exact instant; the Owner panel previews it before the approve action, and grants and requests render it in IST. No grant is indefinite.

A decision stays visible to the student for 30 days after it is made, with the Owner's note and decision time. The record and audit remain after it leaves the student list. A new request becomes possible 24 hours after the last decision; the student sees the exact retry time and the Owner sees the prior denial when the repeat request arrives.

## Spec ledger

Legacy V1 specs, all COMPLETE (per-spec notes in the archive):

| phase | specs |
| --- | --- |
| 1 Foundation, design system, schema | 01–06 |
| 2 Pure TypeScript core engines | 07–10 |
| 3 Teacher workflows | 11–14 |
| 4 Student learning, quizzes, exam diagnosis | 15–18 |
| 5 Analytics, parent reports, release gate | 19–20 |

## Recent changes

- **2026-12-04 · Active students land in the Student area.** The guard now resolves root, sign-in completion, reload and unknown routes for an active student to `/(v1)/student`; `/(v1)/home` remains a secondary dashboard and explicit deep link, and the post-activation refresh goes to `/(v1)/student`. Pending students still cannot reach either surface. `npm run test:identity` passes 8 navigation checks, including Owner, active, pending and deep-link cases; `npx tsc --noEmit`, `npm test`, `npm run check:server-imports`, `npm run build:web` and `npm run test:deployment:local` pass. Preview `dpl_EPRKqwxpTgk5Ne6gBkKDefaRktf9` replaced the staging alias and the protected smoke passes; the signed-in Owner session resolves `/`, `/home` and `/student` to `/lab-studio`. No migration was needed.
- **2026-12-04 · The Owner provisions lab resources without SQL.** Lab Studio now has a **Lab resources** card: the Owner adds an email resource or browser lab, and archives one after an inline confirmation. Only the current Owner may call either API; labels are trimmed, capped at 120 characters and unique among active resources. Archiving is soft: it refuses while a request is waiting (`409`), hides the resource from the student catalogue, blocks new requests and access, revokes live grants, and keeps requests, grants, labels and audit history readable. Each create and archive writes one `lab.resource.created` / `lab.resource.archived` event. `npm run seed:lab` is the repeatable, non-interactive staging seed; it created **Shared inbox** and **Browser lab** on staging and a second run changed nothing. `npx tsc --noEmit`, `npm test`, `npm run check:server-imports`, `npm run build:web`, `npm run test:db` (62 checks, 4 new) and `npm run test:deployment:local` pass. A signed-in Owner session on the protected preview added **Acceptance check 4 Dec** and archived it; the database shows both audit events for that resource. Preview `dpl_5GDbE5FV9Gdgjj5aj3tJcB8PtSHZ` replaced the staging alias and the protected smoke passes. No migration was needed.
- **2026-12-04 · Denials explain themselves and cooling-down requests show the retry time.** The student request list now includes the Owner's note, decision timestamp and an exact `retryAt` in IST; decided history leaves the list after 30 days while the row and audit remain. The resource row replaces the request button with the exact retry time during the 24-hour cooldown. The Owner's pending queue includes the latest prior denial (within 30 days) for that student/resource. The database suite now has three additional checks for the visible denial, the 24-hour retry, the Owner context and the 30-day window. `npx tsc --noEmit`, `npm test`, `npm run check:server-imports`, `npm run build:web` and `npm run test:db` (58 checks) pass. Preview `dpl_7vw8cVJuweTqV1AWZcMy5Frid78i` replaced the staging alias on 2026-12-04 and the protected smoke passes.
- **2026-12-04 · Approval durations end at 23:59:59.999 Asia/Kolkata.** `endOfDayInKolkata` and `expiryFor` moved to client-safe `lib/lab-studio/expiry.ts`; the default and explicit 1/7/31-day choices now cover calendar days starting today and all end at the last millisecond of the final day in IST instead of now + 24h. The Owner panel previews the exact expiry before approving and renders grants in IST; the Student panel uses the same formatter. Five unit checks pin the EOD boundary, 1/7/31 arithmetic and the midnight reset, and the database suite asserts the committed default. `npx tsc --noEmit`, `npm test`, `npm run check:server-imports`, `npm run build:web` and `npm run test:db` (56 checks) pass. Preview `dpl_2nWyugUQCiYaL3Aevh6Un9QULxPe` replaced the staging alias on 2026-12-04 and the protected smoke passes.
- **2026-12-04 · Owner decisions and revocations are serialized.** `decideLabRequest` claims a pending request with a conditional update before writing the grant or audit, so two concurrent decisions produce one decision and one `409`; a sequential retry replays the committed result. `revokeLabGrant` flips only a non-revoked grant and keys the audit by the grant cycle, so repeated revokes are no-ops and a re-approved grant can be revoked again without duplicate audits. The shared Owner/Student action hook shows a neutral conflict, treats it as a failure and refreshes the queue. `npx tsc --noEmit`, `npm test`, `npm run check:server-imports`, `npm run build:web` and `npm run test:db` (55 checks, including a deterministic concurrent-approval collision) pass. Preview `dpl_Hcit1G24FUCunkcnUC8u2ZjyXcWU` replaced the staging alias on 2026-12-04 and the protected smoke passes.
- **2026-12-04 · Founder email moved to bootstrap configuration.** `FOUNDER_EMAIL` now supplies the operator-only founder email; no personal address remains in `lib/identity/contracts.ts` or the client bundle, and bootstrap fails closed with `503 not_configured` when the variable is unset. Runtime authority still comes from `Tenant.ownerUserId` plus a live membership; owner transfer is unchanged. The unused client-side founder constant, demo seed address and stale support-copied address were removed. Tests cover the unconfigured path; `npx tsc --noEmit`, `npm test`, `npm run check:server-imports` and `npm run build:web` pass. Preview `dpl_G3D9DZfLCghqC97uXKDbm9vv5SGs` replaced the staging alias on 2026-12-04 and the protected smoke passes.
- **2026-12-03 · Signed-in Owner–Student flow verified on protected staging.** Candidate `118948c` (PR #19) deployed as `dpl_28xhgiqPLwkHjHQaHHfG1Ya6QyCy`, alias `solvmate-preview-itsadilkp-3247.vercel.app`. All gates pass (`tsc`, `npm test`, `check:server-imports`, `test:db` with 54 checks, `build:web`, `test:deployment:local`, protected smoke). Owner `/api/auth/me` returns `teacher`/`isOwner`/`solvmate_main`; the pending test student was activated from the queue, landed on `/home` and could open `/student`; a lab resource request moved through the Owner queue, a 1-day grant and a revoke; Owner-only endpoints returned 403 for the student; a second active student saw neither the grant nor any request. The disposable `lab_acceptance_email_1` fixture is archived. Deviations found: the "1 day" approval expires in 24h instead of end of day IST (#22), the denial note is not rendered (#23), and a revoked grant reads "revoked until <date>" in the Owner list.
- **2026-12-02 · Lab Studio screen live.** `/(v1)/lab-studio` renders the access panel: an Owner sees waiting requests with student and resource names, approves for 1, 7 or 31 days, denies with a reason and revokes an active grant; a student sees the catalogue, asks for a resource and follows the outcome. Three validated API routes back it, and the working surface stays a labelled placeholder. `npx tsc --noEmit` and `npm run build:web` pass.
- **2026-12-02 · Lab resource access built.** `LabResource`, `LabAccessRequest` and `LabAccessGrant` plus `lib/server/lab-studio/access.ts` implement the five approved rules (one open request per resource, end-of-day or 1/7/31-day expiry, revoke stops future access, denials visible with a reason, retry after 24 hours). `npm run test:db` reports 54 checks, 9 of them new; the migration is applied to staging (2026-12-02).
- **2026-12-02 · Owner seat moved in staging.** `scripts/identity/transfer-owner.ts` (audited, dry-run by default) moved `Tenant.ownerUserId` to the itsadilkp account, revoked the founder membership, deleted the target's pending student row and wrote one `owner.transferred.v1` audit event. `npm run test:identity` (25 service checks) and `npx tsc --noEmit` pass, and the signed preview session now resolves `teacher` with `isOwner: true`.
- **2026-12-01 · Hosted rollout.** Candidate `3063edb` on the protected preview (`dpl_49JACysPgChm1hGRSFf4QXBqFSnp`); anonymous identity probes return 401.
- **2026-11-29 · Sign-in recovery.** Staging loopback origin added to the Clerk allowlist; the server now separates provider/configuration failures from rejected sessions, and the initial identity read gets one fresh-token retry.

## Operator commands

- `npm run identity:transfer-owner -- --clerk-user-id=user_…` — audited Owner transfer; prints a plan unless `--execute` is passed.
- `npm run identity:owner-status -- --clerk-user-id=user_…` — read-only report of user, tenant ownership, memberships, student rows and ownership audits.

## Architectural decisions

The decision log is in the archive under *Architectural Decisions Log*; newer decisions are recorded as ADRs in [`docs/adr/`](../docs/adr/). Add a line here when a decision changes what the next spec may do.

## What is in the archive

Brain Mastery pilot log, the Brilliant adaptation Wayfinder record, nine design interviews, the Architectural Decisions Log, the V1.5–V5.0 transformation and execution logs, and the Production V1 design and implementation logs.
