# SOLVMATE — SYSTEM ARCHITECTURE & DATA BLUEPRINT

## 1. Technology Stack
- **Mobile App:** Expo + React Native + TypeScript (`strict: true`), Expo Router
- **Backend Platform:** Supabase (Auth, PostgreSQL with RLS, Storage, Edge Functions)
- **AI Evaluator:** Supabase Edge Function (`evaluate-answer`) calling Google Gemini Flash (`gemini-2.5-flash`) with bounded 25s timeout, strict JSON schema output, and per-student daily rate limits.
- **Local Storage:** `AsyncStorage` for lightweight UI state & active quiz session drafts; `expo-secure-store` for auth session tokens.

## 2. Updated Core PostgreSQL Schema (`supabase/migrations/`)
1. **Users & Roles:**
   - `profiles`: `id` (UUID PK), `role` (`'student' | 'teacher'`), `full_name`, `streak_count`, `last_study_date`, `created_at`.
   - `teacher_students`: `teacher_id`, `student_id` (unique pair).
2. **Individualized Topics Mind Map (Strictly Separate from Curriculum):**
   - `student_mind_map_nodes`: `id`, `student_id`, `parent_node_id` (self-referencing FK for flexible tree depth), `title`, `notes`, `mastery_status` (`'not_assessed' | 'learning_in_progress' | 'needs_reinforcement' | 'provisional_mastery' | 'retained_mastery'`), `linked_concept_id` (optional reference for navigation only), `sort_order`.
3. **Shared 3-Level Curriculum (`Subject -> Chapter -> Concept Subtopic`):**
   - `subjects`: `id`, `title`, `description`, `sort_order`.
   - `chapters`: `id`, `subject_id`, `title`, `sort_order`.
   - `concepts` (Subtopics/Lessons): `id`, `chapter_id`, `title`, `sequence_order` (`1..N` within chapter), `summary`.
   - `concept_content_blocks`: `id`, `concept_id`, `block_type` (`'note' | 'video' | 'image' | 'diagram'`), `title`, `content_text`, `media_url`, `sort_order`.
   - `student_curriculum_unlocks`: `id`, `student_id`, `subject_id`, `chapter_id`, `concept_id`, `unlocked_by`, `unlocked_at`.
4. **Decks, Questions, V1/V2 Pipe Metadata & Multi-Concept Rubrics:**
   - `decks`: `id`, `teacher_id`, `title`, `deck_type` (`'assigned_deck' | 'concept_practice' | 'integration_quiz' | 'chapter_exam'`), `chapter_id`, `up_to_concept_order`.
   - `student_assigned_decks`: `student_id`, `deck_id`, `assigned_by`, `assigned_at`.
   - `questions`: `id`, `deck_id`, `question_type` (`'mcq' | 'one_word' | 'long_answer'`), `cognitive_level` (`1..5`), `prompt_text`, `correct_answer`, `options_json` (array of `{ id, text, linked_concept_id?, misconception_note? }`), `accepted_variations` (text[]), `explanation`, `hints` (text[]), `diagnostic_followup_json` (optional `{ prompt, options: [{ text, target_concept_id, is_correct }] }`).
   - `question_concepts` (Many-to-Many): `question_id`, `concept_id`, `tag_label`.
   - `question_rubric_criteria`: `id`, `question_id`, `concept_id`, `criterion_text`, `weight_percentage`.
   - **Auto-Routing Concept Checkbox Rule:** Inside a Chapter, teachers never manually choose `concept_practice` vs `integration_quiz` or calculate `up_to_concept_order`:
     - **1 Concept Selected:** Auto-routes to that Concept Lesson's Stage A Practice (`deck_type = 'concept_practice'`, `concept_id`).
     - **2 or More Concepts Selected:** System computes $N = \max(\text{sequence\_order})$ among selected concepts and auto-routes to that Chapter's Post-Lesson $N$ Cumulative Integration Quiz (`deck_type = 'integration_quiz'`, `up_to_concept_order = N`).
   - **Curriculum Tab vs Decks Tab Split:**
     - **Curriculum Tab (`Subject -> Chapter`):** Direct authoring and management hub for Curriculum Lesson Practice and Cumulative Integration Quizzes.
     - **Decks Tab ("Practice Packs & Question Bank"):** Dedicated hub for curating, assembling, and assigning custom homework/revision practice packs (`deck_type = 'assigned_deck'`) to students from the question bank.
   - **Unified Question Authoring Modal:** Exposes a **Visual Step-by-Step Question Studio** as the primary tab and **Bulk Paste (V1/V2 Pipe Format)** as the secondary tab.
5. **Mastery, FSRS, Review Queue & Reasoning Diagnosis Logs:**
   - `student_concept_mastery`: `student_id`, `concept_id`, `status`, `accuracy_score`, `higher_order_attempts`, `higher_order_passed`, `last_assessed_at`, `next_review_at`.
   - `student_card_fsrs`: `student_id`, `question_id`, `stability`, `difficulty`, `elapsed_days`, `scheduled_days`, `reps`, `lapses`, `state`, `due_date`, `last_review`.
   - `student_review_queue`: `id`, `student_id`, `question_id`, `concept_id`, `consecutive_correct_count` (0..3, deleted/archived at 3), `added_reason`, `created_at`.
   - `diagnostic_evaluations`: `id`, `student_id`, `question_id`, `evaluation_mode` (`'long_answer_rubric' | 'mistake_reasoning_diagnosis' | 'mcq_diagnostic_followup'`), `student_reasoning_text`, `earliest_error_step`, `misconception_summary`, `confidence_state` (`'sufficient_evidence' | 'needs_clarification'`), `clarification_question`, `concept_breakdown_json` (array of `{ concept_id, score_pct, status, evidence }`), `created_at`.
