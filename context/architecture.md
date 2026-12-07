# SOLVMATE — SYSTEM ARCHITECTURE & DATA BLUEPRINT

## Production V1 target architecture

The target stack is Expo/React Native, Clerk, authenticated Expo API Routes on Vercel, PostgreSQL with Prisma 7, Vercel Blob, Trigger.dev and server-held AI credentials. [The production plan](v1-production-architecture-plan.md) defines module interfaces, isolation, transactions and rollout gates; [prisma/schema.prisma](../prisma/schema.prisma) defines the data model. Follow the active feature spec for the permitted implementation surface and its acceptance checks. Use the [Progress Tracker](progress-tracker.md) for the current rollout state and open gates.

For Course Path publication, content updates and Lesson Player behavior, follow the Owner-confirmed [Course Path Snapshots and Lesson Editions design](course-path-and-study-session-design.md), [glossary](../GLOSSARY.md) and [emergency Lesson Withdrawal decision](../docs/adr/0004-emergency-lesson-withdrawal.md). These accepted policies supersede conflicting older proposals: ordinary updates preserve assigned editions; withdrawal can stop their use; the protected player, validated publication, save/resume and recovery rules require later implementation specs. Existing schema identifiers are not evidence that these flows are implemented.

For identity and access, follow the Owner-confirmed [account authorization design](account-authorization-design.md) and [ADR 0006](../docs/adr/0006-exclusive-account-roles-and-identity-bound-access.md). One exclusive role belongs to each identity, with the documented narrow correction for unused Student signups. Parent access requires a signed-in, independently revocable account linked to one child; legacy bearer grants are superseded. Suspension, archival, restoration and verified identity recovery preserve the accepted history/access boundaries. Implementation requires later scoped specs and does not bypass Phase 1 gates.

Course path data has one database owner. Published Lesson Editions are immutable and shared by authoring/playback. Completion receipts are authoritative for awards; retries return the same receipt and new replays award zero XP. Parent queries derive their child from the verified identity's current authorized link; raw career data is Owner-only. Subject FSRS and learning-skill evidence are separate. Prisma/client credentials never enter client bundles.

P1-05 implements the shared server-only HTTP boundary, liveness endpoint, native-origin validation and Vercel Expo adapter; see [its completed spec](feature-specs/v1-p1-05_api_and_vercel_framework.md) and [deployment guide](../docs/deployment/vercel.md). Local verification and live protected smoke passed for the Owner-approved initial infrastructure Production deployment and a real Preview. Hosting protection remained enabled and application identity/database credentials were absent at that infrastructure verification. See the Progress Tracker for later staging evidence. These checks prove deployment routing and safe unconfigured failures, not working Clerk sign-in, database readiness or Phase 1 completion.

## Retained V5 runtime

The initial database migration is additive and was verified on disposable PostgreSQL. Existing Supabase readers and writers remain in service until an approved, verified feature spec switches the module's authority. Follow the [staged cutover plan](production-authority-and-legacy-cutover-plan.md) for module transitions. Keep one write authority per module and require explicit authorization for data import. The Supabase blueprint below describes the retained runtime for legacy maintenance.

## 1. Retained prototype technology stack
- **Mobile App:** Expo + React Native + TypeScript (`strict: true`), Expo Router
- **Backend Platform:** Supabase (Auth, PostgreSQL with RLS, Storage, Edge Functions)
- **Zero-AI Higher-Order Thinking Evaluator:** Pure TypeScript local evaluation engine (`lib/evaluation/higher-order-evaluator.ts`) operating directly on device for Concepts (Stage 2) and Procedures (Stage 3). Employs 80% word-level fuzzy tolerance and a 3-zone core-idea anchor matcher (>= 65% PASS + Polish, 40%–64% Partial Lock-In + Nudge, < 40% Guided Hint) with zero network latency and $0 Gemini API cost.
- **AI Evaluator (Stage C Only):** Supabase Edge Function (`evaluate-answer`) calling Google Gemini Flash (`gemini-2.5-flash`) with bounded 25s timeout, strict JSON schema output, and per-student daily rate limits. Strictly reserved for Multi-Concept Exams and opt-in "Help me understand my mistake" written working diagnosis / clarification questions.
- **Local Storage:** `AsyncStorage` for lightweight UI state & active quiz session drafts; `expo-secure-store` for auth session tokens.

## 2. Updated Core PostgreSQL Schema & Pedagogical Data Architecture (`supabase/migrations/`)
1. **Users & Roles:**
   - `profiles`: `id` (UUID PK), `email` (TEXT), `role` (`'student' | 'teacher'`), `full_name`, `streak_count`, `last_study_date`, `created_at`, `updated_at`.
   - `teacher_students`: `id`, `teacher_id`, `student_id` (unique pair), `created_at`.
