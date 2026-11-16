# Solvmate: Architectural Decision Backlog & Grilling Playbook
*Generated via Senior Architecture Audit & Matt Pocock's `/grill-with-docs` Framework*

---

## 1. Executive Summary & Current State

Solvmate is **partway through a production migration**. Its learning runtime still includes a large local store and Supabase services; the newer foundation adds Clerk, Prisma/PostgreSQL, and authenticated Expo API routes.

Several major choices are already accepted in ADRs (`ADR 0001` and `ADR 0002`). The useful grilling work is to resolve their implementation gaps and conflicts, rather than restart those decisions.

---

## 2. Bird's-Eye System Map

| Area | Actual Structure & Tech Stack |
| :--- | :--- |
| **App and Navigation** | Expo 58, React 19.3, React Native 0.88, TypeScript, Expo Router; student, teacher, parent, and new `(v1)` routes. |
| **Identity & Server Boundary** | Clerk client/backend packages, `lib/identity`, `lib/server/identity`, and `app/api`. |
| **Data and State** | Prisma 7 / PostgreSQL foundation, retained Supabase services, and a custom React subscription store persisted through AsyncStorage. *No Redux or Zustand dependency.* |
| **Curriculum & Lesson Delivery** | Obsidian/HTML compiler, path compiler, lesson packages, and `SandboxedNodeHtmlViewer`. |
| **Learning Rules** | Separate TypeScript modules for evaluation, mastery, FSRS, review queues, study time, and debt. |
| **Coaching and Reporting** | Viva, DeepTutor, career analysis, and parent-report modules. Some prototype provider calls run directly from client-side code. |

> [!NOTE]
> *Vercel Blob, Trigger.dev, Sentry, and CodeRabbit appear in the production plan; they are currently roadmap items and not dependencies in the inspected package manifest.*

---

## 3. Prioritized Decision Backlog (Ranked by Reversal Cost)

---

### Decision 1: Production Data Authority and Migration
*Direction accepted; cutover unresolved.*

- **Files**: `lib/store/solvmate-live-store.ts`, `lib/api/*.ts`, `lib/supabase.ts`, `prisma/schema.prisma`
- **Trade-off**:
  - **Option A**: Continue treating local / Supabase state as authoritative.
  - **Option B**: Move each business area to server-owned PostgreSQL, retaining local state only for drafts and caching. *(Accepted direction is B, through staged migration without dual writes).*
- **Hard to reverse**: Student IDs, imported history, and competing copies of progress become difficult to reconcile once real users accumulate data.
- **Grilling Command**:
  ```text
  /grill-with-docs on Production Data Authority and Legacy Cutover
  ```

---

### Decision 2: Identity, Owner Permissions, and Parent Accounts
*Accepted policy conflicts with older documents.*

- **Files**: `lib/auth-context.tsx`, `lib/server/identity/service.ts`, `prisma/schema.prisma`, `docs/adr/0001-single-student-experience-and-required-course-path.md`
- **Trade-off**:
  - **Option A**: Older teacher/tier roles and parent bearer links.
  - **Option B**: One Owner, one Student experience, and signed-in, revocable Parent Accounts. *(ADR 0001 accepts B; older architecture prose still describes capabilities and tier distinctions).*
- **Hard to reverse**: Account relationships and authorization rules determine who can access every student record and report.
- **Grilling Command**:
  ```text
  /grill-with-docs on Owner Student and Parent Account Authorization
  ```

---

### Decision 3: Protected Lesson Player and Authored HTML Contract
*Policy accepted; technical contract incomplete.*

- **Files**: `lib/parsers/obsidian-markdown-compiler.ts`, `components/media/SandboxedNodeHtmlViewer.tsx`, `context/course-path-and-study-session-design.md`
- **Trade-off**:
  - **Option A**: Flexible HTML that directly reports correctness, completion, and XP via window messages.
  - **Option B**: Validated HTML with restricted resources and session-bound messages; Solvmate verifies the result. *(Accepted direction is B).*
- **Hard to reverse**: Every published lesson becomes a consumer of this contract. Tightening it later breaks the existing content library.
- **Grilling Command**:
  ```text
  /grill-with-docs on Protected Lesson Player and Versioned HTML Contract
  ```

---

### Decision 4: Authoritative Completion and Rewards
*Accepted; runtime migration pending.*

- **Files**: `lib/store/solvmate-live-store.ts`, `components/media/SandboxedNodeHtmlViewer.tsx`, `prisma/schema.prisma`
- **Trade-off**:
  - **Option A**: Client actions directly mark completion and grant rewards.
  - **Option B**: A server transaction saves completion, XP, chest eligibility, and one reusable outcome receipt together.
- **Hard to reverse**: Duplicate rewards and inconsistent completion history are difficult to repair fairly after prizes or perks are consumed.
- **Grilling Command**:
  ```text
  /grill-with-docs on Atomic Lesson Completion and Reward Receipts
  ```

---

### Decision 5: Course Path Snapshots and Lesson Editions
*Accepted; schema and runtime lag behind.*

- **Files**: `prisma/schema.prisma`, `lib/store/solvmate-live-store.ts`, `context/course-path-and-study-session-design.md`
- **Trade-off**:
  - **Option A**: Edit the shared path and lessons in place.
  - **Option B**: Publish immutable snapshots and editions, pin student work to them, and handle emergency withdrawal explicitly. *(B is accepted).*
- **Hard to reverse**: Saved answers, prerequisites, checkpoints, and rewards must retain the meaning they had when earned.
- **Grilling Command**:
  ```text
  /grill-with-docs on Course Path Snapshots Lesson Editions and Withdrawal
  ```

---

