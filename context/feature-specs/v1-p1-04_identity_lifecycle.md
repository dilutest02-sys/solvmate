# V1-P1-04 — Identity lifecycle and recovery

## Status

COMPLETE (internal implementation and automated verification)

## Objective

Deepen the client identity module so initial loading, refresh, onboarding results and sign-out share request ordering and recovery behavior. User approved this focused spec after the architecture review on 2026-11-14.

## Scope and accepted behavior

- A pure TypeScript lifecycle owns current-session identity and rejects results from superseded requests, account/session changes, demo transitions, unmount and sign-out.
- Initial checks and explicit refresh conceal protected content until current access is verified. Connection/server failures show a blocking recovery screen, distinct from signed-out, with manual Retry and Sign out. No automatic retry or polling.
- Bound token lookup, response reading and sign-out to 15 seconds per operation. Abort supported network work on cancellation or timeout; late results cannot commit.
- Sign-out immediately conceals identity before any asynchronous storage/provider work. Failed or timed-out provider sign-out shows Sign-out incomplete and Retry sign-out; identity loading/onboarding cannot bypass this state.
- Invalid sessions (401) require sign-out/re-authentication; denied access (403), suspended and archived students show Access unavailable—contact the Owner. Only awaiting_activation students may see Awaiting activation.
- Onboarding validation errors stay in the form. Successful onboarding updates the current identity; the central route gate owns resulting navigation. Late onboarding completion cannot redirect another account or restore signed-out data.
- Keep one Owner/Student experience and all server authorization unchanged. Preserve development-only demos and the V5 projection as adapters; do not migrate legacy learning data, change schema, install packages or implement deployment.

## Implementation direction

One lifecycle interface owns observable state and commands. React adapts Clerk events and the existing transport into that module; the root gate renders recovery states and withholds protected routes. The same interface is the test surface. Keep the established pure navigation tests and server authorization tests.

## Verification Checklist

- [x] Initial load and refresh share lifecycle behavior; connection/server failures are recoverable without being mistaken for signed-out.
- [x] Deferred token lookup, response work and sign-out time out; late results cannot restore identity.
- [x] Overlapping refresh, account/session changes, onboarding and sign-out reject stale results.
- [x] Failed sign-out hides identity immediately, blocks reload/onboarding and recovers only through sign-out completion or retry.
- [x] 401, 403, suspended and archived states remain distinct from Awaiting Activation and active learning.
- [x] Onboarding field errors remain usable; central navigation controls successful transitions.
- [x] Development-only demos and legacy projection remain compatible; no production demo fallback.
- [x] Focused lifecycle/navigation tests, existing identity/engine suites, TypeScript, client/server import guard and web export pass.
- [x] Inspect recovery UI at narrow/wide widths where available; record limits of real Clerk/native/deployment verification (browser unavailable; limits below).

## Verification Record

2026-11-14:

- Added `lib/identity/lifecycle.ts`, with one state subscription and commands for session synchronization, refresh, onboarding and sign-out. Generation fencing and cancellation reject old results; 15-second deadlines include token retrieval, response reading and provider sign-out. Actual provider sign-out cannot be aborted, so late results are ignored.
- `lib/auth-context.tsx` adapts Clerk user/session changes with `useSyncExternalStore`, conceals the previous account during render before effects run, and retains the development-only demo and legacy profile projections. Demo bootstrap/selection cannot restore a persona after sign-out. The existing transport accepts cancellation signals; its error class is now client-safe without importing Expo into lifecycle tests.
- The root gate blocks protected routes during checks and recovery. Token/session failures, denied access and incomplete sign-out have distinct screens. The shared recovery screen uses existing tokens, a scrolling safe-area layout, capped card width, large labeled controls and a live status region. Successful onboarding no longer redirects independently of current identity.
- `npm run test:identity`: 67 checks passed, including 25 new lifecycle checks plus existing validation, navigation, server authorization and HTTP checks. All 14 existing engine suites passed through `npm test`. `npx tsc --noEmit` passed; `npm run check:server-imports` passed across 111 source files; `npx expo export --platform web` passed. Focused checks and export were rerun after the final navigation adjustment. Whitespace checks passed on touched tracked files.
- Visual limitation: a temporary harness compiled the actual React provider/lifecycle/recovery screen with fake Clerk, HTTP, storage and icon adapters, but the browser access host was unavailable. No interactive React, narrow/wide screenshot, native-device or real Clerk verification is claimed. Source layout review and Expo web compilation passed; the temporary local server was stopped. No QA harness files were added to the repository.
- No schema, server authorization, legacy learning authority, dependency installation, cloud data or deployment changes. P1-02's real Clerk/native/deployment checks remain pending; Phase 1 is still incomplete.
