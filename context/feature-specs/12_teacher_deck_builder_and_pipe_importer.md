# Feature Spec 12: Teacher Practice Packs, Question Bank & Student Assignment Hub

## Goal
Build the Teacher's **Practice Packs & Question Bank Hub** (`app/(teacher)/decks/index.tsx` and `app/(teacher)/decks/import.tsx`) enabling teachers to curate, create, and assign custom homework and revision packs (`deck_type = 'assigned_deck'`) to students. Question authoring features a unified two-tab interface: **Visual Step-by-Step Question Studio** (primary) and **Bulk Paste (V1/V2 Pipe Format)** (secondary with live row-by-row validation preview from Spec `05`). *(Note: Standard Curriculum Lesson Practice and Cumulative Quizzes are authored directly inside the Curriculum tab).*

## Scope & System Boundaries
- **In Scope:**
  - `lib/api/decks.ts` (Practice pack creation `deck_type = 'assigned_deck'`, question insertion, question-concept tagging, rubric criteria storage, and student assignment).
  - `app/(teacher)/decks/index.tsx` (Practice Packs list, question bank viewer, pack creation modal, and student assignment dialog).
  - `app/(teacher)/decks/import.tsx` (Dual-tab question authoring: Tab 1 Visual Step-by-Step Question Studio, Tab 2 Bulk Paste V1/V2 with live row preview).
  - Student assignment: Assign practice packs to individual students or cohorts.
- **Out of Scope (Do NOT Touch):**
  - Standard Curriculum Lesson Practice (`concept_practice`) and Chapter Cumulative Integration Quizzes (`integration_quiz`) are managed inside the Curriculum tab using the Auto-Routing Concept Checkbox Rule.
  - Do NOT execute AI calls during question import or saving.

## Technical Implementation

### 1. Practice Pack & Question Bank Service (`lib/api/decks.ts`)
- `createDeck({ teacherId, title, description, deckType: 'assigned_deck' | 'chapter_exam', chapterId })`: Creates custom student homework or revision packs.
- `saveParsedQuestionsToDeck(deckId, validRows)`:
  - Inserts rows into `questions`.
  - Inserts many-to-many `question_concepts` for each concept tag.
  - Inserts `question_rubric_criteria` for rows with rubric criteria.
- `assignDeckToStudents(deckId, studentIds)`: Upserts into `student_assigned_decks`.

### 2. Dual-Tab Question Authoring (`app/(teacher)/decks/import.tsx`)
- **Tab 1: Visual Step-by-Step Question Studio (Primary):**
  - Guided form fields: Question Type (`MCQ` | `ONE_WORD` | `LONG_ANSWER`), Cognitive Thinking Level slider/picker (`L1..L5`), Question Prompt text.
  - Options editor with distractor misconception notes (for MCQs) or accepted variations (for One-Word).
  - Explanation, hint fields, concept tags picker, and rubric criteria editor.
- **Tab 2: Bulk Paste V1/V2 Pipe Format (Secondary):**
  - Format Version Selector (`V1 Legacy 6-Field` vs. `V2 Extended 9-Field`).
  - Text area for pasting pipe-separated strings with escaping rules (`\|`, `\;`, `\n`).
  - **Live Validation Preview Table:** Green (`successBg`) valid rows, Red (`errorBg`) invalid rows with line-numbered error diagnostics.
  - Action button disabled until all errors are resolved.

### 3. Teacher Decks Screen (`app/(teacher)/decks/index.tsx`)
- Lists custom Practice Packs and Question Bank items with question count, target subject/chapter badges, and assigned student count.
- **Assign Modal:** Searchable student list with single-click select-all, saving directly to `student_assigned_decks`.

## Verification Checklist
- [ ] Decks tab functions as the dedicated Practice Packs & Question Bank hub (`deck_type = 'assigned_deck'`).
- [ ] Question authoring provides Visual Question Studio (Tab 1) as primary and Bulk Pipe Paste (Tab 2) as secondary.
- [ ] Importer correctly parses both V1 and V2 pipe formats using the tokenizer from Spec `05`.
- [ ] Preview table flags validation errors with correct row numbers before writing to storage.
- [ ] Questions, concept tags, and rubric criteria persist correctly to PostgreSQL / fallback storage.
- [ ] Teachers can assign practice packs to individual students with real-time UI feedback.
- [ ] `npx tsc --noEmit` passes with zero errors.
- [ ] Update `/context/progress-tracker.md` to mark `12_teacher_deck_builder_and_pipe_importer.md` as `COMPLETE`.
