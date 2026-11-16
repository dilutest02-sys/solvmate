# Production V1 database foundation

This is the additive PostgreSQL foundation for `v1-p1-01`. Existing Supabase/AsyncStorage application flows have not switched to Prisma. Do not point these migrations at the legacy Supabase database or treat the new schema as a completed authorization/reward implementation.

## Local verification

Use the repository's locked dependencies and a Node version supported by Prisma 7 (Node 22.12+ or a supported newer release). Run:

```sh
npm ci
npm run db:validate
npm run db:generate
npm run typecheck
npm run check:server-imports
npm run test:db
npm test
```

`test:db` starts a real PostgreSQL 18.6 server from the development-only `embedded-postgres` platform package. It creates a fresh cluster in the OS temporary directory, binds only to `127.0.0.1` on an available port, replaces inherited connection URLs, runs migrations twice and verifies constraints. It uses synthetic `fixture_*` identities and no external providers. It stops the cluster and verifies shutdown before removing a successful test's directory. A failed test retains its directory/logs for diagnosis. It does not create a system service, OS user or global database installation. Platforms must have a matching embedded package; Linux tests must run as a non-root user.

Some npm versions require explicit approval for package lifecycle scripts. Review the Prisma engine and embedded PostgreSQL platform scripts before enabling them. Windows uses packaged executables directly; the harness hides process windows and uses `pg_ctl` for controlled shutdown. In this workspace, the sandbox may block `tsx`'s OS user lookup; execute the same test with local process access rather than altering application behavior to work around that restriction.

## Connection configuration

`prisma.config.ts` loads local environment variables quietly. `DIRECT_URL`, when set, is the Prisma migration connection; otherwise it uses `DATABASE_URL`. Validation and type generation do not require a URL or database. Deploying a migration requires one. Never use `EXPO_PUBLIC_` for either variable.

For a reviewed **new dedicated staging database**, supply connection secrets through the environment and run `npm run db:migrate`, then `npm run db:status`. Do not use `db push` as a substitute: it omits the custom SQL invariants. No cloud database is provisioned, altered or seeded by this spec. The next identity spec must bootstrap the tenant/track only after verifying the founder's Clerk identity; test fixtures are not production seed data.

Prisma Client is generated into ignored `lib/server/generated/prisma`. Generate it in CI/build before typechecking server code. Application clients cannot import that directory, Prisma, `pg` or secret-loading modules; `check:server-imports` traverses the application/component import graph, including local transitive dependencies and literal dynamic imports. Arbitrary computed dynamic imports are outside this static check and must not be used to load server code.

## Migration ownership and integrity

- `202611090001_baseline` is generated from the approved schema using Prisma 7.10.1 `migrate diff --from-empty --to-schema ... --script`, wrapped in a transaction and an empty-database guard. It refuses existing application tables; a dedicated preservation test proves a pre-existing sentinel table survives rejection.
- `202611090002_integrity` adds named checks, partial unique indexes, deferrable ordering constraints and triggers. Prisma schema diffs do not represent all these SQL features. Preserve them in later migrations and run the database tests after changes.
- First-award uniqueness is a database backstop. The later completion module must still lock the enrollment, persist the receipt and ledger effects atomically, and return the original receipt on retry.
- Exactly one question-attempt source is required. Later scoped modules must additionally verify that its question is in the pinned lesson/issued queue and that the actor can access its child.
- Used reward policies are frozen at first effort-snapshot use. All four tiers must contain four rarity rows totaling 10,000 basis points, and the card matrix is fixed. No live policy is seeded here; non-Legendary distribution values in tests are fixtures, not product approval.
- Version and evidence rows are append-only. Draft changes create new version rows. Publication workflows, metadata-link freezing, actor authorization, provider budgets and private Blob delivery remain later modules.
- Owner/student membership integrity is checked at transaction commit, allowing an owner user, tenant and owner membership to be created atomically. This does not authenticate an actor or grant permission to mutate memberships.
- Epoch guards reject writes to prior enrollments after reset. A production reset still requires owner verification, audit, backup/scope preview and a transaction; changing `Tenant.activeEpoch` alone is not a supported reset interface.
- Balance sufficiency, perk-use limits, exact-once voucher refunds, focus overlap resolution and debt-lot reconciliation need the planned transaction modules. They are not inferred from row constraints.

Use separate migration and least-privilege application database credentials when routes are introduced. The application role must not own the schema, disable triggers, truncate audit/ledger tables or perform DDL. The current spec does not grant browser/mobile database access or claim that tenant keys alone enforce read authorization.

## Forward rollout and rollback

1. Keep this stage additive: no runtime write switch, no legacy data edits and no dual-write.
2. Verify migrations and import mappings on a dedicated staging database. Snapshot data and record migration checksums before any real import.
3. Switch a module's readers and writers together only in that module's feature spec. Preserve stable IDs through a reviewed import manifest, and reject demo rewards/identities/AI credentials.
4. Before cutover, rollback is code/config rollback: the unused new database can remain intact. No destructive down migration is needed, and no automatic reset/drop command is provided.
5. After real Prisma writes begin, preserve that data and use a forward repair or reviewed restore plan. Never fall back to stale browser state, drop tables, or run `migrate reset` as an automatic recovery step.

The full phase gates and pending product definitions remain in [the production plan](../context/v1-production-architecture-plan.md).
