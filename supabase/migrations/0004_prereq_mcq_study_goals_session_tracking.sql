-- Migration: 0004_prereq_mcq_study_goals_session_tracking
-- Description: Prerequisite MCQ verification questions, student study goals, active session tracking with idle detection, and Pareto concept priority weightage

-- 1. ALTER CHAPTER PREREQUISITES (MCQ Verification)
ALTER TABLE public.chapter_prerequisites
  ADD COLUMN IF NOT EXISTS mcq_options JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS mcq_explanation TEXT;

-- 2. ALTER STUDENT PREREQUISITE CHECKS (Verification State)
ALTER TABLE public.student_prerequisite_checks
  ADD COLUMN IF NOT EXISTS mcq_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS mcq_attempted_at TIMESTAMPTZ;

-- 3. ALTER CONCEPTS (Pareto 80/20 Weightage Prep)
ALTER TABLE public.concepts
  ADD COLUMN IF NOT EXISTS priority_tag TEXT NOT NULL DEFAULT 'medium',
  ADD COLUMN IF NOT EXISTS exam_frequency_score INTEGER NOT NULL DEFAULT 0;

DO $$ BEGIN
  ALTER TABLE public.concepts
    ADD CONSTRAINT chk_concept_priority_tag
    CHECK (priority_tag IN ('high', 'medium', 'low'));
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 4. CREATE STUDENT STUDY GOALS TABLE
CREATE TABLE IF NOT EXISTS public.student_study_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  daily_target_minutes INTEGER NOT NULL DEFAULT 120,
  scheduled_start_time TIME,
  scheduled_end_time TIME,
  active_days JSONB NOT NULL DEFAULT '["mon","tue","wed","thu","fri","sat","sun"]'::jsonb,
  goal_type TEXT NOT NULL DEFAULT 'daily' CHECK (goal_type IN ('daily', 'weekly')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_student_study_goal_student UNIQUE (student_id)
);

-- 5. CREATE STUDENT STUDY SESSIONS TABLE
CREATE TABLE IF NOT EXISTS public.student_study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  total_duration_seconds INTEGER NOT NULL DEFAULT 0,
  active_duration_seconds INTEGER NOT NULL DEFAULT 0,
  idle_duration_seconds INTEGER NOT NULL DEFAULT 0,
  questions_attempted INTEGER NOT NULL DEFAULT 0,
  questions_correct INTEGER NOT NULL DEFAULT 0,
  concepts_progressed INTEGER NOT NULL DEFAULT 0,
  stages_completed TEXT[] NOT NULL DEFAULT '{}',
  screens_visited JSONB NOT NULL DEFAULT '[]'::jsonb,
  effectiveness_score NUMERIC(5,2),
  session_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_student_study_goals_student
  ON public.student_study_goals(student_id);

CREATE INDEX IF NOT EXISTS idx_student_study_sessions_student_started
  ON public.student_study_sessions(student_id, started_at DESC);

CREATE INDEX IF NOT EXISTS idx_student_study_sessions_student_active
  ON public.student_study_sessions(student_id, ended_at);

CREATE INDEX IF NOT EXISTS idx_concepts_priority_tag
  ON public.concepts(priority_tag);

-- 7. ENABLE ROW-LEVEL SECURITY
ALTER TABLE public.student_study_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_study_sessions ENABLE ROW LEVEL SECURITY;

-- 8. RLS POLICIES

-- 8.1 STUDENT STUDY GOALS POLICIES
DROP POLICY IF EXISTS "Students and teachers can view study goals" ON public.student_study_goals;
CREATE POLICY "Students and teachers can view study goals"
  ON public.student_study_goals FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Students can insert their own study goals" ON public.student_study_goals;
CREATE POLICY "Students can insert their own study goals"
  ON public.student_study_goals FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
  );

DROP POLICY IF EXISTS "Students can update their own study goals" ON public.student_study_goals;
CREATE POLICY "Students can update their own study goals"
  ON public.student_study_goals FOR UPDATE
  TO authenticated
  USING (
    student_id = auth.uid()
  )
  WITH CHECK (
    student_id = auth.uid()
  );

DROP POLICY IF EXISTS "Students can delete their own study goals" ON public.student_study_goals;
CREATE POLICY "Students can delete their own study goals"
  ON public.student_study_goals FOR DELETE
  TO authenticated
  USING (
    student_id = auth.uid()
  );

-- 8.2 STUDENT STUDY SESSIONS POLICIES
DROP POLICY IF EXISTS "Students and teachers can view study sessions" ON public.student_study_sessions;
CREATE POLICY "Students and teachers can view study sessions"
  ON public.student_study_sessions FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Students can insert their own study sessions" ON public.student_study_sessions;
CREATE POLICY "Students can insert their own study sessions"
  ON public.student_study_sessions FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
  );

DROP POLICY IF EXISTS "Students can update their own study sessions" ON public.student_study_sessions;
CREATE POLICY "Students can update their own study sessions"
  ON public.student_study_sessions FOR UPDATE
  TO authenticated
  USING (
    student_id = auth.uid()
  )
  WITH CHECK (
    student_id = auth.uid()
  );

DROP POLICY IF EXISTS "Students can delete their own study sessions" ON public.student_study_sessions;
CREATE POLICY "Students can delete their own study sessions"
  ON public.student_study_sessions FOR DELETE
  TO authenticated
  USING (
    student_id = auth.uid()
  );
