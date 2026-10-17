# Feature Spec 06: Deterministic MCQ/One-Word Evaluators, FSRS Scheduler & 3-Strike Review Logic

## Goal
Build pure, deterministic TypeScript modules (with zero UI dependencies) for MCQ evaluation (including distractor-to-concept mapping and structured diagnostic follow-up triggers), normalized/fuzzy One-Word answer evaluation, the FSRS spaced-repetition scheduling algorithm, and the 3-consecutive-correct Review Queue transition calculator[cite: 2].

## Scope & System Boundaries
- **In Scope:**
  - `lib/evaluation/deterministic-evaluator.ts`
  - `lib/fsrs/fsrs-scheduler.ts`
  - `lib/fsrs/review-queue-logic.ts`
  - Unit tests in `lib/evaluation/__tests__/` and `lib/fsrs/__tests__/`.
- **Out of Scope (Do NOT Touch):**
  - Do NOT call any AI / Edge Function inside this module[cite: 2].
  - Do NOT build React Native UI screens in this step[cite: 2].

## Technical Implementation

### 1. Deterministic MCQ & Fuzzy One-Word Evaluator (`lib/evaluation/deterministic-evaluator.ts`)
1. **`evaluateMcqAnswer(question, selectedOptionIdOrText)`:**
   - Compare normalized selected option against `question.correct_answer`.
   - If correct: return `{ isCorrect: true, linkedMisconceptionConceptId: null, misconceptionNote: null, requiresDiagnosticFollowup: false }`.
   - If incorrect:
     - Inspect `question.options_json` for the chosen distractor option.
     - If the distractor has `linked_concept_id` or `misconception_note`, return them immediately (zero AI cost).
     - Otherwise, if `question.diagnostic_followup_json` is present, set `requiresDiagnosticFollowup: true` so the UI can ask the 1-step teacher-defined diagnostic follow-up question.
2. **`evaluateOneWordAnswer(question, studentInput)`:**
   - Normalize strings: `.trim().toLowerCase()`, collapse multiple spaces, strip trailing punctuation (`/[.,!?;:'"()\-]/g`).
   - Compare against normalized `question.correct_answer` and every item in `question.accepted_variations`.
   - Exact match -> `{ isCorrect: true, matchType: 'exact' }`.
   - Fuzzy match -> Compute Levenshtein edit distance. For expected words with length `>= 6` (and not purely numeric/chemical symbols where 1 char changes meaning, e.g., alkanes vs alkenes if flagged), allow edit distance `<= 1` -> `{ isCorrect: true, matchType: 'fuzzy_typo' }`.
   - Otherwise -> `{ isCorrect: false, matchType: 'mismatch' }`.

### 2. Pure TypeScript FSRS Scheduler (`lib/fsrs/fsrs-scheduler.ts`)
Implement a deterministic FSRS v4/v5 card scheduler accepting a card state (`stability`, `difficulty`, `elapsed_days`, `scheduled_days`, `reps`, `lapses`, `state`: `0=New, 1=Learning, 2=Review, 3=Relearning`, `last_review`) and a rating (`1=Again, 2=Hard, 3=Good, 4=Easy`):
- Calculate updated `difficulty`, `stability`, `scheduled_days`, `reps`, `lapses`, `state`, and `due_date` (`now + scheduled_days`).
- Export helper `deriveFsrsRatingFromAttempt({ isCorrect, usedHint, responseTimeMs, cognitiveLevel })`:
  - Incorrect -> `1 (Again)`
  - Correct + `usedHint === true` -> `2 (Hard)`
  - Correct + no hint + standard/slow -> `3 (Good)`
  - Correct + no hint + fast on `cognitiveLevel >= 3` -> `4 (Easy)`

### 3. Three-Consecutive-Correct Review Queue Logic (`lib/fsrs/review-queue-logic.ts`)
Implement `computeReviewQueueTransition(currentEntry, isCorrect, usedHint)`:
- When a student misses a Curriculum Quiz, Cumulative Quiz, or Exam question, upsert into `student_review_queue` with `consecutive_correct_count = 0` and `is_active = true`.
- During a Review Deck session:
  - If `isCorrect === true && !usedHint`: increment `nextCount = currentEntry.consecutive_correct_count + 1`.
  - If `nextCount >= 3`: return `{ consecutive_correct_count: 3, is_active: false, shouldRemoveFromActiveQueue: true }`.
  - If `isCorrect === false` (or `usedHint === true`): reset `{ consecutive_correct_count: 0, is_active: true, shouldRemoveFromActiveQueue: false }`.

## Verification Checklist
- [ ] MCQ evaluator never calls an external API and accurately extracts distractor `linked_concept_id` or `requiresDiagnosticFollowup`.
- [ ] One-word evaluator handles case, whitespace, `accepted_variations`, and bounded typos without corrupting numeric/formula answers.
- [ ] Review Queue item only sets `shouldRemoveFromActiveQueue: true` on the 3rd consecutive unassisted correct answer (and resets to `0` on a miss).
- [ ] All unit tests and `npx tsc --noEmit` pass[cite: 2].
- [ ] Update `/context/progress-tracker.md` to mark `06_deterministic_evaluators_and_fsrs.md` as `COMPLETE`[cite: 2].
