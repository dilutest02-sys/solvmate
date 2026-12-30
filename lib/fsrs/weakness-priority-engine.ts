import {
  MasteryStatus,
  PlanTier,
  WeaknessRankLevel,
} from '@/types/database';
import {
  createInitialFsrsCard,
  FsrsCardRecord,
  FsrsRating,
  scheduleNextFsrsReview,
} from './fsrs-scheduler';

function shuffleItems<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

export interface ImplicitAttemptTelemetry {
  isCorrect: boolean;
  usedHint: boolean;
  responseTimeSeconds: number;
  timeLimitSeconds?: number; // Default 60s
  isRepeatedMistakeOnConcept?: boolean;
}

export interface ConceptWeaknessState {
  conceptId: string;
  conceptTitle: string;
  chapterId: string;
  status: MasteryStatus;
  accuracyScore: number; // 0..100
  totalAttempts: number;
  repeatedMistakeCount: number;
  weaknessRank: WeaknessRankLevel;
  weaknessScore: number; // 0..100 (100 = most urgent/weakest)
  isGraduatedToStudied: boolean;
  fsrsCard?: FsrsCardRecord | null;
}

export interface DailyWeaknessReviewSlot {
  conceptId: string;
  conceptTitle: string;
  weaknessRank: WeaknessRankLevel;
  allocatedQuestionCount: number; // 10 for #1 Weakest, 5 for #2 Weak, 3 for Okay/Good
  selectedQuestionIds: string[];
  reasonLabel: string;
}

export interface DailyReviewAllocationResult {
  totalQuestionsAllocated: number;
  estimatedDurationMinutes: number;
  slots: DailyWeaknessReviewSlot[];
}

/**
 * Implicit Zero-Button FSRS Grader:
 * Computes Again (1), Hard (2), Good (3), or Easy (4) automatically without
 * showing the 4-button rating bar to the student.
 */
export function computeImplicitFsrsRating(
  telemetry: ImplicitAttemptTelemetry
): FsrsRating {
  if (!telemetry.isCorrect) {
    return 1; // Again -> schedule for tomorrow (+1d)
  }

  const limit = Math.max(15, telemetry.timeLimitSeconds ?? 60);
  if (
    telemetry.usedHint ||
    telemetry.isRepeatedMistakeOnConcept ||
    telemetry.responseTimeSeconds > limit * 0.85
  ) {
    return 2; // Hard -> slow response or used hint
  }

  if (
    telemetry.responseTimeSeconds <= 20 ||
    telemetry.responseTimeSeconds <= limit * 0.35
  ) {
    return 4; // Easy -> answered accurately and rapidly without hints
  }

  return 3; // Good -> standard accurate recall
}

/**
 * Computes the updated Weakness Score (0..100, higher = weaker) and
 * Weakness Rank ('weakest' -> 'weak' -> 'okay' -> 'good' -> 'very_good').
 */
export function updateConceptWeaknessAndFsrs(
  current: ConceptWeaknessState,
  telemetry: ImplicitAttemptTelemetry,
  now: Date = new Date()
): {
  updatedConcept: ConceptWeaknessState;
  updatedFsrsCard: FsrsCardRecord;
  implicitRating: FsrsRating;
} {
  const implicitRating = computeImplicitFsrsRating(telemetry);
  const baseCard = current.fsrsCard ?? createInitialFsrsCard(now);
  const updatedFsrsCard = scheduleNextFsrsReview(baseCard, implicitRating, now);

  const prevCorrect = (current.accuracyScore / 100) * current.totalAttempts;
  const nextAttempts = current.totalAttempts + 1;
  const nextCorrect = prevCorrect + (telemetry.isCorrect ? 1 : 0);
  const nextAccuracy = Number(((nextCorrect / nextAttempts) * 100).toFixed(2));

  const nextRepeatedMistakes = telemetry.isCorrect
    ? Math.max(0, current.repeatedMistakeCount - 1)
    : current.repeatedMistakeCount + 1;

  // Weakness Score formula: combines error rate, repeated mistake penalty, and FSRS lapses
  const errorRateComponent = 100 - nextAccuracy; // 0..100
  const mistakePenalty = Math.min(35, nextRepeatedMistakes * 12);
  const hintPenalty = telemetry.usedHint ? 8 : 0;
  const fastBonus = implicitRating === 4 ? -10 : implicitRating === 3 ? -4 : 0;

  const rawWeaknessScore = Math.min(
    100,
    Math.max(
      0,
      Math.round(errorRateComponent * 0.75 + mistakePenalty + hintPenalty + fastBonus)
    )
  );

  let nextRank: WeaknessRankLevel = 'okay';
  if (rawWeaknessScore >= 75 || nextRepeatedMistakes >= 3) {
    nextRank = 'weakest';
  } else if (rawWeaknessScore >= 55 || nextRepeatedMistakes === 2) {
    nextRank = 'weak';
  } else if (rawWeaknessScore >= 35) {
    nextRank = 'okay';
  } else if (rawWeaknessScore >= 18) {
    nextRank = 'good';
  } else {
    nextRank = 'very_good';
  }

  let nextMasteryStatus: MasteryStatus = current.status;
  if (nextRank === 'weakest' || nextRank === 'weak') {
    nextMasteryStatus = 'needs_reinforcement';
  } else if (nextRank === 'very_good' && updatedFsrsCard.scheduled_days >= 7) {
    nextMasteryStatus = 'retained_mastery';
  } else if (nextRank === 'good' || nextRank === 'very_good') {
    nextMasteryStatus = 'provisional_mastery';
  } else if (nextMasteryStatus === 'not_assessed') {
    nextMasteryStatus = 'learning_in_progress';
  }

  return {
    implicitRating,
    updatedFsrsCard,
    updatedConcept: {
      ...current,
      status: nextMasteryStatus,
      accuracyScore: nextAccuracy,
      totalAttempts: nextAttempts,
      repeatedMistakeCount: nextRepeatedMistakes,
      weaknessRank: nextRank,
      weaknessScore: rawWeaknessScore,
      fsrsCard: updatedFsrsCard,
    },
  };
}

