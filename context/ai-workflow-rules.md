# SOLVMATE — AI WORKFLOW & EXECUTION RULES

## 1. Spec-Driven Single-Unit Execution
- **One Spec at a Time:** Never implement more than one feature spec (`context/feature-specs/XX_...md`) per prompt cycle.
- **Respect System Boundaries:**
  - If a spec is a **Database/Migration Spec**, write only the SQL migration and TypeScript database types. Do not build UI screens.
  - If a spec is a **Core Logic/Engine Spec** (e.g., FSRS, Mastery Engine, Pipe Parser), write only the pure TypeScript module in `lib/` and its unit tests.
  - If a spec is a **UI Screen Spec**, wire the screen to existing `lib/` services and components without inventing new backend tables.

## 2. Scope Lock Enforcement
- Before writing any code, check the request against the **18 Forbidden V1 Features** in `context/project-overview.md`.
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
