import {
  MatchNodePairItem,
  ModelQuestionRevealStep,
  V2QuestionFormat,
} from '@/types/database';
import { McqOptionItem } from './deterministic-evaluator';

export interface V2EvaluableQuestion {
  id: string;
  v2_format: V2QuestionFormat;
  prompt_text: string;
  correct_answer: string;
  correct_option_ids?: string[];
  options_json?: McqOptionItem[];
  assertion_text?: string | null;
  reason_text?: string | null;
  match_pairs_json?: MatchNodePairItem[];
  step_by_step_reveal_json?: ModelQuestionRevealStep[];
  parent_model_question_id?: string | null;
  prerequisite_id?: string | null;
  explanation?: string;
  time_limit_seconds?: number;
}

export type MultiMcqOptionDiagnosticStatus =
  | 'selected_correct'   // Green: Student selected a right option
  | 'missed_correct'     // Amber: "Missed Connection — Tap to view Sub-Note"
  | 'selected_wrong'     // Red: "Concept Crack — Why this is a trap + Tap to view Sub-Note"
  | 'unselected_wrong';  // Neutral: Correctly ignored distractor

export interface MultiMcqOptionFeedback {
  optionId: string;
  optionText: string;
  status: MultiMcqOptionDiagnosticStatus;
  badgeLabel: string | null;
  linkedConceptId: string | null;
  misconceptionNote: string | null;
}

export interface MultiMcqEvaluationResult {
  isFullyCorrect: boolean;
  scorePct: number;
  selectedCorrectCount: number;
  totalCorrectRequired: number;
  wrongSelectedCount: number;
  optionDiagnostics: MultiMcqOptionFeedback[];
  amberMissedConnections: MultiMcqOptionFeedback[];
  redConceptCracks: MultiMcqOptionFeedback[];
}

export interface AssertionReasonEvaluationResult {
  isCorrect: boolean;
  selectedCode: 'A' | 'B' | 'C' | 'D';
  expectedCode: 'A' | 'B' | 'C' | 'D';
  diagnosticSummary: string;
  linkedConceptId: string | null;
}

export interface MatchNodeAttemptPair {
  leftId: string;
  selectedRightText: string;
}

export interface MatchNodesEvaluationResult {
  isFullyCorrect: boolean;
  scorePct: number;
  correctPairsCount: number;
  totalPairsCount: number;
  mismatchedPairs: Array<{
    pairId: string;
    leftNodeText: string;
    selectedRightText: string;
    expectedRightText: string;
    linkedConceptId: string | null;
    misconceptionNote: string | null;
  }>;
}

export interface PrerequisiteGateEvaluationResult {
  passedGate: boolean; // Strictly requires 100% (e.g., 5/5)
  correctCount: number;
  totalRequired: number;
  actionMessage: string;
  mustRereadAndReshuffle: boolean;
}

/**
 * Deterministic Fisher-Yates shuffle returning a new array.
 */
export function shuffleItems<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

/**
 * Evaluates a Multi-Correct MCQ (or Single MCQ) and categorizes every option into:
 * - Green ('selected_correct')
 * - Amber ('missed_correct' -> "Missed Connection — Tap to view Sub-Note")
 * - Red ('selected_wrong' -> "Concept Crack — Why X is a trap + Tap to view Sub-Note")
 */
