# Solvmate V1 production architecture and four-phase execution plan

> **Product revision (2026-11-13):** [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md) supersedes this plan's Regular/VIP tiers, co-teachers, bearer-link parent access and optional Side Quests. The existing implementation stages below need new feature specs before their code is changed.

Design deliverable · 2026-11-09 · Database foundation complete; status updated 2026-11-10. Runtime cutover has not started.

The V5 prototype is the baseline for module-by-module cutover. See the [Progress Tracker](progress-tracker.md) for current runtime and verification status. This plan and [the complete Prisma schema](../prisma/schema.prisma) describe the requested production replacement. The user's new master specification supersedes conflicting historical scope exclusions, Supabase assumptions, multiple courses and role portals. Preserve the existing pure learning engines where their behavior agrees with the new rules. Execute the implementation as small, sequential feature specs; a phase is a milestone, not permission to implement several specs in one prompt.

## Decisions and remaining product definitions

Locked by the user:

- One flagship course: **How to Learn Effectively (Practiced on High-Yield +1 & +2 Concepts)**. Persist `trackId` with default `how_to_learn_v1`; expose no course switching controls. Seed one tenant and one track. Future track support is a data/module concern, not a V1 navigation feature.
- Clerk authentication, Expo API Routes on Vercel, PostgreSQL/Prisma, Vercel Blob, Trigger.dev, Gemini/OpenRouter/Vapi, Sentry and CodeRabbit.
- **Superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md).** The original design used an owner guard, `regular_mcq` and `vip_voice` tiers, and single-child bearer-link Parent access. The current model has one Owner, one Student experience and a signed-in Parent Account linked to one child.
- First lesson completion awards server-calculated XP; a new replay awards **0 XP** and returns `isReplay: true`.
- Legendary odds are **Bronze 1%, Silver 3%, Gold 7%, Diamond 12%**, with teacher-configurable, versioned rarity distributions. This was explicitly approved during the design discussion.
- The Owner authors each Learning Skill and its entry-level practice session. Students continue learning skills and practicing subject topics according to their Course Path progression; there is no separate 2+5 reinforcement schedule in this version.

Proposed details, distinguished from the locked specification:

- Debt qualification uses 75% of the full daily mandatory target, including catch-up. The arithmetic and examples below make this interpretation reviewable.
- Earn-back uses non-overlapping runs of three genuinely qualifying days; shield-protected days do not qualify.
- Effort uses the preceding seven closed IST days. The non-Legendary probability values below are proposed initial values, not previously approved values.
- The exact success/failure policy for a 48-hour Prove-It Pass needs a decision before Phase 3. Proposed behavior: retain debt while temporarily unfreezing; meeting two distinct daily mandatory targets within the 48 hours forgives remaining debt; otherwise reapply the ceiling rule at expiry. This is not yet authorized reward/debt policy.
- Clean-Slate Reset requires a concrete scope preview before execution. Proposed default archives learning/reward history by epoch and starts new enrollments, while preserving identity, curriculum and audit history. Content deletion is separately explicit and owner-only for published chapters.
- Cognitive axes 1–3 are proposed as recall, conceptual linking and independent transfer; axis 4 is voice reasoning/3D synthesis. The exact scoring calibration and fatigue/accuracy baseline need acceptance criteria before Phase 4; low evidence produces an unknown result, not an invented score.

## Prototype audit before foundation (2026-11-09)

| Existing evidence | Consequence for the production design |
| --- | --- |
| `lib/store/solvmate-live-store.ts` stores both `masterPathNodes` and `domainPathNodesById`; save/reorder updates only the active copy, and `setStudioActiveDomain` synchronizes during navigation. | Replace both write authorities with the course path module and database order. |
| `app/(teacher)/curriculum/index.tsx` and `app/(student)/study/index.tsx` prefer saved per-domain arrays; completion finds the next node in the active global array. | Authoring, student path and successor lookup must cross the same scoped interface. |
| `obsidian-markdown-compiler.ts:2703–2704` emits literal `\${deckJson}` and an escaped career flag; other escaped substitutions occur in the same template. | Replace interpolation-dependent script generation and execute generated fixtures before publication. |
| `SandboxedNodeHtmlViewer.tsx` trusts window messages, combines `allow-scripts` and `allow-same-origin`, and renders plain text on native. | Introduce a validated runtime contract, isolated web runtime and a real native WebView adapter. |
| `lesson-unit.tsx` displays HTML-provided XP while `markSteppingStoneCompleted` credits package XP independently; repeated completion credits XP again. | Store one immutable completion receipt and display that exact outcome. |
| Existing chest actions grant debt-waiver cards and increment streaks; the old debt engine assumes 120 minutes and has incompatible earn-back math. | Replace those policies rather than carrying them into V1 data. |
| `lib/auth-context.tsx` has demo fallbacks; the shared store persists all students and teacher AI configuration. | Production identity, isolation and secrets move to authenticated server modules. |
| The parent portal selects among children; student/profile code exposes career summaries. | Replace with a scoped parent projection and teacher-only career records. |
| `app.json` uses `web.output: single`; Prisma and API route configuration are absent. | Server deployment is an explicit Phase 1 gate. |

