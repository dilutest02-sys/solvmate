# Expo API preview deployment

P1-05 hosts Expo SDK 58's exported server through `expo-server/adapter/vercel`.
`api/index.ts` loads `dist/server`; Vercel serves `dist/client` assets and rewrites
remaining requests to the server entry. SDK 58 renders pages on the server, so
successful export need not produce `dist/client/index.html`.

## Project and local verification

The Owner authorized creating `solvmate` in the `itsadilkp-3247` Hobby scope on
2026-11-14. [Project dashboard](https://vercel.com/itsadilkp-3247/solvmate).
The local `.vercel/project.json` link is ignored. No Git integration or paid plan
is required by this unit.

```sh
npm ci
npm run typecheck
npm test
npm run check:server-imports
npm run build:web
npm run test:deployment:local
```

The build generates the pinned Prisma client, exports Expo artifacts and scans
client output for server modules and configured secret values without printing
them. It does not migrate a database. The local smoke harness runs the actual
Vercel entry on loopback with static-file precedence, then closes its server.
Local verification does not substitute for a real preview smoke check.

## Account and environment

```sh
npm exec --yes --package=vercel@65.16.0 -- vercel login
npm exec --yes --package=vercel@65.16.0 -- vercel link --project solvmate --scope itsadilkp-3247 --yes
```

The account owner completes device authorization. Linking may write an ignored
`.env.local` OIDC token. Never commit or paste tokens into command arguments.

An infrastructure-only preview can verify routing without identity secrets.
`/api/health` means liveness, not database/Clerk readiness. Missing identity
configuration returns safe 503 `not_configured`; the app shows its existing
configuration/recovery screen. This does not prove working sign-in.

For an identity-enabled preview, configure the **Preview** environment with:

| Variable | Purpose |
| --- | --- |
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | Public build-time key |
| `CLERK_SECRET_KEY` | Matching server-only Clerk key |
| `DATABASE_URL` | Intended dedicated V1 database runtime URL |
| `CLERK_AUTHORIZED_PARTIES` | Exact permitted web/native token-party origins |
| `SOLVMATE_TENANT_ID`, `SOLVMATE_TENANT_NAME` | Existing tenant configuration |

`.vercelignore` excludes local `.env*`, tool state and generated output. Do not
copy unrelated local keys, legacy Supabase database credentials, migration URLs
or Owner bootstrap IDs into preview settings. Migrations and bootstrap remain
separate explicit operations. Redeploy after public build-time values change.
Real sign-in, callbacks and membership behavior retain P1-02's separate gates.

Web API calls always stay same-origin. Native production builds require
`EXPO_PUBLIC_API_ORIGIN`: a bare HTTPS origin without credentials, path, query or
fragment. Rebuild native clients after changing it. Native development may use
the Expo dev-server host. The client resolves these URLs explicitly rather than
depending on automatic Expo Hosting deployment.

## Preview and smoke check

Vercel CLI 65.16.0 refused the first-ever Preview attempt with
`first_deployment_production`. The Owner subsequently approved one initial
infrastructure-only Production deployment. It is ready at
[solvmate.vercel.app](https://solvmate.vercel.app), followed by a ready
[Preview](https://solvmate-ezl6zy0hf-itsadilkp-3247.vercel.app). Neither contains
local identity/database credentials. This exception does not authorize future
Production updates; use Preview for subsequent work unless explicitly approved.

```sh
npm exec --yes --package=vercel@65.16.0 -- vercel deploy --environment preview --scope itsadilkp-3247 --yes
npm run test:deployment -- https://the-returned-preview.vercel.app
```

The smoke command uses bounded anonymous requests to check health, protected
identity routes including dynamic activation, unsupported methods, rendered HTML
and a same-origin client script. Its anonymous POST probes carry no credentials
and must be rejected before any domain mutation. Expected identity status is
401 when configured or 503 when unconfigured; this is not an authenticated test.

Both initial deployments retain Vercel Authentication protection. Anonymous
requests can receive its 302 login redirect rather than an application response.
Keep protection enabled and use the signed-in CLI transport:

```sh
npm run test:deployment -- https://the-returned-preview.vercel.app --via-vercel
```

This invokes pinned `vercel curl` through Node without shell interpolation. The
CLI retrieves or creates the project's hosting-protection automation bypass;
its value is never printed or put in source. Temporary response files are removed
after each check. No Clerk session or student credentials are supplied, so API
probes remain unauthenticated at the application boundary. CLI/curl requests are
bounded and do not follow redirects with the bypass token. A system `curl` and
the cached pinned CLI from the login/link steps are required.

Vercel created one Protection Bypass for Automation secret during verification;
it remains on the project until revoked under Settings → Deployment Protection.
Do not disable Vercel Authentication to run the checks. Record the actual Preview
URL and results in the feature spec. No later production promotion is part of
this unit.

## Recovery

A failed preview leaves previous ready deployments intact. Fix the scoped issue
and deploy another preview. For rollback, use the earlier ready preview URL or
remove the bad preview through the dashboard. Deployment recovery does not reset
data or promote production domains.

Sources: [Expo Vercel adapter](https://docs.expo.dev/router/web/api-routes/#vercel),
[Vercel configuration](https://vercel.com/docs/project-configuration),
[Vercel CLI login](https://vercel.com/docs/cli/login),
[protected requests with Vercel curl](https://vercel.com/docs/cli/curl).
