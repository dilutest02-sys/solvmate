-- File: supabase/migrations/0005_viva_and_debt_lock.sql
-- Adds Socratic Viva tables (viva_sessions, viva_evaluations) and 6-Hour Debt Freeze columns

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_frozen_by_debt BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS debt_lock_reason TEXT,
  ADD COLUMN IF NOT EXISTS admin_unlock_resolution TEXT;

CREATE TABLE IF NOT EXISTS public.viva_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  grade SMALLINT NOT NULL CHECK (grade BETWEEN 8 AND 12),
  exam_ambition TEXT NOT NULL CHECK (exam_ambition IN ('NEET', 'JEE', 'OLYMPIAD')),
  hobbies TEXT[] NOT NULL DEFAULT '{}',
  plan_tier TEXT NOT NULL DEFAULT 'standard' CHECK (plan_tier IN ('normal', 'standard', 'premium')),
  concepts JSONB NOT NULL DEFAULT '[]'::jsonb,
  completed_concept_ids TEXT[] NOT NULL DEFAULT '{}',
  finalized BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.viva_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  viva_session_id UUID NOT NULL REFERENCES public.viva_sessions(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  overall_viva_score SMALLINT NOT NULL CHECK (overall_viva_score BETWEEN 0 AND 100),
  graduated_today BOOLEAN NOT NULL DEFAULT FALSE,
  category_scores JSONB NOT NULL DEFAULT '[]'::jsonb,
  concept_breakdown JSONB NOT NULL DEFAULT '[]'::jsonb,
  strengths TEXT[] NOT NULL DEFAULT '{}',
  areas_for_improvement TEXT[] NOT NULL DEFAULT '{}',
  parent_summary_note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_viva_sessions_student_created
  ON public.viva_sessions(student_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_viva_evaluations_student_created
  ON public.viva_evaluations(student_id, created_at DESC);

ALTER TABLE public.viva_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.viva_evaluations ENABLE ROW LEVEL SECURITY;

CREATE POLICY viva_sessions_student_all
  ON public.viva_sessions
  FOR ALL
  USING (auth.uid() = student_id OR public.is_teacher())
  WITH CHECK (auth.uid() = student_id OR public.is_teacher());

CREATE POLICY viva_evaluations_student_all
  ON public.viva_evaluations
  FOR ALL
  USING (auth.uid() = student_id OR public.is_teacher())
  WITH CHECK (auth.uid() = student_id OR public.is_teacher());
