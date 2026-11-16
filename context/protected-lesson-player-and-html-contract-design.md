# Protected Lesson Player and Versioned HTML Contract

Status: AWAITING FINAL SHARED-DESIGN CONFIRMATION — design interview begun 2026-11-15. The Owner accepted Q1–Q5, Q6–Q11 and Q12–Q18 in successive rounds with “yes to all.” The product-policy frontier is empty. This sharpens the remaining details of the previously accepted [Lesson Player design](course-path-and-study-session-design.md); it does not reopen its Q1–Q16 decisions or authorize runtime implementation. Final shared-design confirmation remains pending.

## Accepted decisions

### Q1 — Supported platforms

Every published Lesson must work on Android and iOS phones/tablets and current Chrome, Edge and Safari browsers. Platform-specific controls may differ when the learning task and completion requirements remain equivalent. Publication requires validation against an explicit platform list; precise browser/OS support versions and representative devices remain implementation-spec obligations.

### Q2 — Completion requirement menu

Studio offers Owner-selected combinations appropriate to each Lesson:

- Reading/exploration: required steps and final confirmation.
- Quiz/practice: registered questions and an explicit passing threshold.
- Interactive task: named milestones, such as completing a graph exercise.
- Reflection/mind map: required submission, with any evaluation requirement stated separately.
- Video: required playback coverage plus any selected takeaway activity.

There is no hidden default pass mark. Elapsed time alone never completes a Lesson. Q6–Q8 below settle requirement combinations, quiz retries and video coverage; numerical thresholds remain explicit Owner choices per edition. Existing independent/assisted-evidence and server-authoritative completion rules remain in force.

### Q3 — Resource approval

Lessons may use uploaded assets and a small, explicitly approved external-provider list. A new provider requires Owner approval before publication. Provider approval is separate from approval to publish an individual Lesson. Q9 below selects the initial list; unknown scripts, tracking and unapproved connections remain blocked under the earlier accepted design.

### Q4 — Contract upgrades

A Lesson Edition continues using its original supported communication contract when Solvmate changes its contract. Do not silently convert published content. Preserve compatibility for editions still in use. If a security issue makes a contract unsafe, block affected playback through the established recovery process. Upgraded content becomes a newly validated Lesson Edition. See [ADR 0007](../docs/adr/0007-preserve-published-lesson-contracts.md).

### Q5 — Saved checkpoint continuity

Closing the app or leaving a Lesson unfinished for weeks does not automatically expire its last server-saved checkpoint, subject to Lesson Withdrawal and current account access. A checkpoint includes submitted answers, accepted steps, revealed hints and the position needed to resume. Unsent local work remains visibly pending. Expiry of temporary device control requires reconnecting without erasing saved progress. Q10 below settles local pending-work continuity. This decision does not establish a general personal-data deletion/retention policy.

### Q6 — Combined requirements

The Owner explicitly selects required activities in a mixed Lesson. Every selected requirement must be satisfied; optional activities cannot compensate for an unfinished required activity.

### Q7 — Quiz thresholds and retries

The Owner explicitly sets each quiz's passing threshold. Students may retry missed questions after feedback. Repeated answers to the same question do not increase the number of distinct questions passed. Preserve first answers, mistakes and assistance history even when later corrections meet completion requirements.

### Q8 — Video coverage

Required coverage is explicitly Owner-selected. Count unique watched sections rather than accumulated repeat playback: watching the same minute three times covers one minute; seeking past an unwatched section leaves it incomplete. Playback records participation, not proof of attention or understanding. Exact permitted playback behavior and coverage measurement require a scoped implementation spec.

### Q9 — Initial external-provider list

Initially approve YouTube for video. Images, diagrams, audio and lesson scripts are supplied as approved uploaded assets. Other external services require separate approval. This provider choice does not exempt integrations from the accepted resource restrictions or platform/publication checks; exact permitted requests and integration behavior must be verified before implementation approval.

### Q10 — Unsent local work

