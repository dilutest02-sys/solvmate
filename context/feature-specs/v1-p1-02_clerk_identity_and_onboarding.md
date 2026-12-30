# V1-P1-02 — Clerk identity, owner bootstrap and activation gate

Status: COMPLETE (internal unit) — 2026-11-10; Mobile-Web external checks verified — 2026-12-30 (native/iOS/VoiceOver deferred per [ADR 0011](../../docs/adr/0011-multi-course-lms-and-interactive-html5-lessons.md)). Second implementation spec in Phase 1 of [the approved direction](../v1-production-architecture-plan.md). Depends on the completed [database foundation](v1-p1-01_database_foundation.md). Staging-connected web checks cover active, awaiting-activation, unonboarded and revoked-session scenarios; the UI Sign out control on `/onboarding` is now implemented (awaiting live re-check).

## Scope

Replace the production identity boundary with Clerk and the Prisma database while keeping the V5 Supabase learning data modules untouched for their later module specs.

This spec delivers:

- Server-side Clerk request verification, verified-email extraction and active-membership resolution.
- A verified founder bootstrap that pins the owner Clerk user ID and creates exactly one tenant, one default track and one `admin_teacher` membership.
- Self-signup provisioning of an `awaiting_activation` student membership in the single tenant. Public signup can never grant a teacher or owner role.
- Scoped onboarding: school level, exactly three hobbies and the biggest study struggle.
- Scoped, audited teacher activation of a student, creating the default enrollment at the tenant epoch.
- A minimal authenticated V1 foundation shell, Clerk sign-in, onboarding and Awaiting Mentor Activation screens.
- The first Expo API routes for `me`, onboarding and activation, with typed responses, request IDs and no secret leakage.
- Server-import guards that keep Clerk backend, Prisma and database credentials out of client bundles.

This spec does **not**:

- Switch the V5 Supabase curriculum, decks, study, teacher or parent data screens to Prisma. Those modules remain on their legacy readers/writers until their own specs; the V1 shell deliberately does not call them.
- Implement teacher invitations, role removal, parent capabilities, lesson authoring, completion, rewards, FSRS, Sentry, CodeRabbit, the general API framework or the Vercel deployment adapter. Those remain in later Phase 1+ specs.
- Seed any real student, reward, AI key or career data. Only the verified founder identity and the single tenant/track are seeded.
- Enable free preview. If preview is added later it must be uncredited and must not bypass activation.
- Change the database schema. The existing schema and integrity migrations already contain the required identity, tenant, student and enrollment models.

`web.output` changes from `single` to `server` because Expo API routes require a server runtime. Vercel adapter, rewrites, native API origin and deployed smoke checks remain explicitly deferred to the API/deployment spec.

## Identity model and invariants

- Clerk proves identity. An active PostgreSQL `Membership` proves authority. A Clerk session alone never grants teacher, owner or student access.
- Every protected request re-resolves the principal from the database. Revoked, disabled or missing memberships fail closed.
- `User.clerkUserId` is the pinned Clerk identity. `User.verifiedEmail` is copied only from a Clerk-verified primary email.
- The owner is the user whose ID equals `Tenant.ownerUserId` **and** who holds an active `admin_teacher` membership. Owner-only actions use this check and are not inferred from an email string at request time.
- The founder email may bootstrap the owner only through the explicit script after Clerk verifies the email and a stable Clerk user ID is supplied. A normal request for the founder email without a bootstrapped membership returns `owner_not_bootstrapped`; it never auto-grants the owner.
- Public self-signup creates a `student` membership plus `Student` row with `status = awaiting_activation`, `tier = regular_mcq`, no enrollment and no learning access. It cannot claim a role.
- A student with `status = awaiting_activation` or `suspended` cannot study protected content. The client route guard and the future protected APIs both enforce this.
- Co-teachers are active `admin_teacher` members who are not the tenant owner. They may activate students. Only the owner may later invite/remove teachers, delete published chapters or execute resets.
- Onboarding is idempotent: it records school level, exactly three unique hobbies and a non-empty study struggle once, sets `Student.onboardingAt`, and leaves activation to a teacher.
- Activation is idempotent: it requires completed onboarding, changes the student to `active`, records `activatedAt`, and creates the default `Enrollment` for `how_to_learn_v1` at `Tenant.activeEpoch` if absent. A second call returns the same active state without duplicating the enrollment.
- Activation and owner bootstrap write an `AuditEvent` with a stable operation key in the same transaction as the state change.
- No server module logs tokens, emails, hobby text, study struggles or database URLs.

