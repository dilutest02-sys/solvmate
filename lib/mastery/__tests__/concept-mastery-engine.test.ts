/**
 * Unit tests for Concept Mastery Engine and Cumulative Quiz Filter.
 * Covers:
 * - Evidence-based mastery transitions across all 5 states.
 * - Anti-gaming guards (1 question right never unlocks provisional/retained).
 * - Delayed recall retention window & failure downgrades.
 * - Exam rubric score calculation & insufficient evidence flagging.
 * - Strict Cumulative Integration (1..N) question filtering.
 */

import {
  evaluateConceptMasteryTransition,
  createInitialConceptMastery,
  calculateConceptScoresFromRubric,
  DEFAULT_MASTERY_CONFIG,
} from '../concept-mastery-engine';

import {
  validateAndFilterCumulativeQuizQuestions,
  ChapterConcept,
} from '../cumulative-quiz-filter';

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

describe('Concept Mastery Engine - State Transitions', () => {
  it('moves from not_assessed to learning_in_progress when viewing lesson content', () => {
    const record = createInitialConceptMastery('concept-cell-cycle');
    assertStrictEqual(record.status, 'not_assessed');

    const result = evaluateConceptMasteryTransition(record, {
      type: 'LESSON_CONTENT_VIEWED',
    });

    assertStrictEqual(result.status, 'learning_in_progress');
    assertStrictEqual(result.status_changed, true);
  });

  it('never overwrites higher mastery states when viewing lesson content', () => {
    const record = {
      ...createInitialConceptMastery('concept-cell-cycle'),
      status: 'provisional_mastery' as const,
      total_attempts: 4,
      accuracy_score: 85,
    };

    const result = evaluateConceptMasteryTransition(record, {
      type: 'LESSON_CONTENT_VIEWED',
    });

    assertStrictEqual(result.status, 'provisional_mastery');
    assertStrictEqual(result.status_changed, false);
  });

  it('never unlocks provisional or retained mastery on a single correct question', () => {
    const record = createInitialConceptMastery('concept-cell-cycle');

    const result = evaluateConceptMasteryTransition(record, {
      type: 'QUESTION_ATTEMPTED',
      isCorrect: true,
      usedHint: false,
      cognitiveLevel: 3, // Even with an L3 question!
    });

    assertStrictEqual(result.total_attempts, 1);
    assertStrictEqual(result.accuracy_score, 100);
    assertStrictEqual(result.higher_order_passed, true);
    assertStrictEqual(result.status, 'learning_in_progress');
    assert(result.status !== 'provisional_mastery', 'Must not unlock provisional on 1 question');
    assert(result.status !== 'retained_mastery', 'Must not unlock retained on 1 question');
  });

  it('unlocks provisional_mastery only when criteria are met (>= 3 attempts, >= 75% accuracy, L3+ passed)', () => {
    // Attempt 1: L1 correct
    let record = createInitialConceptMastery('concept-cell-cycle');
    let res = evaluateConceptMasteryTransition(record, {
      type: 'QUESTION_ATTEMPTED',
      isCorrect: true,
      usedHint: false,
      cognitiveLevel: 1,
    });
    assertStrictEqual(res.status, 'learning_in_progress');

    // Attempt 2: L2 correct
    record = { ...record, ...res };
    res = evaluateConceptMasteryTransition(record, {
      type: 'QUESTION_ATTEMPTED',
      isCorrect: true,
      usedHint: false,
      cognitiveLevel: 2,
    });
    assertStrictEqual(res.status, 'learning_in_progress');

    // Attempt 3: L3 correct (unassisted)
    record = { ...record, ...res };
    res = evaluateConceptMasteryTransition(record, {
      type: 'QUESTION_ATTEMPTED',
      isCorrect: true,
      usedHint: false,
      cognitiveLevel: 3,
    });

    assertStrictEqual(res.total_attempts, 3);
    assertStrictEqual(res.accuracy_score, 100);
    assertStrictEqual(res.higher_order_passed, true);
    assertStrictEqual(res.status, 'provisional_mastery');
  });

  it('does NOT unlock provisional_mastery if higher order L3+ was never passed', () => {
    let record = createInitialConceptMastery('concept-cell-cycle');
    // 3 attempts at L1 and L2 only
    for (let i = 0; i < 3; i++) {
      const res = evaluateConceptMasteryTransition(record, {
        type: 'QUESTION_ATTEMPTED',
        isCorrect: true,
        usedHint: false,
        cognitiveLevel: 2,
      });
      record = { ...record, ...res };
    }

    assertStrictEqual(record.total_attempts, 3);
    assertStrictEqual(record.accuracy_score, 100);
    assertStrictEqual(record.higher_order_passed, false);
    assertStrictEqual(record.status, 'learning_in_progress');
  });

  it('upgrades provisional_mastery to retained_mastery after delay window (>= 3 days) and successful test', () => {
    const provisionalDate = new Date('2026-10-10T10:00:00Z');
    const delayedDate = new Date('2026-10-14T10:00:00Z'); // 4 days later (> 3 days)

    const record = {
      ...createInitialConceptMastery('concept-cell-cycle'),
      status: 'provisional_mastery' as const,
      total_attempts: 4,
      accuracy_score: 90,
      higher_order_passed: true,
      last_assessed_at: provisionalDate.toISOString(),
    };

    const res = evaluateConceptMasteryTransition(
      record,
      {
        type: 'QUESTION_ATTEMPTED',
        isCorrect: true,
        usedHint: false,
        cognitiveLevel: 2,
        timestamp: delayedDate,
      },
      DEFAULT_MASTERY_CONFIG
    );

    assertStrictEqual(res.status, 'retained_mastery');
    assertStrictEqual(res.status_changed, true);
  });

  it('retains provisional_mastery without upgrading when tested within the retention delay window (< 3 days)', () => {
    const provisionalDate = new Date('2026-10-10T10:00:00Z');
    const tooEarlyDate = new Date('2026-10-11T10:00:00Z'); // 1 day later (< 3 days)

    const record = {
      ...createInitialConceptMastery('concept-cell-cycle'),
      status: 'provisional_mastery' as const,
      total_attempts: 4,
      accuracy_score: 90,
      higher_order_passed: true,
      last_assessed_at: provisionalDate.toISOString(),
    };

    const res = evaluateConceptMasteryTransition(
      record,
      {
        type: 'QUESTION_ATTEMPTED',
        isCorrect: true,
        usedHint: false,
        cognitiveLevel: 3,
        timestamp: tooEarlyDate,
      },
      DEFAULT_MASTERY_CONFIG
    );

    // Should NOT upgrade to retained_mastery yet because < 3 days elapsed
    assertStrictEqual(res.status, 'provisional_mastery');
    assertStrictEqual(res.status_changed, false);
  });

  it('downgrades to needs_reinforcement if delayed recall test fails', () => {
    const provisionalDate = new Date('2026-10-10T10:00:00Z');
    const delayedDate = new Date('2026-10-14T10:00:00Z'); // 4 days later

    const record = {
      ...createInitialConceptMastery('concept-cell-cycle'),
      status: 'provisional_mastery' as const,
      total_attempts: 4,
      accuracy_score: 85,
      higher_order_passed: true,
      last_assessed_at: provisionalDate.toISOString(),
    };

    const res = evaluateConceptMasteryTransition(record, {
      type: 'QUESTION_ATTEMPTED',
      isCorrect: false,
      timestamp: delayedDate,
    });

    assertStrictEqual(res.status, 'needs_reinforcement');
    assertStrictEqual(res.status_changed, true);
  });

  it('downgrades to needs_reinforcement if rolling accuracy drops below 60% after >= 2 attempts', () => {
    let record = createInitialConceptMastery('concept-cell-cycle');
    // Attempt 1: miss
    let res = evaluateConceptMasteryTransition(record, {
      type: 'QUESTION_ATTEMPTED',
      isCorrect: false,
    });
    record = { ...record, ...res };

    // Attempt 2: miss (0% accuracy after 2 attempts)
    res = evaluateConceptMasteryTransition(record, {
      type: 'QUESTION_ATTEMPTED',
      isCorrect: false,
    });

    assertStrictEqual(res.status, 'needs_reinforcement');
  });

  it('downgrades to needs_reinforcement on Exam Rubric score < 70%', () => {
    const record = {
      ...createInitialConceptMastery('concept-cell-cycle'),
      status: 'learning_in_progress' as const,
      total_attempts: 2,
      accuracy_score: 75,
    };

    const res = evaluateConceptMasteryTransition(record, {
      type: 'EXAM_RUBRIC_DIAGNOSED',
      scorePct: 50,
    });

    assertStrictEqual(res.status, 'needs_reinforcement');
  });
});

