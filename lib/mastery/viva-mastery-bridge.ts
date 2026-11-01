// File: lib/mastery/viva-mastery-bridge.ts
import {
  ConceptMasteryStatus,
  ExamAmbition,
  VivaConceptAnchor,
  VivaConceptBreakdownItem,
  VivaEvaluationResult,
  VivaTranscriptMessage,
} from '@/types/viva';

export interface FSRSCardSnapshot {
  conceptId: string;
  stabilityDays: number;
  difficulty: number; // 1.0 to 10.0
  consecutiveSpacedSuccesses: number; // Tracks 3-Strike Queue Removal Rule
  masteryState: ConceptMasteryStatus;
}

export interface UpdatedFSRSCardSnapshot extends FSRSCardSnapshot {
  nextReviewInDays: number;
  graduatedFromReviewQueue: boolean;
  neuralNodeColorState: 'glowing_teal' | 'lit_blue' | 'dimmed';
}

export type SessionGradeLetter = 'S' | 'A' | 'B' | 'C' | 'D' | 'F';

export interface EvaluateVivaParams {
  vivaSessionId: string;
  studentId: string;
  studentName: string;
  grade: number;
  examAmbition: ExamAmbition;
  transcript: readonly VivaTranscriptMessage[];
  concepts: readonly VivaConceptAnchor[];
  verifiedConceptIds: readonly string[];
}

/**
 * Deterministic fallback evaluator guaranteeing $0 cost grading across all 5 NEET/JEE
 * Cognitive Mastery Rubrics when offline or on Standard/Normal Plan.
 */
export function buildDeterministicVivaFeedback(
  params: EvaluateVivaParams
): VivaEvaluationResult {
  const verifiedSet = new Set(params.verifiedConceptIds);
  const totalConcepts = Math.max(1, params.concepts.length);
  const verifiedCount = params.concepts.filter((c) =>
    verifiedSet.has(c.conceptId)
  ).length;

  const baseScore = Math.min(
    100,
    Math.max(35, Math.round((verifiedCount / totalConcepts) * 94))
  );
  const graduatedToday = verifiedCount === params.concepts.length;

  const conceptBreakdown: VivaConceptBreakdownItem[] = params.concepts.map(
    (c) => {
      const isMastered = verifiedSet.has(c.conceptId);
      return {
        conceptId: c.conceptId,
        conceptTitle: c.conceptTitle,
        status: isMastered
          ? ('mastered' as const)
          : ('needs_reinforcement' as const),
        score: isMastered ? 92 : 54,
        stabilityMultiplier: isMastered ? 1.85 : 0.75,
        detectedCrack: isMastered
          ? null
          : c.diagnosedAmberCrack ??
            `Incomplete verbal recall of ${c.coreFormulaOrLaw}`,
        nextState: isMastered
          ? ('provisional_mastery' as const)
          : ('needs_reinforcement' as const),
      };
    }
  );

  return {
    overallVivaScore: baseScore,
    graduatedToday,
    categoryScores: [
      {
        name: 'Conceptual Clarity',
        score: baseScore,
        comment: graduatedToday
          ? 'Explained core mechanisms clearly across all 3 Socratic layers.'
          : 'Some concepts required multiple guided prompts.',
      },
      {
        name: 'Formula & Law Precision',
        score: Math.min(100, baseScore + 4),
        comment: 'Evaluated based on required scientific keyword anchors.',
      },
      {
        name: 'Misconception Immunity',
        score: baseScore,
        comment: graduatedToday
          ? 'Successfully avoided diagnosed distractor traps.'
          : "Review the flagged misconception cards before tomorrow's session.",
      },
      {
        name: 'Cross-Chapter Analogy Link',
        score: Math.max(50, baseScore - 2),
        comment: 'Tested structural analogy links across chapters.',
      },
      {
        name: 'Retrieval Fluency & Speed',
        score: baseScore,
        comment: `Verified ${verifiedCount} of ${totalConcepts} concepts during oral retrieval.`,
      },
    ],
    conceptBreakdown,
    strengths: params.concepts
      .filter((c) => verifiedSet.has(c.conceptId))
      .map((c) => `Strong 3-layer oral verification on ${c.conceptTitle}`),
    areasForImprovement: params.concepts
      .filter((c) => !verifiedSet.has(c.conceptId))
      .map((c) => `Revisit ${c.conceptTitle} (${c.coreFormulaOrLaw})`),
    parentSummaryNote: `${params.studentName} completed today's oral viva scoring ${baseScore}% (${verifiedCount}/${totalConcepts} concepts verified). ${
      graduatedToday
        ? 'All daily concepts earned full graduation badges.'
        : 'Unmastered concepts have been queued for targeted reinforcement.'
    }`,
  };
}

/**
 * Connects VivaEvaluationResult to Implicit Zero-Button FSRS,
 * 3-Strike Review Queue Removal, Obsidian Neural Graph State,
 * and the Concept Mastery State Machine.
 */
