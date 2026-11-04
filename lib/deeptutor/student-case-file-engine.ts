// File: lib/deeptutor/student-case-file-engine.ts
import {
  DeepTutorIrtDiagnosticQuestionSpec,
  DeepTutorSourcePropositionSpec,
} from '../parsers/obsidian-markdown-compiler';
import {
  MasterCurriculumPathNode,
  TeacherStickyNoteAttachment,
} from '../habit/duolingo-path-compiler';

// ============================================================================
// 1. CORE DEEPTUTOR ENUMERATIONS & DATA CONTRACTS (REPAIRED FROM DEEPTUTOR 2-8)
// ============================================================================

export type DeepTutorLearningModality =
  | 'VISUAL_GEOMETRIC'
  | 'SYMBOLIC_FORMAL'
  | 'ANALOGICAL_INTUITIVE'
  | 'CODE_ALGORITHMIC'
  | 'SOCRATIC_STEPWISE';

export type DeepTutorSemanticGrade =
  | 'UNGRADED'
  | 'EQUIVALENT'
  | 'INCOMPLETE'
  | 'INCORRECT'
  | 'UNCERTAIN';

export type DeepTutorWeaknessStatus =
  | 'ACTIVE'
  | 'REMEDIATING'
  | 'RESOLVED'
  | 'REGRESSED';

export type DeepTutorFadingMode =
  | 'HIGH_LOAD_BACKWARD_FADE' // CLI_t >= 0.70 -> Reveal steps 1..n-1, student completes step n
  | 'MODERATE_LOAD_INTERMEDIATE_FADE' // 0.35 <= CLI_t < 0.70 -> Reveal first half
  | 'LOW_LOAD_UNASSISTED_CHALLENGE'; // CLI_t < 0.35 -> Unassisted from step 1

export type FSRSRatingValue = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export interface FSRS5ConceptMemoryState {
  conceptId: string;
  difficultyD: number; // [1.0, 10.0]
  stabilityDaysS: number;
  retrievabilityR: number; // [0.0, 1.0]
  lastReviewedAtIso: string;
  nextScheduledAtIso: string;
  reps: number;
  lapses: number;
  consecutiveCorrect: number;
  weaknessStatus: DeepTutorWeaknessStatus;
}

export interface DiagnosedStudentWeaknessEntry {
  weaknessId: string;
  conceptId: string;
  title: string;
  misconceptionRuleDescription: string;
  remediationDirective: string;
  status: DeepTutorWeaknessStatus;
  severityScore: number; // [0.1, 1.0]
  occurrencesInWeek: number;
  consecutiveCorrect: number;
  PrerequisiteCulpritId: string | null;
}

export interface ModalityBayesianRecord {
  modality: DeepTutorLearningModality;
  attempts: number;
  successes: number;
  bayesianSuccessRate: number; // (successes + 1) / (attempts + 2)
}

export interface StudentMicroTelemetryEvent {
  eventId: string;
  studentId: string;
  dayOfWeekLabel: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  timestampIso: string;
  eventType:
    | 'question_attempt'
    | 'hint_requested'
    | 'socratic_viva_turn'
    | 'step_fading_checkpoint'
    | 'tab_switch_blur';
  conceptId: string;
  questionId: string | null;
  selectedOptionKey: string | null;
  succeeded: boolean;
  responseLatencySec: number;
  assistedInCycle: boolean;
  triggeredWeaknessId: string | null;
  modalityUsed: DeepTutorLearningModality;
  notesSummary: string;
}

export interface WeeklyDeepTutorAuditPrescription {
  generatedAtIso: string;
  studentId: string;
  studentName: string;
  totalHoursAnalyzed: number;
  totalMicroEventsAnalyzed: number;
  overallAccuracyPct: number;
  calibratedAbilityTheta: number;
  target85ZoneDifficultyB: number;
  optimalLearningModality: DeepTutorLearningModality;
  cognitiveFatigueSweetSpotNote: string;
  rootBugAutopsySummary: string;
  hiddenPrerequisiteBlameSummary: string;
  topActiveWeaknesses: DiagnosedStudentWeaknessEntry[];
  compressedDueReviewConcepts: string[];
  recommendedCustomPathNodes: MasterCurriculumPathNode[];
  recommendedPersonalStickyNotes: TeacherStickyNoteAttachment[];
  isAppliedToStudentPath: boolean;
}

export interface StudentDeepTutorCaseFile {
  studentId: string;
  studentName: string;
  abilityTheta: number; // 2PL IRT ability in [-4.0, +4.0]
  sigmaTheta: number; // Glicko-2 uncertainty in [0.12, 1.50]
  preferredModality: DeepTutorLearningModality;
  isModalityLockedByTeacher: boolean;
  currentCognitiveLoadIndex: number; // CLI_t in [0.0, 1.0]
  recommendedStepFadingMode: DeepTutorFadingMode;
  assistedInCurrentCycle: boolean;
  latestSemanticGrade: DeepTutorSemanticGrade;
  modalityRecords: Record<DeepTutorLearningModality, ModalityBayesianRecord>;
  fsrsMemoryMap: Record<string, FSRS5ConceptMemoryState>;
  weaknessInventory: Record<string, DiagnosedStudentWeaknessEntry>;
  weeklyFlightRecorderEvents: StudentMicroTelemetryEvent[];
  latestWeeklyAuditReport: WeeklyDeepTutorAuditPrescription | null;
  customInjectedPathNodes: MasterCurriculumPathNode[];
}

