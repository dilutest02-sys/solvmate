-- Migration: 0002_questions_mastery_fsrs_diagnostics
-- Description: Decks, 5-level cognitive questions, multi-concept tags and rubrics, mastery tracking, FSRS scheduling, 3-strike review queue, quiz sessions, and AI diagnostic evaluations with strict RLS

-- 1. ENUMS
DO $$ BEGIN
  CREATE TYPE public.deck_type AS ENUM (
    'assigned_deck',
    'concept_practice',
    'integration_quiz',
    'chapter_exam'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.question_type AS ENUM (
    'mcq',
    'one_word',
    'long_answer'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.evaluation_confidence AS ENUM (
    'sufficient_evidence',
    'needs_clarification'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 2. DECKS & QUESTIONS TABLES

CREATE TABLE IF NOT EXISTS public.decks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  deck_type public.deck_type NOT NULL,
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE CASCADE,
  concept_id UUID REFERENCES public.concepts(id) ON DELETE CASCADE,
  up_to_concept_order INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.student_assigned_decks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  deck_id UUID NOT NULL REFERENCES public.decks(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_student_deck UNIQUE(student_id, deck_id)
);

CREATE TABLE IF NOT EXISTS public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deck_id UUID NOT NULL REFERENCES public.decks(id) ON DELETE CASCADE,
  question_type public.question_type NOT NULL,
  cognitive_level SMALLINT NOT NULL CHECK (cognitive_level BETWEEN 1 AND 5),
  prompt_text TEXT NOT NULL,
  correct_answer TEXT NOT NULL,
  options_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  accepted_variations TEXT[] NOT NULL DEFAULT '{}',
  explanation TEXT NOT NULL DEFAULT '',
  hints TEXT[] NOT NULL DEFAULT '{}',
  diagnostic_followup_json JSONB,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. MANY-TO-MANY CONCEPT TAGGING & RUBRIC CRITERIA

CREATE TABLE IF NOT EXISTS public.question_concepts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  concept_id UUID REFERENCES public.concepts(id) ON DELETE CASCADE,
  tag_label TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_question_tag UNIQUE(question_id, tag_label)
);

CREATE TABLE IF NOT EXISTS public.question_rubric_criteria (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  concept_id UUID REFERENCES public.concepts(id) ON DELETE SET NULL,
  concept_tag TEXT NOT NULL,
  criterion_text TEXT NOT NULL,
  max_points NUMERIC(5,2) NOT NULL DEFAULT 1.0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. CONCEPT MASTERY, FSRS, RESUMABLE QUIZZES & REVIEW QUEUE TABLES

CREATE TABLE IF NOT EXISTS public.student_concept_mastery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  concept_id UUID NOT NULL REFERENCES public.concepts(id) ON DELETE CASCADE,
  status public.mastery_status NOT NULL DEFAULT 'not_assessed',
  accuracy_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  total_attempts INTEGER NOT NULL DEFAULT 0,
  higher_order_passed BOOLEAN NOT NULL DEFAULT FALSE,
  used_hints_recently BOOLEAN NOT NULL DEFAULT FALSE,
  last_assessed_at TIMESTAMPTZ,
  next_reassessment_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_student_concept UNIQUE(student_id, concept_id)
);

CREATE TABLE IF NOT EXISTS public.student_card_fsrs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  stability NUMERIC(10,4) NOT NULL DEFAULT 0,
  difficulty NUMERIC(10,4) NOT NULL DEFAULT 0,
  elapsed_days INTEGER NOT NULL DEFAULT 0,
  scheduled_days INTEGER NOT NULL DEFAULT 0,
  reps INTEGER NOT NULL DEFAULT 0,
  lapses INTEGER NOT NULL DEFAULT 0,
  state SMALLINT NOT NULL DEFAULT 0,
  due_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_review TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_student_question_fsrs UNIQUE(student_id, question_id)
);

CREATE TABLE IF NOT EXISTS public.student_review_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  concept_id UUID REFERENCES public.concepts(id) ON DELETE SET NULL,
  consecutive_correct_count SMALLINT NOT NULL DEFAULT 0 CHECK (consecutive_correct_count BETWEEN 0 AND 3),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  added_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_student_question_review UNIQUE(student_id, question_id)
);

