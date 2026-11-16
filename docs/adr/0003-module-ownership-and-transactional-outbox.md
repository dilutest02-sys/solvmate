# Module ownership and transactional outbox

Accepted decisions, 2026-11-14; awaiting final shared-understanding confirmation. Solvmate remains one application with business modules that own their rules and database writes; screens and background tasks invoke the responsible module's operations. This concentrates policy changes and prevents competing implementations across callers. The responsibility map below is accepted; concrete interfaces belong in implementation feature specs.

Accepting a Lesson Completion, its promised XP, eligible perk consumption, any Chest Entitlement and its saved Completion Outcome is one database transaction. Each responsible module enforces its rules within that shared transaction. A retry returns the saved outcome without granting rewards again, preserving the existing authoritative-completion requirement.

Required background-work records commit in the same transaction as the business change that requires them. This transactional outbox avoids losing work between saving the business result and contacting an external service. Trigger.dev or background AI outages do not block otherwise eligible lesson completions or their committed rewards; dependent summaries and reports remain pending and catch up later. Live AI activities follow the fallback policy below.

## Accepted recovery behavior

Accepted in the second interview round, 2026-11-14:

- Repeated delivery of the same background job must not duplicate its saved effects, including learning evidence or rewards. A completed job is recognized on retry. Durable task identity, transactional effect checks and the worker-claim rules below protect saved effects; this is not a claim of exactly-once delivery or one external provider invocation.
- Work started before a learning reset cannot write its results into the new learning state. Completion of an old job must not restore archived learning history.
- A delayed parent summary may show the last available information with its update time and a clear indication that new progress is processing. Directly saved lesson completion and XP remain current independently of background summaries.
- Persistent failures receive bounded automatic retries. After exhaustion, preserve the failed work and expose an Owner-visible failure notification/status so it can be retried after correction. A failed report does not undo saved student progress. The dashboard controls and retry budgets below define the initial policy; no external notification channel is selected.

Accepted Q10, 2026-11-14: when live voice/AI becomes unavailable, preserve submitted work and offer an approved structured-question fallback where suitable, recording its evidence separately from a voice interview. If no suitable fallback exists, preserve progress and offer retry. Service outages do not count as incorrect answers, establish mastery or complete unfinished activities.

Accepted clarified Q8 and Q9, 2026-11-14:

- Career Dossier generation creates drafts for Owner review. When corrected draft B is requested after draft A, A finishing later cannot replace B as the latest draft; retain A as an identifiable older result where appropriate. The currently published dossier stays published until the Owner explicitly replaces it. Draft generation does not publish a dossier.
- Parent access is checked on every report/PDF retrieval, including after generation completes. Removing an incorrectly linked Parent Account's access prevents subsequent downloads even if that account requested the report while access was active. Previously downloaded files cannot be retracted through this check.

Accepted Q11–Q13, 2026-11-14:

- Each Career Dossier generation request uses identifiable, fixed source inputs. Corrections made during generation require a new draft request; a draft must not silently mix old and new inputs.
- If a paid AI request loses its response and its outcome is uncertain, first attempt provider-supported recovery or status lookup. If the uncertainty cannot be resolved, expose an uncertain-result state and require Owner approval before another potentially chargeable attempt. This differs from an ordinary confirmed failure and must not be hidden by automatic retries.
- The Owner dashboard exposes failed background work with the affected student, task, safe failure explanation and attempt history, plus retry and dismiss controls. Retry preserves task identity and duplicate protection. Dismissal records the Owner's decision without changing earned progress. Sensitive student content is excluded from technical error logs.

Accepted Q14–Q16, 2026-11-14:

| Module | Responsibility |
| --- | --- |
| Identity & Access | Accounts, activation and parent–child permissions |
| Course & Publishing | Lesson ordering, drafts and published Course Path Snapshots |
| Authored Lessons | Compilation, validation and playback-event interpretation |
| Learning Evidence & Review | Attempts, Subject Concept Mastery, Learning Skill Proficiency evidence and FSRS |
| Completion | Accepting Lesson Completion and coordinating its single saved reward outcome |
| Study Planning | Daily plans, study time, breaks and debt |
| Rewards & Prizes | XP rules, chests, currencies, perks and prize claims |
| Career & Reporting | Career analysis, dossier drafts, approved reports and parent summaries |

Completion invokes reward rules within its shared database transaction; screens and workers use these module operations. Reporting can read authorized learning information but cannot mutate mastery.