TypeScript baseline was checked with the repository's installed compiler: `tsc --noEmit` exited 0 with no diagnostics. Existing user changes to `AGENTS.md`, skills, documentation and `skills-lock.json` are outside this work and are preserved.

## Candidate 01: course path ownership

**The course path module owns authored ordering, publication and progression queries.** `Track → Chapter → LessonNode → LessonVersion` is canonical. A Lesson Edition is immutable after publication, and `LessonNode.publishedVersion` selects the published Lesson Edition. Student completions refer to stable node identity; editing a published lesson does not grant a second first-completion reward.

The module exposes three operations in the planned implementation: read a scoped path, edit a draft path with an expected revision, and publish a validated version. The authenticated scope supplies tenant and track; callers do not derive scope from whichever studio screen happens to be open. A mismatched `expectedPathRevision` returns a conflict for the teacher to resolve. Draft input and cached query results are allowed; neither is a second curriculum authority.

Student path state is a projection of published nodes, first completions, debt/access state and the daily Opening Viva. Every published Lesson belongs to the required Course Path. The next required Lesson excludes archived nodes. [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md) supersedes the tier projection, optional Side Quest anchors and VIP map markers. Node 0 is daily session state, not an eleventh authored archetype. Under ADR 0001, once the Student completes Lessons totaling at least 60 assigned minutes across one or more days, one Opening Viva appears at the start of each subsequent attended day.

```mermaid
flowchart LR
  Studio[Course Studio] --> Path[Course path module]
  Student[Student Path] --> Path
  Complete[Completion module] --> Path
  Path --> DB[(Canonical path and immutable versions)]
  DB --> Projection[Read projections]
  Projection --> Student
```

The database adapter and an in-memory adapter for domain scenarios sit behind the module; PostgreSQL tests still verify ordering constraints and concurrency. This seam gives locality to publication/order rules and leverage to all three callers. Deleting the module would spread authorization, revision and successor rules back into screens. Deleting the old mutable working copy removes a synchronization protocol entirely.

Acceptance: edit and immediately read the same path without navigating; reject stale reorder revisions; prove tenant/track isolation; keep a running session pinned when a new version is published; preserve completion across edits; compute the next required Lesson on the Course Path. Replace tests of old synchronization internals with these interface tests.

## Candidate 02: authored HTML lesson contract

**The authored lesson module owns compilation, the versioned manifest and event decoding.** Uploaded, pasted, AI-generated and prebuilt lessons enter the same validate → compile → runtime-check → publish sequence. Teacher preview and student playback use the same normalized lesson and decoder; the host decides whether consequences are preview-only or persisted.

The manifest contains contract/compiler version, immutable lesson identity/hash, archetype, block count, required capabilities, deterministic hint stages, completion rules, registered question references, career-probe settings (the VIP restriction is superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md)), optional simulation configuration and asset references. Metadata is validated server-side. Unknown capabilities or unsupported legacy documents remain drafts with actionable errors; a wrapper must not claim telemetry it cannot deliver.

A normalized event envelope contains `contractVersion`, `sessionId`, pinned node/version, per-mount channel, `eventId`, monotonically increasing sequence, type and typed payload. Internal events include `ready`, `blockIndexChanged`, `questionAttempted`, `videoProgress`, `hintRequested`, `mindMapSubmitted`, `careerAnswered`, `completionRequested` and `runtimeError`. A single legacy codec maps existing `SOLVMATE_*` names. Blocks are bounded to `0..blockCount-1`; totals come from the manifest. There is no permissive default answer, latency or XP fallback. The host can send a validated block-navigation command; the lesson acknowledges the active block so the header, dock and viewport remain synchronized.

On web, accept messages only from the active frame and bound channel, reject stale/unknown events and validate before dispatch. An opaque frame can have origin `null`, so origin alone is insufficient. `sandbox="allow-scripts"`, constrained network/media permissions and a host-controlled content security policy prevent access to the app's auth context. A nonce identifies a frame but does not prove its claims are truthful. Server evaluation and completion eligibility remain authoritative. Native uses a restricted WebView adapter with the same decoder, navigation allowlist and per-session binding; both adapters are real implementation targets.

**Compiler correction:** serialize the deck, flags and manifest into inert `application/json` data, escape `<` and JavaScript line separators, and parse the data from the script. Escape titles for their HTML context separately. This eliminates literal `\${deckJson}` and all sibling substitutions while handling strings containing `</script>`. Validation executes the produced document, checks required bridge behavior and catches syntax/runtime errors; string searches alone are inadequate.

