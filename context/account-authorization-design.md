# Owner, Student and Parent Account authorization

Status: Interview COMPLETE. The Owner confirmed the final shared design with “proceed” on 2026-11-15 after accepting Q1–Q19 and reviewing the final summary. The policy frontier is empty; implementation parameters and verification remain for scoped feature specs. This is design completion, not runtime implementation, a completed feature spec or Phase 1 completion.

## Existing accepted boundaries

- One Owner, one Student experience and no co-teacher role; see ADR 0001.
- Each Parent Account is Owner-invited, signed in and linked to one child. A child may have multiple independently revocable Parent Accounts.
- Linked parents receive the same Owner-selected Parent View. Lesson playback and raw career evidence are excluded; Career Dossiers require Owner publication.
- Activation and First Required Study Date retain their accepted meanings and content-readiness requirements.

## Accepted interview decisions

### Q1 — Separate identities

Each signed-in identity has exactly one role: Owner, Student or Parent. V1 has no automatic role conversion or role switcher. An invitation addressed to an existing Student identity creates a conflict rather than silently converting it or adding Parent permissions. Q6 records the accepted conflict handling.

### Q2 — Invitation acceptance and identity binding

Acceptance requires signing in with the invitation's verified email address. Forwarding the invitation grants another identity no access. After acceptance, access is bound to the accepted identity; subsequent email changes preserve that identity's access. Changing the authorized person requires revocation and a new invitation. Q7 settles lifetime, replacement and repeated acceptance; Q11 settles conflicting-child handling.

### Q3 — Student Suspension

Suspension pauses Student learning access and study obligations, preserves existing records and existing Parent access, and creates no new Study Debt during the pause. Suspended Students cannot submit new learning activity or earn rewards. Parent revocation is a separate Owner action. Q14 settles suspension boundaries, pending saves and streak treatment; Q9 settles resumption.

### Q4 — Owner recovery

Normal login recovery recovers the existing identity. Replacing a lost Owner identity requires an explicit, verified and audited administrative recovery procedure that preserves existing Solvmate records. A new identity using the same email gains no automatic Owner authority. Q10 settles the recovery route; its operational runbook and verification checks require a later spec.

See [ADR 0006](../docs/adr/0006-exclusive-account-roles-and-identity-bound-access.md) for the identity-bound access trade-off.

### Q5 — Parent invitation entry

A valid Parent Invitation routes its recipient directly into Parent acceptance without creating a Student account. Ordinary Student signup is separate; an expired or invalid Parent Invitation grants no role automatically. Accepted 2026-11-15.

### Q7 — Invitation lifetime

Parent Invitations expire after seven days. A replacement invitation invalidates earlier unused invitations for the same recipient and child. Acceptance works once; retrying an already accepted invitation creates no additional access. Accepted 2026-11-15.

### Q9 — Return from Student Suspension

Only the Owner restores Student access and chooses when required study resumes. Access resumes immediately; obligations default to the following day. Earlier debt and earned progress are preserved, and suspension days are excluded from missed-day penalties. Accepted 2026-11-15.

### Q6 — Existing-role conflicts

Accepted after scenarios: a Parent Invitation addressed to an existing Student or Owner identity stops with an explanation and changes no records or permissions. Use a separate identity for Parent access; the Owner may withdraw the mistaken invitation and invite another email. A mistaken Student signup requires a separate Owner-reviewed correction, not automatic conversion during invitation acceptance. Q13 defines eligibility for that correction.

### Q8 — Parent revocation enforcement

Accepted after scenarios: revocation denies subsequent protected requests and report downloads even while the parent remains signed in. Clear protected information when the app receives notice. An offline device may retain already displayed information until it reconnects; previously downloaded PDFs cannot be recalled. Signing in does not itself restore child access. This aligns with ADR 0003's current-access checks on report retrieval.

### Q10 — Owner recovery authority

Accepted after scenarios: when normal account recovery fails, use a documented manual recovery operation through trusted hosting/database administration access. The Owner or a trusted technical operator verifies the replacement login and authority to recover Solvmate, transfers Owner authority while preserving curriculum and student records, removes the former identity's Owner authority in the same operation, and records who performed recovery and why. No second in-app Owner is required. Prepare and test the procedure before launch; do not execute recovery as part of this interview.

### Q11 — Parent child-link changes and reinstatement