describe('Exam Question Concept Rubric Calculator', () => {
  it('groups criteria by concept and computes exact percentages', () => {
    const criteria = [
      { id: 'crit-1', concept_id: 'concept-newton-2', max_points: 3 },
      { id: 'crit-2', concept_id: 'concept-newton-2', max_points: 2 },
      { id: 'crit-3', concept_id: 'concept-friction', max_points: 4 },
    ];

    const results = [
      { criterion_id: 'crit-1', points_awarded: 3, evidence: 'Full derivation' },
      { criterion_id: 'crit-2', points_awarded: 2, evidence: 'Correct units' },
      { criterion_id: 'crit-3', points_awarded: 2, evidence: 'Identified normal force only' },
    ];

    const scores = calculateConceptScoresFromRubric(criteria, results);

    // Newton 2: 5/5 = 100%
    assertStrictEqual(scores['concept-newton-2'].status, 'evaluated');
    assertStrictEqual(scores['concept-newton-2'].scorePct, 100);
    assertStrictEqual(scores['concept-newton-2'].totalEarned, 5);
    assertStrictEqual(scores['concept-newton-2'].totalPossible, 5);

    // Friction: 2/4 = 50%
    assertStrictEqual(scores['concept-friction'].status, 'evaluated');
    assertStrictEqual(scores['concept-friction'].scorePct, 50);
    assertStrictEqual(scores['concept-friction'].totalEarned, 2);
    assertStrictEqual(scores['concept-friction'].totalPossible, 4);
  });

  it('marks concept status as insufficient_evidence when evidence is missing', () => {
    const criteria = [
      { id: 'crit-1', concept_id: 'concept-calc', max_points: 5 },
    ];

    const results = [
      { criterion_id: 'crit-1', is_evaluated: false, points_awarded: null },
    ];

    const scores = calculateConceptScoresFromRubric(criteria, results);
    assertStrictEqual(scores['concept-calc'].status, 'insufficient_evidence');
    assertStrictEqual(scores['concept-calc'].scorePct, null);
  });
});

