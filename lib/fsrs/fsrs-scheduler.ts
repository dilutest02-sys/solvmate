/**
 * Pure TypeScript FSRS (Free Spaced Repetition Scheduler) Implementation.
 * ZERO React Native UI imports — completely isolated and testable.
 */

export type FsrsRating = 1 | 2 | 3 | 4;

export const FSRS_RATINGS = {
  AGAIN: 1 as const,
  HARD: 2 as const,
  GOOD: 3 as const,
  EASY: 4 as const,
};

export type FsrsState = 0 | 1 | 2 | 3;

export const FSRS_STATES = {
  NEW: 0 as const,
  LEARNING: 1 as const,
  REVIEW: 2 as const,
  RELEARNING: 3 as const,
};

export interface FsrsCardState {
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  reps: number;
  lapses: number;
  state: FsrsState;
  last_review: string | null;
  due_date?: string;
}

export interface FsrsScheduleResult {
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  reps: number;
  lapses: number;
  state: FsrsState;
  due_date: string;
  last_review: string;
}

export type FsrsCardRecord = FsrsCardState & { due_date?: string };

export interface DeriveFsrsRatingParams {
  isCorrect: boolean;
  usedHint?: boolean;
  responseTimeMs?: number;
  cognitiveLevel?: number;
  fastThresholdMs?: number;
}

/**
 * Creates a blank initial FSRS card state.
 */
export function createInitialFsrsCard(now: Date = new Date()): FsrsCardState {
  return {
    stability: 0,
    difficulty: 5.0,
    elapsed_days: 0,
    scheduled_days: 0,
    reps: 0,
    lapses: 0,
    state: FSRS_STATES.NEW,
    last_review: null,
    due_date: now.toISOString(),
  };
}

/**
 * Clamps a number to [min, max].
 */
function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Schedules an FSRS card given its current state, the rating, and optional review date.
 */
export function scheduleFsrsCard(
  card: FsrsCardState,
  rating: FsrsRating,
  reviewDate: Date = new Date()
): FsrsScheduleResult {
  const now = reviewDate;

  // Calculate elapsed days since last review
  let elapsedDays = card.elapsed_days || 0;
  if (card.last_review) {
    const diffMs = now.getTime() - new Date(card.last_review).getTime();
    elapsedDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  }

  let stability: number;
  let difficulty: number;
  let scheduledDays: number;
  let state: FsrsState = card.state;
  let lapses = card.lapses;
  const reps = card.reps + 1;

  // 1. Initial review (New Card)
  if (card.state === FSRS_STATES.NEW || card.reps === 0) {
    // Initial Stabilities for Again(1), Hard(2), Good(3), Easy(4)
    const initialStabilities: Record<FsrsRating, number> = {
      1: 0.4,
      2: 0.8,
      3: 2.4,
      4: 5.8,
    };
    stability = initialStabilities[rating];

    // Initial Difficulty centered around 5.0 (scale 1..10)
    difficulty = clamp(5.0 - (rating - 3) * 1.5, 1, 10);

    // Initial state transition
    if (rating === FSRS_RATINGS.AGAIN) {
      state = FSRS_STATES.LEARNING;
      scheduledDays = 1;
    } else {
      state = FSRS_STATES.REVIEW;
      scheduledDays = Math.max(1, Math.round(stability));
    }
  } else {
    // 2. Review of existing card
    // Difficulty update: rating > 3 reduces difficulty, rating < 3 increases it
    const deltaD = -(rating - 3) * 0.8;
    const rawD = card.difficulty + deltaD;
    // Mean reversion towards 5.0
    difficulty = clamp(0.1 * 5.0 + 0.9 * rawD, 1, 10);

    // Retrievability estimation (desired retention target = 90%)
    const factor = 19 / 81;
    const retrievability =
      card.stability > 0
        ? clamp(Math.pow(1 + (factor * elapsedDays) / card.stability, -0.5), 0, 1)
        : 0;

    if (rating === FSRS_RATINGS.AGAIN) {
      // Forgetting / Lapse
      lapses += 1;
      state = FSRS_STATES.RELEARNING;
      // Stability reduced upon forgetting
      stability = clamp(
        0.5 * Math.pow(card.stability, 0.7) * Math.pow(1 + difficulty, -0.2),
        0.2,
        card.stability
      );
      scheduledDays = 1;
    } else if (rating === FSRS_RATINGS.HARD) {
      state = FSRS_STATES.REVIEW;
      stability = Math.max(card.stability * 1.2, card.stability + 0.5);
      scheduledDays = Math.max(1, Math.round(stability * 0.8));
    } else if (rating === FSRS_RATINGS.GOOD) {
      state = FSRS_STATES.REVIEW;
      stability = card.stability * (1 + ((11 - difficulty) / 10) * (2 - retrievability));
      scheduledDays = Math.max(1, Math.round(stability));
    } else {
      // EASY
      state = FSRS_STATES.REVIEW;
      stability =
        card.stability * (1 + ((11 - difficulty) / 8) * (2 - retrievability)) * 1.3;
      scheduledDays = Math.max(2, Math.round(stability * 1.2));
    }
  }

  // Ensure 2 decimal places precision for stability and difficulty
  stability = Math.round(stability * 100) / 100;
  difficulty = Math.round(difficulty * 100) / 100;

  const dueDate = new Date(now.getTime() + scheduledDays * 24 * 60 * 60 * 1000).toISOString();

  return {
    stability,
    difficulty,
    elapsed_days: elapsedDays,
    scheduled_days: scheduledDays,
    reps,
    lapses,
    state,
    due_date: dueDate,
    last_review: now.toISOString(),
  };
}

export const scheduleNextFsrsReview = scheduleFsrsCard;

/**
 * Derives an FSRS rating (1..4) from student attempt parameters:
 * - Incorrect -> 1 (Again)
 * - Correct + usedHint === true -> 2 (Hard)
 * - Correct + no hint + standard/slow -> 3 (Good)
 * - Correct + no hint + fast on cognitiveLevel >= 3 -> 4 (Easy)
 */
export function deriveFsrsRatingFromAttempt({
  isCorrect,
  usedHint = false,
  responseTimeMs,
  cognitiveLevel = 1,
  fastThresholdMs = 15000,
}: DeriveFsrsRatingParams): FsrsRating {
  if (!isCorrect) {
    return FSRS_RATINGS.AGAIN;
  }

  if (usedHint) {
    return FSRS_RATINGS.HARD;
  }

  const isFast = typeof responseTimeMs === 'number' && responseTimeMs <= fastThresholdMs;

  if (cognitiveLevel >= 3 && isFast) {
    return FSRS_RATINGS.EASY;
  }

  return FSRS_RATINGS.GOOD;
}