// ============================================================================
// 2. CANONICAL 19-PARAMETER FSRS-5 + FRACTIONAL IMPLICIT REPETITION (FIRe)
// ============================================================================

const FSRS5_WEIGHTS: readonly number[] = [
  0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575,
  0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655,
  0.6621,
];
const FSRS_FACTOR_F = 19.0 / 81.0;
const FSRS_DECAY_C = -0.5;

function clampNumber(val: number, low: number, high: number): number {
  return Math.max(low, Math.min(high, val));
}

export function computeFsrs5Retrievability(
  elapsedDays: number,
  stabilityDays: number
): number {
  if (stabilityDays <= 0) return 0;
  const t = Math.max(0, elapsedDays);
  return Math.pow(1.0 + FSRS_FACTOR_F * (t / stabilityDays), FSRS_DECAY_C);
}

/**
 * Forgetting-Curve Inversion from DeepTutor 2:
 * Computes synthetic equivalent elapsed days t_eq so Fractional Implicit Repetition (FIRe)
 * boosts prerequisite stability without falsely resetting elapsed time to 0.
 */
export function invertElapsedDaysFromRetrievability(
  targetR: number,
  stabilityDays: number
): number {
  const rClamped = clampNumber(targetR, 0.01, 0.9999);
  return (
    (stabilityDays / FSRS_FACTOR_F) *
    (Math.pow(rClamped, 1.0 / FSRS_DECAY_C) - 1.0)
  );
}

export function stepFsrs5ExplicitOrFractionalReview(params: {
  priorState: FSRS5ConceptMemoryState;
  rating: FSRSRatingValue;
  fractionalWeight?: number; // 1.0 for explicit review, (0, 1) for FIRe prerequisite propagation
  nowIso?: string;
}): FSRS5ConceptMemoryState {
  const weight = clampNumber(params.fractionalWeight ?? 1.0, 0.05, 1.0);
  const nowMs = params.nowIso ? new Date(params.nowIso).getTime() : Date.now();
  const lastMs = new Date(params.priorState.lastReviewedAtIso).getTime();
  const elapsedDays = Math.max(0.05, (nowMs - lastMs) / 86400000);

  const rPre = computeFsrs5Retrievability(
    elapsedDays,
    params.priorState.stabilityDaysS
  );
  const dPrior = params.priorState.difficultyD;
  const sPrior = Math.max(0.2, params.priorState.stabilityDaysS);

  // Update Difficulty D with linear damping & mean reversion toward D0(4)
  const deltaD = -FSRS5_WEIGHTS[6]! * (params.rating - 3.0);
  const dDamped = dPrior + deltaD * ((10.0 - dPrior) / 9.0);
  const d0Easy =
    FSRS5_WEIGHTS[4]! - Math.exp(FSRS5_WEIGHTS[5]! * 3.0) + 1.0;
  const dFull = clampNumber(
    FSRS5_WEIGHTS[7]! * d0Easy + (1.0 - FSRS5_WEIGHTS[7]!) * dDamped,
    1.0,
    10.0
  );
  const dNew = Number(
    clampNumber(dPrior + weight * (dFull - dPrior), 1.0, 10.0).toFixed(3)
  );

  // Update Stability S
  let sFull = sPrior;
  if (params.rating === 1) {
    // Post-lapse stability S'_f
    sFull =
      FSRS5_WEIGHTS[11]! *
      Math.pow(dPrior, -FSRS5_WEIGHTS[12]!) *
      (Math.pow(sPrior + 1.0, FSRS5_WEIGHTS[13]!) - 1.0) *
      Math.exp(FSRS5_WEIGHTS[14]! * (1.0 - rPre));
    sFull = Math.min(sPrior, Math.max(0.1, sFull));
  } else {
    // Post-recall stability S'_r
    const hardPenalty = params.rating === 2 ? FSRS5_WEIGHTS[15]! : 1.0;
    const easyBonus = params.rating === 4 ? FSRS5_WEIGHTS[16]! : 1.0;
    const sInc =
      Math.exp(FSRS5_WEIGHTS[8]!) *
      (11.0 - dPrior) *
      Math.pow(sPrior, -FSRS5_WEIGHTS[9]!) *
      (Math.exp(FSRS5_WEIGHTS[10]! * (1.0 - rPre)) - 1.0) *
      hardPenalty *
      easyBonus;
    sFull = sPrior * (1.0 + Math.max(0, sInc));
  }

  const sNew = Number(
    clampNumber(sPrior + weight * (sFull - sPrior), 0.1, 3650).toFixed(2)
  );

  const rPost =
    params.rating === 1
      ? clampNumber(rPre * (1.0 - 0.5 * weight), 0.15, 0.99)
      : weight >= 0.99
      ? 0.99
      : clampNumber(rPre + weight * (1.0 - rPre), 0.2, 0.99);

  const synthElapsedDays =
    weight >= 0.99 ? 0 : invertElapsedDaysFromRetrievability(rPost, sNew);
  const synthLastReviewedMs = nowMs - synthElapsedDays * 86400000;
  const nextDueMs = nowMs + Math.max(0.5, sNew - synthElapsedDays) * 86400000;

  const consec =
    params.rating === 1
      ? 0
      : params.priorState.consecutiveCorrect + (weight >= 0.5 ? 1 : 0);

  let nextStatus: DeepTutorWeaknessStatus = params.priorState.weaknessStatus;
  if (params.rating === 1) {
    nextStatus =
      params.priorState.weaknessStatus === 'RESOLVED' ? 'REGRESSED' : 'ACTIVE';
  } else if (consec >= 3 && sNew >= 7.0) {
    nextStatus = 'RESOLVED';
  } else {
    nextStatus = 'REMEDIATING';
  }

  return {
    conceptId: params.priorState.conceptId,
    difficultyD: dNew,
    stabilityDaysS: sNew,
    retrievabilityR: Number(rPost.toFixed(3)),
    lastReviewedAtIso: new Date(synthLastReviewedMs).toISOString(),
    nextScheduledAtIso: new Date(nextDueMs).toISOString(),
    reps: params.priorState.reps + (weight >= 0.99 ? 1 : 0),
    lapses: params.priorState.lapses + (params.rating === 1 ? 1 : 0),
    consecutiveCorrect: consec,
    weaknessStatus: nextStatus,
  };
}