### Decision 6: Business Module Ownership and Background Work
*Accepted decisions awaiting final confirmation.*

- **Files**: `lib/store/solvmate-live-store.ts`, `lib/server/db/client.ts`, `docs/adr/0003-module-ownership-and-transactional-outbox.md`
- **Trade-off**:
  - **Option A**: Screens, store actions, and jobs each implement business writes independently.
  - **Option B**: Modules own their writes, coordinate shared transactions, and record required background work in a transactional outbox.
- **Hard to reverse**: Once multiple callers own the same rules, changing one rule requires finding and synchronizing every implementation.
- **Grilling Command**:
  ```text
  /grill-with-docs on Module Ownership Transactions and Background Recovery
  ```

---

### Decision 7: Offline Answers, Resume, and Device Takeover
*Broad behavior accepted; mechanism unresolved.*

- **Files**: `lib/store/solvmate-live-store.ts`, `lib/api/quiz-sessions.ts`, `context/course-path-and-study-session-design.md`
- **Trade-off**:
  - **Option A**: Accept local progress immediately and merge later.
  - **Option B**: Preserve local work, but confirm official grading and rewards on the server, with one active device and stale-write rejection.
- **Hard to reverse**: The synchronization format determines how old devices, retries, withdrawn lessons, and saved checkpoints are reconciled.
- **Grilling Command**:
  ```text
  /grill-with-docs on Offline Learning Resume and Single Device Takeover
  ```

---

### Decision 8: Learning Evidence, Mastery, and FSRS Ownership
*Boundary discipline between skill and subject.*

- **Files**: `lib/mastery/concept-mastery-engine.ts`, `lib/fsrs/fsrs-scheduler.ts`, `lib/api/study.ts`, `lib/mastery/viva-mastery-bridge.ts`
- **Trade-off**:
  - **Option A**: Update mastery directly from each activity’s raw summary.
  - **Option B**: Record attributable evidence and apply centrally owned rules, keeping Subject Concept Mastery strictly separate from Learning Skill Proficiency.
- **Hard to reverse**: Historical scores lose meaning if assisted answers, retries, voice evidence, and independent recall are mixed.
- **Grilling Command**:
  ```text
  /grill-with-docs on Learning Evidence Mastery and FSRS Authority
  ```

---

### Decision 9: Credited Study Time, Daily Plans, and Debt
*Policy accepted; accounting unresolved.*

- **Files**: `lib/habit/daily-mission-and-debt-engine.ts`, `lib/tracking/session-tracker.ts`, `lib/store/solvmate-live-store.ts`
- **Trade-off**:
  - **Option A**: Derive official time and debt from client timers and daily counters.
  - **Option B**: Use validated time records and server reconciliation against the accepted planning policy.
- **Hard to reverse**: These numbers control access, rewards, streaks, and parent-facing judgments about participation.
- **Grilling Command**:
  ```text
  /grill-with-docs on Credited Study Time Daily Plans and Debt Accounting
  ```

---

### Decision 10: AI and Voice Execution, Secrets, and Uncertain Charges
*Security and billing safeguards.*

- **Files**: `lib/deeptutor/student-case-file-engine.ts`, `lib/voice/vapi-client.ts`, `lib/evaluation/ai-evaluator-client.ts`, `supabase/functions/evaluate-answer/index.ts`
- **Trade-off**:
  - **Option A**: Client-configured provider calls with API keys in client storage.
  - **Option B**: Server-held credentials, authorized requests, bounded spending, and explicit outage or uncertain-result handling.
- **Hard to reverse**: Provider-specific responses and retry behavior become embedded in learning evidence and billing. *(The live store currently persists an API key in client state).*
- **Grilling Command**:
  ```text
  /grill-with-docs on Server Owned AI Voice and Paid Request Recovery
  ```

---

### Decision 11: Parent Reporting and Career Dossier Publication
*Publication barriers and visibility projections.*

- **Files**: `lib/reports/txt-parent-report.ts`, `lib/career/career-discovery-engine.ts`, `app/(parent)/index.tsx`
- **Trade-off**:
  - **Option A**: Generate directly from current mutable state and expose results immediately.
  - **Option B**: Use identifiable source snapshots, restricted parent projections, and explicit Owner publication for Career Dossiers.
- **Hard to reverse**: Reports can be downloaded and shared; later corrections cannot retract those copies.
- **Grilling Command**:
  ```text
  /grill-with-docs on Parent Reports Career Dossiers and Publication Boundaries
  ```

---

### Decision 12: Supported Platforms, Lesson Assets, and Release Gates
*Cross-platform contract.*

- **Files**: `components/media/SandboxedNodeHtmlViewer.tsx`, `package.json`, `context/course-path-and-study-session-design.md`
- **Trade-off**:
  - **Option A**: Treat successful web playback and deployment as sufficient.
  - **Option B**: Define supported web/native behavior, protected asset access, accessible equivalents, and platform-specific publication checks. *(The inspected manifest currently lacks `react-native-webview`).*
- **Hard to reverse**: Published lessons acquire dependencies on player capabilities, external resources, and asset URLs.
- **Grilling Command**:
  ```text
  /grill-with-docs on Cross Platform Lesson Delivery Assets and Release Gates
  ```

---

## 4. How to Execute This Backlog

Run each command one by one in Antigravity whenever you are ready to tackle that architectural boundary:

1. **Step 1**: Start with **Decision 1**:
   ```text
   /grill-with-docs on Production Data Authority and Legacy Cutover
   ```
2. **Step 2**: Answer the interview questions in each round.
3. **Step 3**: The skill will update `GLOSSARY.md` and draft your formal `docs/adr/0003-...md` file!
