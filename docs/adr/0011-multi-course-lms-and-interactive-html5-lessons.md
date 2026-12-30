# Multi-course LMS, interactive HTML5 mini-apps, and Mobile-Web V1 scope

Accepted 2026-12-30 by the Owner as the governing product and platform pivot for Production V1. Supersedes the single-track restriction in [ADR 0001](0001-single-student-experience-and-required-course-path.md) while retaining one unified Student experience per course (no Regular/VIP split).

## Decisions

1. **Multi-course LMS.** Solvmate is a multi-course LMS: the Owner creates, manages and assigns multiple courses, and each Student sees only the courses assigned to them. `how_to_learn_v1` (Brain Mastery / How to Learn) remains Course #1.
2. **Courses as interactive mini-apps.** Each course acts as an interactive mini-app supporting videos, visual infographics, light interactive HTML5 learning games (rendered inside a sandboxed iframe with a minimal postMessage bridge), and server-graded checks. Courses and lessons may be authored through Owner Lab Studio or an Owner AI-Agent API.
3. **Mobile Web first.** Production V1 ships and verifies on Mobile Web (Vercel) first. Native Android, iOS, and TalkBack/VoiceOver verification are explicitly deferred until the Mobile-Web product is complete and proven.
4. **Owner + Student only for V1.** Parent Accounts, Gamification Chests/Prizes, Career Dossier, Snapshot Rollback History (`#47`), and Multi-Hop Carryover (`#8`) are deferred/excluded from V1.

## Consequences

- Phase 1 closes on the Mobile-Web Gate (with native/iOS/VoiceOver deferred under this ADR).
- Later V1 specs must model course catalog, per-student course assignments, sandboxed HTML5 lesson playback, server-graded checks, and Owner Lab Studio / AI-Agent authoring within the Mobile-Web scope.
- Existing legacy/deferred designs and ADRs covering Parent access, Chests/Prizes, Career Dossier, rollback history or multi-hop carryover remain historical references and do not block V1 delivery.
