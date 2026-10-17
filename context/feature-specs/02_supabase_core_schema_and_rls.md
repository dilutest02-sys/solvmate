# Feature Spec 02: Supabase Core Identity, Mind Map & Shared Curriculum Schema + RLS

## Goal
Create the first version-controlled PostgreSQL migration (`supabase/migrations/0001_core_identity_mindmap_curriculum.sql`) and matching TypeScript database types (`types/database.ts`) for user profiles, teacher-student assignments, the individualized Student Mind Map tree, and the shared 3-level Curriculum (`Subject -> Chapter -> Concept Subtopic`) with strict Row Level Security (RLS).

## Scope & System Boundaries
- **In Scope:**
  - `supabase/migrations/0001_core_identity_mindmap_curriculum.sql`
  - `types/database.ts` (Part 1 core tables & enums)
  - `lib/supabase.ts` (Typed Supabase client using `@supabase/supabase-js` and `AsyncStorage` session persistence).
- **Out of Scope (Do NOT Touch):**
  - Do NOT create question, deck, FSRS, or rubric tables in this migration (those belong in Spec `03`).
  - Do NOT build UI screens in this step[cite: 2].

## Technical Implementation

### 1. SQL Migration (`supabase/migrations/0001_core_identity_mindmap_curriculum.sql`)
Define the following enums, tables, indexes, and triggers:

1. **Enums:**
   - `user_role`: `'student'`, `'teacher'`
   - `mastery_status`: `'not_assessed'`, `'learning_in_progress'`, `'needs_reinforcement'`, `'provisional_mastery'`, `'retained_mastery'`
   - `content_block_type`: `'note'`, `'video'`, `'image'`, `'diagram'`

2. **Identity & Teacher-Student Relationship Tables:**
   - `public.profiles`:
     - `id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
     - `role user_role NOT NULL DEFAULT 'student'`
     - `full_name TEXT NOT NULL DEFAULT ''`
     - `streak_count INTEGER NOT NULL DEFAULT 0`
     - `last_study_date DATE`
     - `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
     - `updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
   - `public.teacher_students`:
     - `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
     - `teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE`
     - `student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE`
     - `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
     - `UNIQUE(teacher_id, student_id)`

3. **Shared 3-Level Curriculum Tables (`Subject -> Chapter -> Concept`):**
   - `public.subjects`: `id UUID PK`, `title TEXT NOT NULL`, `description TEXT`, `sort_order INTEGER NOT NULL DEFAULT 0`, `created_by UUID REFERENCES public.profiles(id)`, `created_at TIMESTAMPTZ`.
   - `public.chapters`: `id UUID PK`, `subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE`, `title TEXT NOT NULL`, `description TEXT`, `sort_order INTEGER NOT NULL DEFAULT 0`, `created_at TIMESTAMPTZ`.
   - `public.concepts` (Subtopics / Concept Lessons):
     - `id UUID PK`
     - `chapter_id UUID NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE`
     - `title TEXT NOT NULL`
     - `summary TEXT`
     - `sequence_order INTEGER NOT NULL` *(1..N within a chapter; powers strict Cumulative Integration Quizzes)*
     - `UNIQUE(chapter_id, sequence_order)`
   - `public.concept_content_blocks`:
     - `id UUID PK`, `concept_id UUID NOT NULL REFERENCES public.concepts(id) ON DELETE CASCADE`, `block_type content_block_type NOT NULL`, `title TEXT`, `content_text TEXT`, `media_url TEXT`, `sort_order INTEGER NOT NULL DEFAULT 0`.
   - `public.student_curriculum_unlocks`:
     - `id UUID PK`, `student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE`, `subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE`, `chapter_id UUID REFERENCES public.chapters(id) ON DELETE CASCADE`, `concept_id UUID REFERENCES public.concepts(id) ON DELETE CASCADE`, `unlocked_by UUID REFERENCES public.profiles(id)`, `unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`.

4. **Individualized Student Mind Map Table (Strictly Separate from Shared Curriculum):**
   - `public.student_mind_map_nodes`:
     - `id UUID PK DEFAULT gen_random_uuid()`
     - `student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE`
     - `parent_node_id UUID REFERENCES public.student_mind_map_nodes(id) ON DELETE CASCADE` *(NULL for root nodes; supports flexible hierarchy depth)*
     - `title TEXT NOT NULL`
     - `description TEXT`
     - `mastery_status mastery_status NOT NULL DEFAULT 'not_assessed'`
     - `linked_concept_id UUID REFERENCES public.concepts(id) ON DELETE SET NULL` *(optional deep-link reference only; never merges hierarchies)*
     - `sort_order INTEGER NOT NULL DEFAULT 0`
     - `updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`

5. **Row Level Security (RLS) Policies:**
   - Enable RLS on all 8 tables.
   - Helper SQL function `public.is_teacher_of(target_student_id UUID) RETURNS BOOLEAN SECURITY DEFINER` checking `teacher_students`.
   - Helper SQL function `public.is_teacher() RETURNS BOOLEAN SECURITY DEFINER` checking `profiles.role = 'teacher'`.
   - **Students:** Can `SELECT` and `UPDATE` their own `profiles` row (except `role`, which must be prevented via trigger/policy so students cannot self-promote to teacher). Can `SELECT` their own `student_mind_map_nodes` and `student_curriculum_unlocks`. Can `SELECT` `subjects`, `chapters`, `concepts`, and `concept_content_blocks`.
   - **Teachers:** Can `SELECT`, `INSERT`, `UPDATE`, `DELETE` `student_mind_map_nodes` and `student_curriculum_unlocks` for students linked in `teacher_students`. Can manage shared `subjects`, `chapters`, `concepts`, and `concept_content_blocks`.

## Verification Checklist
- [ ] SQL migration syntax is valid and idempotent (`CREATE TABLE IF NOT EXISTS`, `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`).
- [ ] Student cannot update `profiles.role` to `'teacher'`.
- [ ] `student_mind_map_nodes` has zero foreign-key mutations that alter `subjects`, `chapters`, or `concepts`.
- [ ] `npx tsc --noEmit` passes for `types/database.ts` and `lib/supabase.ts`[cite: 2].
- [ ] Update `/context/progress-tracker.md` to mark `02_supabase_core_schema_and_rls.md` as `COMPLETE`[cite: 2].