## Defaults and environment

- Tenant ID: `SOLVMATE_TENANT_ID` or `solvmate_main`.
- Track ID: `how_to_learn_v1` (the schema default and the only V1 track).
- Tenant name: `SOLVMATE_TENANT_NAME` or `Solvmate`.
- Founder email: `FOUNDER_EMAIL` (operator configuration; bootstrap-only input, never a source constant or authority grant).
- Owner Clerk user ID: `OWNER_CLERK_USER_ID` (required only by the bootstrap command; never accepted from a client request).
- Clerk publishable key: `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` (public).
- Clerk secret key: `CLERK_SECRET_KEY` (server only).
- Authorized parties: `CLERK_AUTHORIZED_PARTIES`, comma-separated, passed to Clerk request verification.
- API origin for native production: `EXPO_PUBLIC_API_ORIGIN` (deployment spec wires the real value).

## Server contracts

### `GET /api/auth/me`

- Requires a Clerk session.
- Resolves the active principal. First-time non-founder users are provisioned as pending students.
- Returns `200 { requestId, principal }` with `principal.kind`, tenant, display identity, owner flag (teachers only), and the student status/tier/onboarding/enrollment projection.
- Returns `401` for an invalid/missing session, `403 owner_not_bootstrapped` for the founder email without bootstrap, `403 forbidden` for revoked/disabled identities, and `503 not_configured` when Clerk or the database is absent.
- Response contains no hobby/struggle text for teachers and no other student's data.

### `POST /api/onboarding`

- Requires a Clerk-authenticated `student` principal.
- Body: `{ schoolLevel: 'grade_10' | 'plus_1' | 'plus_2', hobbies: string[3], biggestStudyStruggle: string }`.
- Validates uniqueness, lengths and exact hobby count. Rejects teacher/owner callers and suspended/archived students.
- Persists onboarding once and returns the refreshed principal. Does not activate the student or create an enrollment.
- Returns `400 validation_failed`, `401`, `403`, or `409` with a typed error body.

### `POST /api/students/[studentId]/activate`

- Requires an active `admin_teacher` principal in the same tenant. Owner and co-teacher are both allowed.
- The path `studentId` is a database student ID, never a Clerk ID. Tenant scope comes from the verified principal.
- Requires completed onboarding and `awaiting_activation` status. Active students return the same state idempotently.
- Creates the default enrollment at the tenant epoch and writes an audit event.
- Returns `200 { requestId, student }` with status, tier, onboarding flag, activation time and enrollment summary.
- Returns `403` for students or revoked teachers, `404` for a student outside the caller's tenant, and `409` for a student who has not onboarded.

Error body: `{ requestId, error: { code, message } }`. Messages are safe for display and contain no internal identifiers beyond the request ID.

## Client routes

- `/(auth)/sign-in`: no role tabs, no silent demo fallback. Web uses Clerk's hosted sign-in component; native opens Clerk Account Portal in a browser authentication session. Sign-up is available from the same screen.
- `/(auth)/sign-up`: web hosted sign-up component; native Account Portal sign-up action.
- `/(v1)/onboarding`: single 15-second screen: school level, exactly three hobbies, biggest study struggle. Submits to the API and moves to Awaiting Mentor Activation.
- `/(v1)/pending-activation`: explicit pending state with refresh and sign-out. No study link, preview or bypass.
- `/(v1)/home`: authenticated foundation shell. Shows identity, owner/co-teacher/student role, tenant, student status/tier and onboarding summary. It intentionally states that Course Studio, Path, Brain Vault, Rank & Prizes and the rest of the learning UI arrive in Phase 2+.
- A missing Clerk publishable key renders a configuration error. Production never falls back to demo identity.
- `__DEV__` persona switching, if retained for local UI work, uses local-only data, never writes to the database and can never create a server session.

## Verification checklist

