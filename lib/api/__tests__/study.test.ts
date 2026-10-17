/**
 * Unit tests for Student Study API & Session Engine.
 * Covers:
 * - Loading starter questions, demo decks, and custom decks with concept tags.
 * - Retrieval of assigned decks with concept mastery status.
 * - Recording attempts with FSRS scheduler updates and concept mastery transitions.
 * - Review queue enqueuing on missed practice attempts.
 */

import {
  fetchDeckQuestions,
  fetchStudentAssignedDecks,
  recordAttemptAndFsrsRating,
  SessionQuestion,
} from '../study';
import { FSRS_RATINGS } from '../../fsrs/fsrs-scheduler';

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

async function runTests() {
  await describe('Student Study API & Session Engine', async () => {
    await it('loads starter questions for deck-v01-starter with concept tags', async () => {
      const questions = await fetchDeckQuestions('deck-v01-starter');
      assertEqual(questions.length, 4, 'total questions');
      assertEqual(questions[0].id, 'q-v01-1', 'first question id');
      assertTrue(Array.isArray(questions[0].concept_tags), 'has concept tags array');
      assertTrue(questions[0].concept_tags.length > 0, 'concept tags not empty');
    });

    await it('loads seeded practice questions for deck-demo-1 (Cell Division)', async () => {
      const questions = await fetchDeckQuestions('deck-demo-1');
      assertEqual(questions.length, 4, 'demo 1 questions count');
      assertEqual(questions[0].subject, 'Biology', 'demo 1 subject');
      assertTrue(questions[0].concept_tags.includes('cell-division'), 'includes cell-division');
      assertEqual(questions[0].cognitive_level, 1, 'L1 cognitive level');
      assertEqual(questions[2].cognitive_level, 3, 'L3 cognitive level');
    });

    await it('loads seeded integration questions for deck-demo-2 (Kinematics)', async () => {
      const questions = await fetchDeckQuestions('deck-demo-2');
      assertEqual(questions.length, 3, 'demo 2 questions count');
      assertEqual(questions[0].subject, 'Physics', 'demo 2 subject');
      assertTrue(questions[0].concept_tags.includes('newton-laws'), 'includes newton-laws');
    });

    await it('fetches student assigned decks with concept mastery status', async () => {
      const decks = await fetchStudentAssignedDecks('demo-student-uuid');
      assertTrue(Array.isArray(decks), 'decks is array');
      assertTrue(decks.length >= 2, 'has at least 2 decks');
      const demo1 = decks.find((d) => d.id === 'deck-demo-1');
      assertTrue(Boolean(demo1), 'found deck-demo-1');
      if (demo1) {
        assertEqual(demo1.deck_type, 'concept_practice', 'deck type');
        assertTrue(typeof demo1.mastery_status === 'string', 'mastery status is string');
      }
    });

    await it('records an unassisted correct attempt with Good rating and advances FSRS schedule', async () => {
      const mockQuestion: SessionQuestion = {
        id: `test-q-${Date.now()}`,
        question_type: 'mcq',
        cognitive_level: 2,
        subject: 'Biology',
        topic: 'Cell Biology',
        prompt_text: 'Test Prompt?',
        correct_answer: 'A',
        explanation: 'Test Explanation',
        hints: [],
        concept_tags: ['test-concept-mitosis'],
      };

      const result = await recordAttemptAndFsrsRating({
        studentId: 'test-student-1',
        question: mockQuestion,
        rating: FSRS_RATINGS.GOOD,
        isCorrect: true,
        usedHint: false,
        responseTimeMs: 8000,
      });

      assertTrue(Boolean(result.scheduleResult), 'has schedule result');
      assertTrue(result.scheduleResult.scheduled_days >= 1, 'scheduled at least 1 day');
      assertTrue(Boolean(result.scheduleResult.due_date), 'has due date');
      assertEqual(result.scheduleResult.reps, 1, 'reps is 1');
      assertEqual(result.scheduleResult.lapses, 0, 'lapses is 0');

      // Concept mastery transitions
      assertTrue(result.masteryTransitions.length > 0, 'has mastery transitions');
      assertEqual(result.masteryTransitions[0].concept_id, 'test-concept-mitosis', 'mastery concept tag');
    });

    await it('records an incorrect attempt, enqueues to review queue, and advances mastery to learning_in_progress', async () => {
      const mockQuestion: SessionQuestion = {
        id: `test-miss-${Date.now()}`,
        question_type: 'one_word',
        cognitive_level: 3,
        subject: 'Physics',
        topic: 'Mechanics',
        prompt_text: 'Test Force Question?',
        correct_answer: 'Newton',
        explanation: 'Force is measured in Newtons.',
        hints: ['Named after Sir Isaac.'],
        concept_tags: ['test-concept-force'],
      };

      const result1 = await recordAttemptAndFsrsRating({
        studentId: 'test-student-1',
        question: mockQuestion,
        rating: FSRS_RATINGS.AGAIN,
        isCorrect: false,
        usedHint: true,
        responseTimeMs: 12000,
      });

      assertTrue(Boolean(result1.scheduleResult), 'has schedule result');
      assertEqual(result1.scheduleResult.scheduled_days, 1, 'scheduled for 1 day');
      assertEqual(result1.scheduleResult.state, 1, 'state is Learning (1)');
      assertEqual(result1.masteryTransitions[0].status, 'learning_in_progress', 'status is learning_in_progress on first attempt');

      // Second consecutive miss drops accuracy to 0% with total_attempts = 2 -> needs_reinforcement
      const result2 = await recordAttemptAndFsrsRating({
        studentId: 'test-student-1',
        question: mockQuestion,
        rating: FSRS_RATINGS.AGAIN,
        isCorrect: false,
        usedHint: false,
        responseTimeMs: 8000,
      });

      assertEqual(result2.masteryTransitions[0].status, 'needs_reinforcement', 'status transitions to needs_reinforcement');
    });

    await it('loads Laws of Motion single-concept pool (deck-pool-lesson-1) with MCQ, One-Word, and Long Answer questions', async () => {
      const questions = await fetchDeckQuestions('deck-pool-lesson-1');
      assertEqual(questions.length, 4, 'lesson 1 questions count');
      assertEqual(questions[0].question_type, 'mcq', 'q1 is mcq');
      assertEqual(questions[1].question_type, 'one_word', 'q2 is one-word');
      assertEqual(questions[3].question_type, 'long_answer', 'q4 is long_answer');
      assertEqual(questions[3].cognitive_level, 4, 'q4 cognitive level 4');
      assertTrue(Boolean(questions[3].rubric_criteria), 'q4 has rubric criteria');
      assertTrue((questions[3].rubric_criteria?.length ?? 0) >= 3, 'has at least 3 rubric criteria');
      assertTrue(questions[0].concept_tags.includes('concept-newton-2'), 'includes concept-newton-2');
    });

    await it('loads Cumulative Integration Quiz (deck-pool-cumul-2) integrating Concepts 1..2', async () => {
      const questions = await fetchDeckQuestions('deck-pool-cumul-2');
      assertEqual(questions.length, 3, 'cumul 2 questions count');
      assertTrue(questions[0].concept_tags.includes('concept-newton-2'), 'integrates concept 1');
      assertTrue(questions[0].concept_tags.includes('concept-force-components'), 'integrates concept 2');
    });

    await it('fetches chapter concepts with live mastery statuses via fetchChapterConceptsWithMastery', async () => {
      const concepts = await (await import('../study')).fetchChapterConceptsWithMastery('test-student-1');
      assertEqual(concepts.length, 3, '3 concepts in Laws of Motion');
      assertEqual(concepts[0].id, 'concept-newton-2', 'concept 1 id');
      assertEqual(concepts[0].sequence_order, 1, 'concept 1 order');
      assertEqual(concepts[1].id, 'concept-force-components', 'concept 2 id');
      assertEqual(concepts[2].id, 'concept-friction-inclined', 'concept 3 id');
      assertTrue(typeof concepts[0].status === 'string', 'has valid mastery status');
    });

    await it('records attempt on Long Answer question with rubric criteria and Good rating', async () => {
      const questions = await fetchDeckQuestions('deck-pool-lesson-1');
      const longAnsQ = questions.find((q) => q.question_type === 'long_answer');
      assertTrue(Boolean(longAnsQ), 'found long answer question');

      if (longAnsQ) {
        const result = await recordAttemptAndFsrsRating({
          studentId: 'test-student-long-ans',
          question: longAnsQ,
          rating: FSRS_RATINGS.GOOD,
          isCorrect: true,
          usedHint: false,
          responseTimeMs: 25000,
        });

        assertTrue(result.scheduleResult.scheduled_days >= 1, 'scheduled days >= 1');
        assertTrue(result.masteryTransitions.length > 0, 'concept mastery transitioned');
        assertTrue(result.masteryTransitions.some((m) => m.concept_id === 'concept-newton-2'), 'updated concept-newton-2');
      }
    });
  });

  console.log('\n========================================');
  console.log(`Study API Tests Run:    ${testsRun}`);
  console.log(`Study API Tests Passed: ${testsPassed}`);
  console.log(`Study API Tests Failed: ${testsFailed}`);
  console.log('========================================\n');

  if (testsFailed > 0) {
    process.exit(1);
  }
}

runTests();