Pending answers survive app closure on the same device until successfully saved or explicitly discarded, without automatic age-based deletion. Bind them to the original Student and Lesson Edition. Sign-out hides them from other accounts; recovery still checks current access and Lesson Withdrawal. Explain that uninstalling the app or clearing browser storage can lose unsent work. This is temporary-disconnection recovery, not guaranteed durable offline storage or an override of separately defined data-deletion policies.

### Q11 — Outdated app recovery

An app unable to run an assigned edition's contract shows “Update Solvmate to continue” before starting that Lesson. Preserve saved progress and offer supported-browser access where available. Treat the blocked activity as unavailable content under the existing study-obligation rules; do not create debt caused by that unavailability.

### Q12 — Hints and feedback ordering

Students may request a hint before answering; record when their first answer was already assisted. Correct answers and explanations normally appear after submitting an attempt. Keep assistance available without treating assisted success as independent understanding.

### Q13 — Reflection and milestone validation

Before publication, each activity declares its completion condition, such as a non-empty reflection submission, specified mind-map connections or a graph target. Submission-only activities record participation. Correctness claims require an explicit supported evaluator; Lesson HTML cannot simply declare success.

### Q14 — Provider removal or failure

If an approved provider becomes unsafe or stops working, stop affected required activities with recovery guidance and preserve saved work. Show the Owner the affected editions. Resource replacement requires a newly validated Lesson Edition; do not silently change published content or grant completion for unavailable work. Existing suitable-alternative and content-unavailability/debt protections remain in force.

### Q15 — Contract retirement

Retain a safe older contract while any edition remains launchable or resumable under it. Retirement requires an Owner-reviewed affected-edition list and replacement/recovery plan. Preserve readable saved history. Security blocking remains the emergency exception. See ADR 0007.

### Q16 — Compatible replacement activities

Studio shows an explicit old-to-new activity comparison before Owner approval of progress carryover. Match by activity identity and unchanged meaning, never by screen position or title alone. Changed question wording, answer criteria or required interaction needs fresh work; unchanged questions may carry over with explicit approval. Retain source-edition history and avoid duplicate evidence/rewards.

### Q17 — Pending work on the former controlling device

After takeover, reject stale submissions from the former controlling device and preserve its pending answer separately without overwriting accepted work on the current device. The Student may explicitly recover that work through the controlling device under current validation rules. Recovery does not make the stale submission automatically accepted.

### Q18 — Save acknowledgement and control recovery

Clearly distinguish “Saved” from “Waiting to save.” Recheck current access, Lesson Withdrawal and controlling-device authority on reconnect and return from the background. Connected players receive withdrawal/takeover notices promptly. When temporary control expires, reconnect to reclaim it if uncontested; if another device controls the session, require explicit “Continue Here.” Expiry never deletes saved progress. A local save or acknowledgement from HTML alone is not server confirmation.

## Interview frontier and implementation obligations

No product-policy question remains open after accepted Q1–Q18. Final shared-design confirmation is pending. Owner-selected numerical thresholds are per-edition authoring choices rather than unanswered global policy questions.

Later scoped feature specs must make the engineering choices explicit and verify them: supported browser/OS versions and representative devices; normalized manifest/event schemas and supported evaluators; precise resource requests and provider integration restrictions; video coverage measurement; checkpoint payload/acknowledgement and account-isolated local storage; duplicate-safe recovery of former-device work; control lease durations and notification/revalidation mechanisms; and publication/retirement checks. Do not infer that these controls are implemented from existing schema fields or legacy code.

Verification must cover exact validated content, web/native equivalence, source/session/channel/event validation, preview isolation, server-authoritative outcomes, assisted versus independent evidence, unique video coverage, retries and duplicate suppression, sign-out/account isolation, saved/pending recovery, takeover races, withdrawal/provider failure, contract upgrades/retirement and no debt caused by content unavailability. Existing phase gates and one-spec-at-a-time implementation rules remain in force.

No schema, code, dependency, deployment or phase-status changes are claimed.
