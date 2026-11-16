# V1-P1-03 — Single-experience identity alignment

## Status

COMPLETE

## Objective

Make the existing Production V1 identity foundation expose one Owner and one Student experience. Preserve persisted tier columns during this compatibility stage; they are not product distinctions or authorization gates.

## Scope

- Only the tenant Owner may act as a teacher or activate students. Existing non-owner `admin_teacher` memberships fail closed.
- Remove student tier from shared identity DTOs and the V1 foundation UI. Use Owner, Student and Awaiting Activation language.
- Retain historical tier data and database constraints until a separate reviewed migration removes them.
- Record the accepted product model in an ADR and flag historical Production V1 plan language as superseded.
- Do not implement the planned parent-account flow, lesson scheduler, Viva or reward runtime in this identity unit.

## Verification Checklist

- [x] A non-owner `admin_teacher` cannot resolve as Owner or activate a student.
- [x] New and existing student identity responses contain no student tier, while pending students remain gated.
- [x] V1 home, onboarding and pending screens use the agreed product language and show no tier.
- [x] Identity tests, TypeScript compilation and Prisma validation pass.

## Implementation Notes

The repository and service both reject non-owner teacher access. Public identity projections omit `tier`; retained V5 profile compatibility maps every V1 student to the full experience. V1 shell labels use Owner, Student, Course and Awaiting Activation. Historical tier columns are untouched. Verification: 19 identity service checks and the full focused identity suite passed; `npx tsc --noEmit`, `npm run db:validate`, and `npm run check:server-imports` passed.
