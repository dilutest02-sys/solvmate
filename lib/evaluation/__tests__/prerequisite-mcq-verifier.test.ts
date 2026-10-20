/**
 * Unit tests for Prerequisite MCQ Verification Engine.
 * Pure TypeScript — ZERO React Native UI imports.
 */

import {
  applyVerificationOutcome,
  buildVerificationQuiz,
  evaluatePrerequisiteMcq,
  PrerequisiteLike,
  PrerequisiteMcqQuestion,
  processVerificationResults,
} from '../prerequisite-mcq-verifier';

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

const mockPrerequisites: PrerequisiteLike[] = [
  {
    id: 'prereq-trig',
    title: 'Trigonometric Ratios',
    quick_check_question: 'What is sin 30°?',
    mcq_options: [
      { id: 'opt-1', text: '1/2', is_correct: true },
      { id: 'opt-2', text: '√3/2', is_correct: false },
      { id: 'opt-3', text: '1', is_correct: false },
      { id: 'opt-4', text: '0', is_correct: false },
    ],
    mcq_explanation: 'sin 30° = 1/2. On inclined planes, normal force uses cos and component down the plane uses sin.',
  },
  {
    id: 'prereq-vectors',
    title: 'Vector Resolution',
    quick_check_question: 'What is the horizontal component of vector A at angle θ to horizontal?',
    mcq_options: [
      { id: 'opt-v1', text: 'A cos θ', is_correct: true },
      { id: 'opt-v2', text: 'A sin θ', is_correct: false },
      { id: 'opt-v3', text: 'A tan θ', is_correct: false },
    ],
    mcq_explanation: 'Adjacent side uses cosine: Ax = A cos θ.',
  },
  {
    id: 'prereq-legacy-no-mcq',
    title: 'Basic SI Units',
    quick_check_question: 'Unit of force?',
    // Empty mcq_options simulating legacy V1.0 data
    mcq_options: [],
    mcq_explanation: null,
  },
  {
    id: 'prereq-json-string',
    title: 'Kinematics Formulas',
    quick_check_question: 'Which equation is correct?',
    mcq_options: JSON.stringify([
      { id: 'opt-k1', text: 'v = u + at', is_correct: true },
      { id: 'opt-k2', text: 'v = u - at^2', is_correct: false },
    ]),
    mcq_explanation: 'v = u + at is Newton first equation of motion.',
  },
];

