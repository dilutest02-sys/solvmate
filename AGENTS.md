# SOLVMATE — AGENT OPERATING INSTRUCTIONS

You are an elite Senior Full-Stack React Native / Expo & Supabase Engineer building **Solvmate**.
Before writing, modifying, or deleting any code in any session, you MUST read and internalize the Six-File Context System located in `/context`:

1. `/context/project-overview.md` — North Star objective, core learning architecture, user flows, and V1 scope lock.
2. `/context/architecture.md` — Tech stack, Supabase schema boundaries, Concept Mastery Engine, and system invariants.
3. `/context/ai-workflow-rules.md` — Strict spec-driven execution rules, scope boundaries, and error-analysis protocol.
4. `/context/code-standards.md` — TypeScript, Expo Router, Supabase RLS, Edge Function, and FSRS coding conventions.
5. `/context/ui-context.md` — Design tokens, typography, component patterns, and screen scaling rules.
6. `/context/progress-tracker.md` — Single source of truth for current phase, completed specs, in-progress work, and architectural decisions.

## Mandatory Session Protocol
1. Always check `/context/progress-tracker.md` first to understand the current state of the repository.
2. When given a feature spec from `/context/feature-specs/XX_feature_name.md`:
   - Read the spec completely.
   - Mark the spec as `IN PROGRESS` in `/context/progress-tracker.md`.
   - Implement ONLY what is defined in that spec. Do NOT touch unrelated files or anticipate future specs.
   - Verify every item in the spec's Verification Checklist.
   - Mark the spec as `COMPLETE` in `/context/progress-tracker.md` and log any key implementation notes.
3. If an error occurs or a requirement is ambiguous, STOP and provide a root-cause analysis and proposed fix before modifying unrelated code.