For ordinary transient background failures, the initial policy is five execution attempts total: the first attempt and retries after approximately 1 minute, 5 minutes, 30 minutes and 2 hours following successive failures. Confirmed permanent errors stop earlier; uncertain paid AI requests follow their separate Owner-approval policy. Live student activities use their own fallback rather than this background retry schedule.

Dispatch is attempted promptly after commit, with a recovery scan approximately every minute while services are healthy. Pending work remains durable until Trigger.dev acknowledges acceptance. Acceptance of a task and completion of its processing are distinct states; dispatch acknowledgement alone does not prove the task succeeded.

Accepted Q17–Q20, 2026-11-14:

- Workers use expiring claims. A replacement receives a new claim, and a stale worker cannot save over its result. Claim checks and duplicate protection apply at database commit. External provider calls still follow the uncertain-request policy; database fencing alone does not guarantee one external invocation.
- Work payloads identify their format version. Compatible older jobs remain supported; unsupported formats are preserved with an Owner-visible failure rather than guessed at or discarded.
- After a multi-day processing outage, reconcile missed study days chronologically per student using each day's recorded plan and evidence, once per period. Delay alone adds no extra debt or removes study time. Requests depending on an unfinished prior period reconcile it first or expose pending processing instead of guessing its outcome.
- Initial background-work scope: progress-summary updates after relevant learning changes; study-day reconciliation and due-review projection refreshes; requested career-analysis drafts and report/PDF assets. Lesson acceptance, reward grants, access checks and explicit dossier publication remain immediate database operations. Live voice uses its own request/fallback flow. Scheduled reconciliation must durably register its due work; it does not depend on a student producing an event that day.

## Accepted parent-report cadence

Accepted after the reporting-cadence discussion, 2026-11-14: collect learning evidence daily and keep basic progress current, with no routine detailed daily parent report. Publish a concise Weekly Parent Report covering participation, learning progress, a strength, an area needing support and one practical next step. Once a month, include a four-week trend comparison in that week's report instead of requiring a separate monthly document. Report sparse evidence explicitly and distinguish practice improvement from demonstrated retention.

Career Dossiers remain separate: generate meaningful updates when sufficient evidence is available, with explicit Owner review and publication. A weekly parent report does not require a weekly career conclusion. Important concerns go to the Owner first, who decides whether parent contact is needed before the next weekly report. This cadence does not authorize an external messaging channel or automatic publication of Career Dossiers. Reporting-window boundaries and report delivery/publication mechanics belong in the reporting feature spec.

## Accepted module and recovery boundaries

Accepted Q21–Q24, 2026-11-14:

- Parent reports and Career Dossiers read authorized learning records without changing mastery, attempts or review schedules. Such changes pass through Learning Evidence & Review. Modules use approved queries or reporting views for reads and invoke the owning module's operations for writes. Completion coordinates its transaction by invoking the responsible modules; connections, transaction handling and outbox delivery are shared infrastructure.
- Background messages carry protected-data references, task/student scope, source-data revision, reset generation and payload version. Sensitive source material remains in protected storage; fixed snapshot references preserve reproducibility. Workers validate their authorized scope and reset generation before reading inputs or committing effects. Parent retrieval separately checks the Parent Account's current access.
- Delivery to Trigger.dev has its own five-attempt budget, separate from the five execution attempts per logical task. Use the same approximate delays of 1 minute, 5 minutes, 30 minutes and 2 hours. Preserve exhausted delivery work and alert the Owner. Recovery scans respect retry times and exhaustion; repeated delivery does not create a fresh execution budget for the same task. An uncertain acceptance acknowledgement may require redelivery using the same task identity.
- Optional report work may be cancelled. Required day-end accounting remains outstanding until successfully processed or explicitly resolved through an audited Owner correction. Dismissing a notification does not mark accounting complete or remove the underlying obligation.

## Confirmation and implementation boundary

All interview questions Q1–Q24 and the reporting-cadence decision are settled. Final confirmation of the shared design remains pending. This document records design decisions only; it does not claim implemented producers, dispatchers, workers, reports or recovery UI.

Feature specs must make concrete the module signatures, event/topic names, worker claim duration/renewal, job-state fields, atomic uniqueness/fencing checks, provider-specific recovery capabilities, retention policy, reporting-window boundaries and activity-specific fallback contracts. They must prove atomic business/outbox writes, retry and crash recovery, concurrent/stale worker rejection, reset/access isolation, chronological day reconciliation, bounded attempts and report ordering/publication. Those implementation details do not authorize changes to the accepted policies.

The existing OutboxEvent and JobRun schema is a foundation, not proof of this delivery contract. Any needed schema or runtime work requires its own feature spec. The pending Phase 1 API/deployment unit remains unchanged.
