# SOLVMATE — AI WORKFLOW & EXECUTION RULES

## Start every session

1. Start at [AGENTS.md](../AGENTS.md). Read the [Progress Tracker](progress-tracker.md) first among the context files, then this document. Use the tracker to establish current status and find active work.
2. Read the full task issue or brief and, when one governs the task, the full active feature spec.

## Reading by task

- **Review.** Read the change and its acceptance criteria. For code review, read the applicable [code standards](code-standards.md). Consult [architecture](architecture.md), [product scope](project-overview.md) and [UI guidance](ui-context.md) when the change touches those areas.
- **Implementation.** Before editing code, read current [product scope](project-overview.md), [architecture](architecture.md) and [code standards](code-standards.md). For interface or accessibility changes, read [UI guidance](ui-context.md). For Production V1 work, consult the [production architecture plan](v1-production-architecture-plan.md) wherever it governs sequencing or dependencies.
- **Verification.** Read the acceptance checklist, the changed behavior and the applicable environment runbook. Consult [architecture](architecture.md) or [UI guidance](ui-context.md) when a check depends on a system invariant or design requirement. Follow the implementation reading requirements before editing code to fix a finding.

Use the [glossary](../GLOSSARY.md) for product terms. Read accepted designs and ADRs when a governing document points to them. Use the [archive](progress-tracker-archive.md) for past rationale. The active spec bounds the work and defines acceptance. The production plan governs sequencing and dependencies where its guidance still applies. Accepted decisions take precedence over passages they explicitly supersede. Treat those passages as historical and apply the conflict rule if applicable sources still disagree.

## Work within the agreed scope

Implement one scoped feature spec at a time. Mark tracked work In Progress when implementation starts. Keep database work within the approved schema, migrations, tooling, types, verification and supporting context. Keep pure engines in `lib/` with scoped tests. Use existing modules and services for interface work. Changes to runtime authority, new dependencies and backend changes must be within the agreed scope.

## Owner approval and conflicting guidance

Obtain explicit Owner approval before applying a migration to a shared database, deploying to a shared environment, changing live access or real student data, deleting records, publishing externally, or expanding the agreed scope. An earlier instruction qualifies when it explicitly approves the specific action and target. The original request covers in-scope read-only investigation, local edits and local tests. These rules also apply when gathering verification evidence.

Pause every step that depends on conflicting guidance. Pause the whole task if the conflict affects the agreed scope or which guidance governs. Independent read-only investigation may continue. Cite the conflicting passages, explain their effect on the task and present plausible interpretations with their consequences. You may recommend a path. Resume affected work only after the Owner explicitly approves a specific plan, either by choosing a fully described option or by supplying and approving another plan.

## Diagnose ordinary failures

For a routine test failure with a clear in-scope fix, inspect the relevant code, types and logs. State the root cause and proposed fix. Check it against the applicable architecture invariants, apply the smallest correction and rerun the affected checks. Verify compilation with `npx tsc --noEmit` for TypeScript changes. For applicable UI work, check loading, empty and error states. Label temporary placeholders so they cannot be mistaken for saved data.

## Verify and close the scoped work

- **Implemented** means the scoped changes are present and their revision is identified.
- **Verified** means every required acceptance check passes against that revision in its required environment.
- **Blocked** applies to the specific work or check that cannot proceed. Record the cause and what would unblock it. A check that runs and fails is **Failed**.
- **Complete** applies only to the scoped unit after every required check passes and its evidence is recorded. Phase gates apply independently. Track implementation and verification separately. Leave unavailable required checks open and explain what remains unverified.

Match evidence to the criterion. For automation, record the command or CI run, revision, environment and result. For manual checks, record the scenario, tested revision, environment or device, relevant role, observed result and evidence link when available. Local demo evidence supports the local demo scenario. A required signed-in native journey needs evidence from that journey.

Record details and evidence links in the active spec's checklist or evidence section. For an active GitHub spec, record evidence on its issue. For work without a spec, use the governing issue or PR. When tracked status changes, update the Progress Tracker with the concise status, evidence link and any remaining blocker.

The approved guidance decisions and walkthrough belong to [#34](https://github.com/dilutest02-sys/solvmate/issues/34).
