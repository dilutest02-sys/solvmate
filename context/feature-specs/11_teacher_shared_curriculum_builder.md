# Feature Spec 11: Teacher Shared Curriculum Builder, Lesson Practice & Student Unlocks

## Goal
Build the Teacher's **Shared Curriculum Builder** (`app/(teacher)/curriculum/index.tsx`) and data layer (`lib/api/curriculum.ts`) enabling teachers to construct the standardized 3-level academic hierarchy (`Subject -> Chapter -> Concept/Subtopic`), manage rich content blocks (notes with Markdown, videos, images, diagrams uploaded via Supabase Storage), author/manage Curriculum Lesson Practice and Cumulative Integration Quizzes with the **Auto-Routing Concept Checkbox Rule**, and control per-student curriculum unlocking (`student_curriculum_unlocks`).

## Scope & System Boundaries
- **In Scope:**
  - `lib/api/curriculum.ts` (CRUD for subjects, chapters, concepts, content blocks, curriculum-linked questions/quizzes, and student unlocks).
  - `app/(teacher)/curriculum/index.tsx` (Shared Curriculum tree management, content block editor, and curriculum question manager).
  - **Auto-Routing Concept Checkbox Rule:**
    - 1 Concept Checkbox selected: Auto-routes to that Concept Lesson's Stage A Practice (`deck_type = 'concept_practice'`, `concept_id`).
    - 2+ Concept Checkboxes selected in a Chapter: System calculates $N = \max(\text{sequence\_order})$ among selected concepts and auto-routes to that Chapter's Post-Lesson $N$ Cumulative Integration Quiz (`deck_type = 'integration_quiz'`, `up_to_concept_order = N`).
  - **Question Authoring Modal:** Visual Step-by-Step Question Studio (primary tab) + Bulk Paste V1/V2 Pipe Format (secondary tab).
  - `app/(teacher)/students/[studentId]/unlocks.tsx` (Per-student unlock manager screen).
- **Out of Scope (Do NOT Touch):**
  - Do NOT modify individual student Mind Maps when editing shared curriculum items.
  - Custom student homework/revision packs belong in the Decks tab (`deck_type = 'assigned_deck'`), not Curriculum.

## Technical Implementation

### 1. Curriculum Data Service (`lib/api/curriculum.ts`)
- `fetchSharedCurriculum()`: Loads all subjects, chapters nested with concepts, content blocks, and curriculum question counts.
- `createSubject`, `createChapter`, `createConcept` (automatically calculating `sequence_order` within the chapter to power cumulative integration quizzes).
- `upsertContentBlock({ conceptId, blockType, title, contentText, mediaUri, sortOrder })`: Uploads local media/diagrams to Supabase Storage bucket (`curriculum-media`) before saving the record.
- `saveCurriculumQuestion({ chapterId, selectedConceptIds, questionData })`: Implements Auto-Routing Concept Checkbox Rule (routes to `concept_practice` for 1 concept; routes to `integration_quiz` with $N = \max(\text{sequence\_order})$ for 2+ concepts).
- `setStudentCurriculumUnlock({ studentId, subjectId, chapterId, conceptId, unlocked })`: Grants or revokes student access in `student_curriculum_unlocks`.

### 2. Teacher Curriculum Screen (`app/(teacher)/curriculum/index.tsx`)
- Accordion/collapsible tree layout: Subjects -> Chapters -> Concepts.
- Selecting a Concept opens its **Content Blocks & Lesson Practice Manager**:
  - Add/reorder/delete blocks of type `'note'`, `'video'`, `'image'`, or `'diagram'`.
  - Rich text/Markdown input for notes and image picker linked to Supabase Storage.
  - View and author Stage A Lesson Practice questions for this concept.
- Chapter-Level Action: **"Add Question / Cumulative Quiz"**:
  - Opens Unified Question Modal with concept multi-select checkboxes.
  - Tab 1: **Visual Step-by-Step Question Studio** (Prompt, Cognitive Level L1–L5, Options with Distractor Notes, Hints, Explanation, Concept Checkboxes).
  - Tab 2: **Bulk Paste (V1/V2 Pipe Format)** with real-time validation preview.
  - Automatically routes question based on selected concepts without teacher manual deck configuration.

### 3. Student Unlocks Screen (`app/(teacher)/students/[studentId]/unlocks.tsx`)
- Displays the full shared curriculum tree with toggle switches next to each chapter/concept to manage individual student unlocks.

## Verification Checklist
- [ ] Teachers can create and reorder subjects, chapters, and sequenced concepts.
- [ ] Content blocks (notes, diagrams) save correctly and upload media to Supabase Storage.
- [ ] Selecting 1 concept checkbox auto-routes to that Concept Lesson's Stage A Practice (`deck_type = 'concept_practice'`).
- [ ] Selecting 2+ concept checkboxes in a chapter computes $N = \max(\text{sequence\_order})$ and auto-routes to Post-Lesson $N$ Cumulative Integration Quiz (`deck_type = 'integration_quiz'`).
- [ ] Question Modal provides Visual Studio (Tab 1) and Bulk Pipe Paste (Tab 2).
- [ ] Student unlock toggles update `student_curriculum_unlocks` in real-time.
- [ ] `npx tsc --noEmit` passes with zero errors.
- [ ] Update `/context/progress-tracker.md` to mark `11_teacher_shared_curriculum_builder.md` as `COMPLETE`.
