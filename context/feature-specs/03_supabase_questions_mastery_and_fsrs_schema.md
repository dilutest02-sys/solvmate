# Feature Spec 03: Questions, Multi-Concept Rubrics, Mastery, FSRS & Review Queue Schema + RLS

## Goal
Create the second PostgreSQL migration (`supabase/migrations/0002_questions_mastery_fsrs_diagnostics.sql`) and extend `types/database.ts` to support Decks, 5-Level Cognitive Questions, Many-to-Many Question-Concept links, Concept Scoring Rubrics, the Concept Mastery Engine, FSRS scheduling, the 3-Strike Review Queue, and AI Reasoning Diagnosis logs.

## Scope & System Boundaries
- **In Scope:**
  - `supabase/migrations/0002_questions_mastery_fsrs_diagnostics.sql`
  - Update `types/database.ts` with complete interfaces for all assessment, FSRS, mastery, and diagnostic tables.
- **Out of Scope (Do NOT Touch):**
  - Do NOT implement the TypeScript FSRS math or Edge Function logic yet (those belong in Specs `06`, `07`, and `08`)[cite: 2].

## Technical Implementation

### 1. SQL Migration (`supabase/migrations/0002_questions_mastery_fsrs_diagnostics.sql`)
Define the following enums, tables, constraints, and RLS policies:

1. **Enums:**
   - `deck_type`: `'assigned_deck'`, `'concept_practice'`, `'integration_quiz'`, `'chapter_exam'`
   - `question_type`: `'mcq'`, `'one_word'`, `'long_answer'`
   - `evaluation_confidence`: `'sufficient_evidence'`, `'needs_clarification'`

2. **Decks & Questions Tables:**
   - `public.decks`:
     - `id UUID PK`, `teacher_id UUID REFERENCES public.profiles(id)`, `title TEXT NOT NULL`, `description TEXT`, `deck_type deck_type NOT NULL`, `chapter_id UUID REFERENCES public.chapters(id) ON DELETE CASCADE`, `concept_id UUID REFERENCES public.concepts(id) ON DELETE CASCADE`, `up_to_concept_order INTEGER` *(for `integration_quiz`: enforces that questions only integrate Concepts `1..N`)*, `created_at TIMESTAMPTZ`.
   - `public.student_assigned_decks`:
     - `id UUID PK`, `student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE`, `deck_id UUID NOT NULL REFERENCES public.decks(id) ON DELETE CASCADE`, `assigned_by UUID REFERENCES public.profiles(id)`, `assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`, `UNIQUE(student_id, deck_id)`.
   - `public.questions`:
     - `id UUID PK`
     - `deck_id UUID NOT NULL REFERENCES public.decks(id) ON DELETE CASCADE`
     - `question_type question_type NOT NULL`
     - `cognitive_level SMALLINT NOT NULL CHECK (cognitive_level BETWEEN 1 AND 5)`
     - `prompt_text TEXT NOT NULL`
     - `correct_answer TEXT NOT NULL`
     - `options_json JSONB NOT NULL DEFAULT '[]'::jsonb` *(array of `{ id: string, text: string, linked_concept_id?: string, misconception_note?: string }`)*
     - `accepted_variations TEXT[] NOT NULL DEFAULT '{}'`
     - `explanation TEXT NOT NULL DEFAULT ''`
     - `hints TEXT[] NOT NULL DEFAULT '{}'`
     - `diagnostic_followup_json JSONB` *(optional structured follow-up for ambiguous MCQ misses)*
     - `sort_order INTEGER NOT NULL DEFAULT 0`

3. **Many-to-Many Concept Tagging & Rubric Criteria (Powers Multi-Concept Exam Diagnosis):**
   - `public.question_concepts`:
     - `id UUID PK`, `question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE`, `concept_id UUID REFERENCES public.concepts(id) ON DELETE CASCADE`, `tag_label TEXT NOT NULL`, `UNIQUE(question_id, tag_label)`.
   - `public.question_rubric_criteria`:
     - `id UUID PK`, `question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE`, `concept_id UUID REFERENCES public.concepts(id) ON DELETE SET NULL`, `concept_tag TEXT NOT NULL`, `criterion_text TEXT NOT NULL`, `max_points NUMERIC(5,2) NOT NULL DEFAULT 1.0`.