**Blob storage constraint:** public Blob responses impose a restrictive CSP that prevents executing lesson JavaScript directly from a Blob iframe URL. Store immutable HTML and diagrams on Blob, fetch approved content through the asset loader, and render it inside the isolated runtime with a controlled policy. Student-specific data is never embedded in public lesson bytes. Private PDFs remain private and are streamed through authorized routes. [Vercel Blob security](https://vercel.com/docs/vercel-blob/security)

Server answer keys are excluded from public manifests. Legacy self-grading HTML must be marked low-trust or upgraded to registered server-evaluated questions before it contributes unassisted mastery or valuable rewards. Interactive video progress is bounded evidence; browser playback telemetry cannot prove human attention. Sentry receives sanitized runtime errors, version/hash and event type, never raw career transcripts or parent tokens.

Acceptance: execute fixtures for all ten archetypes; test escaped input, missing/malformed manifests, stale frames, forged source/channel, duplicate/out-of-order events, block navigation, timeout/error UI, and web/native video compatibility. Both hosts observe identical normalized events; the teacher simulator never changes a real student's XP, debt, mastery or career records.

## Candidate 03: authoritative completion and Merit Chest outcomes

**The completion module returns the only award outcome that screens may display.** Its caller provides a server session and idempotency key, not an XP value. The server resolves the authenticated enrollment, pinned version, progression eligibility and validated evidence.

In one short database transaction, lock the enrollment, reject an obsolete reset epoch, check the session and prerequisite gate, find or create the first `NodeCompletion`, consume any eligible XP perk, append XP ledger entries, create an optional chest entitlement, and persist a `CompletionReceipt`. The receipt contains `receiptId`, `sessionId`, `isReplay`, `xpAwarded`, applied multiplier, chest entitlement and resulting progress. The stored outcome is returned unchanged on retry. Serializable transactions with bounded conflict retries and database uniqueness protect concurrent requests. External AI, Blob and Vapi calls run outside this transaction. [Prisma 7 transactions](https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions)

| Event | Stored result | What the UI displays |
| --- | --- | --- |
| First successful session, base 25 XP | One first completion and +25 XP | 25 XP |
| Same request resent after a timeout | The same receipt; no new writes | Original receipt, with animation deduplicated by receipt ID |
| New session reviewing the same node | New receipt, `isReplay: true`, no XP/perk/chest grant | 0 XP / Review complete |
| Two devices complete the node concurrently | One first-award receipt; the other becomes a replay | Each device's own committed outcome |
| Teacher preview completes | Local simulated outcome only | Clearly labeled preview |

Replay telemetry still supports legitimate learning reviews. Lesson completion never implies conceptual mastery.

The reward module opens a chest using its saved effort/policy snapshot. It draws once using server randomness, persists the draw and card outcome, adds Card Points and Study Sparks, and grants perks in one transaction. `ChestOpening` is unique per entitlement. The schema pins the policy through effort snapshot → entitlement → opening so a later policy edit cannot reroll an earned chest.

| Rarity | Card Points | Study Sparks | Perks |
| --- | ---: | ---: | --- |
| Common | 10 | 10 | None |
| Rare | 30 | 25 | 2× XP on the next two eligible nodes |
| Epic | 75 | 60 | One streak freeze shield |
| Legendary | 200 | 150 | Both perks |

No formula cards or time-reduction/debt-waiver cards exist in the new reward model. Proposed surge rule: only first-time, XP-bearing required-node completions consume a use. Replays, retries and daily Node 0 do not. The reference to Side Quests in the original proposal is superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md). Extra grants queue uses rather than creating 4× or 8× multipliers. Shields preserve a streak but do not create study minutes, forgive debt or satisfy the three-day earn-back requirement.

Card Points are cumulative leaderboard credit; Study Sparks are spendable; XP is separate. Prize redemption locks the enrollment and prize, checks available Sparks and stock, debits once, reserves stock and creates a voucher with title/price snapshots. Fulfillment records the teacher and timestamp. Cancellation refunds and restores stock at most once. Student leaderboard responses contain only approved display identity and Card Points, never private learning/career/bio data.

## Deterministic pacing and reward rules

All study-day calculations use integer seconds internally. API/UI `accumulatedDebtMinutes` is derived from seconds; avoid rounding 74.9% into 75%. All calendar cutoffs use `Asia/Kolkata` (IST).

At day opening, snapshot base target `T`, opening debt `D`, catch-up `C = min(600, D)` and mandatory target `M = T + C`. With validated effective seconds `E`:

```text
qualifies                 = 4 * E >= 3 * M
new principal debt        = max(0, T - E)
repayment of opening debt = min(D, max(0, E - T))
debt before earn-back     = D - repayment + new principal debt
```

