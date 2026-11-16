# V1-P1-05 — API route and Vercel deployment framework

## Status

COMPLETE — internal implementation, local verification and real protected Preview smoke passed 2026-11-14. The Owner explicitly approved the service-required initial infrastructure-only Production deployment, followed by Preview verification. Local application credentials remain excluded; real Clerk/native identity verification is separate and Phase 1 remains incomplete.

## Objective

Make the existing identity API routes run through one reusable HTTP boundary and the exported Expo server run through Vercel's Node adapter. Prove the exported server locally and provide a repeatable smoke check for a real preview deployment. Preserve all existing domain authorization and client identity lifecycle behavior.

## Scope

- Extract shared, server-only API context, JSON responses, safe typed HTTP errors and route wrapping from the existing identity HTTP module. Preserve existing identity error codes, JSON DTOs, status codes and imports through compatibility exports where appropriate.
- Generate a fresh request ID on each handled request; return it in `x-request-id` and response bodies built by these routes. Responses are `no-store`. Unexpected errors expose/log only a safe code and generated ID, never request bodies, tokens, exception text or URLs.
- Require JSON object bodies with `application/json`, allowing charset parameters; reject malformed/non-object JSON with 400, bodies over 16 KiB with 413 and unsupported media types with 415. Bound actual streamed bytes as well as declared Content-Length. Authentication stays before body parsing in protected routes; existing domain validation remains authoritative.
- Migrate the three existing identity routes to the shared boundary without moving domain policy into HTTP. Add a public liveness-only `/api/health` response with no configuration values or student data. It must not claim database or Clerk readiness.
- Add the documented Vercel `api/index.ts` entry using `expo-server/adapter/vercel`, include `dist/server/**`, serve static output from `dist/client` and route remaining requests to the server entry. Generate Prisma before server export. Pin the already installed SDK-compatible `expo-server` 58.0.5 as a direct runtime dependency; preserve all other dependency versions.
- Keep web requests same-origin. Validate explicit native API origins; native production requires an HTTPS origin without credentials, path, query or fragment. Development may use an HTTP Expo dev-server origin. Missing/invalid native configuration fails visibly through existing recovery instead of silently resolving a relative production URL.
- Add focused HTTP/origin checks and a read-only smoke command usable against a real preview URL. Verify health, protected API failure behavior, unsupported methods, a dynamic API path and a static client asset/route. A local exported-server run does not substitute for the real preview gate.
- Document preview environment setup, deployment commands, verification and rollback. Do not print secret values, create a new cloud project implicitly, run cloud migrations or bootstrap an Owner. The Owner separately authorized creating `solvmate` and its service-required initial infrastructure-only Production deployment, followed by Preview verification; this does not authorize uploading local credentials or enabling production identity.

## Non-goals

No Lesson Player, Course Path, outbox, reporting, schema/data migration, learning-module cutover, parent accounts, invitations, Sentry/CI/CodeRabbit setup or UI redesign. No additional runtime web framework, wildcard CORS, mock production identity or dependency upgrades. Existing V5 readers/writers remain unchanged.

## Verification Checklist

- [x] Shared HTTP success/error responses preserve identity DTOs, add generated request IDs and no-store headers, and sanitize unexpected failures.
- [x] JSON content type, shape, syntax and actual streamed size are checked; boundary-size and oversized/chunked inputs have meaningful coverage.
- [x] Identity authorization/service/lifecycle checks still pass; route adapters keep authentication and domain ownership intact.
- [x] Web stays same-origin; native development and valid HTTPS production origins work; missing/malformed/insecure production origins fail closed.
- [x] TypeScript, client/server import guard and the existing engine/identity suites pass.
- [x] Expo server export succeeds and the Vercel entry actually serves exported API routes in local smoke verification; client output contains no server credentials or Prisma/Clerk backend imports.
- [x] Deployment docs and a bounded, read-only remote smoke command are present.
- [x] A real identified Vercel preview passes the smoke command; URL and non-sensitive results are recorded below. Hosting protection remains enabled; the authorized CLI path supplies only the hosting bypass, not an application session.

## Sources