2. **Individualized Topics Mind Map (Strictly Separate from Curriculum):**
   - `student_mind_map_nodes`: `id`, `student_id`, `parent_node_id` (self-referencing FK for flexible tree depth), `title`, `description`, `is_manual_override` (BOOLEAN), `mastery_status` (`'not_assessed' | 'learning_in_progress' | 'needs_reinforcement' | 'provisional_mastery' | 'retained_mastery'`), `linked_concept_id` (optional reference for navigation only), `sort_order`, `created_at`, `updated_at`.
3. **Shared 3-Level Curriculum (`Subject -> Chapter -> Concept Subtopic`):**
   - `subjects`: `id`, `title`, `description`, `sort_order`, `created_by`, `created_at`.
   - `chapters`: `id`, `subject_id`, `title`, `description`, `sort_order`, `scoping_video_url`, `scoping_notes_markdown`, `scoping_map_items` (JSONB), `created_at`.
   - `concepts` (Subtopics/Lessons): `id`, `chapter_id`, `title`, `summary`, `sequence_order` (`1..N`), `stage_type` (`'prerequisite' | 'scoping' | 'concept' | 'procedure' | 'analogy' | 'evidence_reference'`), `video_url`, `visual_notes_json` (JSONB), `higher_order_prompt`, `higher_order_expected_answer`, `higher_order_anchors_json` (JSONB), `created_at`, with stage-scoped unique constraint `uq_chapter_stage_concept_sequence (chapter_id, stage_type, sequence_order)`.
   - `concept_content_blocks`: `id`, `concept_id`, `block_type` (`'note' | 'video' | 'image' | 'diagram'`), `title`, `content_text`, `media_url`, `sort_order`, `created_at`.
   - `student_curriculum_unlocks`: `id`, `student_id`, `subject_id`, `chapter_id`, `concept_id`, `force_unlock_all_stages` (BOOLEAN), `unlocked_by`, `unlocked_at`.
   - `chapter_prerequisites` (Migration 0003): `id`, `chapter_id`, `title`, `explanation_markdown`, `worked_example`, `quick_check_question`, `quick_check_answer`, `sort_order`, `created_at`.
   - `student_prerequisite_checks` (Migration 0003): `student_id`, `prerequisite_id`, `is_known` (BOOLEAN), `checked_at`.
   - `student_chapter_stage_progress` (Migration 0003): `student_id`, `chapter_id`, `stage_1_scoping_completed`, `stage_2_concepts_completed`, `stage_3_procedures_completed`, `stage_4_analogies_completed`, `stage_5_evidence_completed`, `completed_unit_ids` (TEXT[]), `updated_at`.
4. **The 5-Stage Sequential Chapter Path (Flow A — Linear Unlock Progression):**
   Every unlocked Chapter in the Curriculum is delivered via a 5-stage stepping-stone progression:
   - **Stage 1: Prerequisites & Chapter Scoping ("Before Class" Warm-Up):**
     - *Node 1.1 — Interactive Prerequisites Check:* Interactive prerequisite pills/buttons (e.g., `sin 0° = 0 & sin 30° = 1/2`, `Vector Resolution`). Students tick `[✓]` what they know, or tap any prerequisite button to open a **Prerequisite Micro-Page** explaining that exact basic concept with a concrete example before ticking it off.
     - *Node 1.2 — Full Chapter Scoping:* 7–10m overview YouTube video + visual big-picture map of the entire chapter. Completing Stage 1 unlocks Stage 2.
   - **Stage 2: Concepts (`C`) + Cumulative Integration Quizzes (`1..N`):**
     - Each Concept (`Concept 1`, `Concept 2`, ..., `Concept N`) contains 4 stepping-stone nodes:
       1. `Watch Video` (short 7–10m YouTube URL)
       2. `Visual Notes & Examples` (visual cards, diagrams, worked examples)
       3. `Higher-Order Thinking Chat` (text or keyboard voice dictation evaluated locally by Zero-AI 65% Core-Idea Anchor Matcher)
       4. `Single-Concept Practice Quiz` (Stage A Concept Isolation)
     - **Cumulative Integration Gate:** After `Concept 2`, the student must complete `Cumulative Integration Quiz (Concepts 1 + 2)` before advancing to `Concept 3`. After `Concept 3`, complete `Cumulative Integration Quiz (Concepts 1 + 2 + 3)`, continuing through `1..N`. Completing Stage 2 unlocks Stage 3.
   - **Stage 3: Procedures (`P`) — Step-by-Step Problem-Solving Recipes:**
     - Contains 2–10 chapter procedures (e.g., Free-Body Diagram Resolution, Balancing Redox Reactions). Each Procedure follows 4 stepping-stone nodes:
       1. `Short Video`
       2. `Visual Step-by-Step Recipe & Worked Examples`
       3. `Higher-Order Thinking Chat` (Zero-AI 65% Core-Idea Matcher)
       4. `Procedure Practice Quiz`. Completing Stage 3 unlocks Stage 4.
   - **Stage 4: Analogies (`A`) — Cross-Chapter & Pathway Connections (Zero Quizzes):**
     - Visual connection notes & diagrams linking pathways in this chapter to previously studied chapters (e.g., fluid dynamics <-> cardiac output). **Zero quizzes or testing in Stage 4**—pure cognitive integration and visual schema building. Completing Stage 4 unlocks Stage 5.
   - **Stage 5: Evidence & Reference (`E & R`) — 100% Drill + Direct Anki/FSRS Enrollment:**
     - High-yield facts, exact values, and constants students easily forget (e.g., blood volumes, universal gravitational constant, normal BP).
     - **100% Completion Loop:** Missed cards repeat in the session until the student answers **100% of them right**.
     - **Automatic FSRS Spaced Repetition Enrollment:** Every Evidence & Reference item is automatically enrolled into `student_card_fsrs` upon completion to schedule spaced-repetition reviews like Anki.