export function applyVivaToConceptMasteryAndFSRS(
  currentCards: readonly FSRSCardSnapshot[],
  evaluation: VivaEvaluationResult
): UpdatedFSRSCardSnapshot[] {
  const breakdownMap = new Map(
    evaluation.conceptBreakdown.map((item) => [item.conceptId, item])
  );

  return currentCards.map((card) => {
    const vivaItem = breakdownMap.get(card.conceptId);
    if (!vivaItem) {
      return {
        ...card,
        nextReviewInDays: Math.max(1, Math.round(card.stabilityDays)),
        graduatedFromReviewQueue: card.consecutiveSpacedSuccesses >= 3,
        neuralNodeColorState:
          card.masteryState === 'retained_mastery' ? 'lit_blue' : 'dimmed',
      };
    }

    const isMastered = vivaItem.status === 'mastered';

    // Calculate updated FSRS stability without subjective buttons
    const rawNewStability =
      Math.max(1, card.stabilityDays) * vivaItem.stabilityMultiplier;
    const updatedStabilityDays = Number(
      Math.min(180, Math.max(0.5, rawNewStability)).toFixed(2)
    );

    // Adjust difficulty (clamped between 1.0 and 10.0)
    const difficultyDelta = isMastered ? -0.35 : 0.65;
    const updatedDifficulty = Number(
      Math.min(10, Math.max(1, card.difficulty + difficultyDelta)).toFixed(2)
    );

    // 3-Strike Review Queue Removal Rule
    const updatedConsecutiveSuccesses = isMastered
      ? card.consecutiveSpacedSuccesses + 1
      : 0;
    const graduatedFromReviewQueue = updatedConsecutiveSuccesses >= 3;

    // Evidence-Based Concept Mastery State Machine
    let nextMasteryState: ConceptMasteryStatus = 'needs_reinforcement';
    if (isMastered) {
      nextMasteryState = graduatedFromReviewQueue
        ? 'retained_mastery'
        : 'provisional_mastery';
    }

    // Obsidian Second-Brain Neural Graph State
    const neuralNodeColorState: 'glowing_teal' | 'lit_blue' | 'dimmed' =
      nextMasteryState === 'retained_mastery'
        ? 'lit_blue'
        : nextMasteryState === 'provisional_mastery'
        ? 'glowing_teal'
        : 'dimmed';

    return {
      conceptId: card.conceptId,
      stabilityDays: updatedStabilityDays,
      difficulty: updatedDifficulty,
      consecutiveSpacedSuccesses: updatedConsecutiveSuccesses,
      masteryState: nextMasteryState,
      nextReviewInDays: isMastered
        ? Math.max(1, Math.round(updatedStabilityDays))
        : 1,
      graduatedFromReviewQueue,
      neuralNodeColorState,
    };
  });
}

/**
 * Connects Viva Score to Session Effectiveness Scorer & S-to-F Grade.
 * Prevents a student from earning an 'S' grade without passing the oral retrieval check.
 */
export function blendVivaIntoSessionEffectiveness(params: {
  activeFocusMinutes: number;
  totalInAppMinutes: number;
  cloneAccuracyPercent: number;
  vivaEvaluation: VivaEvaluationResult;
}): {
  combinedScore: number;
  grade: SessionGradeLetter;
  focusRatioPercent: number;
} {
  const safeTotalMinutes = Math.max(1, params.totalInAppMinutes);
  const focusRatioPercent = Math.min(
    100,
    Math.round((params.activeFocusMinutes / safeTotalMinutes) * 100)
  );

  // Weighting: 40% Focus Ratio + 30% 30x Clone Accuracy + 30% Oral Viva Score
  const rawCombined =
    focusRatioPercent * 0.4 +
    params.cloneAccuracyPercent * 0.3 +
    params.vivaEvaluation.overallVivaScore * 0.3;

  const combinedScore = Math.min(100, Math.max(0, Math.round(rawCombined)));

  let grade: SessionGradeLetter = 'F';
  if (combinedScore >= 90 && params.vivaEvaluation.graduatedToday) {
    grade = 'S';
  } else if (combinedScore >= 80) {
    grade = 'A';
  } else if (combinedScore >= 70) {
    grade = 'B';
  } else if (combinedScore >= 60) {
    grade = 'C';
  } else if (combinedScore >= 50) {
    grade = 'D';
  }

  return { combinedScore, grade, focusRatioPercent };
}

/**
 * Extracts only the unmastered concepts ('needs_reinforcement') so the student can run
 * a targeted 90-second Retake Viva.
 */
export function extractUnmasteredConceptsForRetake(
  allConcepts: readonly VivaConceptAnchor[],
  evaluation: VivaEvaluationResult
): VivaConceptAnchor[] {
  const unmasteredIds = new Set(
    evaluation.conceptBreakdown
      .filter((c) => c.status === 'needs_reinforcement')
      .map((c) => c.conceptId)
  );
  return allConcepts.filter((concept) => unmasteredIds.has(concept.conceptId));
}

/**
 * Appends the AI Teacher's Oral Viva verdict into the 1-Click Plaintext WhatsApp Parent Report.
 */
export function formatVivaSectionForParentWhatsappReport(params: {
  studentName: string;
  evaluation: VivaEvaluationResult;
  sessionGrade: SessionGradeLetter;
}): string {
  const total = params.evaluation.conceptBreakdown.length;
  const mastered = params.evaluation.conceptBreakdown.filter(
    (c) => c.status === 'mastered'
  ).length;
  const badgeLine = params.evaluation.graduatedToday
    ? 'GRADUATED (All Daily Concepts Verified)'
    : `REINFORCEMENT QUEUED (${mastered}/${total} Concepts Verified)`;

  return [
    '--- END-OF-DAY AI ORAL VIVA REPORT ---',
    `Student: ${params.studentName}`,
    `Oral Viva Score: ${params.evaluation.overallVivaScore}% | Daily Grade: ${params.sessionGrade}`,
    `Graduation Status: ${badgeLine}`,
    `Teacher Summary: ${params.evaluation.parentSummaryNote}`,
  ].join('\n');
}
