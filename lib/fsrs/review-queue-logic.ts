/**
 * Pure TypeScript Review Queue Transition Logic.
 * Enforces the 3-consecutive-correct unassisted exit rule.
 * ZERO React Native UI imports — completely isolated and testable.
 */

export interface ReviewQueueEntryState {
  consecutive_correct_count: number;
  is_active?: boolean;
}

export interface ReviewQueueTransitionResult {
  consecutive_correct_count: number;
  is_active: boolean;
  shouldRemoveFromActiveQueue: boolean;
}

export interface InitialReviewQueueParams {
  studentId: string;
  questionId: string;
  conceptId?: string | null;
  addedReason?: string | null;
}

/**
 * Creates the initial database payload when a student misses a question
 * in a Curriculum Quiz, Cumulative Integration Quiz, or Exam.
 */
export function createInitialReviewQueueEntry(params: InitialReviewQueueParams) {
  return {
    student_id: params.studentId,
    question_id: params.questionId,
    concept_id: params.conceptId || null,
    consecutive_correct_count: 0,
    is_active: true,
    added_reason: params.addedReason || 'missed_question',
  };
}

/**
 * Computes the Review Queue transition state during a Review Deck session:
 * - If isCorrect === true && !usedHint:
 *   Increments consecutive_correct_count by 1.
 *   If count reaches 3:
 *     consecutive_correct_count = 3
 *     is_active = false
 *     shouldRemoveFromActiveQueue = true
 *   Else:
 *     is_active = true
 *     shouldRemoveFromActiveQueue = false
 * - If isCorrect === false || usedHint === true:
 *   Resets consecutive_correct_count to 0.
 *   is_active = true
 *   shouldRemoveFromActiveQueue = false
 */
export function computeReviewQueueTransition(
  currentEntry: ReviewQueueEntryState,
  isCorrect: boolean,
  usedHint: boolean = false
): ReviewQueueTransitionResult {
  if (isCorrect && !usedHint) {
    const nextCount = (currentEntry.consecutive_correct_count || 0) + 1;
    if (nextCount >= 3) {
      return {
        consecutive_correct_count: 3,
        is_active: false,
        shouldRemoveFromActiveQueue: true,
      };
    }
    return {
      consecutive_correct_count: nextCount,
      is_active: true,
      shouldRemoveFromActiveQueue: false,
    };
  }

  // Any miss or hint usage resets the 3-strike streak back to 0
  return {
    consecutive_correct_count: 0,
    is_active: true,
    shouldRemoveFromActiveQueue: false,
  };
}