4. **Concept Mastery, FSRS, Resumable Quizzes & Review Queue Tables:**
   - `public.student_concept_mastery`:
     - `id UUID PK`, `student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE`, `concept_id UUID NOT NULL REFERENCES public.concepts(id) ON DELETE CASCADE`, `status mastery_status NOT NULL DEFAULT 'not_assessed'`, `accuracy_score NUMERIC(5,2) NOT NULL DEFAULT 0`, `total_attempts INTEGER NOT NULL DEFAULT 0`, `higher_order_passed BOOLEAN NOT NULL DEFAULT FALSE`, `used_hints_recently BOOLEAN NOT NULL DEFAULT FALSE`, `last_assessed_at TIMESTAMPTZ`, `next_reassessment_at TIMESTAMPTZ`, `UNIQUE(student_id, concept_id)`.
   - `public.student_card_fsrs`:
     - `id UUID PK`, `student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE`, `question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE`, `stability NUMERIC(10,4) NOT NULL DEFAULT 0`, `difficulty NUMERIC(10,4) NOT NULL DEFAULT 0`, `elapsed_days INTEGER NOT NULL DEFAULT 0`, `scheduled_days INTEGER NOT NULL DEFAULT 0`, `reps INTEGER NOT NULL DEFAULT 0`, `lapses INTEGER NOT NULL DEFAULT 0`, `state SMALLINT NOT NULL DEFAULT 0`, `due_date TIMESTAMPTZ NOT NULL DEFAULT NOW()`, `last_review TIMESTAMPTZ`, `UNIQUE(student_id, question_id)`.
   - `public.student_review_queue`:
     - `id UUID PK`, `student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE`, `question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE`, `concept_id UUID REFERENCES public.concepts(id) ON DELETE SET NULL`, `consecutive_correct_count SMALLINT NOT NULL DEFAULT 0 CHECK (consecutive_correct_count BETWEEN 0 AND 3)`, `is_active BOOLEAN NOT NULL DEFAULT TRUE`, `added_reason TEXT`, `updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`, `UNIQUE(student_id, question_id)`.
   - `public.quiz_sessions`:
     - `id UUID PK`, `student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE`, `deck_id UUID NOT NULL REFERENCES public.decks(id) ON DELETE CASCADE`, `current_question_index INTEGER NOT NULL DEFAULT 0`, `answers_state_json JSONB NOT NULL DEFAULT '{}'::jsonb`, `is_completed BOOLEAN NOT NULL DEFAULT FALSE`, `score_pct NUMERIC(5,2)`, `updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`.
   - `public.diagnostic_evaluations`:
     - `id UUID PK`, `student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE`, `question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE`, `evaluation_mode TEXT NOT NULL`, `student_reasoning_text TEXT`, `earliest_error_step TEXT`, `misconception_summary TEXT`, `confidence_state evaluation_confidence NOT NULL DEFAULT 'sufficient_evidence'`, `clarification_question TEXT`, `concept_breakdown_json JSONB NOT NULL DEFAULT '[]'::jsonb`, `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`.

5. **Row Level Security (RLS):**
   - Enable RLS on all new tables.
   - Students can `SELECT`/`INSERT`/`UPDATE` their own rows in `student_concept_mastery`, `student_card_fsrs`, `student_review_queue`, `quiz_sessions`, and `diagnostic_evaluations`.
   - Teachers can `SELECT` all progress/mastery/diagnostic rows for their assigned students (`public.is_teacher_of(student_id)`) and `ALL` on `decks`, `questions`, `question_concepts`, `question_rubric_criteria`, and `student_assigned_decks`.

## Verification Checklist
- [ ] `cognitive_level` constraint enforces `1..5`.
- [ ] `student_review_queue.consecutive_correct_count` constraint enforces `0..3`.
- [ ] Many-to-many `question_concepts` and `question_rubric_criteria` tables support linking 1 question to multiple concepts and scoring criteria.
- [ ] `npx tsc --noEmit` passes with updated `types/database.ts`[cite: 2].
- [ ] Update `/context/progress-tracker.md` to mark `03_supabase_questions_mastery_and_fsrs_schema.md` as `COMPLETE`[cite: 2].
