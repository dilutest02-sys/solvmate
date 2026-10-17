/**
 * Unit tests for Pure TypeScript FSRS Scheduler and 3-Strike Review Queue Logic.
 * Covers:
 * - FSRS card creation, ratings (Again, Hard, Good, Easy), and state transitions.
 * - Rating derivation from attempt parameters (hints, accuracy, speed, cognitive level).
 * - 3-consecutive-correct Review Queue exit rule and miss/hint reset.
 */

import {
  createInitialFsrsCard,
  scheduleFsrsCard,
  deriveFsrsRatingFromAttempt,
  FSRS_RATINGS,
  FSRS_STATES,
} from '../fsrs-scheduler';

import {
  computeReviewQueueTransition,
  createInitialReviewQueueEntry,
} from '../review-queue-logic';

let testsRun = 0;
let testsPassed = 0;
let testsFailed = 0;

function describe(suiteName: string, fn: () => void): void {
  console.log(`\n--- ${suiteName} ---`);
  fn();
}

function it(testName: string, fn: () => void): void {
  testsRun++;
  try {
    fn();
    testsPassed++;
    console.log(`  ✓ ${testName}`);
  } catch (error) {
    testsFailed++;
    console.error(`  ✗ ${testName}`);
    console.error(`    `, error instanceof Error ? error.message : error);
  }
}

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function assertStrictEqual<T>(actual: T, expected: T, message?: string): void {
  if (actual !== expected) {
    throw new Error(
      `${message || 'Expected values to be strictly equal'}\n  Expected: ${JSON.stringify(
        expected
      )}\n  Actual:   ${JSON.stringify(actual)}`
    );
  }
}

// -------------------------------------------------------------
// Test Suites
// -------------------------------------------------------------

