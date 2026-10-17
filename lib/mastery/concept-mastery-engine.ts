/**
 * Concept Mastery Engine.
 * Pure TypeScript evidence-based state machine and exam rubric score calculator.
 * ZERO React Native UI imports — completely isolated and testable.
 */

import { MasteryStatus } from '@/types/database';

export interface MasteryConfig {
  minAttemptsForProvisional: number;
  minAccuracyForProvisional: number; // Percentage (e.g. 75)
  requireHigherOrderLevel: number; // e.g. 3 (L3, L4, L5)
  minDelayDaysForRetained: number; // Days between provisional and retained verification
  reinforcementAccuracyThreshold: number; // Below 60% accuracy triggers reinforcement
  reinforcementExamScoreThreshold: number; // Exam rubric score < 70% triggers reinforcement
}

export const DEFAULT_MASTERY_CONFIG: MasteryConfig = {
  minAttemptsForProvisional: 3,
  minAccuracyForProvisional: 75,
  requireHigherOrderLevel: 3,
  minDelayDaysForRetained: 3,
  reinforcementAccuracyThreshold: 60,
  reinforcementExamScoreThreshold: 70,
};

export interface ConceptMasteryRecord {
  id?: string;
  student_id?: string;
  concept_id: string;
  status: MasteryStatus;
  accuracy_score: number; // 0..100
  total_attempts: number;
  higher_order_passed: boolean;
  used_hints_recently: boolean;
  last_assessed_at: string | null;
  next_reassessment_at: string | null;
}

export type MasteryEvidenceEvent =
  | {
      type: 'LESSON_CONTENT_VIEWED';
      timestamp?: string | Date;
    }
  | {
      type: 'QUESTION_ATTEMPTED';
      isCorrect: boolean;
      usedHint?: boolean;
      cognitiveLevel?: number; // 1..5
      timestamp?: string | Date;
    }
  | {
      type: 'EXAM_RUBRIC_DIAGNOSED';
      scorePct: number | null; // 0..100 or null if insufficient_evidence
      timestamp?: string | Date;
    };

export interface MasteryTransitionResult {
  concept_id: string;
  previous_status: MasteryStatus;
  status: MasteryStatus;
  accuracy_score: number;
  total_attempts: number;
  higher_order_passed: boolean;
  used_hints_recently: boolean;
  last_assessed_at: string | null;
  status_changed: boolean;
  transition_reason: string;
}

/**
 * Creates an empty initial concept mastery record in `not_assessed` state.
 */
export function createInitialConceptMastery(conceptId: string, studentId?: string): ConceptMasteryRecord {
  return {
    student_id: studentId,
    concept_id: conceptId,
    status: 'not_assessed',
    accuracy_score: 0,
    total_attempts: 0,
    higher_order_passed: false,
    used_hints_recently: false,
    last_assessed_at: null,
    next_reassessment_at: null,
  };
}

/**
 * Computes the evidence-based state machine transition for a student's concept mastery.
 * Rules:
 * 1. Viewing lesson content:
 *    - If status === 'not_assessed', moves to 'learning_in_progress'.
 *    - Never overwrites higher states or reinforcement.
 * 2. Answering 1 question right NEVER unlocks provisional or retained mastery.
 * 3. Provisional Mastery requires:
 *    - total_attempts >= minAttemptsForProvisional (3)
 *    - accuracy_score >= minAccuracyForProvisional (75%)
 *    - higher_order_passed === true (at least one L3+ answered correctly unassisted)
 *    - Most recent attempt was correct without hints.
 * 4. Retained Mastery requires:
 *    - Previous status was 'provisional_mastery' (or 'retained_mastery')
 *    - Elapsed time since last_assessed_at >= minDelayDaysForRetained (3 days)
 *    - The delayed reassessment attempt (cognitiveLevel >= 2, no hints) was correct.
 * 5. Needs Reinforcement triggered if:
 *    - accuracy_score < 60% after >= 2 attempts.
 *    - Exam rubric score < 70%.
 *    - Most recent delayed recall attempt failed.
 */
