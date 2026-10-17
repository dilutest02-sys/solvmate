# SOLVMATE — PROGRESS TRACKER (SINGLE SOURCE OF TRUTH)

## Current Build State
- **Current Phase:** Milestone v0.2 Deck Architecture Redesign (5 Steps Planned)
- **In Progress Spec:** Ready for Redesign Step 1
- **Last Completed Spec:** `15_student_single_concept_practice_and_study_decks.md` (Baseline Functional)

## Spec Execution Checklist
### Phase 1: Foundation, Design System & Database Schema
- [x] `01_project_foundation_and_theme.md` — Expo Router shell, `constants/theme.ts` tokens, and core UI primitives (`ThemedText`, `Card`, `Button`, `MasteryPill`, `CognitiveBadge`).
- [x] `02_supabase_core_schema_and_rls.md` — SQL migration for `profiles`, `teacher_students`, `subjects`, `chapters`, `concepts`, `concept_content_blocks`, `student_curriculum_unlocks`, and `student_mind_map_nodes` + strict RLS policies.
- [x] `03_supabase_questions_mastery_and_fsrs_schema.md` — SQL migration for `decks`, `questions`, `question_concepts`, `question_rubric_criteria`, `student_concept_mastery`, `student_card_fsrs`, `student_review_queue`, and `diagnostic_evaluations` + RLS policies.
- [x] `04_auth_and_role_navigation.md` — Supabase Auth sign-in/sign-up, session restoration, teacher provisioning guard, and `(student)` vs `(teacher)` tab layouts.

### Phase 2: Pure TypeScript Core Engines (Zero UI Coupling)
- [x] `05_pipe_import_parser_v1_v2.md` — Backward-compatible V1 (6-field) and V2 (9-field) pipe parser with escaping rules, validation, and unit tests.
- [x] `06_deterministic_evaluators_and_fsrs.md` — Deterministic MCQ checker (with distractor mapping), fuzzy One-Word evaluator, and pure TypeScript FSRS scheduler + 3-consecutive-correct Review Queue logic.
- [x] `07_concept_mastery_engine.md` — Evidence-based Concept Mastery state machine (`not_assessed` -> `retained_mastery`) and cumulative `1..N` concept query filter.
- [ ] `08_edge_function_ai_reasoning_evaluator.md` — Supabase Edge Function (`evaluate-answer`) calling Gemini Flash for Long Answers and "Help me understand my mistake" step-by-step reasoning diagnosis with timeouts and `needs_clarification` fallback.

### Phase 3: Teacher Workflows
- [ ] `09_teacher_student_management.md` — Teacher Students tab, student roster, student linking, and student detail overview.
- [ ] `10_teacher_individual_mind_map_builder.md` — Expandable hierarchical tree builder for a student's Topics Mind Map (add, rename, nest, reorder, delete nodes, view mastery).
- [ ] `11_teacher_shared_curriculum_builder.md` — Shared `Subject -> Chapter -> Concept Lesson` builder with Markdown notes, image/diagram uploads (Supabase Storage), video links, and per-student curriculum unlock controls.
- [x] `12_teacher_deck_builder_and_pipe_importer.md` — Deck creation (`assigned_deck`, `concept_practice`, `integration_quiz`, `chapter_exam`), V1/V2 pipe import screen with row-by-row validation preview, and student deck assignment.

### Phase 4: Student Learning, Cumulative Quizzes & Exam Diagnosis
- [ ] `13_student_topics_mind_map_viewer.md` — Student Topics tab displaying their personalized expandable Mind Map tree with accessible Mastery Pills and node details.
- [ ] `14_student_curriculum_roadmap_and_lesson_viewer.md` — Gamified shared Curriculum path (`locked`, `current`, `completed`), Concept Lesson viewer (notes, diagrams, videos), and active recall warm-up.
- [x] `15_student_single_concept_practice_and_study_decks.md` — Student Study tab, Assigned Deck sessions, Single-Concept Lesson practice across Thinking Levels 1–5, and FSRS card grading.
- [ ] `16_cumulative_integration_quiz_engine.md` — Stage B Cumulative Integration Quiz flow after `Lesson N` (strictly integrating `Concepts 1..N`), draft progress saving, and quiz resumption.
- [ ] `17_exam_and_mistake_reasoning_diagnosis_flow.md` — Multi-concept Exam & "Help me understand my mistake" step-by-step reasoning input, structured MCQ diagnostic follow-ups, Concept Rubric Breakdown UI, and 1-click Concept Remediation Page (`app/(student)/concept/[id].tsx`).
- [ ] `18_student_review_deck_and_three_strike_exit.md` — Review Deck session pulling from `student_review_queue` and due FSRS cards, enforcing the 3-consecutive-correct removal rule.