Missing catch-up does not add new debt: that debt already exists. Repayment from `T` to `M` covers mandatory catch-up; time above `M` burns remaining debt 1:1. Debt lots distinguish partial-day, missed-day and carry-over debt. On each non-overlapping three-day qualifying run, forgive up to 1,800 seconds from outstanding **partial-day** debt; consume the run even if there is no debt. Clamp the final balance to 0..21,600 seconds and freeze at the 360-minute ceiling. Awaiting-activation and frozen days do not accrue fresh debt. Focus intervals from overlapping devices are deduplicated and bounded; background/idle time cannot inflate effective seconds.

Examples, before any earn-back: with `T=60m`, `D=40m`, `M=70m`, studying 70m leaves 30m debt, 80m leaves 20m, and 50m leaves 50m. Studying 52.5m satisfies the proposed 75% threshold but still accrues 7.5m of principal shortfall. This separation preserves a streak without pretending the full target was completed.

The three teacher unlocks are explicit audited operations: reset debt to zero; reduce total debt to 60 minutes with normal +10-minute catch-up; or issue the time-limited pass under its accepted policy. The pass does not itself erase debt. At request time, target increases to 90/120/180 require zero debt and at least three actual qualifying consecutive days. Recheck at teacher approval and the next IST boundary before applying; stale eligibility leaves an actionable status instead of silently changing the goal. A day retains its opening target even if a request is approved mid-day.

Weekly effort proposal: use seven closed IST days, excluding preactivation/frozen days. `focus = effective / in-app`, `consistency = qualifying / eligible days`, `unassisted mastery = unassisted correct eligible first attempts / eligible first attempts`. Clamp components to 0..100 and assign zero to a missing denominator. Score is `0.40*focus + 0.35*consistency + 0.25*unassisted mastery`. Keep sample counts and the rule version. Tiers use continuous intervals `[0,50)`, `[50,75)`, `[75,90)`, `[90,100]` so decimals never fall into a gap.

| Tier | Common | Rare | Epic | Legendary |
| --- | ---: | ---: | ---: | ---: |
| Bronze | 74% | 20% | 5% | **1% approved** |
| Silver | 57% | 30% | 10% | **3% approved** |
| Gold | 38% | 35% | 20% | **7% approved** |
| Diamond | 23% | 35% | 30% | **12% approved** |

Non-Legendary percentages are a proposed initial distribution. Store basis points totaling 10,000 per tier; publish a new immutable policy when teachers change the distribution. Cap Legendary odds at 12%.

Nightly FSRS work refreshes retrievability/due projections; it does not multiply stability by an extra decay factor every midnight. Hinted mind-map evidence (the VIP restriction is superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md)) applies once per linked subject card: zero hints follows normal grading; one hint caps at Hard; two hints sets stability to exactly `0.6 × pre-attempt stability` without a contradictory positive gain; three hints applies Again/lapse. Persist before/after values, evidence identity and scheduler version. FSRS schedules subject-question reviews; Learning Skills and their topic-practice sessions follow the Course Path's authored progression.

## Identity, child isolation and operational architecture

```mermaid
flowchart TD
  Client[Student and teacher Expo clients] --> Auth[Clerk verification and scoped Expo routes]
  Parent[Signed-in Parent Account linked to one child] --> ParentRoute[Parent projection and PDF routes]
  Auth --> Modules[Course / lessons / completion / pacing / rewards]
  Modules --> PG[(PostgreSQL through server-only Prisma)]
  ParentRoute --> PG
  Modules --> Blob[Blob assets]
  PG --> Outbox[Durable outbox]
  Outbox --> Jobs[Trigger.dev jobs]
  Jobs --> PG
  Jobs --> AI[Authorized Gemini / OpenRouter / Vapi calls]
```

