# Learning Evidence, Mastery and FSRS Authority

Design interview begun 2026-11-15. Status: IN PROGRESS. Recommendations below are proposals awaiting Owner answers, not accepted policy or implementation instructions.

## Existing boundaries

- Lesson Completion, Subject Concept Mastery and Learning Skill Proficiency are distinct; see [the glossary](../GLOSSARY.md).
- Preserve original attempts and assistance history after retries, recovery and compatible progress carryover. Reading, playback, time spent and winning a quiz alone do not demonstrate mastery.
- FSRS schedules Subject Concept question reviews. Learning Skills and their practice follow the authored Course Path; no separate 2+5 reinforcement rule applies.
- Pending work requires normal validation. Resets prevent stale learning writes; Prototype Data is excluded from real student history.
- Existing prototype mastery engines and FSRS writers are historical implementations, not alternate production authorities. The [production plan](v1-production-architecture-plan.md) requires their consolidation through later scoped specs.
- [ADR 0003](../docs/adr/0003-module-ownership-and-transactional-outbox.md) already assigns these records to Learning Evidence & Review and excludes reporting as a writer. Q1 sharpens evidence acceptance across activity sources rather than reopening module ownership. AI outages are not incorrect answers; fallback methods retain distinct evidence.

## First decision frontier — awaiting answers

- **Q1 — Official learning authority:** One server-controlled acceptance process validates learning evidence from all sources and owns its effects on mastery and subject review schedules. Clients, lesson HTML and AI evaluators submit observations or proposed assessments rather than directly setting official outcomes.
- **Q2 — Attribution:** A multi-concept activity affects only the concepts and Learning Skills its approved criteria actually assess. Missing or ambiguous attribution remains insufficient evidence rather than assigning the overall result to every tag.
- **Q3 — Passage of time:** Overdue reviews flag review due or retention not recently verified separately from historical demonstrations. Elapsed time alone is not an observed wrong answer and does not erase demonstrated history or Lesson Completion; an actual failed assessment may change current mastery. Existing nightly retrievability refresh without an extra stability-decay multiplier remains in force.

## Dependent branches to examine

After the first frontier: evidence eligibility and familiarity; independent versus assisted demonstrations; mastery and proficiency criteria; AI uncertainty and corrections; review enrollment, card identity and rating authority; interactions among review, repair and Opening Viva; delayed/recovered evidence ordering; reassessment and Owner intervention. Recompute these branches after each answer rather than treating this list as accepted policy.

## Documentation and implementation boundaries

Record settled terminology in the glossary and durable trade-offs in ADRs when warranted. Final shared-design confirmation remains required after the policy frontier is empty. This interview does not implement a runtime/schema change, switch data authority or complete Phase 1.