export function evaluateConceptMasteryTransition(
  currentRecord: ConceptMasteryRecord,
  event: MasteryEvidenceEvent,
  config: MasteryConfig = DEFAULT_MASTERY_CONFIG
): MasteryTransitionResult {
  const previousStatus = currentRecord.status;
  const now = event.timestamp ? new Date(event.timestamp) : new Date();
  const nowIso = now.toISOString();

  // 1. LESSON_CONTENT_VIEWED Event
  if (event.type === 'LESSON_CONTENT_VIEWED') {
    if (previousStatus === 'not_assessed') {
      return {
        concept_id: currentRecord.concept_id,
        previous_status: previousStatus,
        status: 'learning_in_progress',
        accuracy_score: currentRecord.accuracy_score,
        total_attempts: currentRecord.total_attempts,
        higher_order_passed: currentRecord.higher_order_passed,
        used_hints_recently: currentRecord.used_hints_recently,
        last_assessed_at: currentRecord.last_assessed_at,
        status_changed: true,
        transition_reason: 'Student viewed lesson concept content.',
      };
    }
    // Never downgrade or modify existing evaluated mastery
    return {
      concept_id: currentRecord.concept_id,
      previous_status: previousStatus,
      status: previousStatus,
      accuracy_score: currentRecord.accuracy_score,
      total_attempts: currentRecord.total_attempts,
      higher_order_passed: currentRecord.higher_order_passed,
      used_hints_recently: currentRecord.used_hints_recently,
      last_assessed_at: currentRecord.last_assessed_at,
      status_changed: false,
      transition_reason: 'Lesson viewed; existing mastery state preserved.',
    };
  }

  // 2. EXAM_RUBRIC_DIAGNOSED Event
  if (event.type === 'EXAM_RUBRIC_DIAGNOSED') {
    if (event.scorePct === null) {
      // Insufficient evidence in student working
      return {
        concept_id: currentRecord.concept_id,
        previous_status: previousStatus,
        status: previousStatus,
        accuracy_score: currentRecord.accuracy_score,
        total_attempts: currentRecord.total_attempts,
        higher_order_passed: currentRecord.higher_order_passed,
        used_hints_recently: currentRecord.used_hints_recently,
        last_assessed_at: nowIso,
        status_changed: false,
        transition_reason: 'Exam diagnosed with insufficient evidence; mastery preserved.',
      };
    }

    const newAttempts = currentRecord.total_attempts + 1;
    const newAccuracy = Math.round(
      (currentRecord.accuracy_score * currentRecord.total_attempts + event.scorePct) / newAttempts
    );
    const higherOrderPassed = currentRecord.higher_order_passed || event.scorePct >= 75;

    // Trigger needs_reinforcement if score < 70%
    if (event.scorePct < config.reinforcementExamScoreThreshold) {
      return {
        concept_id: currentRecord.concept_id,
        previous_status: previousStatus,
        status: 'needs_reinforcement',
        accuracy_score: newAccuracy,
        total_attempts: newAttempts,
        higher_order_passed: higherOrderPassed,
        used_hints_recently: false,
        last_assessed_at: nowIso,
        status_changed: previousStatus !== 'needs_reinforcement',
        transition_reason: `Exam rubric score (${event.scorePct}%) was below reinforcement threshold (${config.reinforcementExamScoreThreshold}%).`,
      };
    }

    // Check if provisional mastery unlocked
    let nextStatus: MasteryStatus = previousStatus;
    if (
      newAttempts >= config.minAttemptsForProvisional &&
      newAccuracy >= config.minAccuracyForProvisional &&
      higherOrderPassed
    ) {
      if (previousStatus === 'retained_mastery') {
        nextStatus = 'retained_mastery';
      } else {
        nextStatus = 'provisional_mastery';
      }
    } else if (previousStatus === 'not_assessed') {
      nextStatus = 'learning_in_progress';
    }

    return {
      concept_id: currentRecord.concept_id,
      previous_status: previousStatus,
      status: nextStatus,
      accuracy_score: newAccuracy,
      total_attempts: newAttempts,
      higher_order_passed: higherOrderPassed,
      used_hints_recently: false,
      last_assessed_at: nowIso,
      status_changed: previousStatus !== nextStatus,
      transition_reason: `Exam rubric scored at ${event.scorePct}%.`,
    };
  }

  // 3. QUESTION_ATTEMPTED Event
  const { isCorrect, usedHint = false, cognitiveLevel = 1 } = event;

  const newAttempts = currentRecord.total_attempts + 1;
  const prevCorrect = (currentRecord.accuracy_score / 100) * currentRecord.total_attempts;
  const newCorrect = prevCorrect + (isCorrect ? 1 : 0);
  const newAccuracy = Math.round((newCorrect / newAttempts) * 100);

  const higherOrderPassed =
    currentRecord.higher_order_passed ||
    (isCorrect && !usedHint && cognitiveLevel >= config.requireHigherOrderLevel);

  // Check elapsed days for delayed recall
  let elapsedDays = 0;
  if (currentRecord.last_assessed_at) {
    const diffMs = now.getTime() - new Date(currentRecord.last_assessed_at).getTime();
    elapsedDays = Math.max(0, diffMs / (1000 * 60 * 60 * 24));
  }
  const isDelayedAttempt = elapsedDays >= config.minDelayDaysForRetained;

  let nextStatus: MasteryStatus = previousStatus;
  let reason = '';

  // Rule A: Delayed attempt failure on previously mastered concept
  if (
    (previousStatus === 'provisional_mastery' || previousStatus === 'retained_mastery') &&
    isDelayedAttempt &&
    !isCorrect
  ) {
    nextStatus = 'needs_reinforcement';
    reason = 'Failed delayed recall check after retention window.';
  }
  // Rule B: Low accuracy threshold (accuracy < 60% after >= 2 attempts)
  else if (newAttempts >= 2 && newAccuracy < config.reinforcementAccuracyThreshold) {
    nextStatus = 'needs_reinforcement';
    reason = `Accuracy (${newAccuracy}%) fell below reinforcement threshold (${config.reinforcementAccuracyThreshold}%).`;
  }
  // Rule C: Retained Mastery Upgrade
  else if (
    (previousStatus === 'provisional_mastery' || previousStatus === 'retained_mastery') &&
    isDelayedAttempt &&
    isCorrect &&
    !usedHint &&
    cognitiveLevel >= 2
  ) {
    nextStatus = 'retained_mastery';
    reason = 'Passed delayed application test without hints.';
  }
  // Rule D: Provisional Mastery Achievement
  else if (
    newAttempts >= config.minAttemptsForProvisional &&
    newAccuracy >= config.minAccuracyForProvisional &&
    higherOrderPassed &&
    isCorrect &&
    !usedHint
  ) {
    // If already retained, keep retained
    if (previousStatus === 'retained_mastery') {
      nextStatus = 'retained_mastery';
      reason = 'Confirmed continued retained mastery.';
    } else {
      nextStatus = 'provisional_mastery';
      reason = `Met criteria: ${newAttempts} attempts, ${newAccuracy}% accuracy, and passed L${config.requireHigherOrderLevel}+ question.`;
    }
  }
  // Rule E: Default in-progress transition from not_assessed
  else if (previousStatus === 'not_assessed') {
    nextStatus = 'learning_in_progress';
    reason = 'Initial question attempt recorded.';
  } else {
    reason = `Attempt recorded (${isCorrect ? 'Correct' : 'Incorrect'}); status remained ${previousStatus}.`;
  }

  return {
    concept_id: currentRecord.concept_id,
    previous_status: previousStatus,
    status: nextStatus,
    accuracy_score: newAccuracy,
    total_attempts: newAttempts,
    higher_order_passed: higherOrderPassed,
    used_hints_recently: usedHint,
    last_assessed_at: nowIso,
    status_changed: previousStatus !== nextStatus,
    transition_reason: reason,
  };
}