Accepted: an explicit Owner action revokes the old child's access before issuing a new invitation for the correct child. Show both children's names before confirmation; invitation acceptance never silently replaces an existing child link. Restoring revoked Parent access requires a fresh invitation.

### Q12 — Reuse of a former email

Accepted: a new identity using a parent's former email receives none of that parent's access. Existing access remains with the original identity. Authorizing another person requires a fresh Owner invitation.

### Q13 — Mistaken unused Student signup

Accepted: the Owner may explicitly correct a mistaken Student signup into a Parent invitation flow only if it has never been activated and has no learning/reward history. Audit the correction; it does not itself accept the Parent Invitation. Activated Students require a separate Parent identity. This is a narrow Owner-reviewed correction, not automatic role conversion.

### Q14 — Suspension boundaries and pending work

Accepted: preserve accepted work/rewards and pending answers for recovery, but do not automatically finalize pending work or grant rewards while suspended. Stop further learning when notified. Excuse the unfinished target on the suspension date, preserve older debt, and freeze the existing streak on excused suspension dates without adding days. After restoration, validate recovered work under normal rules before acceptance. Operational timing and validation must be specified and verified in the implementation spec.

### Q15 — Parent permissions

Accepted: V1 Parent View is read-only for learning records. Parents may view approved progress/published reports, download permitted PDFs and manage their own login. Targets, debt, completion, child links and access require Owner action. Parent context submissions require a separately agreed feature.

### Q16 — Student archival

Accepted: archival preserves historical records, ends Student learning access and all linked Parent access to the child, and invalidates unused invitations. Show these effects before Owner confirmation. Returning requires explicit restoration and fresh Parent Invitations. This differs from temporary Student Suspension, which preserves existing Parent access. Q17–Q19 settle returning Students' continuation; archival is not deletion or a fresh start by itself.

### Q17 — Returning Student continuation and identity recovery

Accepted: restore a returning Student's preserved record by default after Owner approval, including completion, earned rewards and learning history. Original-login sign-in identifies the archived record but does not itself restore access. A replacement login requires verified, audited recovery that reconnects the same Student record and removes the former login's access; names or matching emails alone do not authorize linkage. Avoid duplicate progress and first-completion rewards. Fresh Parent Invitations remain required after archival.

### Q18 — Archived absence and resumed obligations

Accepted: archived months create no Study Debt or missed-day penalties. The Owner chooses a new required-study date on return. Preserve debt recorded before departure for separate Owner review. Preserve historical streak achievements, but start a new current streak after the long archived absence; do not count absent days as study. This differs from the accepted streak freeze during temporary suspension.

### Q19 — Return review and course compatibility

Accepted: use a short review of earlier learning to identify reinforcement needs, then continue suitable next work without erasing earlier completion or earned rewards. Preserved completion is not proof of current retention. Resume unfinished work from the saved checkpoint when its edition remains usable; changed/unavailable content follows accepted Course Path, withdrawal and approved-replacement rules. Replays do not mint another first-completion reward. The review's exact format and selection mechanics require a scoped implementation spec.

## Implementation evidence and gaps

- `lib/identity/contracts.ts` currently exposes Owner/Student principals only. `lib/server/identity/service.ts` provisions unfamiliar non-founder identities as Students; Parent invitation entry must be designed before extending this behavior.
- `prisma/schema.prisma` still describes Parent capabilities and one token grant per child. These are superseded historical structures requiring a later scoped migration, not the accepted signed-in Parent Account model.
- Existing identity routing blocks suspended/archived Students, but the identity service has no suspension/restoration operation. The newly accepted suspension policy is not implemented.
- Owner resolution currently includes a founder-email branch as well as stable identity/membership checks. Accepted identity-bound authority and email-change behavior require focused verification in a later spec.
- No application code, schema, migration, deployment or external messaging is changed by this interview.

## Open design tree

- Q1–Q19 settle the current policy tree. No unanswered product-policy branch remains on this interview frontier.
- Final shared-design confirmation received on 2026-11-15; the interview is complete.
- Implementation specs must separately define and verify operational recovery, identity-linking proof, suspension save boundaries, authorization/migration and publication checks. Settled policy is not proof of implemented behavior.

Implement through scoped feature specs that follow this Owner-confirmed design and the existing phase gates. No runtime work is authorized by the interview-completion update itself.
