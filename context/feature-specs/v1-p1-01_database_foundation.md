# V1-P1-01 — PostgreSQL and Prisma foundation

Status: COMPLETE — 2026-11-10 closeout. Implementation and integration verification completed on 2026-11-09; current-state checks and documentation closeout completed on 2026-11-10. First implementation spec in Phase 1 of [the approved direction](../v1-production-architecture-plan.md).

## Scope

Install the pinned Prisma 7.10.1 CLI/client/PostgreSQL adapter, add Prisma configuration and migration commands, generate server-only database types, and create additive baseline plus integrity migrations for the existing proposed schema. Align the six context documents with the new production scope without erasing historical implementation notes.

This spec does not replace runtime Supabase flows, implement Clerk, create API routes, build screens, import existing student data, provision a cloud database, or deploy. The database is not an application authority until the later scoped modules are connected. No production identity is seeded without verified Clerk identity; this spec uses clearly named fixtures only in a disposable PostgreSQL instance.

## Deliverables

- `prisma.config.ts`; pinned dependencies and lockfile; reproducible validate/generate/migrate/test scripts; ignored generated Prisma types.
- SQL baseline generated from `prisma/schema.prisma`, followed by named integrity constraints, indexes and triggers. Preserve the approved models and role/track design.
- Database guards for numeric ranges, exactly one question-attempt source, replay-zero-XP and unique first award, append-only evidence/receipts/ledgers, pending-operation uniqueness, side-quest integrity, publication assets, frozen reward policies, owner/student membership, and stale-epoch writes.
- A migration integration test that creates its own local PostgreSQL cluster in an OS temporary directory, applies migrations twice, verifies valid fixtures and invalid writes, exercises concurrent first awards, verifies transaction rollback, and closes the cluster. It must never use a developer/production `DATABASE_URL` or erase an existing database.
- A server-import check that rejects client imports of Prisma/server modules; no API secret configuration enters Expo public variables.
- Operator instructions for development, staging and rollback; preserve all legacy readers/writers during this additive stage. Document deferred transaction/domain rules rather than pretending SQL implements completion, reward or authorization modules.

## Verification checklist

- [x] Prisma 7.10.1 validate and generation succeed; generated types live only under ignored `lib/server/generated/prisma`.
- [x] Clean PostgreSQL migrations deploy successfully; a second deployment reports no pending migrations. A separate nonempty-target test confirms existing data survives rejection.
- [x] All 38 database checks pass, including cross-tenant/child keys, concurrent first awards, no replay XP, question source, immutable records, owner membership, asset privacy, reward odds, reset epochs, transaction rollback and generated-client access.
- [x] Database test shuts down its disposable cluster and does not connect to an existing database. No PostgreSQL process remained at closeout.
- [x] Client/server import check passes across 97 source files.
- [x] TypeScript `--noEmit` passes with zero errors; all 14 existing test suites passed after dependency installation.
- [x] Existing application runtime files, Supabase migrations and real data remain unchanged; [database operations guidance](../../prisma/README.md) documents additive rollout and rollback boundaries.
- [x] Context and progress tracker distinguish this completed database spec from the remaining Phase 1 identity, API and deployment work.

## Verification record

On 2026-11-09, Prisma validation/generation, `test:db` (38 checks), `test` (14 suites), TypeScript and the server-import check passed. On 2026-11-10, the resumed session inspected the implementation and reran Prisma validation, TypeScript and the server-import check successfully. No implementation code changed during closeout, so the passing integration and existing-suite results were retained rather than repeated. No cloud database, production seed, deployment or runtime authority switch was performed.

## Explicit later work

Clerk verification/owner bootstrap, scoped route authorization, transaction locks/ledger reconciliation, publication workflows, full probability seed values, debt/FSRS policies, parent DTOs and native runtime integration belong to their later feature specs. The previous-version 2+5 loop is not part of current V1; skill practice follows the Owner-authored Course Path progression.