describe('FSRS Card Scheduler', () => {
  const baseDate = new Date('2026-10-17T12:00:00Z');

  it('creates a clean initial New (state 0) card', () => {
    const card = createInitialFsrsCard();
    assertStrictEqual(card.state, FSRS_STATES.NEW);
    assertStrictEqual(card.reps, 0);
    assertStrictEqual(card.lapses, 0);
    assertStrictEqual(card.stability, 0);
    assertStrictEqual(card.last_review, null);
  });

  it('schedules a New card rated Again (1) -> Learning (1) with 1 day interval', () => {
    const card = createInitialFsrsCard();
    const res = scheduleFsrsCard(card, FSRS_RATINGS.AGAIN, baseDate);
    assertStrictEqual(res.state, FSRS_STATES.LEARNING);
    assertStrictEqual(res.reps, 1);
    assertStrictEqual(res.lapses, 0);
    assertStrictEqual(res.stability, 0.4);
    assertStrictEqual(res.scheduled_days, 1);
    assertStrictEqual(res.due_date, '2026-10-18T12:00:00.000Z');
  });

  it('schedules a New card rated Good (3) -> Review (2) with ~2 days interval', () => {
    const card = createInitialFsrsCard();
    const res = scheduleFsrsCard(card, FSRS_RATINGS.GOOD, baseDate);
    assertStrictEqual(res.state, FSRS_STATES.REVIEW);
    assertStrictEqual(res.reps, 1);
    assertStrictEqual(res.lapses, 0);
    assertStrictEqual(res.stability, 2.4);
    assertStrictEqual(res.scheduled_days, 2);
  });

  it('schedules a New card rated Easy (4) -> Review (2) with ~6 days interval', () => {
    const card = createInitialFsrsCard();
    const res = scheduleFsrsCard(card, FSRS_RATINGS.EASY, baseDate);
    assertStrictEqual(res.state, FSRS_STATES.REVIEW);
    assertStrictEqual(res.reps, 1);
    assertStrictEqual(res.stability, 5.8);
    assertStrictEqual(res.scheduled_days, 6);
  });

  it('increments lapses and transitions to Relearning on lapse of Review card', () => {
    const reviewCard = {
      stability: 4.5,
      difficulty: 4.2,
      elapsed_days: 5,
      scheduled_days: 5,
      reps: 3,
      lapses: 0,
      state: FSRS_STATES.REVIEW,
      last_review: '2026-10-12T12:00:00Z',
    };

    const res = scheduleFsrsCard(reviewCard, FSRS_RATINGS.AGAIN, baseDate);
    assertStrictEqual(res.state, FSRS_STATES.RELEARNING);
    assertStrictEqual(res.lapses, 1);
    assertStrictEqual(res.reps, 4);
    assertStrictEqual(res.scheduled_days, 1);
    assert(res.stability < reviewCard.stability, 'Stability should drop after lapse');
  });

  it('scales stability and scheduled_days upward on Good review of existing card', () => {
    const reviewCard = {
      stability: 4.0,
      difficulty: 4.5,
      elapsed_days: 4,
      scheduled_days: 4,
      reps: 2,
      lapses: 0,
      state: FSRS_STATES.REVIEW,
      last_review: '2026-10-13T12:00:00Z',
    };

    const res = scheduleFsrsCard(reviewCard, FSRS_RATINGS.GOOD, baseDate);
    assertStrictEqual(res.state, FSRS_STATES.REVIEW);
    assert(res.stability > reviewCard.stability, 'Stability should increase on Good review');
    assert(res.scheduled_days > reviewCard.scheduled_days, 'Interval should expand');
  });

  it('handles Hard (2) rating on existing review card with bounded difficulty increase', () => {
    const reviewCard = {
      stability: 5.0,
      difficulty: 5.0,
      elapsed_days: 5,
      scheduled_days: 5,
      reps: 2,
      lapses: 0,
      state: FSRS_STATES.REVIEW,
      last_review: '2026-10-12T12:00:00Z',
    };

    const res = scheduleFsrsCard(reviewCard, FSRS_RATINGS.HARD, baseDate);
    assertStrictEqual(res.state, FSRS_STATES.REVIEW);
    assert(res.difficulty > reviewCard.difficulty, 'Difficulty should increase on Hard');
    assertStrictEqual(res.lapses, 0);
    assert(res.stability >= reviewCard.stability, 'Stability should remain bounded');
  });

  it('demonstrates expanding spaced intervals across multiple successful reviews', () => {
    let card = createInitialFsrsCard();
    const intervals: number[] = [];

    // Review 1 (Good)
    let res = scheduleFsrsCard(card, FSRS_RATINGS.GOOD, new Date('2026-10-01T10:00:00Z'));
    intervals.push(res.scheduled_days);
    card = { ...card, ...res };

    // Review 2 (Good) 2 days later
    res = scheduleFsrsCard(card, FSRS_RATINGS.GOOD, new Date('2026-10-03T10:00:00Z'));
    intervals.push(res.scheduled_days);
    card = { ...card, ...res };

    // Review 3 (Good) after scheduled days
    res = scheduleFsrsCard(card, FSRS_RATINGS.GOOD, new Date('2026-10-10T10:00:00Z'));
    intervals.push(res.scheduled_days);

    assert(intervals[1] >= intervals[0], 'Interval 2 should be >= Interval 1');
    assert(intervals[2] > intervals[1], 'Interval 3 should expand past Interval 2');
  });
});