5. **Decks, Questions, V1/V2 Pipe Metadata & Multi-Concept Rubrics:**
   - `decks`: `id`, `teacher_id`, `title`, `deck_type` (`'assigned_deck' | 'concept_practice' | 'integration_quiz' | 'chapter_exam'`), `chapter_id`, `up_to_concept_order`.
   - `student_assigned_decks`: `student_id`, `deck_id`, `assigned_by`, `assigned_at`.
   - `questions`: `id`, `deck_id`, `question_type` (`'mcq' | 'one_word' | 'long_answer'`), `cognitive_level` (`1..5`), `prompt_text`, `correct_answer`, `options_json` (array of `{ id, text, linked_concept_id?, misconception_note? }`), `accepted_variations` (text[]), `explanation`, `hints` (text[]), `diagnostic_followup_json` (optional `{ prompt, options: [{ text, target_concept_id, is_correct }] }`).
   - `question_concepts` (Many-to-Many): `question_id`, `concept_id`, `tag_label`.
   - `question_rubric_criteria`: `id`, `question_id`, `concept_id`, `concept_tag`, `criterion_text`, `max_points`, `created_at`.
   - **Auto-Routing Concept Checkbox Rule:** Inside a Chapter, teachers never manually choose `concept_practice` vs `integration_quiz` or calculate `up_to_concept_order`:
     - **1 Concept Selected:** Auto-routes to that Concept Lesson's Stage A Practice (`deck_type = 'concept_practice'`, `concept_id`).
     - **2 or More Concepts Selected:** System computes $N = \max(\text{sequence\_order})$ among selected concepts and auto-routes to that Chapter's Post-Lesson $N$ Cumulative Integration Quiz (`deck_type = 'integration_quiz'`, `up_to_concept_order = N`).
   - **Curriculum Tab vs Decks Tab Split:**
     - **Curriculum Tab (`Subject -> Chapter`):** Direct authoring and management hub for Curriculum Lesson Practice, Procedures, and Cumulative Integration Quizzes.
     - **Decks Tab ("Practice Packs & Question Bank"):** Dedicated hub for curating, assembling, and assigning custom homework/revision practice packs (`deck_type = 'assigned_deck'`) to students from the question bank.
   - **Unified Question Authoring Modal:** Exposes a **Visual Step-by-Step Question Studio** as the primary tab and **Bulk Paste (V1/V2 Pipe Format)** as the secondary tab.
6. **Mastery, FSRS, Review Queue & Reasoning Diagnosis Logs:**
   - `student_concept_mastery`: `id`, `student_id`, `concept_id`, `status`, `accuracy_score`, `total_attempts`, `higher_order_passed`, `used_hints_recently`, `last_assessed_at`, `next_reassessment_at`, `created_at`, `updated_at`.
   - `student_card_fsrs`: `student_id`, `question_id`, `stability`, `difficulty`, `elapsed_days`, `scheduled_days`, `reps`, `lapses`, `state`, `due_date`, `last_review`.
   - `student_review_queue`: `id`, `student_id`, `question_id`, `concept_id`, `consecutive_correct_count` (0..3, deleted/archived at 3), `added_reason`, `created_at`.
   - `diagnostic_evaluations`: `id`, `student_id`, `question_id`, `evaluation_mode` (`'long_answer_rubric' | 'mistake_reasoning_diagnosis' | 'mcq_diagnostic_followup'`), `student_reasoning_text`, `earliest_error_step`, `misconception_summary`, `confidence_state` (`'sufficient_evidence' | 'needs_clarification'`), `clarification_question`, `concept_breakdown_json` (array of `{ concept_id, score_pct, status, evidence }`), `created_at`.