CREATE TABLE IF NOT EXISTS public.quiz_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  deck_id UUID NOT NULL REFERENCES public.decks(id) ON DELETE CASCADE,
  current_question_index INTEGER NOT NULL DEFAULT 0,
  answers_state_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  score_pct NUMERIC(5,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.diagnostic_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  evaluation_mode TEXT NOT NULL,
  student_reasoning_text TEXT,
  earliest_error_step TEXT,
  misconception_summary TEXT,
  confidence_state public.evaluation_confidence NOT NULL DEFAULT 'sufficient_evidence',
  clarification_question TEXT,
  concept_breakdown_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. INDEXES

CREATE INDEX IF NOT EXISTS idx_decks_teacher ON public.decks(teacher_id);
CREATE INDEX IF NOT EXISTS idx_decks_chapter ON public.decks(chapter_id);
CREATE INDEX IF NOT EXISTS idx_decks_concept ON public.decks(concept_id);
CREATE INDEX IF NOT EXISTS idx_decks_type ON public.decks(deck_type);

CREATE INDEX IF NOT EXISTS idx_student_assigned_decks_student ON public.student_assigned_decks(student_id);
CREATE INDEX IF NOT EXISTS idx_student_assigned_decks_deck ON public.student_assigned_decks(deck_id);

CREATE INDEX IF NOT EXISTS idx_questions_deck ON public.questions(deck_id);
CREATE INDEX IF NOT EXISTS idx_questions_cognitive ON public.questions(cognitive_level);

CREATE INDEX IF NOT EXISTS idx_question_concepts_question ON public.question_concepts(question_id);
CREATE INDEX IF NOT EXISTS idx_question_concepts_concept ON public.question_concepts(concept_id);

CREATE INDEX IF NOT EXISTS idx_question_rubric_question ON public.question_rubric_criteria(question_id);
CREATE INDEX IF NOT EXISTS idx_question_rubric_concept ON public.question_rubric_criteria(concept_id);

CREATE INDEX IF NOT EXISTS idx_concept_mastery_student ON public.student_concept_mastery(student_id);
CREATE INDEX IF NOT EXISTS idx_concept_mastery_concept ON public.student_concept_mastery(concept_id);
CREATE INDEX IF NOT EXISTS idx_concept_mastery_status ON public.student_concept_mastery(status);

CREATE INDEX IF NOT EXISTS idx_card_fsrs_student_due ON public.student_card_fsrs(student_id, due_date);
CREATE INDEX IF NOT EXISTS idx_card_fsrs_question ON public.student_card_fsrs(question_id);

CREATE INDEX IF NOT EXISTS idx_review_queue_student_active ON public.student_review_queue(student_id, is_active);
CREATE INDEX IF NOT EXISTS idx_review_queue_concept ON public.student_review_queue(concept_id);

CREATE INDEX IF NOT EXISTS idx_quiz_sessions_student_deck ON public.quiz_sessions(student_id, deck_id);
CREATE INDEX IF NOT EXISTS idx_quiz_sessions_completed ON public.quiz_sessions(is_completed);

CREATE INDEX IF NOT EXISTS idx_diagnostic_evaluations_student ON public.diagnostic_evaluations(student_id);
CREATE INDEX IF NOT EXISTS idx_diagnostic_evaluations_question ON public.diagnostic_evaluations(question_id);

-- 6. TRIGGERS

DROP TRIGGER IF EXISTS tr_concept_mastery_updated_at ON public.student_concept_mastery;
CREATE TRIGGER tr_concept_mastery_updated_at
  BEFORE UPDATE ON public.student_concept_mastery
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS tr_review_queue_updated_at ON public.student_review_queue;
CREATE TRIGGER tr_review_queue_updated_at
  BEFORE UPDATE ON public.student_review_queue
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS tr_quiz_sessions_updated_at ON public.quiz_sessions;
CREATE TRIGGER tr_quiz_sessions_updated_at
  BEFORE UPDATE ON public.quiz_sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. ROW LEVEL SECURITY (RLS) POLICIES

ALTER TABLE public.decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_assigned_decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_concepts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_rubric_criteria ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_concept_mastery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_card_fsrs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_review_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagnostic_evaluations ENABLE ROW LEVEL SECURITY;

-- 7.1 DECKS POLICIES
DROP POLICY IF EXISTS "Authenticated users can view decks" ON public.decks;
CREATE POLICY "Authenticated users can view decks"
  ON public.decks FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Teachers can manage decks" ON public.decks;
CREATE POLICY "Teachers can manage decks"
  ON public.decks FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- 7.2 STUDENT_ASSIGNED_DECKS POLICIES
DROP POLICY IF EXISTS "Students and teachers can view assigned decks" ON public.student_assigned_decks;
CREATE POLICY "Students and teachers can view assigned decks"
  ON public.student_assigned_decks FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Teachers can manage assigned decks" ON public.student_assigned_decks;
CREATE POLICY "Teachers can manage assigned decks"
  ON public.student_assigned_decks FOR ALL
  TO authenticated
  USING (public.is_teacher_of(student_id))
  WITH CHECK (public.is_teacher_of(student_id));

-- 7.3 QUESTIONS POLICIES
DROP POLICY IF EXISTS "Authenticated users can view questions" ON public.questions;
CREATE POLICY "Authenticated users can view questions"
  ON public.questions FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Teachers can manage questions" ON public.questions;
CREATE POLICY "Teachers can manage questions"
  ON public.questions FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- 7.4 QUESTION_CONCEPTS POLICIES
DROP POLICY IF EXISTS "Authenticated users can view question concepts" ON public.question_concepts;
CREATE POLICY "Authenticated users can view question concepts"
  ON public.question_concepts FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Teachers can manage question concepts" ON public.question_concepts;
CREATE POLICY "Teachers can manage question concepts"
  ON public.question_concepts FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- 7.5 QUESTION_RUBRIC_CRITERIA POLICIES
DROP POLICY IF EXISTS "Authenticated users can view question rubric criteria" ON public.question_rubric_criteria;
CREATE POLICY "Authenticated users can view question rubric criteria"
  ON public.question_rubric_criteria FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Teachers can manage question rubric criteria" ON public.question_rubric_criteria;
CREATE POLICY "Teachers can manage question rubric criteria"
  ON public.question_rubric_criteria FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- 7.6 STUDENT_CONCEPT_MASTERY POLICIES
DROP POLICY IF EXISTS "Students and teachers can view student mastery" ON public.student_concept_mastery;
CREATE POLICY "Students and teachers can view student mastery"
  ON public.student_concept_mastery FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Students and teachers can insert student mastery" ON public.student_concept_mastery;
CREATE POLICY "Students and teachers can insert student mastery"
  ON public.student_concept_mastery FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Students and teachers can update student mastery" ON public.student_concept_mastery;
CREATE POLICY "Students and teachers can update student mastery"
  ON public.student_concept_mastery FOR UPDATE
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  )
  WITH CHECK (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Teachers can delete student mastery" ON public.student_concept_mastery;
CREATE POLICY "Teachers can delete student mastery"
  ON public.student_concept_mastery FOR DELETE
  TO authenticated
  USING (public.is_teacher_of(student_id));

-- 7.7 STUDENT_CARD_FSRS POLICIES
DROP POLICY IF EXISTS "Students and teachers can view FSRS cards" ON public.student_card_fsrs;
CREATE POLICY "Students and teachers can view FSRS cards"
  ON public.student_card_fsrs FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Students can insert own FSRS cards" ON public.student_card_fsrs;
CREATE POLICY "Students can insert own FSRS cards"
  ON public.student_card_fsrs FOR INSERT
  TO authenticated
  WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "Students can update own FSRS cards" ON public.student_card_fsrs;
CREATE POLICY "Students can update own FSRS cards"
  ON public.student_card_fsrs FOR UPDATE
  TO authenticated
  USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "Students and teachers can delete FSRS cards" ON public.student_card_fsrs;
CREATE POLICY "Students and teachers can delete FSRS cards"
  ON public.student_card_fsrs FOR DELETE
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

-- 7.8 STUDENT_REVIEW_QUEUE POLICIES
DROP POLICY IF EXISTS "Students and teachers can view review queue" ON public.student_review_queue;
CREATE POLICY "Students and teachers can view review queue"
  ON public.student_review_queue FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Students and teachers can insert into review queue" ON public.student_review_queue;
CREATE POLICY "Students and teachers can insert into review queue"
  ON public.student_review_queue FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Students and teachers can update review queue" ON public.student_review_queue;
CREATE POLICY "Students and teachers can update review queue"
  ON public.student_review_queue FOR UPDATE
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  )
  WITH CHECK (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Students and teachers can delete from review queue" ON public.student_review_queue;
CREATE POLICY "Students and teachers can delete from review queue"
  ON public.student_review_queue FOR DELETE
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

-- 7.9 QUIZ_SESSIONS POLICIES
DROP POLICY IF EXISTS "Students and teachers can view quiz sessions" ON public.quiz_sessions;
CREATE POLICY "Students and teachers can view quiz sessions"
  ON public.quiz_sessions FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Students can insert own quiz sessions" ON public.quiz_sessions;
CREATE POLICY "Students can insert own quiz sessions"
  ON public.quiz_sessions FOR INSERT
  TO authenticated
  WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "Students can update own quiz sessions" ON public.quiz_sessions;
CREATE POLICY "Students can update own quiz sessions"
  ON public.quiz_sessions FOR UPDATE
  TO authenticated
  USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "Students and teachers can delete quiz sessions" ON public.quiz_sessions;
CREATE POLICY "Students and teachers can delete quiz sessions"
  ON public.quiz_sessions FOR DELETE
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

-- 7.10 DIAGNOSTIC_EVALUATIONS POLICIES
DROP POLICY IF EXISTS "Students and teachers can view diagnostic evaluations" ON public.diagnostic_evaluations;
CREATE POLICY "Students and teachers can view diagnostic evaluations"
  ON public.diagnostic_evaluations FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Students can insert diagnostic evaluations" ON public.diagnostic_evaluations;
CREATE POLICY "Students can insert diagnostic evaluations"
  ON public.diagnostic_evaluations FOR INSERT
  TO authenticated
  WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "Students and teachers can update diagnostic evaluations" ON public.diagnostic_evaluations;
CREATE POLICY "Students and teachers can update diagnostic evaluations"
  ON public.diagnostic_evaluations FOR UPDATE
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  )
  WITH CHECK (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Teachers can delete diagnostic evaluations" ON public.diagnostic_evaluations;
CREATE POLICY "Teachers can delete diagnostic evaluations"
  ON public.diagnostic_evaluations FOR DELETE
  TO authenticated
  USING (public.is_teacher_of(student_id));