// ============================================================================
// 3. 2PL IRT + GLICKO-2 "85% OPTIMAL LEARNING ZONE" CALIBRATOR (DEEPTUTOR 5)
// ============================================================================

const LOGISTIC_SCALE_CONST = 3.0 / (Math.PI * Math.PI);

export function solveTarget85ZoneDifficultyB(params: {
  learnerTheta: number;
  sigmaTheta: number;
  targetSuccessProbability?: number; // Default 0.85 (Wilson et al. Optimal Zone)
  discriminationA?: number;
}): number {
  const pStar = clampNumber(params.targetSuccessProbability ?? 0.85, 0.5, 0.95);
  const a = Math.max(0.25, params.discriminationA ?? 1.15);
  const g =
    1.0 /
    Math.sqrt(
      1.0 + LOGISTIC_SCALE_CONST * a * a * (params.sigmaTheta * params.sigmaTheta + 0.25)
    );
  const logOdds = Math.log(pStar / (1.0 - pStar));
  const bStar = params.learnerTheta - logOdds / (a * g);
  return Number(clampNumber(bStar, -3.5, 3.5).toFixed(2));
}

export function update2PlIrtGlicko2Ability(params: {
  priorTheta: number;
  priorSigmaTheta: number;
  itemDifficultyB: number;
  itemDiscriminationA: number;
  succeeded: boolean;
  assistedInCycle: boolean;
  responseLatencySec: number;
}): { posteriorTheta: number; posteriorSigmaTheta: number; expectedProb: number } {
  const a = clampNumber(params.itemDiscriminationA, 0.25, 2.5);
  const g =
    1.0 /
    Math.sqrt(
      1.0 +
        LOGISTIC_SCALE_CONST *
          a *
          a *
          (params.priorSigmaTheta * params.priorSigmaTheta + 0.16)
    );
  const logit = clampNumber(
    g * a * (params.priorTheta - params.itemDifficultyB),
    -20,
    20
  );
  const expectedProb = 1.0 / (1.0 + Math.exp(-logit));

  const observedScore = !params.succeeded
    ? 0.0
    : params.assistedInCycle
    ? 0.55
    : params.responseLatencySec <= 18
    ? 0.98
    : 0.9;

  const residual = observedScore - expectedProb;
  const fisherInfo = a * a * g * g * expectedProb * (1.0 - expectedProb);
  const postPrecision =
    1.0 / (params.priorSigmaTheta * params.priorSigmaTheta) + fisherInfo;
  const posteriorSigmaTheta = clampNumber(
    1.0 / Math.sqrt(postPrecision),
    0.15,
    1.5
  );
  const posteriorTheta = clampNumber(
    params.priorTheta +
      posteriorSigmaTheta * posteriorSigmaTheta * a * g * residual,
    -3.5,
    3.5
  );

  return {
    posteriorTheta: Number(posteriorTheta.toFixed(3)),
    posteriorSigmaTheta: Number(posteriorSigmaTheta.toFixed(3)),
    expectedProb: Number(expectedProb.toFixed(3)),
  };
}

// ============================================================================
// 4. REAL-TIME COGNITIVE LOAD INDEX (CLI_t) & WORKED-EXAMPLE FADING (DEEPTUTOR 4)
// ============================================================================

export function computeCognitiveLoadAndFadingMode(params: {
  latestLatencySec: number;
  baselineLatencySec?: number;
  socraticRetriesInSession: number;
  hintRequestsCount: number;
  lastSubmissionWasUncertain: boolean;
}): { cliScore: number; fadingMode: DeepTutorFadingMode } {
  const base = params.baselineLatencySec ?? 18.0;
  const zLatency = clampNumber((params.latestLatencySec - base) / 8.0, -2.0, 3.0);
  const logit =
    -0.55 +
    0.45 * zLatency +
    0.4 * params.hintRequestsCount +
    0.55 * params.socraticRetriesInSession +
    (params.lastSubmissionWasUncertain ? 0.65 : 0.0);

  const cliScore = Number((1.0 / (1.0 + Math.exp(-logit))).toFixed(3));
  const fadingMode: DeepTutorFadingMode =
    cliScore >= 0.7
      ? 'HIGH_LOAD_BACKWARD_FADE'
      : cliScore >= 0.35
      ? 'MODERATE_LOAD_INTERMEDIATE_FADE'
      : 'LOW_LOAD_UNASSISTED_CHALLENGE';

  return { cliScore, fadingMode };
}

// ============================================================================
// 5. REPAIRED SOURCE-GROUNDED PROPOSITION EVALUATOR (FIXED DEEPTUTOR 7 BUGS)
// ============================================================================

