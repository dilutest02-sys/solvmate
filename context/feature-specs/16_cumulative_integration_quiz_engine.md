# Feature Spec 16: Stage B Cumulative Integration Quiz Engine (Concepts 1..N) & Resumable Sessions

## Goal
Build the **Stage B Cumulative Integration Quiz** workflow (`app/(student)/curriculum/chapter/[chapterId]/integration-quiz.tsx`) and persistence service (`lib/api/quiz-sessions.ts`) serving as the stepping-stone gate within Stage 2 of the **5-Stage Sequential Chapter Path (Flow A)**. After completing `Concept N` (`N >= 2`), the student takes a quiz whose questions strictly integrate `Concepts 1..N` (never `N+1`), with automatic progress saving, quiz resumption, and automatic Review Queue insertion for missed questions. Passing the quiz unlocks the next concept (or unlocks Stage 3 Procedures if `N` is the final concept of the chapter).

## Scope & System Boundaries
- **In Scope:**
  - `lib/api/quiz-sessions.ts`: Fetch/filter `1..N` integration questions, save/restore active `quiz_sessions`, and enqueue incorrect answers into `student_review_queue`.
  - `app/(student)/curriculum/chapter/[chapterId]/integration-quiz.tsx`: Resumable quiz runner with progress header, exit confirmation dialog, integrated concept tags, and completion summary.
  - Stage 2 Roadmap integration: Completing `Cumulative Integration Quiz (Concepts 1..N)` marks the quiz stepping-stone complete in the 5-Stage Chapter progression.
- **Out of Scope (Do NOT Touch):**
  - Do NOT allow single-concept isolated questions or untaught `Concept N+1` questions in this quiz.

## Technical Implementation

### 1. Cumulative Quiz & Session Persistence Service (`lib/api/quiz-sessions.ts`)
- `fetchIntegrationQuizForLessonN({ chapterId, targetSequenceOrderN, studentId })`:
  - Fetches the chapter's `integration_quiz` deck for `up_to_concept_order = targetSequenceOrderN` alongside `questions` and `question_concepts`.
  - Runs `validateAndFilterCumulativeQuizQuestions(questions, chapterConcepts, targetSequenceOrderN)` (from Spec `07`) as a hard runtime safeguard so zero concepts with `sequence_order > N` can ever leak into the quiz.
  - Checks `public.quiz_sessions` for an existing row with `is_completed = false` for `(studentId, deckId)`. If found, returns `{ session, canResume: true }` so the student resumes at `current_question_index` with `answers_state_json` restored.
- `saveQuizSessionProgress({ sessionId, currentQuestionIndex, answersStateJson })`:
  - Upserts `public.quiz_sessions` after every answered question AND mirrors a lightweight backup in `AsyncStorage` (`@solvmate:quiz_draft:${deckId}`) so an unexpected app close never loses the student's place.
- `completeIntegrationQuizSession({ sessionId, studentId, results })`:
  - Marks `quiz_sessions.is_completed = true` and records `score_pct`.
  - For every question answered incorrectly:
    - Upserts `public.student_review_queue` with `consecutive_correct_count = 0`, `is_active = true`, and `added_reason = 'cumulative_quiz_miss'`.
  - Evaluates mastery transitions via `evaluateConceptMasteryTransition` (Spec `07`) for each integrated concept.
  - Returns whether the student reached the passing threshold to unlock `Concept N+1` (or Stage 3 Procedures).

### 2. Cumulative Integration Quiz Screen (`app/(student)/curriculum/chapter/[chapterId]/integration-quiz.tsx`)
- **Header:** Progress bar (`(currentQuestionIndex + 1) / questions.length * 100`%), question counter, and Close button triggering `ConfirmDialog` (`"Pause & Save Quiz?" — "Your progress is saved and you can resume anytime."`).
- **Integrated Concepts Banner:** At the top of each question card, display `CognitiveLevelBadge` (`L3 Apply` / `L4 Analyze` / `L5 Transfer`) and chips showing the `2..N` concepts integrated in that question (e.g., `Concept 1: Cell Structure` + `Concept 2: Membrane Transport`).
- **Completion View:** Shows accuracy percentage, integrated concept performance, list of missed questions queued into the Review Deck, and a direct button to return to the Chapter Stepping Stones (`app/(student)/curriculum/chapter/[chapterId]`).

## Verification Checklist
- [ ] Integration quiz after `Lesson N` only serves questions integrating `Concepts 1..N` (`sequence_order <= N`).
- [ ] Leaving mid-quiz and reopening resumes at the exact `current_question_index`.
- [ ] Incorrect answers automatically enter `student_review_queue` with `consecutive_correct_count = 0`.
- [ ] Completing the quiz unlocks `Concept N+1` (or Stage 3 Procedures) on the Chapter Roadmap.
- [ ] `npx tsc --noEmit` passes with zero errors.
- [ ] Update `/context/progress-tracker.md` to mark `16_cumulative_integration_quiz_engine.md` as `COMPLETE`.