describe('Strict Cumulative Integration (1..N) Quiz Filter', () => {
  const chapterConcepts: ChapterConcept[] = [
    { id: 'c-1', sequence_order: 1, name: 'Kinematics Basics' },
    { id: 'c-2', sequence_order: 2, name: 'Newton Laws' },
    { id: 'c-3', sequence_order: 3, name: 'Friction' },
    { id: 'c-4', sequence_order: 4, name: 'Circular Motion' },
  ];

  it('filters questions for Lesson 2 (requires >= 2 concepts from 1..2, zero from > 2)', () => {
    const candidateQuestions = [
      // Valid: integrates c-1 and c-2
      { id: 'q-valid-1', concept_ids: ['c-1', 'c-2'] },
      // Invalid: only 1 concept
      { id: 'q-invalid-single', concept_ids: ['c-1'] },
      // Invalid: links to c-3 (sequence_order = 3 > 2)
      { id: 'q-invalid-future', concept_ids: ['c-1', 'c-3'] },
      // Invalid: links to c-4
      { id: 'q-invalid-future-2', concept_ids: ['c-2', 'c-4'] },
    ];

    const result = validateAndFilterCumulativeQuizQuestions(
      candidateQuestions,
      chapterConcepts,
      2 // Target Lesson N = 2
    );

    assertStrictEqual(result.targetSequenceOrderN, 2);
    assertStrictEqual(result.validQuestions.length, 1);
    assertStrictEqual(result.validQuestions[0].id, 'q-valid-1');

    assertStrictEqual(result.rejectedQuestions.length, 3);
    assert(
      result.rejectedQuestions.some((r) => r.question.id === 'q-invalid-single'),
      'Should reject single concept question'
    );
    assert(
      result.rejectedQuestions.some((r) => r.question.id === 'q-invalid-future'),
      'Should reject future concept question'
    );
  });

  it('allows concepts 1, 2, and 3 when target Lesson is 3', () => {
    const candidateQuestions = [
      { id: 'q-1-2', concept_ids: ['c-1', 'c-2'] },
      { id: 'q-1-3', concept_ids: ['c-1', 'c-3'] },
      { id: 'q-2-3', concept_ids: ['c-2', 'c-3'] },
      // Rejects c-4 because 4 > 3
      { id: 'q-3-4', concept_ids: ['c-3', 'c-4'] },
    ];

    const result = validateAndFilterCumulativeQuizQuestions(
      candidateQuestions,
      chapterConcepts,
      3 // Target Lesson N = 3
    );

    assertStrictEqual(result.validQuestions.length, 3);
    assertStrictEqual(result.rejectedQuestions.length, 1);
    assertStrictEqual(result.rejectedQuestions[0].question.id, 'q-3-4');
  });

  it('filters questions where concepts are specified via question_concepts relation objects', () => {
    const candidateQuestions = [
      {
        id: 'q-relation-valid',
        question_concepts: [{ concept_id: 'c-1' }, { concept_id: 'c-2' }],
      },
      {
        id: 'q-relation-invalid-single',
        question_concepts: [{ concept_id: 'c-1' }],
      },
      {
        id: 'q-relation-invalid-future',
        question_concepts: [{ concept_id: 'c-1' }, { concept_id: 'c-4' }],
      },
    ];

    const result = validateAndFilterCumulativeQuizQuestions(
      candidateQuestions,
      chapterConcepts,
      2 // Target Lesson N = 2
    );

    assertStrictEqual(result.validQuestions.length, 1);
    assertStrictEqual(result.validQuestions[0].id, 'q-relation-valid');
    assertStrictEqual(result.rejectedQuestions.length, 2);
  });
});

console.log('\n========================================');
console.log(`Mastery Tests Run:    ${testsRun}`);
console.log(`Mastery Tests Passed: ${testsPassed}`);
console.log(`Mastery Tests Failed: ${testsFailed}`);
console.log('========================================\n');

if (testsFailed > 0) {
  process.exit(1);
}