- [x] `npm run db:validate` and `npm run db:generate` succeed with the pinned Prisma 7.10.1 toolchain.
- [x] `npx tsc --noEmit` passes with zero errors.
- [x] `npm run check:server-imports` passes and now rejects `@clerk/backend` as well as Prisma/pg/dotenv imports from client modules.
- [x] New identity tests cover: three-hobby validation, idempotent onboarding, pending student has no enrollment, student cannot activate, co-teacher can activate, cross-tenant student is not found, revoked membership fails closed, founder email without bootstrap is rejected, owner bootstrap rejects a non-founder email and a different pinned user, and activation creates exactly one default enrollment with an audit event.
- [x] Existing engine test suites still pass.
- [x] Route handlers return typed request IDs and safe errors; no token/email/study text appears in logs or client-visible errors.
- [x] Client bundle contains only `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`; `CLERK_SECRET_KEY`, `DATABASE_URL` and `DIRECT_URL` are absent.
- [x] Onboarding cannot be skipped by navigating directly to the V1 home or a legacy study route; the root guard redirects.
- [x] A pending student cannot reach study routes; the route-gate tests cover every role/status decision, including activation to home. The live post-activation refresh is part of the external Clerk checks below.
- [x] Signing out clears the Clerk session and the principal; session restoration re-fetches the principal rather than trusting cached role/status. Verified on web against the staging Clerk instance on 2026-12-30 for active and awaiting-activation fixtures with the UI Sign out control, and for the unonboarded fixture with programmatic Clerk sign-out (the UI Sign out control on `/onboarding` is now implemented and awaiting live re-check). Native sign-in/sign-out is deferred per [ADR 0011](../../docs/adr/0011-multi-course-lms-and-interactive-html5-lessons.md).

## External verification pending (not executable in this workspace)

The following Phase 1 gate items require a real Clerk application and a deployed server. The 2026-12-30 record below covers the staging-connected web portions; native Android, iOS and VoiceOver verification are explicitly deferred until Mobile Web is complete and proven per [ADR 0011](../../docs/adr/0011-multi-course-lms-and-interactive-html5-lessons.md):

- Create the Clerk application, enable Google and email/password, set `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_AUTHORIZED_PARTIES`, and register the native callback.
- Run `npm run identity:bootstrap-owner` against the target database with the founder's verified Clerk user ID, then confirm the owner membership and tenant/track exist.
- Sign in on web, iOS and Android; verify deep-link callback, session restoration, sign-out and revoked-session behavior. Web checks are recorded below with the cached-JWT revocation limitation; native deep-link callback and iOS/Android signed-in journeys are deferred per ADR 0011.
- Add the Vercel Expo server adapter/rewrites and a deployed preview route, then run the Phase 1 gate against that environment.

## Verification record

Closed 2026-11-10 as an internal Phase 1 unit. Commands were run from the repository root:

| Command | Result |
| --- | --- |
| `npm run db:validate` | `The schema at prisma\schema.prisma is valid` (Prisma 7.10.1). |
| `npm run db:generate` | `Generated Prisma Client (7.10.1)` into `lib/server/generated/prisma`. |
| `npx tsc --noEmit` | Passed with zero errors under `strict: true`. |
| `npm run check:server-imports` | `Client/server import check passed (107 source files).` The guard was also proved to reject a temporary client-side `@clerk/backend` import; the fixture was removed and the guard re-ran successfully. |
| `npm run test:identity` | 41 checks passed: 12 validation, 6 navigation, 18 identity service, 5 HTTP. |
| `npm test` | All 14 existing engine suites passed, followed by the 41 identity checks. |
| `npm run test:db` | 38 database-foundation checks passed (re-verification only; not an identity integration test). |
| `npx expo export --platform web` | Succeeded with `web.output: server`; client output written to `dist/client`. |

Additional evidence:

- Client bundle scan found no `CLERK_SECRET_KEY`, `DATABASE_URL`, `DIRECT_URL` or `@clerk/backend`. The `sk_test` prefix occurrences are Clerk library key-format constants, not configured secrets.
- Identity service tests exercise the authorization/onboarding/activation/bootstrap service through an in-memory repository test double. The Prisma adapter is typechecked but has not been exercised against PostgreSQL for identity flows.
- `npm run identity:bootstrap-owner` was not run against any database; no target database or Clerk secret is configured in this workspace. No deployment was performed.
- The remaining external Clerk and deployment checks are listed above and are not recorded as passed.

### 2026-12-30 staging-connected web and Android verification (partial)

Tested revision `f732f48b3f3c5af3cc1a088e485e926bf59c9159` (branch `phase1-gate`) against the staging Clerk development instance and staging Neon database through the local Expo web server (`http://localhost:8081`) in Chrome `159.0.8154.113`, and through Expo Go `58.0.5` on Android 15 (API 35) `emulator-5554` (Pixel_9_Pro, 1280x2856 at 480 dpi). Web sign-in used freshly minted 900-second one-time Clerk sign-in tokens for isolated synthetic fixtures; no Owner account sign-in token was minted or used, no Owner account was mutated, no real student data was touched and no onboarding was submitted.