### Phase 5: Analytics, Parent Reports & Release Hardening
- [ ] `19_teacher_analytics_and_txt_parent_report.md` — Teacher concept-mastery & misconception analytics per student + plain-text (`.txt`) parent progress report generator & share sheet.
- [ ] `20_student_profile_and_v1_verification_gate.md` — Student profile, streak tracker, end-to-end RLS security audit, and Android/iOS V1 release gate verification.

## Architectural Decisions Log
- **2026-10-17:** Locked Option C (staged cost-effective diagnosis): deterministic MCQ + distractor/follow-up diagnostics first; Gemini Flash Edge Function reserved for Long Answers and opt-in "Help me understand my mistake" typed reasoning diagnosis.
- **2026-10-17:** Locked V1 (6-field) + V2 (9-field) pipe-separated question importer with explicit format selector and row validation preview.
- **2026-10-17:** Locked expandable hierarchical tree for Student Topics Mind Map, strictly separated from Shared 3-Level Curriculum.
- **2026-10-17:** Locked Light Mode First (`#1E3A8A` Deep Blue, `#0D9488` Fresh Teal, `#F8FAFC` Warm Off-White) in `constants/theme.ts`.
- **2026-10-17:** Spec 01 COMPLETE: Implemented `constants/theme.ts` (Colors, Spacing, Radii, Typography, Shadows), UI primitives (`ThemedText`, `Card`, `Button`, `ConfirmDialog`), domain badges (`ConceptMasteryPill` with accessible icon+label for all 5 states, `CognitiveLevelBadge`), zero hardcoded hex values in `components/`, and clean compilation with `npx tsc --noEmit`.
- **2026-10-17:** Spec 02 COMPLETE: Implemented `supabase/migrations/0001_core_identity_mindmap_curriculum.sql` (8 tables, enums, triggers protecting student role escalation, helper functions `is_teacher`/`is_teacher_of`, and strict RLS), `types/database.ts` (complete TypeScript schema & model aliases), `lib/supabase.ts` (typed client with AsyncStorage session persistence), and `.env.example`.
- **2026-10-17:** Spec 03 COMPLETE: Implemented `supabase/migrations/0002_questions_mastery_fsrs_diagnostics.sql` (10 tables for decks, questions, multi-concept tags, rubrics, mastery, FSRS, review queue, quiz sessions, and diagnostics with check constraints and RLS) and updated `types/database.ts` with complete interfaces and type aliases; verified with `npx tsc --noEmit`.
- **2026-10-17:** Spec 04 COMPLETE: Implemented `lib/auth-context.tsx` (session restoration, profile auto-provisioning, safe demo mode toggle), `app/_layout.tsx` (NavigationGuard redirecting unauthenticated to `/(auth)`, students to `/(student)/study`, teachers to `/(teacher)/students`), `(auth)` sign-in and sign-up screens with demo toggles, `(student)` 4-tab bar (`study`, `topics`, `curriculum`, `profile` with working sign-out confirm dialog), and `(teacher)` 4-tab bar (`students`, `curriculum`, `decks`, `settings` with working sign-out confirm dialog). Phase 1 is now 100% complete!
- **2026-10-17:** Checkpoint v0.1 Playable Slice Complete: Built `lib/evaluation/deterministic-evaluator.ts` (MCQ checking with distractor notes + one-word typo tolerance), `constants/starter-v01-deck.ts` (4 NEET/JEE L1-L3 questions), `app/(student)/study/index.tsx` (dashboard with assigned and starter decks), and `app/(student)/study/session.tsx` (end-to-end playable question runner with hints, progress bar, instant feedback, exit confirmation dialog, and session accuracy summary).
- **2026-10-17:** Web SSR / Node Prerender Fix: Resolved `ReferenceError: window is not defined` in `lib/supabase.ts` with an SSR-safe storage adapter checking `typeof window === 'undefined'`. Verified `npx expo export -p web` succeeds with 0 errors across 26 static routes, and started Expo dev server in web mode on `http://localhost:8081`.
- **2026-10-17:** Spec 05 COMPLETE: Implemented `lib/parsers/pipe-parser.ts` supporting character-aware escaping (`\|`, `\;`, `\n`, `\\`), V1 (6-field) defaults (`thinkingLevel = 1`, `conceptTags = []`, `rubricCriteria = []`), V2 (9-field) `ThinkingLevel` (`1..5`) validation, activity-specific `ConceptTag` constraints (`concept_practice` <= 1, `integration_quiz` >= 2), `RubricCriteria` parsing, and exact 1-based row error reporting; verified with 19/19 passing tests in `lib/parsers/__tests__/pipe-parser.test.ts` and clean `npx tsc --noEmit`.
- **2026-10-17:** Spec 06 COMPLETE: Implemented `lib/evaluation/deterministic-evaluator.ts` (distractor misconception extraction, linked_concept_id, requiresDiagnosticFollowup flag, fuzzy One-Word with bounded Levenshtein typo tolerance excluding numeric/formulas), `lib/fsrs/fsrs-scheduler.ts` (deterministic FSRS v4/v5 scheduling math for New/Learning/Review/Relearning, deriveFsrsRatingFromAttempt), and `lib/fsrs/review-queue-logic.ts` (3-consecutive-unassisted-correct exit rule, miss/hint reset); verified with 48/48 automated tests passing across 3 suites and clean `npx tsc --noEmit`.
- **2026-10-17:** Spec 07 COMPLETE: Implemented `lib/mastery/concept-mastery-engine.ts` (evidence-based mastery state transitions across all 5 states with anti-gaming guards, delayed recall retention window, and calculateConceptScoresFromRubric with insufficient_evidence flagging) and `lib/mastery/cumulative-quiz-filter.ts` (strict 1..N cumulative quiz filtering requiring >= 2 integrated concepts from 1..N and rejecting concepts beyond N); verified with 61/61 automated tests passing across 4 suites and clean `npx tsc --noEmit`.
- **2026-10-17:** Spec 12 COMPLETE: Implemented `lib/api/decks.ts` (`fetchTeacherDecks`, `createDeck`, `saveParsedQuestionsToDeck`, `assignDeckToStudents` with Supabase + AsyncStorage fallback), `app/(teacher)/decks/_layout.tsx`, `app/(teacher)/decks/index.tsx` (decks list, type badges, question counts, + Create Deck modal, student assignment modal), and `app/(teacher)/decks/import.tsx` (V1/V2 format selector, sample loader, live row validation preview with `CognitiveLevelBadge`, concept tags, rubric counts, and bulk save); verified with 61/61 automated tests, `npx tsc --noEmit`, and clean Expo web export across 28 routes.
- **2026-10-17:** Spec 15 & Checkpoint v0.2 COMPLETE: Implemented `lib/api/study.ts` (assigned decks retriever, FSRS card persistence, review queue enqueuing on miss, and automated Concept Mastery Engine transitions), `lib/storage.ts` (universal storage adapter safe across Native, Web, and Node tests), `app/(student)/study/index.tsx` (due FSRS review banner, assigned decks list with `ConceptMasteryPill`, and practice launcher), and `app/(student)/study/session.tsx` (dynamic deck loading, `CognitiveLevelBadge` L1–L5, linked concept tags, distractor misconception display, 4-button FSRS Rating Bar with auto-recommended highlighting and preview intervals, and summary screen showing Concept Mastery updates & FSRS stats); verified with 67/67 automated tests passing across 5 suites, clean `npx tsc --noEmit`, and clean Expo web export across 28 routes.
- **2026-10-17:** Milestone v0.2 Deck Redesign Initiative: User requested a 5-step architectural redesign of the deck section (creation, taxonomy, importer workflow, student assignment, and review integration) starting in a fresh session.


