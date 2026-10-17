# Feature Spec 15: Student Study Tab, Assigned Decks & Stage A Single-Concept Practice

## Goal
Build the Student's **Study Tab** (`app/(student)/study/index.tsx` and `study/session.tsx`), enabling students to study teacher-assigned decks and complete **Stage A Single-Concept Practice** (testing isolated concept questions across Cognitive Thinking Levels 1–5), evaluating answers deterministically (MCQ/One-Word) or via FSRS card grading.

## Scope & System Boundaries
- **In Scope:**
  - `app/(student)/study/index.tsx` (List of assigned decks and active review reminders).
  - `app/(student)/study/session.tsx` (Study session runner for MCQs, One-Word, and Flashcards with FSRS rating buttons).
- **Out of Scope (Do NOT Touch):**
  - Cumulative Integration Quizzes (`1..N`) and multi-concept Exam error diagnosis (those belong in Specs `16` and `17`).

## Technical Implementation

### 1. Study Tab Screen (`app/(student)/study/index.tsx`)
- Renders assigned decks (`assigned_deck`, `concept_practice`) with progress bars.
- Quick action banner for due FSRS review cards.

### 2. Study Session Runner (`app/(student)/study/session.tsx`)
- Renders question prompt along with `CognitiveLevelBadge` (Levels 1–5).
- **Deterministic Evaluation:**
  - MCQs evaluated instantly via `evaluateMcqAnswer` (from Spec `06`). If incorrect and a distractor has a linked misconception or diagnostic follow-up, show it immediately without AI.
  - One-word answers evaluated via `evaluateOneWordAnswer` (exact match + fuzzy typo tolerance).
- **FSRS Rating Footer:** After answering, show FSRS rating buttons (`Again`, `Hard`, `Good`, `Easy`) which invoke the FSRS scheduler (from Spec `06`) and persist updated stability/difficulty/due date to `student_card_fsrs`.

## Verification Checklist
- [ ] Students can open assigned decks and complete single-concept practice sessions.
- [ ] MCQs and One-Word answers evaluate deterministically on client/database without unnecessary AI calls.
- [ ] FSRS rating buttons correctly update card intervals and persist progress.
- [ ] `npx tsc --noEmit` passes with zero errors.
- [ ] Update `/context/progress-tracker.md` to mark `15_student_single_concept_practice_and_study_decks.md` as `COMPLETE`.
