# V1-P1-02 — Clerk identity, owner bootstrap and activation gate

Status: COMPLETE (internal unit) — 2026-11-10. Second implementation spec in Phase 1 of [the approved direction](../v1-production-architecture-plan.md). Depends on the completed [database foundation](v1-p1-01_database_foundation.md). External Clerk and deployment checks remain pending; Phase 1 is not complete.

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
- [ ] Signing out clears the Clerk session and the principal; session restoration re-fetches the principal rather than trusting cached role/status. The client wiring is implemented and typechecked, but this requires a real Clerk application and cannot be marked passed here.

## External verification pending (not executable in this workspace)

The following Phase 1 gate items require a real Clerk application and a deployed server. They are recorded here so the internal unit is not mistaken for the complete Phase 1 gate:

- Create the Clerk application, enable Google and email/password, set `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_AUTHORIZED_PARTIES`, and register the native callback.
- Run `npm run identity:bootstrap-owner` against the target database with the founder's verified Clerk user ID, then confirm the owner membership and tenant/track exist.
- Sign in on web, iOS and Android; verify deep-link callback, session restoration, sign-out and revoked-session behavior.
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