- [Expo API Routes — Vercel adapter and deployment](https://docs.expo.dev/router/web/api-routes/#vercel), checked 2026-11-14. Installed SDK 58 includes `expo-server` 58.0.5 and its Vercel adapter.
- [Vercel project configuration](https://vercel.com/docs/project-configuration).

## Verification Record

2026-11-14:

- Added `lib/server/http.ts` with safe errors, generated request IDs, noncached JSON responses and a streamed 16 KiB body limit. Identity errors extend the shared error; `lib/server/identity/http.ts` keeps compatibility exports. Existing route DTOs/domain services and authentication-before-parsing are preserved. Added liveness-only `/api/health`.
- Added pure API-origin validation and retained `lib/clerk-config.ts` as the Expo adapter. Web including SSR is same-origin. Native production requires a bare HTTPS origin; failure reaches existing client recovery. No native-device or real Clerk session test is claimed.
- Added `api/index.ts`, `vercel.json`, SDK-compatible direct `expo-server` 58.0.5 dependency and build/smoke commands. Other dependency versions remain unchanged. Shared HTTP generic error typing avoids a Metro/Babel `declare`-field incompatibility found during export. The local adapter harness accounts for SDK 58 SSR output rather than assuming a static index file.
- `npm test` passed: all 14 existing engine suites, 67 identity checks (12 validation, 6 navigation, 25 lifecycle, 19 service, 5 HTTP), plus 11 shared HTTP and 5 API-origin checks. `npm run typecheck` passed; `npm run check:server-imports` passed across 113 client source files, now also rejecting `expo-server`. `npm run build:web`'s Expo export and the separately executed client scan passed; 42 client text artifacts contained no server-only markers or configured secrets. Whitespace checks passed on touched tracked files.
- `npm run test:deployment:local` passed against the actual Vercel entry: health 200 with matching generated request ID/no-store; anonymous `me`, onboarding and dynamic activation rejected with 503 when unconfigured; unsupported method 405; server-rendered root HTML and client JavaScript asset 200. The harness closes its temporary loopback server. These are local results, not cloud claims.
- The Owner explicitly requested a new Vercel project and completed device sign-in. Created and linked [itsadilkp-3247/solvmate](https://vercel.com/itsadilkp-3247/solvmate) on the Hobby scope using CLI 65.16.0. CLI linking added an ignored local OIDC token; existing local credentials were not displayed or uploaded. Upload dry-run audited 216 source files, excluding `.env*`, local tool state, generated output and documentation.
- Vercel initially rejected Preview with `first_deployment_production`. The Owner then explicitly approved the initial infrastructure-only Production deployment and subsequent Preview. Production deployment `dpl_98KmxjvQGPtHpfMEp1NTp1yLiV58` is READY at [solvmate.vercel.app](https://solvmate.vercel.app) (immutable URL: https://solvmate-k4rq168ld-itsadilkp-3247.vercel.app). Preview `dpl_3kLjBxg9sNqQcxjEFD2KmE4v9GYc` is READY at [the verified Preview](https://solvmate-ezl6zy0hf-itsadilkp-3247.vercel.app). Cloud dependency installation, Prisma generation, Expo export, TypeScript function packaging and the client-output scan succeeded.
- Both deployments retain Vercel Authentication. The anonymous direct health probe encountered a hosting 302 redirect, so verification uses `npm run test:deployment -- <origin> --via-vercel`. This invokes CLI 65.16.0's `vercel curl` without shell interpolation or token output and removes temporary response files. Vercel generated a project Protection Bypass for Automation secret; it remains in project settings, not source or application environment. No Clerk session is supplied by that hosting-only bypass, and access protection was not disabled.
- The complete live smoke command passed against both immutable deployment URLs, including the real Preview gate: health 200 with matching request-ID body/header and `no-store`; anonymous application `me`, onboarding and dynamic activation safely 503 `not_configured`; unsupported method 405; server-rendered root HTML and same-origin static JavaScript 200. No authenticated mutations were performed. The optional protected transport also passed TypeScript, and local default-transport smoke was rerun successfully after its addition.
- Added [deployment instructions](../../docs/deployment/vercel.md) covering Preview environment setup, credential isolation, native origins, protected smoke verification and recovery. No application environment credentials, database migrations, Owner bootstrap, schema changes, student-data writes or legacy learning-authority changes were performed. Sign-in remains unconfigured in these infrastructure deployments; P1-02 real Clerk/native checks and P1-04 visual review are not claimed complete. Phase 1 remains incomplete.