Clerk proves identity. Active PostgreSQL membership establishes tenant access under the applicable role rules. Owner authority requires an active `admin_teacher` membership and a user ID matching `Tenant.ownerUserId`, as specified by the [P1-02 Owner identity rule](feature-specs/v1-p1-02_clerk_identity_and_onboarding.md#identity-model-and-invariants). Bootstrap the Owner only after verifying the Clerk-verified email configured in `FOUNDER_EMAIL` (a bootstrap-only operator input, never a source constant or an authority grant), then pin the stable user ID. The Owner performs the studio operations. The earlier co-teacher design, including teacher invitations, removals and delegated operations, is superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md). Revoked membership is checked on every protected request. The `__DEV__` persona pill uses isolated development data and can never grant a production session. There are no role tabs on sign-in. [Clerk backend request verification](https://clerk.com/docs/reference/backend/authenticate-request)

Every child-owned query derives its child from the verified principal. Composite foreign keys constrain tenant/track/student relationships. They complement, rather than replace, access checks. Prisma and database credentials are server-only. For Parent access, verify the signed-in Parent identity and its current authorization for the one linked child on every protected request. Follow the [accepted account authorization design](account-authorization-design.md) for invitations and revocation. A report link alone grants no access; ignore caller-supplied child IDs when determining access. Parent DTOs contain exactly the four requested cards, with no peer collection or raw career evidence.

Career PDFs use private Blob assets, immutable dossier versions and explicit publication/revocation. On every Parent PDF download request, the server verifies the signed-in Parent identity, checks that the Parent still has access to the linked child, and confirms that the requested dossier version is actively published for that child. A report link alone grants no access, and exporting a PDF does not publish it. Apply `private, no-store`, `no-referrer`, `noindex`, request limits and authentication credential redaction. Parent context tags require the same child's day and a qualifying accuracy dip; the schema binds both foreign keys to the same child. Avoid loading third-party scripts on the Parent report page. [Private Blob storage](https://vercel.com/docs/vercel-blob/private-storage)

Trigger.dev schedules `0 0 * * *` with `timezone: Asia/Kolkata`, closes the previous IST day, applies approved next-day targets, updates due projections and effort snapshots, and then runs eligible synthesis tasks. Each job has a durable key containing tenant, subject, epoch, period and policy version; repeated scheduler/webhook delivery must not duplicate mutations. Use leases and recoverable per-student checkpoints. The outbox bridges committed database changes to external work. [Trigger.dev scheduled tasks](https://trigger.dev/docs/tasks/scheduled)

Debt, FSRS, chest scores and currency math are deterministic. [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md) supersedes the Regular no-paid-AI restriction and the VIP entitlement split. AI provider access, budgets, timeouts and idempotency are server-enforced. Scope provider use through the active spec. Never send credentials to a lesson, client store or Sentry. No AI call runs inside a database transaction.

Bio-cognitive measurements are fallible signals. Pedometer denial/unavailability is stored explicitly, and no hardware reading means unknown, not zero steps or dishonesty. Foreground pedometer updates do not supply complete background history on all platforms; build the appropriate native evidence adapter and disclose measurement coverage. Reaction-time and sleep associations require sufficient samples and confidence, and are never a medical diagnosis or an automatic punishment. [Expo Pedometer](https://docs.expo.dev/versions/latest/sdk/pedometer/)

## Required database invariants beyond Prisma syntax

The schema contains actual relational keys, enums and unique constraints. Prisma validation does not prove these additional rules. Phase 1 must add named PostgreSQL constraints/indexes/triggers in reviewed migrations and exercise them against a real disposable PostgreSQL database:

1. Range checks: legal targets 60/90/120/180; debt 0..21,600 seconds; nonnegative times/stock/XP; effective time no greater than in-app time; cognitive level 1..5; FSRS rating 1..4, finite scores and valid stability/difficulty; nonnegative evidence/sequence/index values and bounded latency. Require three hobbies when finalizing onboarding.
2. Exactly one question-attempt source: `num_nonnulls(lessonSessionId, openingVivaId, repairSessionId) = 1`. Derive the child exclusively from that source and verify the question belongs to its pinned lesson or server-issued queue.
3. Partial unique index on first-award receipts `(tenantId, enrollmentId, trackId, nodeId) WHERE isReplay = false`; check replay implies zero XP. Receipts, ledgers, published Lesson Editions, used reward policies and career evidence are append-only under the application role.
4. Active-only uniqueness for pending target requests and active Prove-It grants. The teacher-invitation constraint is superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md). Make path-position uniqueness deferrable or use a collision-free temporary ordering in one transaction for reorder operations.
5. Side Quest anchor requirements and the optional placement of `career_brain_game` are superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md). Validate career probe counts 3..5 when enabled and published block counts greater than zero.
6. Require dossier assets to be private-student `application/pdf` assets owned by that child; lesson assets must be HTML in an authoring/public-lesson category. Private-student assets require an owner; public-lesson assets cannot have one. Cross-table publication checks run transactionally or through constraint triggers.
7. Publish each odds distribution only with four rarity rows, total 10,000 basis points, valid tier ranges and Legendary no greater than 1,200. Reward grant values match the locked card matrix. Snapshot-policy equality is already enforced by the schema's composite foreign keys.
8. Lock enrollment rows for balance, debt, perk and completion writes; lock prize rows for reservations. Require nonnegative Sparks after redemption, exact-once refund, and perk uses no greater than grants. Reconcile cached debt and debt-lot balances against append-only entries. Keep Card Points/XP positive-only outside explicit audited corrections.
9. Reset epochs must match the active tenant epoch for all new sessions, jobs and career synthesis. Career-evidence links include epoch; parent dossier queries join through the synthesis epoch. Stale jobs and webhooks cannot revive old state. An owner reset records scope/backup/audit before activation.
10. Owner identity must be an active `admin_teacher` membership; a Student must have a student membership. Owner removal and client-written role escalation are rejected. Published chapter deletion uses a tombstone so restricted historical references remain valid.

The operation-key relationship to an audit entry and the accepted transition policy remain module-level invariants. Row keys alone never authorize reads. Test scope enforcement in the route handlers as well as the database.

**2026-11-14 fresh-student revision:** The Owner also confirmed that prototype students, progress, mastery, review schedules and rewards will not be imported. Real students sign up fresh and may remain Awaiting Activation while curriculum is prepared, without study obligations, debt or missed-day penalties before activation. Activation requires at least 60 minutes of available published Lessons for the student's first Daily Study Plan. This supersedes the student-history import default below. The Owner approved keeping development test aids while retiring prototype modules as their replacements pass verification; follow the [staged cutover plan](production-authority-and-legacy-cutover-plan.md). See ADR 0005.

## Four-phase execution plan

**2026-11-14 curriculum cutover revision:** [ADR 0005](../docs/adr/0005-fresh-production-curriculum.md) supersedes curriculum-import and divergent prototype-path reconciliation requirements below. Existing lessons, Brain Vault material and sample curriculum are disposable models, not the real curriculum. Production starts with an empty curriculum; the Owner will add real Lessons one by one after the full app is complete. Product capabilities remain in scope. This does not authorize deletion/reset or decide the handling of any genuine accounts or student records. Runtime authority and phase gates still apply.

### Phase 1 — production foundation, identity and scoped persistence

Deliver a running authenticated production skeleton and a real database authority.

1. Create a dedicated feature spec for the new foundation, align the six context files with the new V1 contract, and mark only that active spec in the tracker. Preserve historical logs and existing user changes.
2. Pin the verified Prisma 7 toolchain, PostgreSQL adapter and runtime versions in the implementation lockfile. Add `prisma.config.ts`, migrations, the server-only generated client, scoped repositories and schema validation. Seed one tenant/track and the verified founder membership. Prisma 7 places the connection URL in its config file and requires explicit client output; do not mix unversioned Prisma 8 examples into this schema. [Prisma 7 generator](https://www.prisma.io/docs/orm/v7/prisma-schema/overview/generators), [Prisma 7 configuration](https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference)
3. Add Clerk Google/email-password flows and secure token handling; replace Supabase authentication and unguarded demo fallbacks. Implement the 15-second onboarding, three hobbies, study struggle and Awaiting Mentor Activation state. Free preview, if enabled, is uncredited and cannot bypass activation. Enforce access on the server using the [accepted account authorization design](account-authorization-design.md). The co-teacher grant is superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md).
4. Add Expo API route validation, typed DTOs, request IDs and error handling. Configure `web.output: server`, Vercel's Expo server adapter, rewrites and the deployed native API origin. Test an actual Vercel preview route; a static export is insufficient. [Expo API Routes and Vercel deployment](https://docs.expo.dev/router/web/api-routes/)
5. Add Sentry client/server capture with secret/token/student-content redaction, basic CI gates, CodeRabbit PR configuration and server environment documentation. CI denies native/client imports of `lib/server` or Prisma credentials.
6. Prepare a read-only source inventory and dry-run import mapping. Preserve legitimate legacy IDs through an import manifest; require verified identity mapping. Do not import sample students, client AI keys, fabricated career scores or local demo rewards. Keep old production writes disabled once a module switches to Prisma; do not dual-write.

Gate: clean database migration/seed succeeds; Clerk sign-in/deep-link/session restoration works; pending student cannot study protected content; server checks enforce Owner-only actions under the accepted authorization design (teacher-removal and co-teacher checks are superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md)); foreign-tenant/child reads fail; client bundles contain no secrets. `prisma validate`, client generation, `npx tsc --noEmit` **0 errors**, relevant existing engine tests, and Expo server export/deployed smoke checks must pass. No Phase 2 work until the gate passes.