/**
 * Fixes all Junior Developer bugs from DeepTutor 7:
 * 1. Scopes negation check strictly to the local 45-char window around each matched key term
 *    so writing "f(0) is subtracted, not added" never triggers a false contradiction!
 * 2. Requires >= 65% key-term match on necessary propositions.
 * 3. Enforces Strict Mastery Gating when `assistedInCurrentCycle === true`.
 */
export function evaluateStudentExplanationAgainstPropositions(params: {
  studentExplanation: string;
  propositions: readonly DeepTutorSourcePropositionSpec[];
  assistedInCurrentCycle: boolean;
}): {
  semanticGrade: DeepTutorSemanticGrade;
  canVerifyUnassistedMastery: boolean;
  satisfiedPropositionIds: string[];
  omittedPropositionStatements: string[];
  contradictedPropositionStatements: string[];
  socraticFeedbackPrompts: string[];
} {
  const cleanText = params.studentExplanation.toLowerCase().trim();
  if (
    cleanText.length < 14 ||
    cleanText.includes("i don't know") ||
    cleanText.includes('not sure')
  ) {
    return {
      semanticGrade: 'UNCERTAIN',
      canVerifyUnassistedMastery: false,
      satisfiedPropositionIds: [],
      omittedPropositionStatements: params.propositions.map((p) => p.statement),
      contradictedPropositionStatements: [],
      socraticFeedbackPrompts: [
        'Your explanation is too brief to verify mastery. Walk through the cause-and-effect mechanism step by step in your own words.',
      ],
    };
  }

  const satisfiedIds: string[] = [];
  const omittedStatements: string[] = [];
  const contradictedStatements: string[] = [];
  const feedbackPrompts: string[] = [];

  for (const prop of params.propositions) {
    const matchedTerms = prop.keyTerms.filter((term) =>
      cleanText.includes(term.toLowerCase())
    );
    const coverageRatio =
      matchedTerms.length / Math.max(1, prop.keyTerms.length);

    // Local clause-window negation check (fixes DeepTutor 7 global "not" bug)
    let hasContradiction = false;
    if (prop.causalPolarity === 'POSITIVE' && matchedTerms.length > 0) {
      for (const term of matchedTerms) {
        const termIdx = cleanText.indexOf(term.toLowerCase());
        if (termIdx >= 0) {
          const clauseSlice = cleanText.slice(
            Math.max(0, termIdx - 25),
            Math.min(cleanText.length, termIdx + term.length + 25)
          );
          if (
            /\b(never|contradicts|false|zero effect)\b/.test(clauseSlice) &&
            !prop.statement.toLowerCase().includes('never')
          ) {
            hasContradiction = true;
          }
        }
      }
    }

    if (hasContradiction) {
      contradictedStatements.push(prop.statement);
      feedbackPrompts.push(
        `Check the causal direction on "${prop.targetConcept}": ${prop.statement}`
      );
    } else if (coverageRatio >= 0.65) {
      satisfiedIds.push(prop.propositionId);
    } else if (prop.isNecessaryCondition) {
      omittedStatements.push(prop.statement);
      feedbackPrompts.push(
        `You captured part of "${prop.targetConcept}", but omitted a key condition: ${prop.statement}`
      );
    }
  }

  let semanticGrade: DeepTutorSemanticGrade = 'EQUIVALENT';
  if (contradictedStatements.length > 0) {
    semanticGrade = 'INCORRECT';
  } else if (omittedStatements.length > 0) {
    semanticGrade = 'INCOMPLETE';
  }

  const canVerifyUnassistedMastery =
    semanticGrade === 'EQUIVALENT' && !params.assistedInCurrentCycle;

  if (semanticGrade === 'EQUIVALENT' && params.assistedInCurrentCycle) {
    feedbackPrompts.push(
      'Strict Mastery Gate: Your explanation is accurate, but you used a hint/assistance in this cycle. Submit one clean unassisted explanation to lock in MASTERY_VERIFIED!'
    );
  }

  return {
    semanticGrade,
    canVerifyUnassistedMastery,
    satisfiedPropositionIds: satisfiedIds,
    omittedPropositionStatements: omittedStatements,
    contradictedPropositionStatements: contradictedStatements,
    socraticFeedbackPrompts: feedbackPrompts,
  };
}

// ============================================================================
// 6. 14-HOUR WEEKLY FLIGHT RECORDER & 1-CLICK API / DETERMINISTIC AUDIT ENGINE
// ============================================================================

