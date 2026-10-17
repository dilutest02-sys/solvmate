-- Migration: 0001_core_identity_mindmap_curriculum
-- Description: Core identity, teacher-student relationships, shared 3-level curriculum, and individualized student mind map tree with strict RLS

-- 1. ENUMS
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('student', 'teacher');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.mastery_status AS ENUM (
    'not_assessed',
    'learning_in_progress',
    'needs_reinforcement',
    'provisional_mastery',
    'retained_mastery'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.content_block_type AS ENUM (
    'note',
    'video',
    'image',
    'diagram'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 2. IDENTITY & TEACHER-STUDENT TABLES

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.user_role NOT NULL DEFAULT 'student',
  full_name TEXT NOT NULL DEFAULT '',
  streak_count INTEGER NOT NULL DEFAULT 0,
  last_study_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.teacher_students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_teacher_student UNIQUE (teacher_id, student_id)
);

-- 3. SHARED 3-LEVEL CURRICULUM TABLES

CREATE TABLE IF NOT EXISTS public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.concepts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id UUID NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  summary TEXT,
  sequence_order INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_chapter_sequence UNIQUE (chapter_id, sequence_order)
);

CREATE TABLE IF NOT EXISTS public.concept_content_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  concept_id UUID NOT NULL REFERENCES public.concepts(id) ON DELETE CASCADE,
  block_type public.content_block_type NOT NULL,
  title TEXT,
  content_text TEXT,
  media_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.student_curriculum_unlocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE CASCADE,
  concept_id UUID REFERENCES public.concepts(id) ON DELETE CASCADE,
  unlocked_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. INDIVIDUALIZED STUDENT MIND MAP TABLE (Strictly Separate from Curriculum)

CREATE TABLE IF NOT EXISTS public.student_mind_map_nodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  parent_node_id UUID REFERENCES public.student_mind_map_nodes(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  mastery_status public.mastery_status NOT NULL DEFAULT 'not_assessed',
  linked_concept_id UUID REFERENCES public.concepts(id) ON DELETE SET NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. INDEXES

CREATE INDEX IF NOT EXISTS idx_teacher_students_teacher ON public.teacher_students(teacher_id);
CREATE INDEX IF NOT EXISTS idx_teacher_students_student ON public.teacher_students(student_id);
CREATE INDEX IF NOT EXISTS idx_chapters_subject ON public.chapters(subject_id);
CREATE INDEX IF NOT EXISTS idx_concepts_chapter_order ON public.concepts(chapter_id, sequence_order);
CREATE INDEX IF NOT EXISTS idx_content_blocks_concept ON public.concept_content_blocks(concept_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_unlocks_student_concept ON public.student_curriculum_unlocks(student_id, concept_id);
CREATE INDEX IF NOT EXISTS idx_mindmap_student ON public.student_mind_map_nodes(student_id);
CREATE INDEX IF NOT EXISTS idx_mindmap_parent ON public.student_mind_map_nodes(parent_node_id);

-- 6. HELPER FUNCTIONS & TRIGGERS

-- Check if current authenticated user has teacher role
CREATE OR REPLACE FUNCTION public.is_teacher()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'teacher'
  );
$$;

-- Check if current authenticated user is a teacher of target student
CREATE OR REPLACE FUNCTION public.is_teacher_of(target_student_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.teacher_students
    WHERE teacher_id = auth.uid() AND student_id = target_student_id
  );
$$;

-- Automatically synchronize auth.users creation to public.profiles
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'student'::public.user_role)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Prevent students from escalating their own role to 'teacher'
CREATE OR REPLACE FUNCTION public.protect_user_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF NOT (public.is_teacher() OR (auth.jwt() ->> 'role') = 'service_role') THEN
      RAISE EXCEPTION 'Unauthorized: Students cannot modify user roles.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tr_protect_user_role ON public.profiles;
CREATE TRIGGER tr_protect_user_role
  BEFORE UPDATE OF role ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_user_role();

-- Auto update timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tr_profiles_updated_at ON public.profiles;
CREATE TRIGGER tr_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS tr_mindmap_updated_at ON public.student_mind_map_nodes;
CREATE TRIGGER tr_mindmap_updated_at
  BEFORE UPDATE ON public.student_mind_map_nodes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. ROW LEVEL SECURITY (RLS) POLICIES

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.concepts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.concept_content_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_curriculum_unlocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_mind_map_nodes ENABLE ROW LEVEL SECURITY;