### Phase 2 — single-course authoring, lesson runtime and authoritative completion

Deliver the flagship path and a complete deterministic learning slice through the first three seams.

1. Implement the course path module; switch teacher authoring, student read projections and completion successor lookup together. Remove `masterPathNodes`/`domainPathNodesById` write ownership. Resolve existing data divergences in a reviewed import report instead of choosing the last visited screen's copy. Preserve still-valid pure evaluators and parsers.
2. Implement the authored lesson module and fix the literal interpolation defects. Support all ten archetypes in the schema: pre-video agenda; video takeaway; swipeable carousel; graph lab; procedure/cloze/occlusion; tap-reveal table; mind-map builder; IRT arena; optional concept viva; career brain game. Phase 4 covers voice and career implementation. VIP tier handling is superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md).
3. Build Course Studio's desktop 260px storyboard rail, 460px editor and flexible simulator. Support accessible drag/reorder alternatives, upload/paste, AI generation and tweak drafts, career-probe checkbox (the VIP restriction is superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md)) and dual mind-map mode. Teacher AI output remains a draft until contract validation/publication. The simulator uses the production runtime with preview-only consequences.
4. Implement both web and native interactive adapters. Add anti-skip video flow, ten-MCQ requeue, timestamp rewind, final diagnostic bar, block-index synchronization and deterministic three-stage hints. Each viewport contains one cognitive action.
5. Implement the lesson session and completion transaction, ledger, first-completion uniqueness, retry receipt and zero-XP replay. Connect `LessonCelebrationModal` to the receipt; eliminate all client XP fallbacks. Create chest entitlements with fixed effort/policy snapshot; the opening UX follows in Phase 3.
6. Deliver the four-tab student shell and Path/runner layouts: 48px single-row HUD, 52px consistency banner, course/streak/XP/audio pills, exact logical path geometry `x=220+86*sin(i*pi/2)`, `y=64+110*i`, cubic Bézier links and 288px clamped popover. Scale the logical canvas to available width without changing sequence geometry. The proposed Side Quest placement is superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md). The runner hides tabs, uses its 56px segmented header, 32px canvas inset token, fixed dock, procedural audio and receipt celebration. Proposed dock states are awaiting answer, ready to check, feedback/continue, and final feedback/finish.