export function evaluateMultiOrSingleMcq(
  question: V2EvaluableQuestion,
  selectedOptionIds: string[]
): MultiMcqEvaluationResult {
  const options = question.options_json ?? [];
  const normalizedSelected = new Set(
    selectedOptionIds.map((id) => id.trim().toLowerCase())
  );

  // Determine ground-truth correct option IDs
  const rawCorrectIds =
    question.correct_option_ids && question.correct_option_ids.length > 0
      ? question.correct_option_ids
      : [question.correct_answer];

  const correctSet = new Set(rawCorrectIds.map((id) => id.trim().toLowerCase()));

  const optionDiagnostics: MultiMcqOptionFeedback[] = [];
  const amberMissedConnections: MultiMcqOptionFeedback[] = [];
  const redConceptCracks: MultiMcqOptionFeedback[] = [];

  let selectedCorrectCount = 0;
  let wrongSelectedCount = 0;

  for (const opt of options) {
    const idNorm = opt.id.trim().toLowerCase();
    const textNorm = opt.text.trim().toLowerCase();
    const isOptionCorrect =
      correctSet.has(idNorm) || correctSet.has(textNorm);
    const wasSelected =
      normalizedSelected.has(idNorm) || normalizedSelected.has(textNorm);

    if (isOptionCorrect && wasSelected) {
      selectedCorrectCount += 1;
      optionDiagnostics.push({
        optionId: opt.id,
        optionText: opt.text,
        status: 'selected_correct',
        badgeLabel: '✓ Correct Connection',
        linkedConceptId: opt.linked_concept_id ?? null,
        misconceptionNote: null,
      });
    } else if (isOptionCorrect && !wasSelected) {
      const item: MultiMcqOptionFeedback = {
        optionId: opt.id,
        optionText: opt.text,
        status: 'missed_correct',
        badgeLabel: 'Missed Connection — Tap to view Sub-Note',
        linkedConceptId: opt.linked_concept_id ?? null,
        misconceptionNote:
          opt.misconception_note ??
          'You missed this valid connection. Review the linked Sub-Note to see why this statement holds true.',
      };
      optionDiagnostics.push(item);
      amberMissedConnections.push(item);
    } else if (!isOptionCorrect && wasSelected) {
      wrongSelectedCount += 1;
      const item: MultiMcqOptionFeedback = {
        optionId: opt.id,
        optionText: opt.text,
        status: 'selected_wrong',
        badgeLabel: `Concept Crack — Why "${opt.id.toUpperCase()}" is a trap + Tap to view Sub-Note`,
        linkedConceptId: opt.linked_concept_id ?? null,
        misconceptionNote:
          opt.misconception_note ??
          'This option contains a conceptual trap. Open the linked Sub-Note to repair this crack.',
      };
      optionDiagnostics.push(item);
      redConceptCracks.push(item);
    } else {
      optionDiagnostics.push({
        optionId: opt.id,
        optionText: opt.text,
        status: 'unselected_wrong',
        badgeLabel: null,
        linkedConceptId: opt.linked_concept_id ?? null,
        misconceptionNote: null,
      });
    }
  }

  const totalCorrectRequired = Math.max(
    1,
    amberMissedConnections.length + selectedCorrectCount
  );
  const isFullyCorrect =
    selectedCorrectCount === totalCorrectRequired && wrongSelectedCount === 0;

  const rawScore =
    wrongSelectedCount > 0
      ? Math.max(
          0,
          ((selectedCorrectCount - wrongSelectedCount * 0.5) /
            totalCorrectRequired) *
            100
        )
      : (selectedCorrectCount / totalCorrectRequired) * 100;

  return {
    isFullyCorrect,
    scorePct: Math.round(rawScore),
    selectedCorrectCount,
    totalCorrectRequired,
    wrongSelectedCount,
    optionDiagnostics,
    amberMissedConnections,
    redConceptCracks,
  };
}

/**
 * Standard Entrance Exam Assertion-Reason Evaluator:
 * A: Both Assertion (A) and Reason (R) are true, and (R) is the correct explanation of (A).
 * B: Both Assertion (A) and Reason (R) are true, but (R) is NOT the correct explanation of (A).
 * C: Assertion (A) is true, but Reason (R) is false.
 * D: Assertion (A) is false (or both A and R are false).
 */
export function evaluateAssertionReason(
  question: V2EvaluableQuestion,
  selectedCode: 'A' | 'B' | 'C' | 'D'
): AssertionReasonEvaluationResult {
  const expectedRaw = question.correct_answer.trim().toUpperCase();
  const expectedCode = (
    ['A', 'B', 'C', 'D'].includes(expectedRaw) ? expectedRaw : 'A'
  ) as 'A' | 'B' | 'C' | 'D';

  const isCorrect = selectedCode === expectedCode;
  const matchedOption = (question.options_json ?? []).find(
    (o) => o.id.trim().toUpperCase() === selectedCode
  );

  let diagnosticSummary = question.explanation ?? '';
  if (!isCorrect) {
    if (selectedCode === 'A' && expectedCode === 'B') {
      diagnosticSummary =
        matchedOption?.misconception_note ??
        'Both statements are factually true, but the Reason does NOT causally explain the Assertion.';
    } else if (selectedCode === 'B' && expectedCode === 'A') {
      diagnosticSummary =
        matchedOption?.misconception_note ??
        'You recognized both statements are true, but missed the direct cause-and-effect link between Reason and Assertion.';
    } else {
      diagnosticSummary =
        matchedOption?.misconception_note ??
        question.explanation ??
        `Expected Option ${expectedCode}, but Option ${selectedCode} was chosen.`;
    }
  }

  return {
    isCorrect,
    selectedCode,
    expectedCode,
    diagnosticSummary,
    linkedConceptId: matchedOption?.linked_concept_id ?? null,
  };
}

/**
 * Evaluates Interactive Node-Connecting "Match the Following" questions.
 */
