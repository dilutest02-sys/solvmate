# SOLVMATE — PROGRESS TRACKER

Current state only. Design interviews, the decision log and every execution log live in
[progress-tracker-archive.md](progress-tracker-archive.md); open it for the reasoning behind a
past choice, never to learn where the project stands.

## Where the project is now

- **Current phase:** Production V1 — Phase 1 foundation (the V5 runtime stays live during additive setup). Phase 1 is **not** complete.
- **In progress:** [P1-06 development testing shell](feature-specs/v1-p1-06_development_testing_shell.md) — IMPLEMENTED, verification IN PROGRESS. Still open: screen-reader passes (TalkBack/VoiceOver), real signed-in Clerk journeys, P1-02 real Clerk/native, P1-04 visual review.
- **Last completed:** [P1-05 API and Vercel framework](feature-specs/v1-p1-05_api_and_vercel_framework.md) (2026-11-14) — shared HTTP boundary, Vercel adapter, validated native origins, local and live smoke.
- **Next:** finish P1-06 verification, then scoped specs for identity-enabled deployment, Sentry/CI/CodeRabbit, and a read-only legacy dependency inventory. No Phase 2 runtime cutover until the Phase 1 gate passes.
- **Accepted design:** [Owner, Student and Parent Account Authorization](account-authorization-design.md) (Q1–Q19, 2026-11-15); [Course Path, Lesson Editions and Lesson Player](course-path-and-study-session-design.md) stays in force.
- **Pilot:** Brain Mastery paid course — Milestone 2 access (activation, assignment, student course list) implemented; the interactive hosted phone flow is still pending.
- **Database reachability:** the staging Neon host resolves through public DNS but is refused by the local router resolver (`Query refused`), which surfaces as Prisma `P1001`. Point the adapter at `1.1.1.1` / `8.8.8.8` before concluding the database is down; the Prisma CLI resolves DNS inside its own engine, so migrations deploy through CI rather than this machine.

## Solvmate Owner access and student permissions

[Wayfinder map](https://github.com/dilutest02-sys/solvmate/issues/11). Owner is the `itsadilkp@gmail.com` Clerk account; the founder account is revoked by design and now receives `403 owner_not_bootstrapped`.

| ticket | state | outcome |
| --- | --- | --- |
| #12 Verify the staging Owner identity | CLOSED | staging identity evidence captured |
| #13 Choose authenticated landing routes | CLOSED | Owner → Lab Studio, active student → home with an explicit Lab Studio tab at `/(v1)/student` (built 2026-12-02), pending → onboarding/activation |
| #14 Define resource approval and revocation | CLOSED | five defaults approved 2026-12-02; schema, guard and nine database checks shipped; the migration deploys with the next release |
| #15 Choose the staging Owner identity | CLOSED | permanent Owner is the itsadilkp account, one Owner per tenant |
| #16 Implement the audited Owner transfer command | CLOSED | executed 2026-12-02; the preview session returns `kind: teacher`, `isOwner: true`, `tenantId: solvmate_main` |

Routing built from #13 so far: `lib/identity/navigation.ts` sends teachers to `/(v1)/lab-studio`, which carries the Owner decision screen. Active students land on `/(v1)/home` (pilot courses and profile) and reach `/(v1)/student` from a dedicated card; the gate allows both routes for active students and still blocks every other leaf.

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

- **2026-12-02 · Lab Studio screen live.** `/(v1)/lab-studio` renders the access panel: an Owner sees waiting requests with student and resource names, approves for 1, 7 or 31 days, denies with a reason and revokes an active grant; a student sees the catalogue, asks for a resource and follows the outcome. Three validated API routes back it, and the working surface stays a labelled placeholder. `npx tsc --noEmit` and `npm run build:web` pass.
- **2026-12-02 · Lab resource access built.** `LabResource`, `LabAccessRequest` and `LabAccessGrant` plus `lib/server/lab-studio/access.ts` implement the five approved rules (one open request per resource, end-of-day or 1/7/31-day expiry, revoke stops future access, denials visible with a reason, retry after 24 hours). `npm run test:db` reports 54 checks, 9 of them new; the migration has not reached staging yet.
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