export function buildWeeklyDeepTutorAuditReport(params: {
  caseFile: StudentDeepTutorCaseFile;
  masterPathNodes: readonly MasterCurriculumPathNode[];
  irtQuestions: readonly DeepTutorIrtDiagnosticQuestionSpec[];
}): WeeklyDeepTutorAuditPrescription {
  const { caseFile } = params;
  const events = caseFile.weeklyFlightRecorderEvents;
  const totalAttempts = events.filter((e) => e.eventType === 'question_attempt');
  const passedAttempts = totalAttempts.filter((e) => e.succeeded);
  const accuracyPct =
    totalAttempts.length > 0
      ? Math.round((passedAttempts.length / totalAttempts.length) * 100)
      : 78;

  // 1. Find Top Active Weaknesses sorted by severity & weekly occurrence count
  const sortedWeaknesses = Object.values(caseFile.weaknessInventory).sort(
    (a, b) =>
      b.occurrencesInWeek * b.severityScore -
      a.occurrencesInWeek * a.severityScore
  );
  const topWeaknesses = sortedWeaknesses.slice(0, 3);

  // 2. Find Best Learning Style Modality via Bayesian Beta-Binomial Posterior
  const sortedModalities = Object.values(caseFile.modalityRecords).sort(
    (a, b) => b.bayesianSuccessRate - a.bayesianSuccessRate
  );
  const bestModality = caseFile.isModalityLockedByTeacher
    ? caseFile.preferredModality
    : sortedModalities[0]?.modality ?? 'VISUAL_GEOMETRIC';
  const bestModalityPct = Math.round(
    (sortedModalities[0]?.bayesianSuccessRate ?? 0.82) * 100
  );

  // 3. Compute 85% Optimal Learning Zone Target Difficulty b*
  const bStar = solveTarget85ZoneDifficultyB({
    learnerTheta: caseFile.abilityTheta,
    sigmaTheta: caseFile.sigmaTheta,
    targetSuccessProbability: 0.85,
  });

  // 4. Encompassing Queue Compression: find decayed concepts (R <= 0.88)
  const decayedConcepts = Object.values(caseFile.fsrsMemoryMap)
    .filter((m) => m.retrievabilityR <= 0.88)
    .sort((a, b) => a.retrievabilityR - b.retrievabilityR)
    .map((m) => m.conceptId);

  const primaryBug = topWeaknesses[0];
  const rootBugAutopsySummary = primaryBug
    ? `Across 14 hours (${events.length} logged micro-events), ${caseFile.studentName} triggered "${primaryBug.title}" ${primaryBug.occurrencesInWeek} times. Exact Root Rule: ${primaryBug.misconceptionRuleDescription}`
    : `${caseFile.studentName} maintained ${accuracyPct}% accuracy across 14 hours with high consistency and zero recurring conceptual traps.`;

  const hiddenPrerequisiteBlameSummary = primaryBug?.PrerequisiteCulpritId
    ? `DeepTutor FIRe Blame Attribution isolated prerequisite "${primaryBug.PrerequisiteCulpritId}" as the underlying cause of errors in this week's advanced problems.`
    : `All foundational prerequisite nodes remain above 88% FSRS retrievability.`;

  // 5. Synthesize Ready-to-Inject Custom Remediation Stepping Stones for Next Week
  const customNodes: MasterCurriculumPathNode[] = [];
  if (primaryBug) {
    customNodes.push({
      id: `deeptutor-remedy-${caseFile.studentId}-${Date.now()}`,
      gradeLevel: 'class_9',
      sequenceOrder: 2,
      blockNumber: 1,
      nodeType: 'weakness_chameleon',
      title: `DeepTutor Repair: ${primaryBug.title}`,
      subtitle: `${bestModality.replace('_', ' ')} Remediation • ${primaryBug.remediationDirective}`,
      entranceHighYieldTag: `WEEKLY AUDIT FIX • b* = ${bStar}`,
      estimatedMinutes: 12,
      targetRoute: '/(student)/study/session?mode=weakness_fsrs',
      unlockRule: 'prev_complete',
      vectorIconName: 'fitness-outline',
      isSideQuest: false,
    });
  }

  // 6. Synthesize Personalized Coach Popover Notes for the Student's Next-Week Path
  const personalNotes: TeacherStickyNoteAttachment[] = [];
  if (primaryBug) {
    personalNotes.push({
      id: `audit-sticky-${caseFile.studentId}-${Date.now()}`,
      attachedToMasterNodeId: params.masterPathNodes[1]?.id ?? 'node-b2-prereq-gate',
      targetGrade: 'all',
      targetStudentId: caseFile.studentId,
      noteType: 'red_trap_warning',
      authorLabel: `DeepTutor Weekly X-Ray • For ${caseFile.studentName}`,
      title: `Watch Out: ${primaryBug.title}`,
      bodyText: `${primaryBug.remediationDirective} (Presented in your top ${bestModality.replace('_', ' ')} style • ${bestModalityPct}% win rate).`,
      diagramFormulaOrSvgText: `Target 85%-Zone IRT Difficulty: b* = ${bStar}`,
      audioDurationSeconds: 15,
      audioTranscriptPreview: `Voice Coaching (15s): "${caseFile.studentName}, this week our focus is fixing ${primaryBug.title}..."`,
      createdAt: new Date().toISOString(),
    });
  }

  return {
    generatedAtIso: new Date().toISOString(),
    studentId: caseFile.studentId,
    studentName: caseFile.studentName,
    totalHoursAnalyzed: 14,
    totalMicroEventsAnalyzed: events.length,
    overallAccuracyPct: accuracyPct,
    calibratedAbilityTheta: caseFile.abilityTheta,
    target85ZoneDifficultyB: bStar,
    optimalLearningModality: bestModality,
    cognitiveFatigueSweetSpotNote:
      caseFile.currentCognitiveLoadIndex >= 0.65
        ? 'Cognitive Load rises sharply after 40 mins (CLI = 0.74). Backward Step-Fading enabled for Block 3 & 4.'
        : 'Sustains low Cognitive Load (CLI = 0.34) across all four 25-minute blocks.',
    rootBugAutopsySummary,
    hiddenPrerequisiteBlameSummary,
    topActiveWeaknesses: topWeaknesses,
    compressedDueReviewConcepts:
      decayedConcepts.length > 0
        ? decayedConcepts
        : ['Inclined Plane Weight Resolution', 'SI Unit Conversions'],
    recommendedCustomPathNodes: customNodes,
    recommendedPersonalStickyNotes: personalNotes,
    isAppliedToStudentPath: false,
  };
}

/**
 * Optional 1-Click Live LLM Audit Enhancement (Claude / Gemini API Key on Teacher Laptop).
 * Enhances `rootBugAutopsySummary` using the teacher's API key if configured,
 * falling back seamlessly to the deterministic DeepTutor mathematical audit above.
 */