Gate: every accepted deterministic archetype runs on web and native; no literal interpolation/syntax errors; stale/forged messages rejected; preview has no production effects; required-next-node tests pass (the Side Quest test requirement is superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md)); two-session concurrent completion awards once; retry and replay semantics are correct; published edition changes do not reward again. `npx tsc --noEmit` **0 errors**, contract/runtime tests and server/native builds pass. Visual checks cover small phone, tablet and teacher laptop widths.

### Phase 3 — consistency, FSRS, Brain Vault and Rank & Prizes

Deliver the deterministic study and pacing infrastructure. The proposed separate Regular and VIP experiences are superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md).

1. Implement the default 60-minute target, daily snapshots, ten-minute catch-up, overburn, 75% streak protection, three-day/max-30-minute earn-back, 360-minute freeze, three audited unlock controls and next-day approved target changes. Resolve the Prove-It policy before implementing its terminal behavior.
2. Add midnight IST Trigger.dev reconciliation, idempotent jobs/outbox and replay-safe period processing. Schedule Node 0 under the accepted Opening Viva rules in [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md), which supersede the Regular ten-minute shuffled MCQ gate. After completed Lessons total at least 60 assigned minutes, schedule one Opening Viva at the start of each subsequent attended day. Capture the sleep/activity check-in and permission/availability state; behavioral analysis follows in Phase 4.
3. Consolidate the existing competing FSRS state implementations into one production owner while preserving reviewed scheduler behavior. Implement deterministic question evidence, due/weak queues, two-minute repair from HUD or Brain Vault, weak-to-strong rank list, and neural graph unlocked only by completed subject wiki-links. Avoid injecting meta-learning rules into subject cards. Preserve the authored Course Path progression from each Learning Skill to its entry-level practice session and subsequent topic practice.
4. Implement effort snapshots, approved Legendary odds and accepted full distributions, chest opening transactions, card collection, queued surge uses, shields, lifetime Card-Points leaderboard, Study-Sparks balance, prize reservations/vouchers and audited teacher fulfillment. The path popover shows the saved/current meaningful luck tier rather than a hardcoded label.
5. Deliver Brain Vault's two views and Rank & Prizes. Add Profile's consistency-gated pacing card and deterministic cognitive display (the Regular-only inactive axis is superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md)). Finish the Students & Morning Audit tab and Cards, Leaderboard & Prize Store tab, including activation, approvals, unlocks, evidence inspection and pending claims.

Gate: boundary tests at 74.9%/75%, 359m/360m, third qualifying day, midnight, duplicate jobs, overlapping devices and next-day targets; no double-counted catch-up; verify the provider boundaries specified for this phase (the Regular-only requirement is superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md)); subject/skill separation; concurrent chest open and stock/Sparks redemption; valid probability totals and reward matrix. `npx tsc --noEmit` **0 errors**, existing relevant learning tests, PostgreSQL transaction tests and the scoped Student journey pass.

### Phase 4 — Voice coaching, career publication, Parent view and release hardening

Deliver voice and career capabilities and all four Parent cards, then complete the production cutover. The VIP-only framing is superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md).

