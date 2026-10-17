# Feature Spec 11: Teacher Shared Curriculum Builder & Student Unlocks

## Goal
Build the Teacher's **Shared Curriculum Builder** (`app/(teacher)/curriculum/index.tsx`) and data layer (`lib/api/curriculum.ts`) enabling teachers to construct the standardized 3-level academic hierarchy (`Subject -> Chapter -> Concept/Subtopic`), manage rich content blocks (notes with Markdown, videos, images, diagrams uploaded via Supabase Storage), and control per-student curriculum unlocking (`student_curriculum_unlocks`).

## Scope & System Boundaries
- **In Scope:**
  - `lib/api/curriculum.ts` (CRUD for subjects, chapters, concepts, content blocks, and student unlocks).
  - `app/(teacher)/curriculum/index.tsx` (Shared Curriculum tree management & content block editor).
  - `app/(teacher)/students/[studentId]/unlocks.tsx` (Per-student unlock manager screen).
- **Out of Scope (Do NOT Touch):**
  - Do NOT modify individual student Mind Maps when editing shared curriculum items.

## Technical Implementation

### 1. Curriculum Data Service (`lib/api/curriculum.ts`)
- `fetchSharedCurriculum()`: Loads all subjects, chapters nested with concepts, and content blocks.
- `createSubject`, `createChapter`, `createConcept` (automatically calculating `sequence_order` within the chapter to power cumulative integration quizzes).
- `upsertContentBlock({ conceptId, blockType, title, contentText, mediaUri, sortOrder })`: Uploads local media/diagrams to Supabase Storage bucket (`curriculum-media`) before saving the record.
- `setStudentCurriculumUnlock({ studentId, subjectId, chapterId, conceptId, unlocked })`: Grants or revokes student access in `student_curriculum_unlocks`.

### 2. Teacher Curriculum Screen (`app/(teacher)/curriculum/index.tsx`)
- Accordion/collapsible tree layout: Subjects -> Chapters -> Concepts.
- Selecting a Concept opens its **Content Blocks Manager**:
  - Add/reorder/delete blocks of type `'note'`, `'video'`, `'image'`, or `'diagram'`.
  - Rich text/Markdown input for notes and image picker linked to Supabase Storage.

### 3. Student Unlocks Screen (`app/(teacher)/students/[studentId]/unlocks.tsx`)
- Displays the full shared curriculum tree with toggle switches next to each chapter/concept to manage individual student unlocks.

## Verification Checklist
- [ ] Teachers can create and reorder subjects, chapters, and sequenced concepts.
- [ ] Content blocks (notes, diagrams) save correctly and upload media to Supabase Storage.
- [ ] Student unlock toggles update `student_curriculum_unlocks` in real-time.
- [ ] `npx tsc --noEmit` passes with zero errors.
- [ ] Update `/context/progress-tracker.md` to mark `11_teacher_shared_curriculum_builder.md` as `COMPLETE`.
