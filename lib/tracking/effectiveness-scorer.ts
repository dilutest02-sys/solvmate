/**
 * Solvmate V1.5 - Pure TypeScript Session Effectiveness Scoring Engine
 *
 * Evaluates how effective a student study session was based on:
 * - Engagement rate (active vs idle time) - 30%
 * - Accuracy rate (correct / attempted) - 25%
 * - Learning progress (concepts progressed & stages completed) - 25%
 * - Daily goal completion (active minutes / target minutes) - 20%
 *
 * ZERO React Native / React imports allowed.
 */

export interface EffectivenessInput {
  activeDurationMinutes: number;
  questionsAttempted: number;
  questionsCorrect: number;
  conceptsProgressed: number; // mastery state transitions
  stagesCompleted: string[];
  idleDurationMinutes: number;
  goalTargetMinutes: number; // from student's study goal
}

export type EffectivenessGrade = 'S' | 'A' | 'B' | 'C' | 'D' | 'F';

export interface EffectivenessScore {
  overallScore: number; // 0-100
  grade: EffectivenessGrade; // S = exceptional, F = barely engaged
  breakdown: {
    engagementScore: number; // 0-100: active time / total time ratio
    accuracyScore: number; // 0-100: correct / attempted ratio
    progressScore: number; // 0-100: concepts progressed relative to time
    goalCompletionScore: number; // 0-100: studied minutes / target minutes
  };
  feedback: string; // Human-readable one-liner
  comparisonText: string; // "You studied like the top X% of students"
}

const FEEDBACK_MAP: Record<EffectivenessGrade, string> = {
  S: "Exceptional focus session! 🔥 You're operating at peak efficiency.",
  A: "Great session! Your focus and accuracy were impressive.",
  B: "Solid work! Keep this consistency going.",
  C: "Decent effort. Try to reduce idle time and attempt more questions next session.",
  D: "You showed up, but there's room for more engagement.",
  F: "Barely engaged. Set a shorter goal and try to stay focused for the full duration.",
};

const COMPARISON_MAP: Record<EffectivenessGrade, string> = {
  S: "You studied like the top 1% of students",
  A: "You studied like the top 10% of students",
  B: "You studied like the top 25% of students",
  C: "You studied like the top 50% of students",
  D: "You studied like the bottom 30% of students",
  F: "You studied like the bottom 10% of students",
};

/**
 * Assigns letter grade based on overall score:
 * S >= 90, A >= 75, B >= 60, C >= 45, D >= 30, F < 30
 */
export function getGradeFromScore(score: number): EffectivenessGrade {
  if (score >= 90) return 'S';
  if (score >= 75) return 'A';
  if (score >= 60) return 'B';
  if (score >= 45) return 'C';
  if (score >= 30) return 'D';
  return 'F';
}

/**
 * Calculates session effectiveness score and breakdown.
 */
export function calculateEffectiveness(input: EffectivenessInput): EffectivenessScore {
  const {
    activeDurationMinutes,
    questionsAttempted,
    questionsCorrect,
    conceptsProgressed,
    stagesCompleted = [],
    idleDurationMinutes,
    goalTargetMinutes,
  } = input;

  const totalDuration = Math.max(0, activeDurationMinutes) + Math.max(0, idleDurationMinutes);

  // 1. Engagement (30% weight): (activeDuration / totalDuration) * 100
  let engagementScore = 0;
  if (totalDuration > 0) {
    engagementScore = Math.min(
      100,
      Math.max(0, Math.round((Math.max(0, activeDurationMinutes) / totalDuration) * 100))
    );
  }

  // 2. Accuracy (25% weight): (correct / attempted) * 100. If 0 attempted, neutral 50.
  let accuracyScore = 50;
  if (questionsAttempted > 0) {
    const rawAccuracy = (Math.max(0, questionsCorrect) / questionsAttempted) * 100;
    accuracyScore = Math.min(100, Math.max(0, Math.round(rawAccuracy)));
  }

  // 3. Progress (25% weight): min(conceptsProgressed * 20, 100) + 10 bonus per stage completed, capped at 100
  const progressBase =
    Math.max(0, conceptsProgressed) * 20 + (stagesCompleted ? stagesCompleted.length * 10 : 0);
  const progressScore = Math.min(100, Math.max(0, Math.round(progressBase)));

  // 4. Goal Completion (20% weight): min((activeDurationMinutes / goalTargetMinutes) * 100, 100)
  let goalCompletionScore = 0;
  if (goalTargetMinutes > 0) {
    const rawGoal = (Math.max(0, activeDurationMinutes) / goalTargetMinutes) * 100;
    goalCompletionScore = Math.min(100, Math.max(0, Math.round(rawGoal)));
  } else if (activeDurationMinutes > 0) {
    goalCompletionScore = 100;
  }

  // Overall Score: weighted average. If 0 duration, overall score is strictly 0.
  let overallScore = 0;
  if (totalDuration > 0) {
    const weighted =
      0.3 * engagementScore +
      0.25 * accuracyScore +
      0.25 * progressScore +
      0.2 * goalCompletionScore;
    overallScore = Math.min(100, Math.max(0, Math.round(weighted)));
  }

  const grade = getGradeFromScore(overallScore);

  return {
    overallScore,
    grade,
    breakdown: {
      engagementScore,
      accuracyScore,
      progressScore,
      goalCompletionScore,
    },
    feedback: FEEDBACK_MAP[grade],
    comparisonText: COMPARISON_MAP[grade],
  };
}
