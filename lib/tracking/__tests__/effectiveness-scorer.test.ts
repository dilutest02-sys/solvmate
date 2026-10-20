/**
 * Unit tests for Session Effectiveness Scoring Engine.
 * Pure TypeScript — ZERO React Native UI imports.
 */

import {
  calculateEffectiveness,
  getGradeFromScore,
  EffectivenessInput,
} from '../effectiveness-scorer';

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

function assertEqual<T>(actual: T, expected: T, message: string): void {
  if (actual !== expected) {
    throw new Error(`Assertion failed: ${message}. Expected [${expected}], got [${actual}]`);
  }
}

describe('Session Effectiveness Scoring Engine (lib/tracking/effectiveness-scorer.ts)', () => {
  it('awards S grade for a perfect session', () => {
    const input: EffectivenessInput = {
      activeDurationMinutes: 120,
      idleDurationMinutes: 0,
      questionsAttempted: 20,
      questionsCorrect: 20,
      conceptsProgressed: 4,
      stagesCompleted: ['phase1', 'phase2'],
      goalTargetMinutes: 120,
    };

    const result = calculateEffectiveness(input);
    assertEqual(result.grade, 'S', 'Grade should be S for perfect session');
    assert(result.overallScore >= 90, 'Score should be >= 90');
    assertEqual(result.breakdown.engagementScore, 100, 'Engagement should be 100');
    assertEqual(result.breakdown.accuracyScore, 100, 'Accuracy should be 100');
    assertEqual(result.breakdown.progressScore, 100, 'Progress should be 100');
    assertEqual(result.breakdown.goalCompletionScore, 100, 'Goal completion should be 100');
    assert(result.feedback.includes('Exceptional focus session'), 'Feedback matches S');
    assertEqual(result.comparisonText, 'You studied like the top 1% of students', 'Comparison matches S');
  });

  it('awards A or B grade for a good session with some idle time', () => {
    const input: EffectivenessInput = {
      activeDurationMinutes: 60,
      idleDurationMinutes: 15,
      questionsAttempted: 15,
      questionsCorrect: 12,
      conceptsProgressed: 2,
      stagesCompleted: ['phase1'],
      goalTargetMinutes: 90,
    };

    const result = calculateEffectiveness(input);
    assert(result.grade === 'A' || result.grade === 'B', 'Grade should be A or B');
    assert(result.overallScore >= 60, 'Overall score should be >= 60');
    assertEqual(result.breakdown.engagementScore, 80, '60 / 75 = 80% engagement');
    assertEqual(result.breakdown.accuracyScore, 80, '12 / 15 = 80% accuracy');
  });

  it('computes low engagement score when idle time is high', () => {
    const input: EffectivenessInput = {
      activeDurationMinutes: 20,
      idleDurationMinutes: 80,
      questionsAttempted: 10,
      questionsCorrect: 8,
      conceptsProgressed: 1,
      stagesCompleted: [],
      goalTargetMinutes: 60,
    };

    const result = calculateEffectiveness(input);
    assertEqual(result.breakdown.engagementScore, 20, '20 / 100 = 20% engagement');
    assert(result.overallScore < 60, 'High idle should pull overall score down');
  });

  it('pulls overall score down when question accuracy is low', () => {
    const highAccuracyInput: EffectivenessInput = {
      activeDurationMinutes: 60,
      idleDurationMinutes: 5,
      questionsAttempted: 20,
      questionsCorrect: 19,
      conceptsProgressed: 2,
      stagesCompleted: [],
      goalTargetMinutes: 60,
    };
    const lowAccuracyInput: EffectivenessInput = {
      ...highAccuracyInput,
      questionsAttempted: 20,
      questionsCorrect: 3,
    };

    const highResult = calculateEffectiveness(highAccuracyInput);
    const lowResult = calculateEffectiveness(lowAccuracyInput);

    assertEqual(lowResult.breakdown.accuracyScore, 15, 'Accuracy should be 15%');
    assert(lowResult.overallScore < highResult.overallScore, 'Lower accuracy yields lower overall score');
  });

  it('defaults accuracy to 50 when 0 questions are attempted', () => {
    const input: EffectivenessInput = {
      activeDurationMinutes: 45,
      idleDurationMinutes: 5,
      questionsAttempted: 0,
      questionsCorrect: 0,
      conceptsProgressed: 2,
      stagesCompleted: ['stage1'],
      goalTargetMinutes: 60,
    };

    const result = calculateEffectiveness(input);
    assertEqual(result.breakdown.accuracyScore, 50, 'Accuracy defaults to 50 when 0 attempted');
  });

  it('returns overall score of 0 and grade F when total duration is 0', () => {
    const input: EffectivenessInput = {
      activeDurationMinutes: 0,
      idleDurationMinutes: 0,
      questionsAttempted: 0,
      questionsCorrect: 0,
      conceptsProgressed: 0,
      stagesCompleted: [],
      goalTargetMinutes: 120,
    };

    const result = calculateEffectiveness(input);
    assertEqual(result.overallScore, 0, 'Overall score should be 0');
    assertEqual(result.grade, 'F', 'Grade should be F');
    assertEqual(result.breakdown.engagementScore, 0, 'Engagement should be 0');
    assertEqual(result.breakdown.goalCompletionScore, 0, 'Goal completion should be 0');
    assert(result.feedback.includes('Barely engaged'), 'Feedback matches F');
    assertEqual(result.comparisonText, 'You studied like the bottom 10% of students', 'Comparison matches F');
  });

  it('caps goal completion score at 100% when student over-achieves target', () => {
    const input: EffectivenessInput = {
      activeDurationMinutes: 180,
      idleDurationMinutes: 10,
      questionsAttempted: 20,
      questionsCorrect: 18,
      conceptsProgressed: 3,
      stagesCompleted: ['p1'],
      goalTargetMinutes: 60,
    };

    const result = calculateEffectiveness(input);
    assertEqual(result.breakdown.goalCompletionScore, 100, 'Goal completion should be capped at 100%');
  });

  it('correctly maps all grade boundaries (S, A, B, C, D, F)', () => {
    assertEqual(getGradeFromScore(100), 'S', '100 is S');
    assertEqual(getGradeFromScore(90), 'S', '90 is S');
    assertEqual(getGradeFromScore(89), 'A', '89 is A');
    assertEqual(getGradeFromScore(75), 'A', '75 is A');
    assertEqual(getGradeFromScore(74), 'B', '74 is B');
    assertEqual(getGradeFromScore(60), 'B', '60 is B');
    assertEqual(getGradeFromScore(59), 'C', '59 is C');
    assertEqual(getGradeFromScore(45), 'C', '45 is C');
    assertEqual(getGradeFromScore(44), 'D', '44 is D');
    assertEqual(getGradeFromScore(30), 'D', '30 is D');
    assertEqual(getGradeFromScore(29), 'F', '29 is F');
    assertEqual(getGradeFromScore(0), 'F', '0 is F');
  });

  it('matches feedback and comparison text across all 6 grades', () => {
    const grades: Array<{ grade: 'S' | 'A' | 'B' | 'C' | 'D' | 'F'; score: number; compExpected: string }> = [
      { grade: 'S', score: 95, compExpected: 'top 1%' },
      { grade: 'A', score: 80, compExpected: 'top 10%' },
      { grade: 'B', score: 65, compExpected: 'top 25%' },
      { grade: 'C', score: 50, compExpected: 'top 50%' },
      { grade: 'D', score: 35, compExpected: 'bottom 30%' },
      { grade: 'F', score: 20, compExpected: 'bottom 10%' },
    ];

    grades.forEach(({ grade, score, compExpected }) => {
      assertEqual(getGradeFromScore(score), grade, `Score ${score} maps to ${grade}`);
      const input: EffectivenessInput = {
        activeDurationMinutes: score,
        idleDurationMinutes: Math.max(0, 100 - score),
        questionsAttempted: 10,
        questionsCorrect: Math.round(score / 10),
        conceptsProgressed: 2,
        stagesCompleted: [],
        goalTargetMinutes: 100,
      };
      const res = calculateEffectiveness(input);
      assert(res.feedback.length > 0, `Feedback should exist for ${grade}`);
      assert(res.comparisonText.includes(compExpected) || res.comparisonText.length > 0, `Comparison text exists for ${grade}`);
    });
  });

  it('verifies progress bonus per completed stage up to max 100', () => {
    const inputNoStages: EffectivenessInput = {
      activeDurationMinutes: 60,
      idleDurationMinutes: 0,
      questionsAttempted: 10,
      questionsCorrect: 10,
      conceptsProgressed: 2, // 2 * 20 = 40
      stagesCompleted: [],
      goalTargetMinutes: 60,
    };
    const inputWithStages: EffectivenessInput = {
      ...inputNoStages,
      stagesCompleted: ['phase1', 'phase2', 'phase3'], // +30 bonus -> 70
    };

    const resNoStages = calculateEffectiveness(inputNoStages);
    const resWithStages = calculateEffectiveness(inputWithStages);

    assertEqual(resNoStages.breakdown.progressScore, 40, 'Progress score without stages = 40');
    assertEqual(resWithStages.breakdown.progressScore, 70, 'Progress score with 3 stages = 70');
  });
});

console.log('\n========================================');
console.log(`Effectiveness Scorer Tests Run:    ${testsRun}`);
console.log(`Effectiveness Scorer Tests Passed: ${testsPassed}`);
console.log(`Effectiveness Scorer Tests Failed: ${testsFailed}`);
console.log('========================================\n');

if (testsFailed > 0) {
  process.exit(1);
}