/**
 * Time-Boxed Daily Review Quota Allocator:
 * Prevents review from overwhelming a student who has 10–20 weak topics.
 * Caps daily review to ~18 questions (~20–25 minutes) and strictly excludes
 * "How to Learn Effectively" meta-learning modules from FSRS.
 *
 * Also enforces the Normal vs. Premium Plan Studied Gate:
 * - On 'premium' plan: only concepts where `isGraduatedToStudied === true`
 *   (verified by the End-of-Day AI Interviewer) enter FSRS review.
 * - On 'normal' plan: any assessed concept (`totalAttempts > 0`) can enter review.
 */
export function buildDailyWeaknessAndFsrsReviewQueue(params: {
  concepts: readonly ConceptWeaknessState[];
  questionPoolByConceptId: Readonly<Record<string, readonly string[]>>;
  planTier: PlanTier;
  maxTotalQuestions?: number; // Default 18 (~20-25 mins)
  now?: Date;
}): DailyReviewAllocationResult {
  const maxTotal = params.maxTotalQuestions ?? 18;
  const now = params.now ?? new Date();

  // Filter eligible curriculum concepts (Meta-learning is never in this table)
  const eligible = params.concepts.filter((c) => {
    if (params.planTier === 'premium' && !c.isGraduatedToStudied) {
      return false;
    }
    return c.totalAttempts > 0 || c.isGraduatedToStudied;
  });

  // Sort by Weakness Score descending, then by FSRS due date ascending
  const sorted = [...eligible].sort((a, b) => {
    if (b.weaknessScore !== a.weaknessScore) {
      return b.weaknessScore - a.weaknessScore;
    }
    const dueA = a.fsrsCard?.due_date
      ? new Date(a.fsrsCard.due_date).getTime()
      : now.getTime();
    const dueB = b.fsrsCard?.due_date
      ? new Date(b.fsrsCard.due_date).getTime()
      : now.getTime();
    return dueA - dueB;
  });

  const slots: DailyWeaknessReviewSlot[] = [];
  let remainingBudget = maxTotal;

  for (let i = 0; i < sorted.length && remainingBudget > 0; i++) {
    const concept = sorted[i];
    const pool = params.questionPoolByConceptId[concept.conceptId] ?? [];
    if (pool.length === 0) continue;

    const isDueInFsrs =
      !concept.fsrsCard?.due_date ||
      new Date(concept.fsrsCard.due_date).getTime() <= now.getTime();

    const isWeakOrWeakest =
      concept.weaknessRank === 'weakest' || concept.weaknessRank === 'weak';

    if (!isWeakOrWeakest && !isDueInFsrs) {
      continue;
    }

    let desiredCount = 3;
    let reasonLabel = 'Scheduled FSRS Memory Maintenance (3 Qs)';

    if (slots.length === 0 && concept.weaknessRank === 'weakest') {
      desiredCount = 10;
      reasonLabel = '#1 Priority Weakest Concept Deep Drill (10 Shuffled Qs)';
    } else if (
      slots.length <= 1 &&
      (concept.weaknessRank === 'weakest' || concept.weaknessRank === 'weak')
    ) {
      desiredCount = 5;
      reasonLabel = 'High-Priority Weak Concept Reinforcement (5 Shuffled Qs)';
    }

    const allocated = Math.min(desiredCount, remainingBudget, pool.length);
    if (allocated <= 0) continue;

    const sampledIds = shuffleItems(pool).slice(0, allocated);
    slots.push({
      conceptId: concept.conceptId,
      conceptTitle: concept.conceptTitle,
      weaknessRank: concept.weaknessRank,
      allocatedQuestionCount: sampledIds.length,
      selectedQuestionIds: sampledIds,
      reasonLabel,
    });

    remainingBudget -= sampledIds.length;
  }

  const totalQuestionsAllocated = slots.reduce(
    (sum, s) => sum + s.allocatedQuestionCount,
    0
  );

  return {
    totalQuestionsAllocated,
    estimatedDurationMinutes: Math.max(
      5,
      Math.round(totalQuestionsAllocated * 1.25)
    ),
    slots,
  };
}