1. Implement ten-minute Vapi Opening Viva with an eight-minute concept probe and two-minute passion weave; server-enforce duration, cost and webhook identity. Add optional concept viva, hobby-linked tutor analogy and graceful provider failure states without fake success/progress. Use the Opening Viva schedule in [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md). Its single Student experience supersedes tier-based endpoint eligibility.
2. Enable Owner-selected in-node career probes. Optional VIP Side Quests are superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md). Implement simulation → 2.5D magnetic wiring → rotatable WebGL mind map, causal relation chips, OpenRouter rubric evaluation and progressive-hint FSRS effects. Provide an accessible equivalent interaction and test WebGL/device support; a silent plain-text fallback does not satisfy the interaction requirement.
3. Produce evidence-based cognitive snapshots, four-quadrant habit results, sleep/activity impact and latency mismatch signals with sample counts/confidence. The 14-hour flight recorder inspector uses a rolling last-14-effective-hours view; nightly audit findings also work before a student has that much history and state their smaller window. Raw career predictions stay in the teacher vault.
4. Build the fourth teacher tab: private Vapi/probe/game evidence, nightly Gemini career synthesis, five-year-path drafts, mentor review, PDF generation/export and explicit Publish to Parent/revoke actions. A provider failure leaves an identifiable draft/failed job, never an official published prediction. Export and publication are Owner operations. Co-teacher permissions are superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md).
5. Deliver a signed-in, read-only Parent view for the one child linked to the Parent Account. Follow the [accepted account authorization design](account-authorization-design.md) for invitations, identity-bound access and revocation. Possession of a report link alone grants no access. The view covers the time-truth dual ring and S–F focus grade; consistency/streak/debt card; cognitive diamond plus well-rested/low-sleep impact, mismatch uncertainty and exception-only context tags on at least a 30% dip; and the explicitly published official PDF. No child switcher, peer comparisons or raw career transcript. Define the accuracy baseline window/sample minimum before enabling the 30% trigger.
6. Complete migration rehearsal and cutover: backup, reviewed import, row counts/hashes, named owner verification, authorized activation, cache invalidation and removal of legacy production paths. Keep an idempotent import log. Rehearse owner reset with archived epochs on staging. After production writes begin, rollback must preserve new database writes; do not switch authority back to stale AsyncStorage.
7. Finish Sentry web/native/server/frame error routing, provider budgets, CodeRabbit review rules, dependency/server build checks, recovery drills and responsive/accessibility QA. Production provider setup, credentials, deployment and destructive reset require concrete environment-specific work in their feature specs; none is performed by this design deliverable.

Gate: complete the standard Student journey and verify authorization for Owner, Student and Parent Accounts. Verify that the Opening Viva appears once per attended day starting on the first attended day after the Student completes Lessons totaling at least 60 assigned minutes, including when the threshold takes several days. Separate tier and co-teacher journeys are superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md). Check all four Student tabs and all four studio tabs. Verify all four Parent cards for a signed-in Parent with current access to the linked child. Signed-out, revoked and cross-child requests are denied; unpublished or revoked PDFs cannot be downloaded; no cross-child cache leakage; career information absent from student responses; hint grades apply once; no double provider charges on retries. `npx tsc --noEmit` **0 errors**, server export, mobile release builds, real deployed API/Vapi/Blob/Trigger smoke tests, security scenarios and accessibility checks pass before release.

## UI verification rules across phases

Use the existing theme tokens, Expo vector icons and shared primitives. Preserve the specified dimensions as normal-text logical sizes, with safe areas, larger-text accommodation and usable small-screen scaling. Keep the requested light academic style and restrained glass HUD. The four bottom tabs are Path, Brain Vault, Rank & Prizes, Profile; teacher top tabs are Course Studio, Students & Morning Audit, Cards/Leaderboard/Prize Store, Career Vault/PDF Reports (the VIP label is superseded by [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md)).

Require 44pt iOS / 48dp Android hit areas, visible keyboard focus, screen-reader labels, icon-plus-text status, reduced-motion behavior, mute state, and fixed-dock safe-area clearance. Every graph/radar needs a textual data alternative. Dragging, swiping and 3D rotation need accessible alternatives. Explicit loading, empty, locked, pending activation, frozen, offline/retry and AI timeout states must be designed; no silent demo fallback. Visual verification is an implementation gate and has not been performed on new screens in this turn.

## Current implementation and validation status

- [Database foundation spec](feature-specs/v1-p1-01_database_foundation.md): complete. Prisma 7.10.1 dependencies/configuration, ignored server-only generated types, baseline/integrity migrations and operation guidance are implemented.
- Disposable PostgreSQL verification: 38 checks passed, including migration retry, preservation of existing tables on target rejection, concurrent first awards, immutable records, scoped keys, rollback and generated-client access. The test cluster shut down cleanly.
- Prisma validation/generation, TypeScript with zero errors, all 14 existing test suites and the client/server import check across 97 source files passed. Validation, TypeScript and the import check passed again during the 2026-11-10 closeout; no implementation code changed during that closeout.
- Existing runtime application files, Supabase migrations and existing dependency versions remain unchanged. No cloud database, production identity seed, deployment or runtime authority switch was performed.
- Clerk identity, route authorization, domain transaction modules and UI/deployment acceptance gates remain implementation work. Database integrity checks alone do not complete those behaviors or Phase 1.

See the [Progress Tracker](progress-tracker.md) for the current implementation unit, next scoped work and open phase gates.