describe('deriveFsrsRatingFromAttempt Helper', () => {
  it('returns Again (1) when attempt is incorrect regardless of other factors', () => {
    const rating = deriveFsrsRatingFromAttempt({
      isCorrect: false,
      usedHint: false,
      responseTimeMs: 2000,
      cognitiveLevel: 5,
    });
    assertStrictEqual(rating, FSRS_RATINGS.AGAIN);
  });

  it('returns Hard (2) when attempt is correct but used a hint', () => {
    const rating = deriveFsrsRatingFromAttempt({
      isCorrect: true,
      usedHint: true,
      responseTimeMs: 3000,
      cognitiveLevel: 4,
    });
    assertStrictEqual(rating, FSRS_RATINGS.HARD);
  });

  it('returns Good (3) when attempt is correct without hint at normal speed', () => {
    const rating = deriveFsrsRatingFromAttempt({
      isCorrect: true,
      usedHint: false,
      responseTimeMs: 25000,
      cognitiveLevel: 3,
    });
    assertStrictEqual(rating, FSRS_RATINGS.GOOD);
  });

  it('returns Easy (4) when attempt is correct, unassisted, and fast on high cognitive level (>= 3)', () => {
    const rating = deriveFsrsRatingFromAttempt({
      isCorrect: true,
      usedHint: false,
      responseTimeMs: 8000, // < 15000ms threshold
      cognitiveLevel: 3,
    });
    assertStrictEqual(rating, FSRS_RATINGS.EASY);
  });

  it('returns Good (3) when fast on low cognitive level (< 3)', () => {
    const rating = deriveFsrsRatingFromAttempt({
      isCorrect: true,
      usedHint: false,
      responseTimeMs: 5000,
      cognitiveLevel: 1, // L1 recall does not automatically award Easy
    });
    assertStrictEqual(rating, FSRS_RATINGS.GOOD);
  });
});

describe('Three-Consecutive-Correct Review Queue Logic', () => {
  it('creates initial review queue entry with count 0 and active status', () => {
    const entry = createInitialReviewQueueEntry({
      studentId: 'student-1',
      questionId: 'q-101',
      conceptId: 'concept-mitosis',
    });
    assertStrictEqual(entry.consecutive_correct_count, 0);
    assertStrictEqual(entry.is_active, true);
    assertStrictEqual(entry.concept_id, 'concept-mitosis');
  });

  it('increments streak from 0 to 1 on unassisted correct answer', () => {
    const res = computeReviewQueueTransition({ consecutive_correct_count: 0 }, true, false);
    assertStrictEqual(res.consecutive_correct_count, 1);
    assertStrictEqual(res.is_active, true);
    assertStrictEqual(res.shouldRemoveFromActiveQueue, false);
  });

  it('increments streak from 1 to 2 on unassisted correct answer', () => {
    const res = computeReviewQueueTransition({ consecutive_correct_count: 1 }, true, false);
    assertStrictEqual(res.consecutive_correct_count, 2);
    assertStrictEqual(res.is_active, true);
    assertStrictEqual(res.shouldRemoveFromActiveQueue, false);
  });

  it('reaches exit condition (count = 3, is_active = false) on 3rd unassisted correct answer', () => {
    const res = computeReviewQueueTransition({ consecutive_correct_count: 2 }, true, false);
    assertStrictEqual(res.consecutive_correct_count, 3);
    assertStrictEqual(res.is_active, false);
    assertStrictEqual(res.shouldRemoveFromActiveQueue, true);
  });

  it('resets streak to 0 if answer is incorrect', () => {
    const res = computeReviewQueueTransition({ consecutive_correct_count: 2 }, false, false);
    assertStrictEqual(res.consecutive_correct_count, 0);
    assertStrictEqual(res.is_active, true);
    assertStrictEqual(res.shouldRemoveFromActiveQueue, false);
  });

  it('resets streak to 0 if answer is correct BUT student used a hint (assisted)', () => {
    const res = computeReviewQueueTransition({ consecutive_correct_count: 2 }, true, true);
    assertStrictEqual(res.consecutive_correct_count, 0);
    assertStrictEqual(res.is_active, true);
    assertStrictEqual(res.shouldRemoveFromActiveQueue, false);
  });
});

console.log('\n========================================');
console.log(`FSRS Tests Run:    ${testsRun}`);
console.log(`FSRS Tests Passed: ${testsPassed}`);
console.log(`FSRS Tests Failed: ${testsFailed}`);
console.log('========================================\n');

if (testsFailed > 0) {
  process.exit(1);
}