-- 7.1 PROFILES POLICIES
DROP POLICY IF EXISTS "Profiles are viewable by owner, linked teachers, or teacher role" ON public.profiles;
CREATE POLICY "Profiles are viewable by owner, linked teachers, or teacher role"
  ON public.profiles FOR SELECT
  USING (
    id = auth.uid()
    OR public.is_teacher_of(id)
    OR role = 'teacher'
  );

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- 7.2 TEACHER_STUDENTS POLICIES
DROP POLICY IF EXISTS "Users can view their teacher-student links" ON public.teacher_students;
CREATE POLICY "Users can view their teacher-student links"
  ON public.teacher_students FOR SELECT
  USING (teacher_id = auth.uid() OR student_id = auth.uid());

DROP POLICY IF EXISTS "Teachers can manage teacher-student links" ON public.teacher_students;
CREATE POLICY "Teachers can manage teacher-student links"
  ON public.teacher_students FOR ALL
  USING (teacher_id = auth.uid() AND public.is_teacher())
  WITH CHECK (teacher_id = auth.uid() AND public.is_teacher());

-- 7.3 SUBJECTS POLICIES
DROP POLICY IF EXISTS "Authenticated users can view subjects" ON public.subjects;
CREATE POLICY "Authenticated users can view subjects"
  ON public.subjects FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Teachers can manage subjects" ON public.subjects;
CREATE POLICY "Teachers can manage subjects"
  ON public.subjects FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- 7.4 CHAPTERS POLICIES
DROP POLICY IF EXISTS "Authenticated users can view chapters" ON public.chapters;
CREATE POLICY "Authenticated users can view chapters"
  ON public.chapters FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Teachers can manage chapters" ON public.chapters;
CREATE POLICY "Teachers can manage chapters"
  ON public.chapters FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- 7.5 CONCEPTS POLICIES
DROP POLICY IF EXISTS "Authenticated users can view concepts" ON public.concepts;
CREATE POLICY "Authenticated users can view concepts"
  ON public.concepts FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Teachers can manage concepts" ON public.concepts;
CREATE POLICY "Teachers can manage concepts"
  ON public.concepts FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- 7.6 CONCEPT_CONTENT_BLOCKS POLICIES
DROP POLICY IF EXISTS "Authenticated users can view content blocks" ON public.concept_content_blocks;
CREATE POLICY "Authenticated users can view content blocks"
  ON public.concept_content_blocks FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Teachers can manage content blocks" ON public.concept_content_blocks;
CREATE POLICY "Teachers can manage content blocks"
  ON public.concept_content_blocks FOR ALL
  TO authenticated
  USING (public.is_teacher())
  WITH CHECK (public.is_teacher());

-- 7.7 STUDENT_CURRICULUM_UNLOCKS POLICIES
DROP POLICY IF EXISTS "Students and teachers can view unlocks" ON public.student_curriculum_unlocks;
CREATE POLICY "Students and teachers can view unlocks"
  ON public.student_curriculum_unlocks FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Teachers can manage student unlocks" ON public.student_curriculum_unlocks;
CREATE POLICY "Teachers can manage student unlocks"
  ON public.student_curriculum_unlocks FOR ALL
  TO authenticated
  USING (public.is_teacher_of(student_id))
  WITH CHECK (public.is_teacher_of(student_id));

-- 7.8 STUDENT_MIND_MAP_NODES POLICIES
DROP POLICY IF EXISTS "Students and teachers can view student mind map" ON public.student_mind_map_nodes;
CREATE POLICY "Students and teachers can view student mind map"
  ON public.student_mind_map_nodes FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid()
    OR public.is_teacher_of(student_id)
  );

DROP POLICY IF EXISTS "Teachers can manage student mind map nodes" ON public.student_mind_map_nodes;
CREATE POLICY "Teachers can manage student mind map nodes"
  ON public.student_mind_map_nodes FOR ALL
  TO authenticated
  USING (public.is_teacher_of(student_id))
  WITH CHECK (public.is_teacher_of(student_id));
