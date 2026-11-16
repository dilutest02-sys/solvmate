# Offline Learning Resume and Single Device Takeover

Status: AWAITING FINAL SHARED-DESIGN CONFIRMATION — design interview begun 2026-11-15. Owner accepted Q1–Q3, Q4–Q7 and Q8–Q11 in successive rounds with “yes to all.” Q1–Q11 are settled; the policy frontier is empty. Documentation only; implementation requires later scoped feature specs under existing phase gates.

## Existing policy baseline

The [Course Path design](course-path-and-study-session-design.md) and [Protected Lesson Player design](protected-lesson-player-and-html-contract-design.md) preserve saved checkpoints and account/edition-bound pending answers, distinguish saved from waiting-to-save work, require server confirmation for official outcomes, reject stale-device writes and preserve former-device work for explicit recovery. Withdrawal, current access, reset isolation and original-study-day validation remain in force. The latter interview still awaits its own final shared-design confirmation.

## Accepted decisions

### Q1 — Student-wide learning control

One controlling learning player per Student covers Lessons, reviews and other credited study activities. Separate browser tabs count as separate players. Starting learning in another player requires explicit Continue Here when control is contested; other devices may view progress without taking control. This extends the earlier lesson-session-only control boundary. See [ADR 0010](../docs/adr/0010-student-wide-learning-control.md).

### Q2 — Offline reopening

The same Student may reopen their previously opened Lesson while offline when its content and required resources remain locally available. Show “Offline — waiting to save” and preserve further work as pending. Reconnection validates current access, withdrawal and device control before accepting work. External resources, including video, are not guaranteed offline. This extends temporary-disconnection recovery without promising full offline Lessons or automatic authority after restarting.

### Q3 — Unconfirmed progression gates

Preserve an offline answer whose result controls access to the next activity, but keep dependent activities locked until server validation succeeds. Already accessible reading/exploration may continue. Explain the blocked dependency rather than implying that a local answer has passed.

### Q4 — Takeover without the former device

An explicit Continue Here transfers control immediately after warning about unsaved work, without permission from an offline, lost or unreachable former device. Restore server-saved progress and explain that answers stored only on the former device cannot appear until it reconnects.

### Q5 — Competing takeovers

The server accepts one competing transfer first. A conflicting request shows that control changed and requires a fresh explicit choice; it must not automatically retry to steal control back. Reconnecting alone never takes control from another player.

### Q6 — Separate recovery of former-device work

The former device may upload pending answers to a separate recovery area without regaining Learning Control. The Student explicitly reviews and selects work to recover on the controlling player. Preserve original attempts and hint history, never overwrite accepted answers, and validate recovered work before it affects progress. Upload is preservation, not automatic acceptance of stale work.

### Q7 — Disconnected time and expired control

Do not automatically credit all minutes claimed after temporary control expires. Preserve answers independently; credit only time the server can validate against engagement and control history, excluding overlapping or stale-device activity. Explain uncredited time and offer the existing separate Owner debt-review route. Original Study Day attribution and duplicate-safe reconciliation remain in force; debt review does not fabricate time or evidence.

### Q8 — Uncontested control expiry

After reconnecting and validating access, automatically reclaim expired control when no other player has taken it, restoring saved and pending work. No explicit takeover is required when uncontested. Offline work remains visibly pending without claiming that control has been renewed.

### Q9 — Conflicting recovered answers and evidence

Preserve a former device's differing answer separately rather than replacing an accepted answer or creating another independent first attempt. If further attempts are allowed, the Student may explicitly submit it as a subsequent attempt, retaining its original source and assistance history. Recovery cannot erase mistakes or turn work done after feedback into independent first-attempt evidence.

### Q10 — Completion versus takeover

Server commit order determines the outcome. Completion committed before takeover retains its receipt and rewards even if confirmation arrives afterward. Takeover committed first blocks stale completion from the former player, preserving its work for recovery through the current controller. Retrying a committed completion retrieves its existing receipt without a new award. Current access, withdrawal and reset checks remain required for new acceptance.

### Q11 — Suspension and learning-reset recovery

Preserve pending answers without accepting learning outcomes during suspension; restoration requires normal validation. After a learning reset, keep old work separately identifiable for reference but prevent it from restoring pre-reset progress, evidence or time credit. Previously earned rewards remain protected. Existing account-isolation and sign-out rules remain in force: only the original Student may recover their work under current access rules.

## Interview frontier and implementation obligations

No product-policy question remains open after accepted Q1–Q11. Final shared-design confirmation is pending. Previously accepted sign-out/account isolation, suspension/archival access, withdrawn-edition recovery and content-unavailability protections continue to apply. Q2 does not promise external-resource availability offline, and Q7 retains separate review when uncertain time affects debt. Exact lease duration, heartbeat/notification design, timing-validation algorithms, bounded recovery payloads and retention/deletion-policy integration remain later implementation-spec obligations, not silently chosen defaults.

## Implementation evidence and boundary

The current Prisma LessonSession has edition/session/event fields but no controlling-device authority or takeover fence. FocusInterval carries deviceSessionId and event keys, without implemented Student-wide control or overlap enforcement. Current V1 API routes cover health/identity/onboarding/activation; legacy learning remains active. These facts do not establish implemented offline recovery or device takeover.

Later specs must define and verify account-isolated local recovery, cached-resource limits, server acknowledgements, duplicate-safe submissions, Student-wide control including browser tabs, takeover/reconnect races, stale-work recovery, timing validation and access/withdrawal/reset protections. No runtime, schema, deployment or Phase 1 status change is claimed.
