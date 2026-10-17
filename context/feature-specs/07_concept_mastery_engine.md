# Feature Spec 07: Evidence-Based Concept Mastery Engine & Cumulative Quiz Filter

## Goal
Implement the **Concept Mastery Engine** (`lib/mastery/concept-mastery-engine.ts`) that computes evidence-based mastery transitions (`not_assessed` -> `learning_in_progress` -> `needs_reinforcement` -> `provisional_mastery` -> `retained_mastery`) and the strict **Cumulative Integration (`1..N`) Quiz Validator** (`lib/mastery/cumulative-quiz-filter.ts`)[cite: 2].

## Scope & System Boundaries
- **In Scope:**
  - `lib/mastery/concept-mastery-engine.ts`
  - `lib/mastery/cumulative-quiz-filter.ts`
  - `lib/mastery/__tests__/concept-mastery-engine.test.ts`
- **Out of Scope (Do NOT Touch):**
  - Do NOT build UI screens or Edge Functions in this spec[cite: 2].

## Technical Implementation

### 1. Evidence-Based Concept Mastery State Machine (`lib/mastery/concept-mastery-engine.ts`)
A single correct answer or merely reading lesson notes MUST NEVER unlock `provisional_mastery` or `retained_mastery`.

Define configurable thresholds in `DEFAULT_MASTERY_CONFIG`:
- `minAttemptsForProvisional`: `3`
- `minAccuracyForProvisional`: `75` (%)
- `requireHigherOrderLevel`: `3` (Student must answer at least one Level 3, 4, or 5 question on this concept correctly without hints)
- `minDelayDaysForRetained`: `3` (Days since `provisional_mastery` was achieved before a delayed recall/application success upgrades status to `retained_mastery`)

Implement `evaluateConceptMasteryTransition(currentRecord, newEvidenceEvent)`:
1. **`EVENT: LESSON_CONTENT_VIEWED`:**
   - If `currentRecord.status === 'not_assessed'`, transition to `'learning_in_progress'`. Never overwrite higher or reinforcement states.
2. **`EVENT: QUESTION_ATTEMPTED` or `EVENT: EXAM_RUBRIC_DIAGNOSED`:**
   - Update rolling `accuracy_score`, `total_attempts`, `higher_order_passed` (true if `isCorrect && !usedHint && cognitiveLevel >= 3`), and `used_hints_recently`.
   - **Transition to `'needs_reinforcement'`:**
     - Triggered immediately if `accuracy_score < 60%` (after `>= 2` attempts), OR if an Exam Rubric Diagnosis scores this concept `< 70%`, OR if the most recent recall attempt after a delay failed.
   - **Transition to `'provisional_mastery'`:**
     - Requires `total_attempts >= 3`, `accuracy_score >= 75%`, `higher_order_passed === true`, and most recent attempt was correct without hints.
   - **Transition to `'retained_mastery'`:**
     - Requires previous status was `'provisional_mastery'` (or `'retained_mastery'`), elapsed time since `last_assessed_at` is `>= minDelayDaysForRetained`, and the delayed reassessment attempt (`cognitiveLevel >= 2`, no hints) is correct.

### 2. Strict Cumulative Integration (`1..N`) Filter (`lib/mastery/cumulative-quiz-filter.ts`)
After `Lesson N` (`sequence_order = N`, where `N >= 2`) in a chapter:
- Implement `validateAndFilterCumulativeQuizQuestions(questions, chapterConcepts, targetSequenceOrderN)`:
  - Let `allowedConceptIds` be the set of concepts in the chapter with `sequence_order <= targetSequenceOrderN`.
  - A question is valid for the `Lesson N` Cumulative Integration Quiz ONLY IF:
    1. Every linked concept on the question belongs to `allowedConceptIds` (zero concepts from `sequence_order > N`).
    2. The question integrates `>= 2` distinct concepts from `allowedConceptIds` (for `N >= 2`).

### 3. Exam Question Concept Rubric Calculator
Implement `calculateConceptScoresFromRubric(rubricCriteria, criterionResults)`:
- Given a question's `question_rubric_criteria` and evaluated scores per criterion:
- Group criteria by `concept_id` / `concept_tag`.
- Compute percentage `0..100%` per concept (e.g., *Newton's 2nd Law: 100%, Force Components: 100%, Friction: 50%, Equations of Motion: 0%*).
- If a concept has no evaluated evidence in the student's working, mark its state as `'insufficient_evidence'` rather than inventing a fake percentage.

## Verification Checklist
- [ ] Viewing a lesson only moves `not_assessed` -> `learning_in_progress`.
- [ ] Answering 1 question right never unlocks `provisional_mastery`.
- [ ] Cumulative Quiz filter for `Lesson N` rejects any question linked to `Concept N+1` and requires `>= 2` integrated concepts from `1..N`.
- [ ] Rubric calculator outputs exact concept percentages and flags `'insufficient_evidence'` when working is missing.
- [ ] All unit tests and `npx tsc --noEmit` pass[cite: 2].
- [ ] Update `/context/progress-tracker.md` to mark `07_concept_mastery_engine.md` as `COMPLETE`[cite: 2].