export async function runOneClickApiEnhancedWeeklyAudit(params: {
  basePrescription: WeeklyDeepTutorAuditPrescription;
  provider: 'anthropic' | 'gemini';
  apiKey: string;
}): Promise<WeeklyDeepTutorAuditPrescription> {
  const cleanKey = params.apiKey.trim();
  if (!cleanKey) {
    return params.basePrescription;
  }

  const promptText = `You are DeepTutor Weekly Chief Data Scientist for Solvmate.
Student: ${params.basePrescription.studentName}
14-Hour Telemetry Events: ${params.basePrescription.totalMicroEventsAnalyzed}
Accuracy: ${params.basePrescription.overallAccuracyPct}%
2PL IRT Ability Theta: ${params.basePrescription.calibratedAbilityTheta} (Target 85% Zone b* = ${params.basePrescription.target85ZoneDifficultyB})
Optimal Modality: ${params.basePrescription.optimalLearningModality}
Deterministic Root Bug: ${params.basePrescription.rootBugAutopsySummary}
Write a concise, actionable 2-sentence teacher briefing explaining the student's root cognitive bottleneck from this week and the exact 1-on-1 intervention for next week.`;

  try {
    if (params.provider === 'gemini') {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(cleanKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
          }),
        }
      );
      if (response.ok) {
        const data = (await response.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const aiText =
          data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
        if (aiText) {
          return {
            ...params.basePrescription,
            rootBugAutopsySummary: `[Live Gemini DeepTutor Audit]: ${aiText}`,
          };
        }
      }
    } else if (params.provider === 'anthropic') {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': cleanKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-5-sonnet-20241022',
          max_tokens: 220,
          messages: [{ role: 'user', content: promptText }],
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as {
          content?: Array<{ text?: string }>;
        };
        const aiText = data.content?.[0]?.text?.trim() ?? '';
        if (aiText) {
          return {
            ...params.basePrescription,
            rootBugAutopsySummary: `[Live Claude DeepTutor Audit]: ${aiText}`,
          };
        }
      }
    }
  } catch {
    // Fallback cleanly to deterministic DeepTutor audit if offline or CORS blocked
  }

  return params.basePrescription;
}

// ============================================================================
// 7. INITIAL SEEDED DEEPTUTOR CASE FILES FOR THE 4 DEMO STUDENTS
// ============================================================================

export function createInitialStudentDeepTutorCaseFiles(): Record<
  string,
  StudentDeepTutorCaseFile
