# Feature Spec 12: Teacher Deck Builder, V1/V2 Pipe Importer & Student Deck Assignment

## Goal
Build the Teacher's **Decks & Question Importer Hub** (`app/(teacher)/decks/index.tsx` and `app/(teacher)/decks/import.tsx`) integrating the pure TypeScript `parsePipeSeparatedQuestions` parser (from Spec `05`) with a row-by-row validation preview, database persistence, and student deck assignment controls.

## Scope & System Boundaries
- **In Scope:**
  - `lib/api/decks.ts` (Deck creation, bulk question insertion, question-concept tagging, rubric criteria storage, and student assignment).
  - `app/(teacher)/decks/index.tsx` (Deck list & question viewer).
  - `app/(teacher)/decks/import.tsx` (V1/V2 format selector, text input / file picker, interactive validation preview table, and bulk save).
- **Out of Scope (Do NOT Touch):**
  - Do NOT execute AI calls during import validation.

## Technical Implementation

### 1. Deck API Service (`lib/api/decks.ts`)
- `createDeck({ teacherId, title, description, deckType, chapterId, upToConceptOrder })`
- `saveParsedQuestionsToDeck(deckId, validRows)`:
  - Inserts rows into `questions`.
  - Inserts many-to-many `question_concepts` for each concept tag.
  - Inserts `question_rubric_criteria` for rows with rubric criteria.
- `assignDeckToStudents(deckId, studentIds)`: Upserts into `student_assigned_decks`.

### 2. Import Screen & Validation Preview (`app/(teacher)/decks/import.tsx`)
- Format Version Selector (`V1 Legacy 6-Field` vs. `V2 Extended 9-Field`).
- Text area for pasting pipe-separated strings (with sample placeholder showing escaping rules: `\|`, `\;`, `\n`).
- **Preview Table:** Renders parsed rows in a scrollable table highlighting valid rows in green (`successBg`) and invalid rows in red (`errorBg`) with exact error callouts.
- Disabled `Save to Deck` button until `invalidRows.length === 0` and `validRows.length > 0`.

## Verification Checklist
- [ ] Importer correctly parses both V1 and V2 pipe formats using the tokenizer from Spec `05`.
- [ ] Preview table flags validation errors with correct row numbers before writing to Supabase.
- [ ] Questions, concept tags, and rubric criteria persist correctly to PostgreSQL.
- [ ] Teachers can assign created decks to individual students.
- [ ] `npx tsc --noEmit` passes with zero errors.
- [ ] Update `/context/progress-tracker.md` to mark `12_teacher_deck_builder_and_pipe_importer.md` as `COMPLETE`.
