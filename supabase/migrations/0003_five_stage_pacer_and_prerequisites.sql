-- Migration: 0003_five_stage_pacer_and_prerequisites
-- Description: Five-Stage Chapter Architecture (Flow A), chapter prerequisites with micro-pages, chapter scoping, concept stepping-stone extensions with Zero-AI higher-order anchors, and student stage progress tracking

-- 1. ENUMS
DO $$ BEGIN
  CREATE TYPE public.pacer_stage_type AS ENUM (
    'prerequisite',
    'scoping',
    'concept',
    'procedure',
    'analogy',
    'evidence_reference'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 2. CHAPTER PREREQUISITES TABLE
CREATE TABLE IF NOT EXISTS public.chapter_prerequisites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id UUID NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  explanation_markdown TEXT NOT NULL,
  worked_example TEXT,
  quick_check_question TEXT,
  quick_check_answer TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. STUDENT PREREQUISITE CHECKS TABLE
CREATE TABLE IF NOT EXISTS public.student_prerequisite_checks (
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  prerequisite_id UUID NOT NULL REFERENCES public.chapter_prerequisites(id) ON DELETE CASCADE,
  is_known BOOLEAN NOT NULL DEFAULT TRUE,
  checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (student_id, prerequisite_id)
);

-- 4. ALTER CHAPTERS TABLE (Scoping Node 1.2)
ALTER TABLE public.chapters
  ADD COLUMN IF NOT EXISTS scoping_video_url TEXT,
  ADD COLUMN IF NOT EXISTS scoping_notes_markdown TEXT,
  ADD COLUMN IF NOT EXISTS scoping_map_items JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 4.1 ALTER PROFILES TABLE (Student Email Lookup Support)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email TEXT NOT NULL DEFAULT '';

-- 4.2 ALTER STUDENT MIND MAP & CURRICULUM UNLOCKS (Manual Override & Chapter Force-Unlock)
ALTER TABLE public.student_mind_map_nodes
  ADD COLUMN IF NOT EXISTS is_manual_override BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.student_curriculum_unlocks
  ADD COLUMN IF NOT EXISTS force_unlock_all_stages BOOLEAN NOT NULL DEFAULT FALSE;

-- 5. ALTER CONCEPTS TABLE (Stepping Stones & Zero-AI Evaluator Anchors)
ALTER TABLE public.concepts
  ADD COLUMN IF NOT EXISTS stage_type public.pacer_stage_type NOT NULL DEFAULT 'concept',
  ADD COLUMN IF NOT EXISTS video_url TEXT,
  ADD COLUMN IF NOT EXISTS visual_notes_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS higher_order_prompt TEXT,
  ADD COLUMN IF NOT EXISTS higher_order_expected_answer TEXT,
  ADD COLUMN IF NOT EXISTS higher_order_anchors_json JSONB NOT NULL DEFAULT '[]'::jsonb;

-- Stage-scoped unique sequence constraint (Q12)
ALTER TABLE public.concepts
  DROP CONSTRAINT IF EXISTS uq_chapter_concept_sequence,
  DROP CONSTRAINT IF EXISTS uq_chapter_sequence;

ALTER TABLE public.concepts
  ADD CONSTRAINT uq_chapter_stage_concept_sequence
  UNIQUE (chapter_id, stage_type, sequence_order);

-- 6. STUDENT CHAPTER STAGE PROGRESS TABLE
CREATE TABLE IF NOT EXISTS public.student_chapter_stage_progress (
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  chapter_id UUID NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  stage_1_scoping_completed BOOLEAN NOT NULL DEFAULT FALSE,
  stage_2_concepts_completed BOOLEAN NOT NULL DEFAULT FALSE,
  stage_3_procedures_completed BOOLEAN NOT NULL DEFAULT FALSE,
  stage_4_analogies_completed BOOLEAN NOT NULL DEFAULT FALSE,
  stage_5_evidence_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_unit_ids TEXT[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (student_id, chapter_id)
);

-- 7. PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_chapter_prerequisites_chapter
  ON public.chapter_prerequisites(chapter_id, sort_order);

CREATE INDEX IF NOT EXISTS idx_student_prereq_checks_student
  ON public.student_prerequisite_checks(student_id);

CREATE INDEX IF NOT EXISTS idx_concepts_stage_type
  ON public.concepts(stage_type);

CREATE INDEX IF NOT EXISTS idx_student_chapter_progress_student
  ON public.student_chapter_stage_progress(student_id);

-- 8. ENABLE ROW-LEVEL SECURITY
ALTER TABLE public.chapter_prerequisites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_prerequisite_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_chapter_stage_progress ENABLE ROW LEVEL SECURITY;

-- 9. RLS POLICIES

-- 9.1 CHAPTER PREREQUISITES POLICIES
DROP POLICY IF EXISTS "Authenticated users can view chapter prerequisites" ON public.chapter_prerequisites;
CREATE POLICY "Authenticated users can view chapter prerequisites"
  ON public.chapter_prerequisites FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Teachers can manage chapter prerequisites" ON public.chapter_prerequisites;
CREATE POLICY "Teachers can manage chapter prerequisites"
  ON public.chapter_prerequisites FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- 9.2 STUDENT PREREQUISITE CHECKS POLICIES
DROP POLICY IF EXISTS "Students and teachers can view prerequisite checks" ON public.student_prerequisite_checks;
CREATE POLICY "Students and teachers can view prerequisite checks"
  ON public.student_prerequisite_checks FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Students can record their own prerequisite checks" ON public.student_prerequisite_checks;
CREATE POLICY "Students can record their own prerequisite checks"
  ON public.student_prerequisite_checks FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Students and teachers can update prerequisite checks" ON public.student_prerequisite_checks;
CREATE POLICY "Students and teachers can update prerequisite checks"
  ON public.student_prerequisite_checks FOR UPDATE
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  )
  WITH CHECK (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Students and teachers can delete prerequisite checks" ON public.student_prerequisite_checks;
CREATE POLICY "Students and teachers can delete prerequisite checks"
  ON public.student_prerequisite_checks FOR DELETE
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

-- 9.3 STUDENT CHAPTER STAGE PROGRESS POLICIES
DROP POLICY IF EXISTS "Students and teachers can view chapter stage progress" ON public.student_chapter_stage_progress;
CREATE POLICY "Students and teachers can view chapter stage progress"
  ON public.student_chapter_stage_progress FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Students and teachers can insert chapter stage progress" ON public.student_chapter_stage_progress;
CREATE POLICY "Students and teachers can insert chapter stage progress"
  ON public.student_chapter_stage_progress FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Students and teachers can update chapter stage progress" ON public.student_chapter_stage_progress;
CREATE POLICY "Students and teachers can update chapter stage progress"
  ON public.student_chapter_stage_progress FOR UPDATE
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  )
  WITH CHECK (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Students and teachers can delete chapter stage progress" ON public.student_chapter_stage_progress;
CREATE POLICY "Students and teachers can delete chapter stage progress"
  ON public.student_chapter_stage_progress FOR DELETE
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );
