/**
 * Unit tests for Deterministic Evaluator (MCQ & One-Word).
 * Covers distractor concept extraction, diagnostic follow-up triggers,
 * normalization, exact match, accepted variations, and bounded typo tolerance.
 */

import {
  evaluateMcqAnswer,
  evaluateOneWordAnswer,
  normalizeAnswer,
  levenshteinDistance,
  QuestionEvaluationInput,
} from '../deterministic-evaluator';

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

describe('MCQ Deterministic Evaluation', () => {
  const sampleQuestion: QuestionEvaluationInput = {
    id: 'q-mcq-1',
    question_type: 'mcq',
    correct_answer: 'A',
    options_json: [
      { id: 'A', text: 'Mitochondria' },
      {
        id: 'B',
        text: 'Ribosome',
        linked_concept_id: 'concept-protein-syn',
        misconception_note: 'Ribosomes synthesize proteins, not ATP.',
      },
      { id: 'C', text: 'Golgi Apparatus' },
      { id: 'D', text: 'Lysosome' },
    ],
    diagnostic_followup_json: {
      prompt: 'Which organelle is actually responsible for protein synthesis?',
      options: [
        { text: 'Ribosome', is_correct: true },
        { text: 'Mitochondria', is_correct: false },
      ],
    },
  };

  it('evaluates correct answer by ID and returns clean state without diagnostics', () => {
    const res = evaluateMcqAnswer(sampleQuestion, 'A');
    assertStrictEqual(res.isCorrect, true);
    assertStrictEqual(res.matchType, 'exact');
    assertStrictEqual(res.misconceptionNote, null);
    assertStrictEqual(res.linkedMisconceptionConceptId, null);
    assertStrictEqual(res.requiresDiagnosticFollowup, false);
  });

  it('evaluates correct answer by full text match', () => {
    const res = evaluateMcqAnswer(sampleQuestion, 'Mitochondria');
    assertStrictEqual(res.isCorrect, true);
    assertStrictEqual(res.requiresDiagnosticFollowup, false);
  });

  it('extracts distractor misconception note and linked concept immediately', () => {
    const res = evaluateMcqAnswer(sampleQuestion, 'B');
    assertStrictEqual(res.isCorrect, false);
    assertStrictEqual(res.misconceptionNote, 'Ribosomes synthesize proteins, not ATP.');
    assertStrictEqual(res.linkedMisconceptionConceptId, 'concept-protein-syn');
    // If distractor has misconception data, no generic diagnostic follow-up is needed
    assertStrictEqual(res.requiresDiagnosticFollowup, false);
  });

  it('triggers requiresDiagnosticFollowup when distractor has no specific misconception data', () => {
    const res = evaluateMcqAnswer(sampleQuestion, 'C');
    assertStrictEqual(res.isCorrect, false);
    assertStrictEqual(res.misconceptionNote, null);
    assertStrictEqual(res.linkedMisconceptionConceptId, null);
    assertStrictEqual(res.requiresDiagnosticFollowup, true);
  });

  it('does not trigger requiresDiagnosticFollowup when no diagnostic followup exists', () => {
    const qWithoutFollowup: QuestionEvaluationInput = {
      question_type: 'mcq',
      correct_answer: 'A',
      options_json: [
        { id: 'A', text: 'Correct' },
        { id: 'B', text: 'Wrong' },
      ],
    };
    const res = evaluateMcqAnswer(qWithoutFollowup, 'B');
    assertStrictEqual(res.isCorrect, false);
    assertStrictEqual(res.requiresDiagnosticFollowup, false);
  });
});

describe('One-Word Deterministic & Fuzzy Evaluation', () => {
  const sampleQuestion: QuestionEvaluationInput = {
    id: 'q-ow-1',
    question_type: 'one_word',
    correct_answer: 'Mitochondria',
    accepted_variations: ['mitochondrion', 'the powerhouse', 'chondriosome'],
  };

  it('handles exact match with correct_answer with whitespace and case variations', () => {
    const res = evaluateOneWordAnswer(sampleQuestion, '  MITOCHONDRIA  ');
    assertStrictEqual(res.isCorrect, true);
    assertStrictEqual(res.matchType, 'exact');
    assertStrictEqual(res.isTypoMatch, false);
  });

  it('handles exact match with accepted_variations', () => {
    const res = evaluateOneWordAnswer(sampleQuestion, 'mitochondrion');
    assertStrictEqual(res.isCorrect, true);
    assertStrictEqual(res.matchType, 'exact');
  });

  it('strips leading and trailing punctuation', () => {
    const res = evaluateOneWordAnswer(sampleQuestion, ' "Mitochondria." ');
    assertStrictEqual(res.isCorrect, true);
    assertStrictEqual(res.matchType, 'exact');
  });

  it('accepts minor typo (edit distance <= 1) for words with length >= 6', () => {
    // "Mitochindria" has 1 char typo from "mitochondria" (12 chars)
    const res = evaluateOneWordAnswer(sampleQuestion, 'Mitochindria');
    assertStrictEqual(res.isCorrect, true);
    assertStrictEqual(res.matchType, 'fuzzy_typo');
    assertStrictEqual(res.isTypoMatch, true);
  });

  it('rejects typo when edit distance > 1', () => {
    // "Mitozzndria" has 2 chars diff
    const res = evaluateOneWordAnswer(sampleQuestion, 'Mitozzndria');
    assertStrictEqual(res.isCorrect, false);
    assertStrictEqual(res.matchType, 'mismatch');
  });

  it('does NOT tolerate typos on short words (< 6 chars)', () => {
    const shortWordQ: QuestionEvaluationInput = {
      question_type: 'one_word',
      correct_answer: 'Volt',
    };
    // "Bolt" is distance 1 from "Volt", but length is 4 -> must reject
    const res = evaluateOneWordAnswer(shortWordQ, 'Bolt');
    assertStrictEqual(res.isCorrect, false);
    assertStrictEqual(res.matchType, 'mismatch');
  });

  it('does NOT tolerate typos on purely numeric answers', () => {
    const numericQ: QuestionEvaluationInput = {
      question_type: 'one_word',
      correct_answer: '123456',
    };
    // "123457" is distance 1, but numeric -> must reject
    const res = evaluateOneWordAnswer(numericQ, '123457');
    assertStrictEqual(res.isCorrect, false);
  });
});

console.log('\n========================================');
console.log(`Evaluator Tests Run:    ${testsRun}`);
console.log(`Evaluator Tests Passed: ${testsPassed}`);
console.log(`Evaluator Tests Failed: ${testsFailed}`);
console.log('========================================\n');

if (testsFailed > 0) {
  process.exit(1);
}
