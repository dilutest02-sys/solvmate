# Atomic Lesson Completion and Reward Receipts

Design interview begun 2026-11-15. AWAITING FINAL SHARED-DESIGN CONFIRMATION; Owner accepted Q1–Q14 across three rounds with “yes to all.” The policy frontier for this completion/receipt interview is empty. This document does not authorize runtime, schema, deployment or phase changes.

## Existing accepted constraints

- Lesson requirements and server acceptance govern completion; completion does not establish mastery.
- Completion, promised XP, eligible perk consumption, Chest Entitlement, saved Completion Outcome and required background-work records commit atomically. Background-service outages do not block otherwise eligible completion.
- Retrying the same accepted submission returns its saved outcome. A new Replay has its own outcome and earns no additional Lesson XP or chest.
- First-completion credit, XP Surge consumption and chest eligibility occur once per Student and Lesson across enrollment resets. Publication and restoration do not mint another first reward.
- Sessions pin their Lesson Edition. Current access, withdrawal, reset and device-control protections still apply. Pending local work is not official completion.
- Chest opening is distinct from earning a Chest Entitlement. An opening saves one draw and its resulting rewards; retries cannot reroll it.

Sources: [Course Path design](course-path-and-study-session-design.md), [module ownership ADR](../docs/adr/0003-module-ownership-and-transactional-outbox.md), [production plan](v1-production-architecture-plan.md), [authorization design](account-authorization-design.md).

## Known implementation gap

The existing schema and older production-plan transaction description scope first-award uniqueness to enrollment. The later accepted Course Path design requires lifetime Student/Lesson protection across resets. A later scoped implementation/migration spec must reconcile this; this interview does not modify the database.

## Accepted Q1–Q6, 2026-11-15

- Q1: Recover a committed completion after a lost response or app closure by retrieving its saved receipt; show pending confirmation until its status is known and show the original result when recovered.
- Q2: Consume one queued 2x XP Surge use only for a first, XP-bearing required Lesson completion; exclude retries, Replays, Opening Viva, repairs, games and time XP. Queue uses without multiplying multipliers.
- Q3: Keep earned unopened chests available without inactivity expiry while the Student retains access; later effort changes or policy edits cannot improve or reroll an earned chest.
- Q4: Owner-configured first-completion XP is shown before launch and fixed for that Lesson Session.
- Q5: Delayed effort calculations do not block completion or lose its promised chest; opening waits for the correct fixed effort inputs rather than guessing a tier.
- Q6: Incorrect saved awards require an explicit audited Owner correction; preserve original receipts and record the reason and adjustment separately. Permitted balance effects remain a subsequent decision.

Q1–Q6 are accepted policy. Suspension blocks access without deleting earned unopened chests. XP Surge grants queue uses rather than stacking multipliers. Q4's saved outcome shows base XP, applied Surge and actual total. Q5 saves completion, XP and the promised Chest Entitlement together, with opening visibly pending until the correct effort calculation is available. Subsequent Q9/Q12 settle correction balance effects.

## Accepted Q7–Q10, 2026-11-15

- Q7: Explicitly configure both base XP (including zero) and chest eligibility per Lesson Edition; zero XP does not consume Surge or silently remove a configured chest.
- Q8: Use the session's pinned reward policy and an effort window ending before its first launch, fixed at launch even when calculation is delayed. Later activity and reopening do not improve that chest's basis. Effort formula and insufficient-history treatment remain separate decisions.
- Q9: Correct reward shortfalls through linked additional awards; for system-caused excess, preserve legitimately earned XP, avoid negative spendable balances and do not automatically undo spent prizes. Show an Owner effect preview before any permitted adjustment. Subsequent Q12 settles excess recovery.
- Q10: Apply an available queued Surge at server acceptance of an eligible completion, rather than reserving a use for an unfinished Lesson. Before acceptance, show any multiplier as provisional.

Q7–Q10 are accepted policy. XP and chest eligibility are separate explicit publication choices. The guaranteed base XP is fixed at launch; Surge availability is evaluated at accepted completion, and retries preserve the saved multiplier. The chest's effort window ends before the session's first launch and does not move on resume; later activity cannot improve it. Delayed calculation uses those fixed inputs. Q9 and subsequent Q12 together define shortfall/excess correction policy.

The accepted delayed-effort behavior also needs later schema work: the current Chest Entitlement requires a resolved effort snapshot, whereas the accepted contract must durably preserve a promised entitlement before its calculation finishes. A later feature spec must define the pending representation and protect its pinned policy/window without inventing a tier.

## Accepted Q11–Q14, 2026-11-15

- Q11: Use available eligible closed days within the fixed effort window for a new Student, identifying limited history. With no eligible history, use an explicit introductory Bronze tier rather than treating absent evidence as poor mastery. Exact effort formula and full probability distributions require a separate rewards-policy decision before implementation.
- Q12: For system-caused excess, allow only an explicit Owner correction of the identifiable unspent/unconsumed excess, with preview and explanation; forgive already spent/consumed excess without negative balances, future-reward withholding or automatic prize cancellation. Preserve original receipts and legitimate awards; intentional abuse is outside this system-error rule.
- Q13: Recover an interrupted chest opening from its saved result and reward history, showing opening as pending until confirmed. Animation or app closure does not grant or consume another reward, and the reveal can be revisited without rerolling.
- Q14: Ordinary learning-progress resets preserve earned reward history, balances, unused perks and unopened chests, while preventing old learning submissions from writing into the new state. Any distinct reward-reset operation needs its own explicit scope preview and approval; no reset is executed here.

Q11–Q14 are accepted policy. Introductory Bronze is an explicit no-history rule, not a guessed result when existing history is delayed. Q12 applies to system-caused excess, including identifiable unused reward grants; it does not authorize silent receipt changes or erasing legitimate awards. Q14 preserves earned rewards across ordinary learning resets without permitting stale learning submissions or background jobs to write into the new learning state. A reset does not make a previously completed Lesson eligible for another first reward.

## Confirmation and remaining implementation obligations

Q1–Q14 are settled; final confirmation of the shared design is pending. [ADR 0008](../docs/adr/0008-pin-chest-effort-basis-at-lesson-launch.md) records effort pinning, and [ADR 0009](../docs/adr/0009-preserve-earned-rewards-and-audit-corrections.md) records preservation and correction trade-offs.

Separate rewards-policy work must settle the exact effort formula/window length, complete rarity distributions, card grant values and general perk lifecycle before those features launch. Q11 explicitly leaves that numerical policy separate; this interview does not silently approve the older production-plan proposals. Intentional abuse and any distinct reward-reset policy also require their own decisions. These are boundaries of this interview, not claims of production readiness.

Later scoped implementation specs must reconcile lifetime first-reward identity with enrollment/reset isolation; support an atomic promised chest with unresolved effort; preserve launch-time base XP/policy/effort inputs and acceptance-time Surge; and implement authorized retrieval/corrections without modifying original receipts. Verify duplicate/concurrent submissions, transaction rollback, retries after lost responses, app restarts, chest opening concurrency/reveal recovery, access/withdrawal/device-control races, delayed effort, new-Student tiers, zero-XP/chest combinations, shortfall/excess adjustments and reward continuity across resets. No runtime test results or phase completion are claimed.

## Documentation boundary

Record accepted answers as the interview proceeds. Add glossary terms when their meaning is settled and ADRs only for consequential trade-offs. Seek final shared-design confirmation after the decision frontier is empty. Implementation requires later feature specs under existing phase gates.