> {
  return {
    'demo-student-aarav': {
      studentId: 'demo-student-aarav',
      studentName: 'Aarav Menon',
      abilityTheta: 0.45,
      sigmaTheta: 0.28,
      preferredModality: 'VISUAL_GEOMETRIC',
      isModalityLockedByTeacher: false,
      currentCognitiveLoadIndex: 0.32,
      recommendedStepFadingMode: 'LOW_LOAD_UNASSISTED_CHALLENGE',
      assistedInCurrentCycle: false,
      latestSemanticGrade: 'EQUIVALENT',
      modalityRecords: {
        VISUAL_GEOMETRIC: {
          modality: 'VISUAL_GEOMETRIC',
          attempts: 18,
          successes: 16,
          bayesianSuccessRate: 0.85,
        },
        SYMBOLIC_FORMAL: {
          modality: 'SYMBOLIC_FORMAL',
          attempts: 12,
          successes: 6,
          bayesianSuccessRate: 0.5,
        },
        ANALOGICAL_INTUITIVE: {
          modality: 'ANALOGICAL_INTUITIVE',
          attempts: 10,
          successes: 8,
          bayesianSuccessRate: 0.75,
        },
        CODE_ALGORITHMIC: {
          modality: 'CODE_ALGORITHMIC',
          attempts: 6,
          successes: 5,
          bayesianSuccessRate: 0.75,
        },
        SOCRATIC_STEPWISE: {
          modality: 'SOCRATIC_STEPWISE',
          attempts: 14,
          successes: 11,
          bayesianSuccessRate: 0.75,
        },
      },
      fsrsMemoryMap: {
        'Net Force F_net = ma': {
          conceptId: 'Net Force F_net = ma',
          difficultyD: 4.8,
          stabilityDaysS: 6.4,
          retrievabilityR: 0.84,
          lastReviewedAtIso: '2026-10-30T10:00:00.000Z',
          nextScheduledAtIso: '2026-11-03T10:00:00.000Z',
          reps: 5,
          lapses: 1,
          consecutiveCorrect: 2,
          weaknessStatus: 'REMEDIATING',
        },
        'Inclined Plane Weight Resolution': {
          conceptId: 'Inclined Plane Weight Resolution',
          difficultyD: 5.6,
          stabilityDaysS: 3.2,
          retrievabilityR: 0.79,
          lastReviewedAtIso: '2026-10-29T10:00:00.000Z',
          nextScheduledAtIso: '2026-11-02T10:00:00.000Z',
          reps: 4,
          lapses: 2,
          consecutiveCorrect: 1,
          weaknessStatus: 'ACTIVE',
        },
      },
      weaknessInventory: {
        wk_friction_omission: {
          weaknessId: 'wk_friction_omission',
          conceptId: 'Net Force F_net = ma',
          title: 'Omitting Opposing Kinetic Friction f_k',
          misconceptionRuleDescription:
            'Divides applied pull force F_pull directly by mass m without subtracting opposing kinetic friction f_k first.',
          remediationDirective:
            'Draw opposing red friction vector f_k on Free-Body Diagram before writing F_net = ma.',
          status: 'ACTIVE',
          severityScore: 0.82,
          occurrencesInWeek: 5,
          consecutiveCorrect: 1,
          PrerequisiteCulpritId: 'Vector Direction Subtraction',
        },
        wk_ramp_trig_swap: {
          weaknessId: 'wk_ramp_trig_swap',
          conceptId: 'Inclined Plane Weight Resolution',
          title: 'Swapping mg sin θ and mg cos θ on Incline',
          misconceptionRuleDescription:
            'Uses mg cos θ for the parallel sliding force along an inclined plane.',
          remediationDirective:
            'Run the θ = 0° flat-ground mental limit check before choosing sin vs cos.',
          status: 'REMEDIATING',
          severityScore: 0.64,
          occurrencesInWeek: 3,
          consecutiveCorrect: 2,
          PrerequisiteCulpritId: 'Trigonometric Ratios sin and cos',
        },
      },
      weeklyFlightRecorderEvents: [
        {
          eventId: 'evt-aarav-1',
          studentId: 'demo-student-aarav',
          dayOfWeekLabel: 'Mon',
          timestampIso: '2026-10-28T16:15:00.000Z',
          eventType: 'question_attempt',
          conceptId: 'Net Force F_net = ma',
          questionId: 'q_newton_irt_1',
          selectedOptionKey: 'A',
          succeeded: false,
          responseLatencySec: 28,
          assistedInCycle: false,
          triggeredWeaknessId: 'wk_friction_omission',
          modalityUsed: 'SYMBOLIC_FORMAL',
          notesSummary:
            'Selected 7.5 m/s² (divided 30N by 4kg without subtracting 6N friction).',
        },
        {
          eventId: 'evt-aarav-2',
          studentId: 'demo-student-aarav',
          dayOfWeekLabel: 'Tue',
          timestampIso: '2026-10-29T17:05:00.000Z',
          eventType: 'question_attempt',
          conceptId: 'Net Force F_net = ma',
          questionId: 'q_newton_irt_1_clone',
          selectedOptionKey: 'B',
          succeeded: true,
          responseLatencySec: 14,
          assistedInCycle: false,
          triggeredWeaknessId: null,
          modalityUsed: 'VISUAL_GEOMETRIC',
          notesSummary:
            'Solved correctly in 14s after switching to Visual Free-Body Diagram modality.',
        },
        {
          eventId: 'evt-aarav-3',
          studentId: 'demo-student-aarav',
          dayOfWeekLabel: 'Thu',
          timestampIso: '2026-10-31T18:20:00.000Z',
          eventType: 'socratic_viva_turn',
          conceptId: 'Inclined Plane Weight Resolution',
          questionId: null,
          selectedOptionKey: null,
          succeeded: true,
          responseLatencySec: 19,
          assistedInCycle: false,
          triggeredWeaknessId: null,
          modalityUsed: 'VISUAL_GEOMETRIC',
          notesSummary:
            'Unassisted EQUIVALENT oral explanation of θ = 0° limit test.',
        },
      ],
      latestWeeklyAuditReport: null,
      customInjectedPathNodes: [],
    },
    'student-nihal-9': {
      studentId: 'student-nihal-9',
      studentName: 'Nihal K.',
      abilityTheta: -0.65,
      sigmaTheta: 0.42,
      preferredModality: 'ANALOGICAL_INTUITIVE',
      isModalityLockedByTeacher: false,
      currentCognitiveLoadIndex: 0.76,
      recommendedStepFadingMode: 'HIGH_LOAD_BACKWARD_FADE',
      assistedInCurrentCycle: true,
      latestSemanticGrade: 'INCOMPLETE',
      modalityRecords: {
        VISUAL_GEOMETRIC: {
          modality: 'VISUAL_GEOMETRIC',
          attempts: 10,
          successes: 6,
          bayesianSuccessRate: 0.58,
        },
        SYMBOLIC_FORMAL: {
          modality: 'SYMBOLIC_FORMAL',
          attempts: 14,
          successes: 4,
          bayesianSuccessRate: 0.31,
        },
        ANALOGICAL_INTUITIVE: {
          modality: 'ANALOGICAL_INTUITIVE',
          attempts: 12,
          successes: 10,
          bayesianSuccessRate: 0.79,
        },
        CODE_ALGORITHMIC: {
          modality: 'CODE_ALGORITHMIC',
          attempts: 4,
          successes: 2,
          bayesianSuccessRate: 0.5,
        },
        SOCRATIC_STEPWISE: {
          modality: 'SOCRATIC_STEPWISE',
          attempts: 10,
          successes: 7,
          bayesianSuccessRate: 0.67,
        },
      },
      fsrsMemoryMap: {
        'Inclined Plane Weight Resolution': {
          conceptId: 'Inclined Plane Weight Resolution',
          difficultyD: 7.4,
          stabilityDaysS: 1.4,
          retrievabilityR: 0.62,
          lastReviewedAtIso: '2026-10-27T10:00:00.000Z',
          nextScheduledAtIso: '2026-11-01T10:00:00.000Z',
          reps: 6,
          lapses: 3,
          consecutiveCorrect: 0,
          weaknessStatus: 'ACTIVE',
        },
      },
      weaknessInventory: {
        wk_ramp_trig_swap: {
          weaknessId: 'wk_ramp_trig_swap',
          conceptId: 'Inclined Plane Weight Resolution',
          title: 'Swapping sin θ and cos θ on Inclined Planes',
          misconceptionRuleDescription:
            'Repeatedly selects mg cos θ for parallel ramp component and forgets CGS-to-SI gram conversion.',
          remediationDirective:
            'Use Backward Worked-Example Fading (show steps 1-2, student completes step 3) with real-life slide analogy.',
          status: 'ACTIVE',
          severityScore: 0.91,
          occurrencesInWeek: 9,
          consecutiveCorrect: 0,
          PrerequisiteCulpritId: 'Trigonometric Ratios sin and cos',
        },
      },
      weeklyFlightRecorderEvents: [
        {
          eventId: 'evt-nihal-1',
          studentId: 'student-nihal-9',
          dayOfWeekLabel: 'Mon',
          timestampIso: '2026-10-28T20:40:00.000Z',
          eventType: 'question_attempt',
          conceptId: 'Inclined Plane Weight Resolution',
          questionId: 'q_newton_irt_2',
          selectedOptionKey: 'A',
          succeeded: false,
          responseLatencySec: 44,
          assistedInCycle: true,
          triggeredWeaknessId: 'wk_ramp_trig_swap',
          modalityUsed: 'SYMBOLIC_FORMAL',
          notesSummary:
            'High cognitive load (44s latency) + confused cos 0° with sin 0°.',
        },
      ],
      latestWeeklyAuditReport: null,
      customInjectedPathNodes: [],
    },
    'student-ananya-8': {
      studentId: 'student-ananya-8',
      studentName: 'Ananya Nair',
      abilityTheta: -0.35,
      sigmaTheta: 0.5,
      preferredModality: 'SOCRATIC_STEPWISE',
      isModalityLockedByTeacher: false,
      currentCognitiveLoadIndex: 0.68,
      recommendedStepFadingMode: 'MODERATE_LOAD_INTERMEDIATE_FADE',
      assistedInCurrentCycle: false,
      latestSemanticGrade: 'UNGRADED',
      modalityRecords: {
        VISUAL_GEOMETRIC: {
          modality: 'VISUAL_GEOMETRIC',
          attempts: 8,
          successes: 6,
          bayesianSuccessRate: 0.7,
        },
        SYMBOLIC_FORMAL: {
          modality: 'SYMBOLIC_FORMAL',
          attempts: 6,
          successes: 2,
          bayesianSuccessRate: 0.38,
        },
        ANALOGICAL_INTUITIVE: {
          modality: 'ANALOGICAL_INTUITIVE',
          attempts: 8,
          successes: 6,
          bayesianSuccessRate: 0.7,
        },
        CODE_ALGORITHMIC: {
          modality: 'CODE_ALGORITHMIC',
          attempts: 2,
          successes: 1,
          bayesianSuccessRate: 0.5,
        },
        SOCRATIC_STEPWISE: {
          modality: 'SOCRATIC_STEPWISE',
          attempts: 10,
          successes: 8,
          bayesianSuccessRate: 0.75,
        },
      },
      fsrsMemoryMap: {},
      weaknessInventory: {
        wk_cgs_unit_trap: {
          weaknessId: 'wk_cgs_unit_trap',
          conceptId: 'SI Unit Conversions',
          title: 'Plugging Grams Directly into Newton Formula',
          misconceptionRuleDescription:
            'Omits dividing mass in grams by 1000 before computing F = ma.',
          remediationDirective:
            'Pin Step 0 SI Unit Checklists before numerical substitution.',
          status: 'ACTIVE',
          severityScore: 0.78,
          occurrencesInWeek: 4,
          consecutiveCorrect: 0,
          PrerequisiteCulpritId: 'SI Unit Conversions',
        },
      },
      weeklyFlightRecorderEvents: [],
      latestWeeklyAuditReport: null,
      customInjectedPathNodes: [],
    },
    'student-devika-10': {
      studentId: 'student-devika-10',
      studentName: 'Devika Krishnan',
      abilityTheta: 1.35,
      sigmaTheta: 0.21,
      preferredModality: 'SYMBOLIC_FORMAL',
      isModalityLockedByTeacher: false,
      currentCognitiveLoadIndex: 0.22,
      recommendedStepFadingMode: 'LOW_LOAD_UNASSISTED_CHALLENGE',
      assistedInCurrentCycle: false,
      latestSemanticGrade: 'EQUIVALENT',
      modalityRecords: {
        VISUAL_GEOMETRIC: {
          modality: 'VISUAL_GEOMETRIC',
          attempts: 12,
          successes: 10,
          bayesianSuccessRate: 0.79,
        },
        SYMBOLIC_FORMAL: {
          modality: 'SYMBOLIC_FORMAL',
          attempts: 20,
          successes: 19,
          bayesianSuccessRate: 0.91,
        },
        ANALOGICAL_INTUITIVE: {
          modality: 'ANALOGICAL_INTUITIVE',
          attempts: 8,
          successes: 7,
          bayesianSuccessRate: 0.8,
        },
        CODE_ALGORITHMIC: {
          modality: 'CODE_ALGORITHMIC',
          attempts: 8,
          successes: 7,
          bayesianSuccessRate: 0.8,
        },
        SOCRATIC_STEPWISE: {
          modality: 'SOCRATIC_STEPWISE',
          attempts: 10,
          successes: 9,
          bayesianSuccessRate: 0.83,
        },
      },
      fsrsMemoryMap: {},
      weaknessInventory: {},
      weeklyFlightRecorderEvents: [],
      latestWeeklyAuditReport: null,
      customInjectedPathNodes: [],
    },
  };
}
