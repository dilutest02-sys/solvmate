# Feature Spec 18: Student Review Deck Session & Three-Consecutive-Correct Exit Rule

## Goal
Build the **Review Deck Session** (`app/(student)/study/review-deck.tsx`) and data service (`lib/api/review-deck.ts`) combining active items from `student_review_queue` (missed Curriculum, Cumulative Quiz, and Exam questions) with due FSRS cards (`student_card_fsrs.due_date <= NOW()`), enforcing the strict rule that a Review Queue item is only removed after **3 consecutive unassisted correct answers**[cite: 2].

## Scope & System Boundaries
- **In Scope:**
  - `lib/api/review-deck.ts` (Fetch prioritized review queue + due FSRS cards, persist attempt results, update `consecutive_correct_count`, and update delayed reassessment mastery).
  - `app/(student)/study/review-deck.tsx` (Review session UI with `0/3`, `1/3`, `2/3`, `3/3` mastery streak dots per card).
- **Out of Scope (Do NOT Touch):**
  - Do NOT remove a review item after a single correct answer or when a hint was revealed.

## Technical Implementation

### 1. Review Deck Service (`lib/api/review-deck.ts`)
- `fetchStudentReviewDeck(studentId)`:
  - Queries all active rows in `student_review_queue` (`is_active = true`) joined with `questions` and `concepts`, prioritized by concepts in `'needs_reinforcement'` state first.
  - Also fetches due FSRS cards from `student_card_fsrs` (`due_date <= NOW()`).
- `recordReviewDeckAttempt({ studentId, questionId, conceptId, isCorrect, usedHint, responseTimeMs, cognitiveLevel })`:
  - Runs `computeReviewQueueTransition(currentEntry, isCorrect, usedHint)` (Spec `06`):
    - If `isCorrect && !usedHint`: increments `consecutive_correct_count` (`+1`). When it reaches `3`, sets `is_active = false` and removes it from the active Review Deck.
    - If `!isCorrect || usedHint`: resets `consecutive_correct_count = 0`.
  - Updates `student_card_fsrs` schedule via `fsrs-scheduler.ts` (Spec `06`).
  - Calls `evaluateConceptMasteryTransition` (Spec `07`): if the concept was in `'provisional_mastery'` and the required FSRS delay has elapsed, a correct unassisted recall/application upgrades the concept to `'retained_mastery'`.

### 2. Review Deck Screen (`app/(student)/study/review-deck.tsx`)
- Displays a `"Review Streak: X / 3 Consecutive Correct"` indicator on each Review Queue card so the student clearly sees how close they are to clearing the item.
- If the student answers incorrectly:
  - Triggers targeted remediation feedback (showing the explanation, resetting the card's streak counter to `0 / 3`, and offering a `"Revisit Concept Lesson"` deep link to `/(student)/concept/[conceptId]`).

## Verification Checklist
- [ ] Answering a Review Queue card correctly once (`1/3`) or twice (`2/3`) keeps it active in `student_review_queue`.
- [ ] Answering correctly a 3rd consecutive time without hints (`3/3`) sets `is_active = false` and removes it from the active Review Deck.
- [ ] Using a hint or getting the answer wrong on attempt 2 resets `consecutive_correct_count` back to `0`.
- [ ] Delayed recall success upgrades qualifying `'provisional_mastery'` concepts to `'retained_mastery'`.
- [ ] `npx tsc --noEmit` passes with zero errors[cite: 2].
- [ ] Update `/context/progress-tracker.md` to mark `18_student_review_deck_and_three_strike_exit.md` as `COMPLETE`[cite: 2].