**Verified on web**

- **Active student (onboarded, enrolled):** 10/10 checks. Anonymous `/` redirected to `/sign-in`, and anonymous `/api/auth/me` returned `401`. Ticket sign-in created a Clerk session, `/api/auth/me` resolved an active student with enrollment, and the app landed on `/student`. Reload and cold Chrome restart restored the Clerk session and re-fetched `/api/auth/me`. Back to home reached `/home`; Sign out cleared the Clerk user/session and principal; signed-out `/student` returned to `/sign-in`.
- **Awaiting-activation student (onboarded, no enrollment):** 10/10 checks. Sign-in landed on `/pending-activation`; `/api/auth/me` returned `awaiting_activation` with no enrollment. `/student`, `/home` and `/` redirected to `/pending-activation`. Refresh activation status re-fetched the principal and remained pending. Reload restored the session and re-fetched the principal. Sign out cleared the session, and `/pending-activation` then redirected to `/sign-in`.
- **Unonboarded student:** 9/11 initial checks. First sign-in provisioned exactly one synthetic `User`, one `Membership` and one `Student` (`awaiting_activation`, no onboarding fields, zero enrollments) and landed on `/onboarding`. `/student`, `/home`, `/pending-activation` and `/` redirected to `/onboarding`. Reload restored the session and re-fetched the principal; a second sign-in reused the same user and student rows. The two failures were the missing Sign out control on `/onboarding` and the consequent absence of a UI sign-out action. A follow-up passed 3/3 using programmatic `window.Clerk.signOut()`: the session cleared and the app returned to `/sign-in`, reload stayed signed out, and a fresh ticket created a new session while reusing the same provisioned rows without duplication. The onboarding form was not submitted. **Follow-up (Batch 1):** a `Button` (`variant="ghost"`) **Sign out** control is now implemented in `app/(v1)/onboarding.tsx` using `useAuth().signOut` (awaiting live re-check).
- **Revoked Clerk session (active fixture):** Clerk Backend API revoked the session (`200`, status `revoked`). Reload returned to `/sign-in` with Clerk signed out and no protected content; after the original 60-second JWT expiry the revoked session could no longer reach the protected home; `getToken({ skipCache: true })` failed immediately with "Unable to authenticate the request, you need to supply an active session." **Limitation:** server verification is stateless, so a cached JWT issued before revocation could still return `200` from `/api/auth/me` until its 60-second expiry. One immediate Refresh identity run still rendered the protected home; another returned to `/sign-in` immediately.

**Native Android and iOS (deferred per ADR 0011)**

- **Android (blocked at callback; deferred):** Expo Go 58.0.5 bundled and displayed the sign-in screen; tapping **Continue with Clerk** opened the Clerk hosted Account Portal in a Chrome Custom Tab with redirect URL `solvmate:///hosted-auth-callback`. On the Expo Go package no activity handles that scheme (`cmd package resolve-activity --brief -a android.intent.action.VIEW -d 'solvmate:///hosted-auth-callback'` returned `No activity found`), so the callback cannot return to the app. Deferred until Mobile Web is complete and proven.
- **iOS (unavailable on Windows; deferred):** the Windows host has no macOS/Xcode runtime, iOS simulator or device. Deferred until Mobile Web is complete and proven.

**Remaining gaps and limits**

- The `inactive` fixture had no `User` row before testing and its intended semantics (suspended student versus revoked membership) were not specified; no shared-data mutation was approved, so it remains unverified.
- The UI **Sign out** button on `/onboarding` is implemented in Batch 1 and awaits a live staging re-check.
- Onboarding submission and pending-to-active activation were not re-exercised in this run (pending-to-active activation was previously verified on protected staging on 2026-12-03).
- Local gates at `f732f48` passed: `npm run typecheck`, `npm test`, `npm run check:server-imports` (122 source files), `npm run build:web` (client output check: 44 text files) and `npm run test:deployment:local` (local exported-adapter smoke only, not a cloud deployment).
- Native Clerk scenarios and TalkBack/VoiceOver are deferred per [ADR 0011](../../docs/adr/0011-multi-course-lms-and-interactive-html5-lessons.md). Phase 1 **Mobile-Web Gate: PASSED** (see [Progress Tracker](../progress-tracker.md)).
