/**
 * Unit tests for AI Evaluator Client Wrapper & Deterministic Local Rubric Fallback.
 * ZERO React Native UI coupling — 100% testable in Node.
 */

import {
  evaluateAnswerWithAI,
  runLocalRubricFallback,
  getRemainingDailyAiDiagnoses,
  EvaluateAnswerRequest,
  DEFAULT_DAILY_AI_DIAGNOSES_LIMIT,
} from '../ai-evaluator-client';

type TestFn = () => Promise<void> | void;
interface TestCase {
  name: string;
  fn: TestFn;
}

const testCases: TestCase[] = [];

function describe(suiteName: string, fn: () => void): void {
  console.log(`\n--- ${suiteName} ---`);
  fn();
}

function it(testName: string, fn: TestFn): void {
  testCases.push({ name: testName, fn });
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

async function runAllTests(): Promise<void> {
  describe('AI Evaluator Client - Local Rubric Fallback', () => {
    // Shared 3-concept multi-step Physics rubric
    const sampleRubric = [
      {
        criterionId: 'crit-1',
        conceptId: 'concept-n2l',
        conceptTag: "Newton's Second Law",
        criterionText: 'Applies F_net = m * a along the inclined plane',
        maxPoints: 10,
      },
      {
        criterionId: 'crit-2',
        conceptId: 'concept-friction',
        conceptTag: 'Friction',
        criterionText: 'Calculates normal force and kinetic friction force f_k = mu * N',
        maxPoints: 10,
      },
      {
        criterionId: 'crit-3',
        conceptId: 'concept-kinematics',
        conceptTag: 'Equations of Motion',
        criterionText: 'Applies kinematics formula v^2 = u^2 + 2as to find final velocity',
        maxPoints: 10,
      },
    ];

    it('returns needs_clarification on short vague reasoning (< 6 words) when not a followup', async () => {
      const request: EvaluateAnswerRequest = {
        questionId: 'q-physics-1',
        evaluationMode: 'mistake_reasoning_diagnosis',
        promptText: 'Find the acceleration of a block on an inclined plane with friction.',
        expectedAnswer: 'a = g(sin theta - mu cos theta) = 3.2 m/s^2',
        studentResponseText: 'I guessed B',
        rubricCriteria: sampleRubric,
      };

      const result = await evaluateAnswerWithAI(request);

      assertStrictEqual(result.confidenceState, 'needs_clarification');
      assertStrictEqual(result.isOverallCorrect, false);
      assertStrictEqual(result.earliestErrorStep, null);
      assert(
        result.clarificationQuestion?.includes('formula') ?? false,
        'Expected targeted clarification question asking for formula'
      );
      assertStrictEqual(result.conceptBreakdown.length, 3);
      for (const item of result.conceptBreakdown) {
        assertStrictEqual(item.status, 'insufficient_evidence');
        assertStrictEqual(item.scorePct, null);
      }
      assertStrictEqual(result.usedLocalFallback, true);
    });

    it('enforces strict 1-clarification cap: forces sufficient_evidence when isClarificationFollowup is true', async () => {
      const request: EvaluateAnswerRequest = {
        questionId: 'q-physics-1',
        evaluationMode: 'mistake_reasoning_diagnosis',
        promptText: 'Find the acceleration of a block on an inclined plane with friction.',
        expectedAnswer: 'a = g(sin theta - mu cos theta) = 3.2 m/s^2',
        studentResponseText: 'still not sure',
        isClarificationFollowup: true,
        rubricCriteria: sampleRubric,
      };

      const result = await evaluateAnswerWithAI(request);

      assertStrictEqual(result.confidenceState, 'sufficient_evidence');
      assertStrictEqual(result.clarificationQuestion, null);
      assertStrictEqual(result.isOverallCorrect, false);
      assertStrictEqual(result.conceptBreakdown.length, 3);
      assertStrictEqual(result.usedLocalFallback, true);
    });

    it('diagnoses step-by-step reasoning, awards per-concept scorePct, and identifies earliestErrorStep', async () => {
      const request: EvaluateAnswerRequest = {
        questionId: 'q-physics-1',
        evaluationMode: 'mistake_reasoning_diagnosis',
        promptText: 'Find the acceleration of a block on an inclined plane with friction.',
        expectedAnswer: 'a = g(sin theta - mu cos theta) = 3.2 m/s^2',
        studentResponseText:
          "In step 1 I resolved forces along the inclined plane using Newton's second law F_net = m * a. In step 2 I computed kinetic friction force using f_k = mu * N. But then I didn't know how to relate it to the distance.",
        selectedWrongOptionText: 'Option B (2.1 m/s^2)',
        rubricCriteria: sampleRubric,
      };

      const result = await evaluateAnswerWithAI(request);

      assertStrictEqual(result.confidenceState, 'sufficient_evidence');
      assertStrictEqual(result.clarificationQuestion, null);

      // Criteria 1 & 2 should be correct / partial, Criterion 3 missing
      const crit1 = result.conceptBreakdown.find((c) => c.conceptTag === "Newton's Second Law");
      const crit2 = result.conceptBreakdown.find((c) => c.conceptTag === 'Friction');
      const crit3 = result.conceptBreakdown.find((c) => c.conceptTag === 'Equations of Motion');

      assert(crit1 !== undefined && crit1.scorePct !== null && crit1.scorePct >= 50, 'Crit 1 score should be >= 50');
      assert(crit2 !== undefined && crit2.scorePct !== null && crit2.scorePct >= 50, 'Crit 2 score should be >= 50');
      assert(crit3 !== undefined && crit3.status === 'incorrect', 'Crit 3 should be marked incorrect');

      assertStrictEqual(
        result.earliestErrorStep,
        'Applies kinematics formula v^2 = u^2 + 2as to find final velocity'
      );
      assert(result.misconceptionSummary.includes('Option B'), 'Misconception summary should mention selected wrong option');
      assertStrictEqual(result.isOverallCorrect, false);
    });

    it('evaluates completely correct step-by-step working as overall correct with 100% score', async () => {
      const request: EvaluateAnswerRequest = {
        questionId: 'q-physics-1',
        evaluationMode: 'long_answer_rubric',
        promptText: 'Find the acceleration and final velocity of a block sliding down.',
        expectedAnswer: 'v = 5.6 m/s',
        studentResponseText:
          "First applied Newton's second law F_net = m * a along the inclined plane. Next calculated normal force and kinetic friction force f_k = mu * N. Finally applied kinematics equations of motion v^2 = u^2 + 2as to solve final velocity.",
        rubricCriteria: sampleRubric,
      };

      const result = await evaluateAnswerWithAI(request);

      assertStrictEqual(result.confidenceState, 'sufficient_evidence');
      assertStrictEqual(result.earliestErrorStep, null);
      assertStrictEqual(result.isOverallCorrect, true);
      assertStrictEqual(result.overallScorePct, 100);
      assert(result.misconceptionSummary.includes('accurately demonstrated'), 'Should praise student demonstration');
    });

    it('checks remaining daily AI diagnoses and enforces default limit of 15', async () => {
      const quota = await getRemainingDailyAiDiagnoses('test-student-1');

      assertStrictEqual(quota.limit, DEFAULT_DAILY_AI_DIAGNOSES_LIMIT);
      assertStrictEqual(quota.limit, 15);
      assert(quota.usedToday >= 0, 'usedToday should be >= 0');
      assert(quota.remaining <= 15 && quota.remaining >= 0, 'remaining should be between 0 and 15');
      assertStrictEqual(quota.usedToday + quota.remaining, quota.limit);
    });
  });

  let testsRun = 0;
  let testsPassed = 0;
  let testsFailed = 0;

  for (const tc of testCases) {
    testsRun++;
    try {
      await tc.fn();
      testsPassed++;
      console.log(`  ✓ ${tc.name}`);
    } catch (error) {
      testsFailed++;
      console.error(`  ✗ ${tc.name}`);
      console.error(`    `, error instanceof Error ? error.message : error);
    }
  }

  console.log('\n========================================');
  console.log(`AI Evaluator Tests Run:    ${testsRun}`);
  console.log(`AI Evaluator Tests Passed: ${testsPassed}`);
  console.log(`AI Evaluator Tests Failed: ${testsFailed}`);
  console.log('========================================\n');

  if (testsFailed > 0) {
    process.exit(1);
  }
}

void runAllTests();
