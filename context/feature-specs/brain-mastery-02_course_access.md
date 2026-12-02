# Brain Mastery milestone 2 · Paid-course access

## Behavior

- A verified, active student can sign in and see zero, one, or multiple assigned courses. A pending or inactive account cannot open pilot content.
- The owner verifies the external payment and explicitly assigns the chosen course to the chosen student. An assignment has no scheduled expiry. Activation grants no Brain Mastery access.
- A student outside the grant cannot discover Brain Mastery or use a shared lesson or diagram link. Loading content and submitting progress must both use the same server-side course access check.

## Implementation order

1. Qualify the existing identity foundation on a test deployment. Use a reachable, dedicated PostgreSQL test target with the expected migrations and real Clerk test sign-ins. Keep the production target outside this verification.
2. Add a server-side pilot assignment record keyed by tenant, student, and track, independent of the existing active-epoch enrollment lookup. Use explicit track IDs. Preserve existing enrollment rows and the current identity response during rollout. Create any pilot progress enrollment only from an explicit assignment, never by interpreting a legacy enrollment as a paid grant.
3. Add the owner assignment endpoint and the authorized student course-list endpoint from the approved plan. Derive actor and tenant from verified identity. Validate the target student and track in that tenant. Write the assignment and its audit record in one transaction. Repeated requests must return the same assignment.
4. Provide a shared server check for pilot course access. The Studio and Player milestones must use it before serving published lesson bytes, protected assets, or accepting progress. Until those routes exist, verify the shared check in server tests. Test the real URLs once the routes exist.

## Compatibility and rollback

The assignment data is additive. Retain legacy activation and enrollment behavior for its existing consumers during rollout. Remove the pilot entry points to roll back application behavior while preserving grants and their audit records. Do not backfill a grant from any legacy record.

## Verification checklist

- [ ] A test deployment connects to the dedicated database and real owner and student accounts can sign in.
- [x] The course-list service returns an empty list for an active student with no assignments.
- [x] An owner can assign distinct courses to two students and add a second course to the same student.
- [x] Repeated and concurrent assignment requests produce one grant and one audit event.
- [x] Non-owners, wrong-tenant targets, inactive students, and legacy enrollments without a pilot grant cannot obtain pilot access.
- [x] Existing identity and activation tests pass. Run TypeScript and the server import checks.
- [ ] Demonstrate the assignment and course-list flow on a phone. Verify lesson and diagram links and progress submissions when the corresponding application routes are implemented.

## Qualification result

On 2026-11-29 the isolated Neon project `solvmate-staging` passed the baseline and integrity migrations. The branch name `production` is Neon's default inside this separate staging project. Windows still failed to resolve the direct database URL for the Prisma CLI. The [staging GitHub Actions run](https://github.com/dilutest02-sys/solvmate/actions/runs/46255080744) applied the additive assignment migration and verified schema status from `staging-brain-mastery-m2`.

Owner and student Clerk sign-ins succeeded using the staging-connected local app. Anonymous requests to the exported course list and assignment endpoints returned 401. The web build, client artifact scan, TypeScript, server import guard, identity tests and all 43 disposable PostgreSQL checks passed.

The application services were also verified against isolated staging using two existing Clerk accounts labeled as test fixtures. Both were activated, an empty course list was confirmed before assignment, and only the assigned fixture could see or access Brain Mastery. Three concurrent assignments returned the same result and produced one audit event. The other onboarded account was left awaiting activation. A protected hosted Preview and the interactive phone assignment flow remain open.

For this milestone the Owner home provides an activation action through the existing identity endpoint. Its separate course selector accepts non-archived tracks in the same tenant, using explicit track IDs. The Student home lists only assigned tracks. Course creation and publishing remain in the Studio milestone.

## Hosted Preview qualification (2026-12-01)

Candidate `3063edb` (base `origin/main` `432e463` plus the Clerk origin/token-recovery fixes, the pilot assignment schema and its runtime) was deployed to Preview `dpl_FgAwHTp7LPEGjRvGKbUWFEQKydup` at https://solvmate-preview-itsadilkp-3247.vercel.app.

The first signed-in request failed with `500 internal_error`, shown to the user as "Could not verify your access". Runtime logs paired the failure with the `pg` driver and the staging database rejected the stored password (`28P01`), on both the pooled and direct endpoints. The staging role password had been rotated after the 2026-11-29 run, and the Preview's `DATABASE_URL` secret was 15 days old. The credential was refreshed, the secret updated, and the candidate redeployed as `dpl_49JACysPgChm1hGRSFf4QXBqFSnp` with the alias re-pointed and the protected smoke re-run green. Prisma reads through the new credential now return the Solvmate tenant, one owner `admin_teacher` membership, three students and the one pilot assignment. A real student signed in on that Preview and received the awaiting-activation screen with their saved onboarding, which exercises Clerk sign-in, the hosted `/api/auth/me` read and the database together; activation is an Owner-only action and had not been performed when the record was written. Vercel Authentication stayed enabled: a clean browser session and every non-bypass request receive a 302 to the Vercel sign-in wall. The protected CLI transport returned health 200 with a request ID and `no-store`, 401 `unauthenticated` from `/api/auth/me`, `/api/onboarding`, `/api/students/[studentId]/activate` and the new `/api/pilot/courses`, 405 for an unsupported method, plus the exported HTML and a static client chunk. The client bundle embeds the staging test publishable key (`full-gorilla-7610.clerk.accounts.dev`, `pk_test_`) and no server secret or database URL.

Local checks against the same revision passed: `npm ci`, `npm run build:web` (including the client artifact scan), `npm run test` (60 identity checks among 14 suites), `npm run check:server-imports` (117 files), `npm run typecheck`, `npm run test:deployment:local` (503 without identity configuration) and all 43 disposable PostgreSQL checks, now including the four pilot access checks. `npm run typecheck` needs the gitignored generated route types in `.expo/types/router.d.ts`; without them `app/_layout.tsx` fails on `useSegments()` typing, which is a build-artifact prerequisite rather than a source defect.

The checklist item for a test deployment with real owner and student sign-in stays open. Interactive Clerk sign-in on the hosted Preview was not completed: the wider internet address redirects to Vercel Authentication, so the Owner must authenticate the Vercel session in a browser before any Clerk sign-in can start. Staging migration evidence is the 2026-11-29 guarded run; the current schema could not be re-read from this Windows host because the Neon host does not resolve here, and the only guarded workflow path dispatches from `main`, whose revision predates the pilot migration.