describe('Prerequisite MCQ Verification Engine (lib/evaluation/prerequisite-mcq-verifier.ts)', () => {
  it('builds quiz from mixed checked/unchecked prerequisites', () => {
    const checked = ['prereq-trig']; // only 1 checked
    const quiz = buildVerificationQuiz(mockPrerequisites, checked);
    assert(quiz.length === 1, `Expected 1 question, got ${quiz.length}`);
    assert(quiz[0].prerequisiteId === 'prereq-trig', 'Correct prerequisite selected');
    assert(quiz[0].options.length === 4, 'Has 4 options');
    assert(quiz[0].question === 'What is sin 30°?', 'Uses authored question prompt');
  });

  it('builds quiz and skips prerequisites without MCQ options', () => {
    const checked = ['prereq-trig', 'prereq-legacy-no-mcq'];
    const quiz = buildVerificationQuiz(mockPrerequisites, checked);
    assert(quiz.length === 1, `Expected 1 question, skipped legacy without MCQ; got ${quiz.length}`);
    assert(quiz[0].prerequisiteId === 'prereq-trig', 'Keeps prerequisite with MCQ');
  });

  it('supports JSON-stringified mcq_options seamlessly', () => {
    const checked = ['prereq-json-string'];
    const quiz = buildVerificationQuiz(mockPrerequisites, checked);
    assert(quiz.length === 1, 'Parsed JSON stringified options');
    assert(quiz[0].options.length === 2, 'Has 2 options from parsed JSON');
  });

  it('returns empty quiz when 0 prerequisites are checked', () => {
    const quiz = buildVerificationQuiz(mockPrerequisites, []);
    assert(quiz.length === 0, 'Empty quiz for 0 checked');
  });

  it('returns empty quiz when all checked lack MCQ options', () => {
    const quiz = buildVerificationQuiz(mockPrerequisites, ['prereq-legacy-no-mcq']);
    assert(quiz.length === 0, 'Empty quiz when no MCQ authored');
  });

  it('evaluates correct answer with passed = true', () => {
    const question: PrerequisiteMcqQuestion = {
      prerequisiteId: 'prereq-trig',
      prerequisiteTitle: 'Trig',
      question: 'What is sin 30°?',
      options: [
        { id: 'opt-1', text: '1/2', is_correct: true },
        { id: 'opt-2', text: '√3/2', is_correct: false },
      ],
      explanation: 'sin 30° = 1/2',
    };
    const res = evaluatePrerequisiteMcq(question, 'opt-1');
    assert(res.passed === true, 'Passed when correct option selected');
    assert(res.selectedOptionId === 'opt-1', 'Recorded selected option');
    assert(res.correctOptionId === 'opt-1', 'Recorded correct option');
    assert(res.prerequisiteId === 'prereq-trig', 'Has prerequisite ID');
  });

  it('evaluates incorrect answer with passed = false', () => {
    const question: PrerequisiteMcqQuestion = {
      prerequisiteId: 'prereq-trig',
      prerequisiteTitle: 'Trig',
      question: 'What is sin 30°?',
      options: [
        { id: 'opt-1', text: '1/2', is_correct: true },
        { id: 'opt-2', text: '√3/2', is_correct: false },
      ],
      explanation: 'sin 30° = 1/2',
    };
    const res = evaluatePrerequisiteMcq(question, 'opt-2');
    assert(res.passed === false, 'Failed when wrong option selected');
    assert(res.selectedOptionId === 'opt-2', 'Recorded selected option');
    assert(res.correctOptionId === 'opt-1', 'Recorded correct option');
  });

  it('handles question without correct option gracefully as failed', () => {
    const invalidQuestion: PrerequisiteMcqQuestion = {
      prerequisiteId: 'prereq-bad',
      prerequisiteTitle: 'Bad',
      question: 'No correct answer?',
      options: [
        { id: 'opt-1', text: 'Option A', is_correct: false },
        { id: 'opt-2', text: 'Option B', is_correct: false },
      ],
    };
    const res = evaluatePrerequisiteMcq(invalidQuestion, 'opt-1');
    assert(res.passed === false, 'Failed because no option is correct');
  });

  it('processVerificationResults calculates passRate and separates passed/failed', () => {
    const results = [
      {
        prerequisiteId: 'prereq-1',
        passed: true,
        selectedOptionId: 'a',
        correctOptionId: 'a',
      },
      {
        prerequisiteId: 'prereq-2',
        passed: false,
        selectedOptionId: 'b',
        correctOptionId: 'a',
      },
      {
        prerequisiteId: 'prereq-3',
        passed: true,
        selectedOptionId: 'c',
        correctOptionId: 'c',
      },
    ];
    const summary = processVerificationResults(results);
    assert(summary.passed.length === 2, '2 passed');
    assert(summary.failed.length === 1, '1 failed');
    assert(summary.passRate === 67, `Expected passRate 67%, got ${summary.passRate}%`);
  });

  it('processVerificationResults handles empty results with 100% passRate', () => {
    const summary = processVerificationResults([]);
    assert(summary.passed.length === 0, '0 passed');
    assert(summary.failed.length === 0, '0 failed');
    assert(summary.passRate === 100, '100% when no results');
  });

  it('applyVerificationOutcome partitions failed into uncheckedIds and passed into verifiedIds', () => {
    const results = [
      {
        prerequisiteId: 'prereq-trig',
        passed: false, // failed -> must uncheck and force-learn
        selectedOptionId: 'opt-2',
        correctOptionId: 'opt-1',
      },
      {
        prerequisiteId: 'prereq-vectors',
        passed: true, // verified
        selectedOptionId: 'opt-v1',
        correctOptionId: 'opt-v1',
      },
    ];
    const outcome = applyVerificationOutcome(results);
    assert(outcome.uncheckedIds.length === 1, '1 failed prerequisite unchecked');
    assert(outcome.uncheckedIds[0] === 'prereq-trig', 'prereq-trig is unchecked');
    assert(outcome.verifiedIds.length === 1, '1 passed prerequisite verified');
    assert(outcome.verifiedIds[0] === 'prereq-vectors', 'prereq-vectors is verified');
  });
});

console.log('\n========================================');
console.log(`Prerequisite Verifier Tests Run:    ${testsRun}`);
console.log(`Prerequisite Verifier Tests Passed: ${testsPassed}`);
console.log(`Prerequisite Verifier Tests Failed: ${testsFailed}`);
console.log('========================================\n');

if (testsFailed > 0) {
  process.exit(1);
}