export function evaluateMatchNodesQuestion(
  question: V2EvaluableQuestion,
  studentConnections: MatchNodeAttemptPair[]
): MatchNodesEvaluationResult {
  const expectedPairs = question.match_pairs_json ?? [];
  if (expectedPairs.length === 0) {
    return {
      isFullyCorrect: true,
      scorePct: 100,
      correctPairsCount: 0,
      totalPairsCount: 0,
      mismatchedPairs: [],
    };
  }

  const connectionMap = new Map<string, string>();
  for (const conn of studentConnections) {
    connectionMap.set(conn.leftId, conn.selectedRightText.trim().toLowerCase());
  }

  let correctPairsCount = 0;
  const mismatchedPairs: MatchNodesEvaluationResult['mismatchedPairs'] = [];

  for (const pair of expectedPairs) {
    const studentRight = connectionMap.get(pair.id) ?? '';
    const expectedRight = pair.rightNodeText.trim().toLowerCase();

    if (studentRight === expectedRight) {
      correctPairsCount += 1;
    } else {
      const rawSelected =
        studentConnections.find((c) => c.leftId === pair.id)?.selectedRightText ??
        '(Unconnected)';
      mismatchedPairs.push({
        pairId: pair.id,
        leftNodeText: pair.leftNodeText,
        selectedRightText: rawSelected,
        expectedRightText: pair.rightNodeText,
        linkedConceptId: pair.linkedConceptId ?? null,
        misconceptionNote:
          pair.misconceptionNote ??
          `"${pair.leftNodeText}" connects to "${pair.rightNodeText}".`,
      });
    }
  }

  const totalPairsCount = expectedPairs.length;
  const isFullyCorrect = correctPairsCount === totalPairsCount;
  const scorePct = Math.round((correctPairsCount / totalPairsCount) * 100);

  return {
    isFullyCorrect,
    scorePct,
    correctPairsCount,
    totalPairsCount,
    mismatchedPairs,
  };
}

/**
 * Stage 1 Prerequisite Gate Helper:
 * Samples `count` (default 5) shuffled questions from a Prerequisite's 50-question pool
 * and enforces a strict 5/5 (100%) pass rule.
 */
export function sampleShuffledPrerequisiteQuestions<
  T extends { id: string; prerequisite_id?: string | null }
>(pool: readonly T[], prerequisiteId: string, count: number = 5): T[] {
  const matching = pool.filter((q) => q.prerequisite_id === prerequisiteId);
  const source = matching.length > 0 ? matching : pool;
  return shuffleItems(source).slice(0, count);
}

export function evaluatePrerequisiteGateAttempt(
  correctCount: number,
  totalRequired: number = 5
): PrerequisiteGateEvaluationResult {
  const passedGate = correctCount >= totalRequired && totalRequired > 0;
  if (passedGate) {
    return {
      passedGate: true,
      correctCount,
      totalRequired,
      actionMessage: `Perfect ${correctCount}/${totalRequired}! Prerequisite verified — unlocking Lesson 1.`,
      mustRereadAndReshuffle: false,
    };
  }

  return {
    passedGate: false,
    correctCount,
    totalRequired,
    actionMessage: `You scored ${correctCount}/${totalRequired}. You need ${totalRequired}/${totalRequired} (100%) to unlock the lesson. Re-read the Prerequisite Carousel carefully, then we will shuffle a fresh set of ${totalRequired} questions!`,
    mustRereadAndReshuffle: true,
  };
}

/**
 * Stage 2/3 Model Question + 2 Clone Selector:
 * Finds the Model Question Archetype (with step-by-step reveal) and picks 2 shuffled
 * sibling Clone Questions (with different numerical values) for immediate practice,
 * leaving the remaining 28+ clones in the vault for Weakness/FSRS revision.
 */
export function selectModelAndCloneQuestions<T extends V2EvaluableQuestion>(
  conceptQuestions: readonly T[],
  modelQuestionId?: string | null,
  immediateCloneCount: number = 2
): {
  modelQuestion: T | null;
  immediateClones: T[];
  remainingRevisionClones: T[];
} {
  const modelQuestion =
    conceptQuestions.find(
      (q) =>
        (modelQuestionId && q.id === modelQuestionId) ||
        q.v2_format === 'model_archetype' ||
        (q.step_by_step_reveal_json && q.step_by_step_reveal_json.length > 0)
    ) ?? null;

  const clonePool = conceptQuestions.filter((q) => {
    if (modelQuestion && q.id === modelQuestion.id) return false;
    if (modelQuestion && q.parent_model_question_id === modelQuestion.id) {
      return true;
    }
    return q.v2_format !== 'model_archetype';
  });

  const shuffledClones = shuffleItems(clonePool);
  return {
    modelQuestion,
    immediateClones: shuffledClones.slice(0, immediateCloneCount),
    remainingRevisionClones: shuffledClones.slice(immediateCloneCount),
  };
}
