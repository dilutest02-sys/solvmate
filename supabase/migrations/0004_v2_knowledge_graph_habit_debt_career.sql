-- ============================================================================
-- SOLVMATE MIGRATION 0004: V2 KNOWLEDGE GRAPH, 30x CLONE VAULT, 2-HOUR POMODORO
-- HABIT DEBT ENGINE, PARENT PORTAL & 5-YEAR CAREER DISCOVERY ENGINE
-- ============================================================================

-- 1. EXTEND USER_ROLE ENUM & CREATE V2 ENUMS
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'parent';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'admin';

DO $$ BEGIN CREATE TYPE public.plan_tier AS ENUM ('normal', 'premium'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE public.student_grade_level AS ENUM ( 'class_8', 'class_9', 'class_10', 'class_11', 'class_12', 'repeater' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE public.debt_repayment_mode AS ENUM ( 'plus_10_daily', 'full_today', 'weekend_bucket' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE public.sub_note_type AS ENUM ( 'video_note', 'interactive_html', 'carousel_pdf', 'model_question_reveal' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE public.knowledge_edge_type AS ENUM ( 'prerequisite_of', 'analogy_to', 'builds_on', 'cross_subject_link' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE public.v2_question_format AS ENUM ( 'single_mcq', 'multi_mcq', 'assertion_reason', 'match_nodes', 'model_archetype' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE public.weakness_rank_level AS ENUM ( 'weakest', 'weak', 'okay', 'good', 'very_good' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE public.effectiveness_grade AS ENUM ( 'S', 'A', 'B', 'C', 'D', 'F' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE public.career_domain_tag AS ENUM ( 'engineering_systems', 'biomedical_life', 'computational_ai', 'creative_design', 'leadership_management', 'pure_research' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. EXTEND PROFILES FOR V2 ONBOARDING, PLANS, STUDY DEBT & AI QUOTAS
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS plan_tier public.plan_tier NOT NULL DEFAULT 'normal',
  ADD COLUMN IF NOT EXISTS grade_level public.student_grade_level NOT NULL DEFAULT 'class_8',
  ADD COLUMN IF NOT EXISTS hobbies TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS interests TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS ambitions TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS learning_style_notes TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS daily_target_minutes INTEGER NOT NULL DEFAULT 120 CHECK (daily_target_minutes >= 25),
  ADD COLUMN IF NOT EXISTS accumulated_debt_minutes INTEGER NOT NULL DEFAULT 0 CHECK (accumulated_debt_minutes >= 0),
  ADD COLUMN IF NOT EXISTS debt_repayment_mode public.debt_repayment_mode NOT NULL DEFAULT 'plus_10_daily',
  ADD COLUMN IF NOT EXISTS streak_freeze_available BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS streak_frozen_date DATE,
  ADD COLUMN IF NOT EXISTS consecutive_absent_days INTEGER NOT NULL DEFAULT 0 CHECK (consecutive_absent_days >= 0),
  ADD COLUMN IF NOT EXISTS monthly_ai_minutes_used NUMERIC(6,2) NOT NULL DEFAULT 0.00 CHECK (monthly_ai_minutes_used >= 0),
  ADD COLUMN IF NOT EXISTS monthly_ai_minutes_limit NUMERIC(6,2) NOT NULL DEFAULT 350.00 CHECK (monthly_ai_minutes_limit >= 0),
  ADD COLUMN IF NOT EXISTS total_leaderboard_points INTEGER NOT NULL DEFAULT 0 CHECK (total_leaderboard_points >= 0),
  ADD COLUMN IF NOT EXISTS total_s_grades INTEGER NOT NULL DEFAULT 0 CHECK (total_s_grades >= 0);

-- 3. PARENT-STUDENT LINKING TABLE & RLS HELPER
CREATE TABLE IF NOT EXISTS public.parent_students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  parent_phone_whatsapp TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_parent_student UNIQUE (parent_id, student_id),
  CONSTRAINT chk_parent_not_self CHECK (parent_id <> student_id)
);

CREATE INDEX IF NOT EXISTS idx_parent_students_parent ON public.parent_students(parent_id);
CREATE INDEX IF NOT EXISTS idx_parent_students_student ON public.parent_students(student_id);

CREATE OR REPLACE FUNCTION public.is_parent_of(target_student_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$SELECT EXISTS ( SELECT 1 FROM public.parent_students WHERE parent_id = auth.uid() AND student_id = target_student_id );$$;

-- 4. PILLAR 1: "HOW TO LEARN EFFECTIVELY" META-LEARNING MODULES
CREATE TABLE IF NOT EXISTS public.meta_learning_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  technique_category TEXT NOT NULL DEFAULT 'active_recall',
  summary TEXT NOT NULL DEFAULT '',
  youtube_video_url TEXT,
  interactive_html_payload TEXT NOT NULL DEFAULT '',
  carousel_slides_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  application_prompt TEXT NOT NULL DEFAULT '',
  linked_chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_meta_learning_sort ON public.meta_learning_modules(sort_order);

CREATE TABLE IF NOT EXISTS public.student_meta_learning_progress (
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  module_id UUID NOT NULL REFERENCES public.meta_learning_modules(id) ON DELETE CASCADE,
  video_completed BOOLEAN NOT NULL DEFAULT FALSE,
  quiz_passed BOOLEAN NOT NULL DEFAULT FALSE,
  applied_in_curriculum BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  PRIMARY KEY (student_id, module_id)
);

-- 5. BITE-SIZED CONCEPT SUB-NOTES & OBSIDIAN KNOWLEDGE GRAPH EDGES
CREATE TABLE IF NOT EXISTS public.concept_sub_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  concept_id UUID NOT NULL REFERENCES public.concepts(id) ON DELETE CASCADE,
  sub_note_type public.sub_note_type NOT NULL DEFAULT 'interactive_html',
  title TEXT NOT NULL,
  youtube_url TEXT,
  interactive_html_payload TEXT NOT NULL DEFAULT '',
  carousel_slides_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  model_question_id UUID REFERENCES public.questions(id) ON DELETE SET NULL,
  sequence_order INTEGER NOT NULL DEFAULT 1 CHECK (sequence_order >= 1),
  estimated_minutes INTEGER NOT NULL DEFAULT 5 CHECK (estimated_minutes >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_concept_sub_note_seq UNIQUE (concept_id, sequence_order)
);

CREATE INDEX IF NOT EXISTS idx_sub_notes_concept_seq ON public.concept_sub_notes(concept_id, sequence_order);

CREATE TABLE IF NOT EXISTS public.knowledge_graph_edges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_concept_id UUID NOT NULL REFERENCES public.concepts(id) ON DELETE CASCADE,
  target_concept_id UUID NOT NULL REFERENCES public.concepts(id) ON DELETE CASCADE,
  edge_type public.knowledge_edge_type NOT NULL DEFAULT 'builds_on',
  connection_explanation TEXT NOT NULL DEFAULT '',
  interactive_html_analogy TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_knowledge_graph_edge UNIQUE (source_concept_id, target_concept_id, edge_type),
  CONSTRAINT chk_edge_not_self CHECK (source_concept_id <> target_concept_id)
);

CREATE INDEX IF NOT EXISTS idx_kg_edges_source ON public.knowledge_graph_edges(source_concept_id);
CREATE INDEX IF NOT EXISTS idx_kg_edges_target ON public.knowledge_graph_edges(target_concept_id);

-- 6. EXTEND PREREQUISITES FOR CAROUSEL/HTML & 50-QUESTION SHUFFLED GATE
ALTER TABLE public.chapter_prerequisites
  ADD COLUMN IF NOT EXISTS interactive_html_payload TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS carousel_slides_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS pdf_url TEXT,
  ADD COLUMN IF NOT EXISTS required_pass_count INTEGER NOT NULL DEFAULT 5 CHECK (required_pass_count >= 1);

-- 7. EXTEND QUESTIONS FOR MODEL ARCHETYPES, 30x CLONES & 4 ENTRANCE FORMATS
ALTER TABLE public.questions
  ADD COLUMN IF NOT EXISTS v2_format public.v2_question_format NOT NULL DEFAULT 'single_mcq',
  ADD COLUMN IF NOT EXISTS parent_model_question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS prerequisite_id UUID REFERENCES public.chapter_prerequisites(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS sub_note_id UUID REFERENCES public.concept_sub_notes(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS step_by_step_reveal_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS correct_option_ids TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS assertion_text TEXT,
  ADD COLUMN IF NOT EXISTS reason_text TEXT,
  ADD COLUMN IF NOT EXISTS match_pairs_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS interactive_html_payload TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS time_limit_seconds INTEGER NOT NULL DEFAULT 60 CHECK (time_limit_seconds >= 10);

CREATE INDEX IF NOT EXISTS idx_questions_model_parent ON public.questions(parent_model_question_id);
CREATE INDEX IF NOT EXISTS idx_questions_prereq ON public.questions(prerequisite_id);
CREATE INDEX IF NOT EXISTS idx_questions_v2_format ON public.questions(v2_format);

-- 8. EXTEND STUDENT_CONCEPT_MASTERY FOR WEAKNESS LADDER & AI INTERVIEWER GATE
ALTER TABLE public.student_concept_mastery
  ADD COLUMN IF NOT EXISTS weakness_rank public.weakness_rank_level NOT NULL DEFAULT 'okay',
  ADD COLUMN IF NOT EXISTS weakness_score NUMERIC(5,2) NOT NULL DEFAULT 50.00 CHECK (weakness_score BETWEEN 0 AND 100),
  ADD COLUMN IF NOT EXISTS repeated_mistake_count INTEGER NOT NULL DEFAULT 0 CHECK (repeated_mistake_count >= 0),
  ADD COLUMN IF NOT EXISTS is_graduated_to_studied BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS ai_interviewer_verified_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_mastery_weakness_rank ON public.student_concept_mastery(student_id, weakness_rank, weakness_score DESC);

-- 9. STUDENT INTERACTIVE 2D/3D MIND-MAP CANVAS SUBMISSIONS
CREATE TABLE IF NOT EXISTS public.student_canvas_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE CASCADE,
  concept_id UUID REFERENCES public.concepts(id) ON DELETE SET NULL,
  is_timed_exam BOOLEAN NOT NULL DEFAULT FALSE,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  nodes_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  edges_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  evaluation_score_pct NUMERIC(5,2),
  missing_connections_feedback TEXT NOT NULL DEFAULT '',
  teacher_or_ai_reviewed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_canvas_submissions_student ON public.student_canvas_submissions(student_id, created_at DESC);

-- 10. DAILY 2-HOUR STUDY LOGS, 25/5 POMODORO BLOCKS & S-TO-F EFFECTIVENESS GRADES
CREATE TABLE IF NOT EXISTS public.student_daily_study_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  study_date DATE NOT NULL DEFAULT CURRENT_DATE,
  target_minutes INTEGER NOT NULL DEFAULT 120,
  carry_over_debt_minutes INTEGER NOT NULL DEFAULT 0,
  in_app_seconds INTEGER NOT NULL DEFAULT 0 CHECK (in_app_seconds >= 0),
  effective_learning_seconds INTEGER NOT NULL DEFAULT 0 CHECK (effective_learning_seconds >= 0),
  idle_seconds INTEGER NOT NULL DEFAULT 0 CHECK (idle_seconds >= 0),
  completed_pomodoro_blocks INTEGER NOT NULL DEFAULT 0 CHECK (completed_pomodoro_blocks >= 0),
  supersessions_completed INTEGER NOT NULL DEFAULT 0 CHECK (supersessions_completed >= 0),
  early_exit_attempts INTEGER NOT NULL DEFAULT 0 CHECK (early_exit_attempts >= 0),
  engagement_score_pct NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  accuracy_score_pct NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  progress_score_pct NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  effectiveness_grade public.effectiveness_grade,
  points_earned INTEGER NOT NULL DEFAULT 0,
  daily_mission_plan_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  completed_topic_ids TEXT[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_student_study_date UNIQUE (student_id, study_date)
);

CREATE INDEX IF NOT EXISTS idx_daily_study_logs_student_date ON public.student_daily_study_logs(student_id, study_date DESC);

-- 11. PILLAR 3: 1-TO-5 YEAR LONGITUDINAL CAREER & PASSION DISCOVERY ENGINE
CREATE TABLE IF NOT EXISTS public.career_discovery_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_text TEXT NOT NULL,
  question_context TEXT NOT NULL DEFAULT 'peak_thinking_break',
  options_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  target_grade_min public.student_grade_level NOT NULL DEFAULT 'class_8',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.student_career_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.career_discovery_questions(id) ON DELETE SET NULL,
  source_mode TEXT NOT NULL DEFAULT 'micro_card',
  prompt_asked TEXT NOT NULL,
  student_answer_text TEXT NOT NULL,
  domain_weights_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  detected_passions TEXT[] NOT NULL DEFAULT '{}',
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_career_responses_student ON public.student_career_responses(student_id, recorded_at DESC);

-- 12. AUTOMATED PARENT & ADMIN ESCALATION ALERTS (3-DAY ABSENT OR >120M DEBT)
CREATE TABLE IF NOT EXISTS public.parent_admin_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'high',
  title TEXT NOT NULL,
  message_body TEXT NOT NULL,
  accumulated_debt_minutes INTEGER NOT NULL DEFAULT 0,
  consecutive_absent_days INTEGER NOT NULL DEFAULT 0,
  is_acknowledged_by_parent BOOLEAN NOT NULL DEFAULT FALSE,
  is_resolved_by_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_parent_admin_alerts_student ON public.parent_admin_alerts(student_id, created_at DESC);

-- 13. ENABLE RLS & POLICIES ON ALL NEW V2 TABLES
ALTER TABLE public.parent_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meta_learning_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_meta_learning_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.concept_sub_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_graph_edges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_canvas_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_daily_study_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_discovery_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_career_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_admin_alerts ENABLE ROW LEVEL SECURITY;

-- 13.1 parent_students policies
DROP POLICY IF EXISTS "parent_students_select" ON public.parent_students;
CREATE POLICY "parent_students_select"
  ON public.parent_students FOR SELECT TO authenticated
  USING (parent_id = auth.uid() OR student_id = auth.uid() OR public.is_teacher());

DROP POLICY IF EXISTS "parent_students_write" ON public.parent_students;
CREATE POLICY "parent_students_write"
  ON public.parent_students FOR ALL TO authenticated
  USING (parent_id = auth.uid() OR public.is_teacher())
  WITH CHECK (parent_id = auth.uid() OR public.is_teacher());

-- 13.2 Shared content tables (meta_learning_modules, concept_sub_notes, knowledge_graph_edges, career_discovery_questions)
DROP POLICY IF EXISTS "meta_learning_select" ON public.meta_learning_modules;
CREATE POLICY "meta_learning_select"
  ON public.meta_learning_modules FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "meta_learning_write_teacher" ON public.meta_learning_modules;
CREATE POLICY "meta_learning_write_teacher"
  ON public.meta_learning_modules FOR ALL TO authenticated
  USING (public.is_teacher()) WITH CHECK (public.is_teacher());

DROP POLICY IF EXISTS "concept_sub_notes_select" ON public.concept_sub_notes;
CREATE POLICY "concept_sub_notes_select"
  ON public.concept_sub_notes FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "concept_sub_notes_write_teacher" ON public.concept_sub_notes;
CREATE POLICY "concept_sub_notes_write_teacher"
  ON public.concept_sub_notes FOR ALL TO authenticated
  USING (public.is_teacher()) WITH CHECK (public.is_teacher());

DROP POLICY IF EXISTS "kg_edges_select" ON public.knowledge_graph_edges;
CREATE POLICY "kg_edges_select"
  ON public.knowledge_graph_edges FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kg_edges_write_teacher" ON public.knowledge_graph_edges;
CREATE POLICY "kg_edges_write_teacher"
  ON public.knowledge_graph_edges FOR ALL TO authenticated
  USING (public.is_teacher()) WITH CHECK (public.is_teacher());

DROP POLICY IF EXISTS "career_questions_select" ON public.career_discovery_questions;
CREATE POLICY "career_questions_select"
  ON public.career_discovery_questions FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "career_questions_write_teacher" ON public.career_discovery_questions;
CREATE POLICY "career_questions_write_teacher"
  ON public.career_discovery_questions FOR ALL TO authenticated
  USING (public.is_teacher()) WITH CHECK (public.is_teacher());

-- 13.3 Student progress & telemetry tables (Student R/W; Parent & Teacher SELECT)
DROP POLICY IF EXISTS "meta_progress_select" ON public.student_meta_learning_progress;
CREATE POLICY "meta_progress_select"
  ON public.student_meta_learning_progress FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_parent_of(student_id) OR public.is_teacher());

DROP POLICY IF EXISTS "meta_progress_write_self" ON public.student_meta_learning_progress;
CREATE POLICY "meta_progress_write_self"
  ON public.student_meta_learning_progress FOR ALL TO authenticated
  USING (student_id = auth.uid()) WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "canvas_submissions_select" ON public.student_canvas_submissions;
CREATE POLICY "canvas_submissions_select"
  ON public.student_canvas_submissions FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_parent_of(student_id) OR public.is_teacher());

DROP POLICY IF EXISTS "canvas_submissions_write" ON public.student_canvas_submissions;
CREATE POLICY "canvas_submissions_write"
  ON public.student_canvas_submissions FOR ALL TO authenticated
  USING (student_id = auth.uid() OR public.is_teacher())
  WITH CHECK (student_id = auth.uid() OR public.is_teacher());

DROP POLICY IF EXISTS "daily_study_logs_select" ON public.student_daily_study_logs;
CREATE POLICY "daily_study_logs_select"
  ON public.student_daily_study_logs FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_parent_of(student_id) OR public.is_teacher());

DROP POLICY IF EXISTS "daily_study_logs_write_self" ON public.student_daily_study_logs;
CREATE POLICY "daily_study_logs_write_self"
  ON public.student_daily_study_logs FOR ALL TO authenticated
  USING (student_id = auth.uid()) WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "career_responses_select" ON public.student_career_responses;
CREATE POLICY "career_responses_select"
  ON public.student_career_responses FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_parent_of(student_id) OR public.is_teacher());

DROP POLICY IF EXISTS "career_responses_write_self" ON public.student_career_responses;
CREATE POLICY "career_responses_write_self"
  ON public.student_career_responses FOR ALL TO authenticated
  USING (student_id = auth.uid()) WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "parent_admin_alerts_select" ON public.parent_admin_alerts;
CREATE POLICY "parent_admin_alerts_select"
  ON public.parent_admin_alerts FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_parent_of(student_id) OR public.is_teacher());

DROP POLICY IF EXISTS "parent_admin_alerts_write" ON public.parent_admin_alerts;
CREATE POLICY "parent_admin_alerts_write"
  ON public.parent_admin_alerts FOR ALL TO authenticated
  USING (student_id = auth.uid() OR public.is_parent_of(student_id) OR public.is_teacher())
  WITH CHECK (student_id = auth.uid() OR public.is_parent_of(student_id) OR public.is_teacher());
