/**
 * Unit tests for Review Queue & FSRS Data Service.
 * Tests:
 * - Pre-seeding of demo review queue (0/3, 1/3, 2/3 strikes).
 * - Breakdown counting for 3-Section Study Hub.
 * - Attempt recording with 3-consecutive-correct transitions.
 * - Hint reset behavior (assisted recall resets to 0/3).
 * - Permanent clearance on 3rd unassisted correct answer.
 */

import {
  fetchActiveReviewQueue,
  fetchReviewQueueCounts,
  enrollQuestionInReviewQueue,
  recordReviewQueueAttempt,
  fetchDueFsrsCards,
  STORAGE_KEY_REVIEW_QUEUE,
} from '../review-queue';
import { appStorage } from '../../storage';

let testsRun = 0;
let testsPassed = 0;
let testsFailed = 0;

async function describe(suiteName: string, fn: () => void | Promise<void>): Promise<void> {
  console.log(`\n--- ${suiteName} ---`);
  await fn();
}

async function it(testName: string, fn: () => void | Promise<void>): Promise<void> {
  testsRun++;
  try {
    await fn();
    console.log(`  ✓ ${testName}`);
    testsPassed++;
  } catch (err: any) {
    console.error(`  ✗ ${testName}`);
    console.error(`    Error: ${err.message || err}`);
    testsFailed++;
  }
}

function assertEqual<T>(actual: T, expected: T, msg?: string): void {
  if (actual !== expected) {
    throw new Error(
      `${msg ? msg + ': ' : ''}Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`
    );
  }
}

function assertTrue(condition: boolean, msg?: string): void {
  if (!condition) {
    throw new Error(msg || 'Assertion failed: expected true, got false');
  }
}

export async function runReviewQueueTests(): Promise<void> {
  testsRun = 0;
  testsPassed = 0;
  testsFailed = 0;

  const testStudentId = `test-student-rq-${Date.now()}`;

  await describe('Review Queue & 3-Strike Rule Service', async () => {
    await it('pre-seeds 3 active mistakes (0/3, 1/3, 2/3 strikes) for fresh demo student', async () => {
      // Clear any prior queue for clean state
      await appStorage.removeItem(STORAGE_KEY_REVIEW_QUEUE);

      const items = await fetchActiveReviewQueue(testStudentId);
      assertEqual(items.length, 3, 'Should have 3 pre-seeded items');

      const zero = items.find((i) => i.consecutive_correct_count === 0);
      const one = items.find((i) => i.consecutive_correct_count === 1);
      const two = items.find((i) => i.consecutive_correct_count === 2);

      assertTrue(Boolean(zero), 'Should have a 0/3 strikes card');
      assertTrue(Boolean(one), 'Should have a 1/3 strikes card');
      assertTrue(Boolean(two), 'Should have a 2/3 strikes card');

      // Check question hydration
      assertTrue(Boolean(zero?.question?.prompt_text), 'Question should be hydrated with prompt_text');
      assertTrue(Boolean(zero?.concept_title), 'Concept title should be populated');
    });

    await it('fetches accurate strike counts breakdown for 3-Section Study Hub', async () => {
      const counts = await fetchReviewQueueCounts(testStudentId);
      assertEqual(counts.totalActive, 3, 'Total active should be 3');
      assertEqual(counts.zeroStrikes, 1, '0/3 strikes should be 1');
      assertEqual(counts.oneStrike, 1, '1/3 strikes should be 1');
      assertEqual(counts.twoStrikes, 1, '2/3 strikes should be 1');
    });

    await it('records unassisted correct attempt and increments strikes from 1 to 2', async () => {
      const transition = await recordReviewQueueAttempt({
        studentId: testStudentId,
        questionId: 'l2-q1', // Card started at 1 strike
        isCorrect: true,
        usedHint: false,
      });

      assertEqual(transition.consecutive_correct_count, 2, 'Should advance to 2 strikes');
      assertEqual(transition.is_active, true, 'Card should remain active at 2 strikes');
      assertEqual(transition.shouldRemoveFromActiveQueue, false, 'Should not be removed yet');
    });

    await it('permanently clears card from active queue on 3rd unassisted correct answer (2 -> 3 strikes)', async () => {
      const transition = await recordReviewQueueAttempt({
        studentId: testStudentId,
        questionId: 'l3-q1', // Card started at 2 strikes
        isCorrect: true,
        usedHint: false,
      });

      assertEqual(transition.consecutive_correct_count, 3, 'Should reach 3 strikes');
      assertEqual(transition.is_active, false, 'Card should become inactive');
      assertEqual(transition.shouldRemoveFromActiveQueue, true, 'Should be removed from active queue');

      // Verify active queue now has 2 items remaining
      const items = await fetchActiveReviewQueue(testStudentId);
      assertEqual(items.length, 2, 'Cleared card should no longer appear in active queue');
      assertTrue(!items.some((i) => i.question_id === 'l3-q1'), 'l3-q1 should be removed');
    });

    await it('resets strike count to 0/3 when question is answered incorrectly', async () => {
      const transition = await recordReviewQueueAttempt({
        studentId: testStudentId,
        questionId: 'l2-q1', // Was at 2 strikes
        isCorrect: false,
        usedHint: false,
      });

      assertEqual(transition.consecutive_correct_count, 0, 'Miss should reset count to 0');
      assertEqual(transition.is_active, true, 'Card must remain active');
    });

    await it('resets strike count to 0/3 when question is correct BUT assisted by hint', async () => {
      // First advance from 0 to 1
      await recordReviewQueueAttempt({
        studentId: testStudentId,
        questionId: 'l1-q3',
        isCorrect: true,
        usedHint: false,
      });

      // Now answer correctly with hint
      const transition = await recordReviewQueueAttempt({
        studentId: testStudentId,
        questionId: 'l1-q3',
        isCorrect: true,
        usedHint: true, // Hint assisted!
      });

      assertEqual(transition.consecutive_correct_count, 0, 'Hint assisted correct must reset to 0');
      assertEqual(transition.is_active, true, 'Card must remain active');
    });

    await it('enrolls a newly missed question into review queue at 0 strikes', async () => {
      await enrollQuestionInReviewQueue(
        testStudentId,
        'c2-q1',
        'concept-force-components',
        'missed_in_exam'
      );

      const items = await fetchActiveReviewQueue(testStudentId);
      const newlyEnrolled = items.find((i) => i.question_id === 'c2-q1');

      assertTrue(Boolean(newlyEnrolled), 'Newly enrolled card should be active in queue');
      assertEqual(newlyEnrolled?.consecutive_correct_count, 0, 'New enrollment must start at 0 strikes');
      assertEqual(newlyEnrolled?.added_reason, 'missed_in_exam', 'Added reason should match');
    });

    await it('fetches due FSRS cards without errors', async () => {
      const dueCards = await fetchDueFsrsCards(testStudentId);
      assertTrue(Array.isArray(dueCards), 'fetchDueFsrsCards should return an array');
    });
  });

  console.log('\n========================================');
  console.log(`Review Queue Tests Run:    ${testsRun}`);
  console.log(`Review Queue Tests Passed: ${testsPassed}`);
  console.log(`Review Queue Tests Failed: ${testsFailed}`);
  console.log('========================================\n');

  if (testsFailed > 0) {
    process.exit(1);
  }
}

runReviewQueueTests();