// -------------------------------------------------------------
// Exam Rubric Score Calculator
// -------------------------------------------------------------

export interface RubricCriterionItem {
  id?: string;
  concept_id?: string | null;
  concept_tag?: string | null;
  criterion_text?: string;
  max_points: number;
}

export interface CriterionEvaluationResult {
  criterion_id?: string;
  concept_id?: string | null;
  concept_tag?: string | null;
  points_awarded?: number | null;
  evidence?: string | null;
  is_evaluated?: boolean;
}

export interface ConceptRubricScore {
  conceptId: string;
  scorePct: number | null; // 0..100, or null if insufficient_evidence
  status: 'evaluated' | 'insufficient_evidence';
  totalEarned: number;
  totalPossible: number;
  criteriaCount: number;
  evidenceNotes: string[];
}

/**
 * Calculates per-concept breakdown scores (0..100% or 'insufficient_evidence')
 * from rubric criteria and student evaluation results.
 */
export function calculateConceptScoresFromRubric(
  rubricCriteria: RubricCriterionItem[],
  criterionResults: CriterionEvaluationResult[]
): Record<string, ConceptRubricScore> {
  const result: Record<string, ConceptRubricScore> = {};

  // Group by concept identifier (concept_id preferred, fallback to concept_tag)
  for (let i = 0; i < rubricCriteria.length; i++) {
    const criterion = rubricCriteria[i];
    const conceptKey = criterion.concept_id || criterion.concept_tag || 'unassigned';

    if (!result[conceptKey]) {
      result[conceptKey] = {
        conceptId: conceptKey,
        scorePct: null,
        status: 'insufficient_evidence',
        totalEarned: 0,
        totalPossible: 0,
        criteriaCount: 0,
        evidenceNotes: [],
      };
    }

    result[conceptKey].totalPossible += criterion.max_points;
    result[conceptKey].criteriaCount += 1;

    // Find corresponding evaluation
    const evaluation = criterionResults.find(
      (r, idx) =>
        (criterion.id && r.criterion_id === criterion.id) ||
        (r.concept_id && criterion.concept_id && r.concept_id === criterion.concept_id) ||
        (r.concept_tag && criterion.concept_tag && r.concept_tag === criterion.concept_tag) ||
        idx === i
    );

    if (
      evaluation &&
      evaluation.is_evaluated !== false &&
      evaluation.points_awarded !== null &&
      evaluation.points_awarded !== undefined
    ) {
      result[conceptKey].totalEarned += Math.max(0, evaluation.points_awarded);
      result[conceptKey].status = 'evaluated';
      if (evaluation.evidence) {
        result[conceptKey].evidenceNotes.push(evaluation.evidence);
      }
    }
  }

  // Finalize percentages
  for (const key of Object.keys(result)) {
    const entry = result[key];
    if (entry.status === 'evaluated' && entry.totalPossible > 0) {
      entry.scorePct = Math.min(100, Math.round((entry.totalEarned / entry.totalPossible) * 100));
    } else {
      entry.scorePct = null;
      entry.status = 'insufficient_evidence';
    }
  }

  return result;
}
