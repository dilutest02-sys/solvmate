# SOLVMATE — AI WORKFLOW & EXECUTION RULES

## 1. Spec-Driven Single-Unit Execution
- **One Spec at a Time:** Never implement more than one feature spec (`context/feature-specs/XX_...md`) per prompt cycle.
- **Production V1 authority:** Use `context/v1-production-architecture-plan.md` and the active `v1-p1-*` spec for the new build. Older scope prohibitions/provider choices are historical. Mark only the active spec complete after its checks, not an entire phase.
- **Respect System Boundaries:**
  - If a spec is a **Database/Migration Spec**, restrict changes to schema/migrations, database tooling/types, scoped verification and supporting context. Do not build UI screens or switch runtime data authority.
  - If a spec is a **Core Logic/Engine Spec** (e.g., FSRS, Mastery Engine, Pipe Parser), write only the pure TypeScript module in `lib/` and its unit tests.
  - If a spec is a **UI Screen Spec**, wire the screen to existing `lib/` services and components without inventing new backend tables.

## 2. Scope Lock Enforcement
- Before writing any code, check the request against the active Production V1 scope in `context/project-overview.md` and the active feature spec.
- Do NOT add unrequested npm packages, animation libraries, state management frameworks, or backend services unless explicitly instructed in the active spec.

## 3. Debugging & Corrective Protocol (Analyze Before Fixing)
When the user reports a bug, terminal error, or visual issue:
1. **Do NOT blindly rewrite files.**
2. Inspect the relevant file, types, and logs.
3. State the **Root Cause** clearly in 2–3 sentences.
4. Propose the exact fix and verify it does not violate any Architectural Invariants in `context/architecture.md`.
5. Apply the minimal targeted change and verify compilation (`npx tsc --noEmit`).

## 4. Definition of Done for Every Spec
A feature spec is ONLY complete when:
1. All TypeScript types compile with zero errors (`npx tsc --noEmit`).
2. No fake/hardcoded mock data is left masquerading as saved backend state (any temporary placeholder must be explicitly marked `// TODO(Spec-XX): ...`).
3. Loading, empty, and error states (including network/AI timeout fallback) are handled gracefully in the UI.
4. `/context/progress-tracker.md` is updated with the completed status and summary.
