/**
 * Pure TypeScript deterministic evaluator for MCQs and One-Word questions.
 * ZERO React Native UI imports — completely isolated and testable.
 */

export interface McqOption {
  id: string;
  text: string;
  linked_concept_id?: string;
  misconception_note?: string;
}

export type McqOptionItem = McqOption;

export interface DiagnosticFollowupOption {
  text: string;
  target_concept_id?: string;
  is_correct: boolean;
}

export interface DiagnosticFollowup {
  prompt: string;
  options: DiagnosticFollowupOption[];
}

export interface QuestionEvaluationInput {
  id?: string;
  question_type: 'mcq' | 'one_word' | 'long_answer';
  correct_answer: string;
  accepted_variations?: string[];
  options_json?: McqOption[] | unknown;
  explanation?: string;
  diagnostic_followup_json?: DiagnosticFollowup | unknown;
}

export interface EvaluationResult {
  isCorrect: boolean;
  feedback: string;
  misconceptionNote?: string | null;
  linkedMisconceptionConceptId?: string | null;
  requiresDiagnosticFollowup: boolean;
  matchType: 'exact' | 'fuzzy_typo' | 'mismatch';
  userAnswer: string;
  correctAnswer: string;
  isTypoMatch: boolean;
}

/**
 * Normalizes text for one-word comparisons:
 * trims whitespace, converts to lowercase, collapses spaces,
 * and removes leading/trailing punctuation.
 */
export function normalizeAnswer(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '');
}

/**
 * Computes Levenshtein edit distance between two strings.
 */
export function levenshteinDistance(a: string, b: string): number {
  const an = a.length;
  const bn = b.length;
  if (an === 0) return bn;
  if (bn === 0) return an;

  const matrix: number[][] = [];
  for (let i = 0; i <= bn; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= an; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= bn; i++) {
    for (let j = 1; j <= an; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[bn][an];
}

/**
 * Checks if a string is purely numeric or a short formula where 1 char changes meaning.
 */
function isNumericOrFormula(text: string): boolean {
  // Purely digits or decimals
  if (/^[\d.\-+*/^=]+$/.test(text)) {
    return true;
  }
  return false;
}

/**
 * Deterministically evaluates an MCQ answer:
 * 1. Matches normalized selected option against correct_answer.
 * 2. If correct, returns clean success state without AI or diagnostics.
 * 3. If incorrect:
 *    - Extracts chosen distractor's linked_concept_id and misconception_note.
 *    - If distractor lacks misconception data, checks for diagnostic_followup_json.
 */
export function evaluateMcqAnswer(
  question: QuestionEvaluationInput,
  selectedOptionIdOrText: string
): EvaluationResult {
  const normalizedSelected = selectedOptionIdOrText.trim().toLowerCase();
  const normalizedCorrect = question.correct_answer.trim().toLowerCase();

  let options: McqOption[] = [];
  if (Array.isArray(question.options_json)) {
    options = question.options_json as McqOption[];
  }

  // Find the selected option object
  const selectedOptionObj = options.find(
    (opt) =>
      opt.id.toLowerCase() === normalizedSelected ||
      opt.text.toLowerCase() === normalizedSelected
  );

  const isCorrect =
    normalizedSelected === normalizedCorrect ||
    (selectedOptionObj
      ? selectedOptionObj.id.toLowerCase() === normalizedCorrect ||
        selectedOptionObj.text.toLowerCase() === normalizedCorrect
      : false);

  if (isCorrect) {
    return {
      isCorrect: true,
      feedback: 'Correct! Well reasoned.',
      misconceptionNote: null,
      linkedMisconceptionConceptId: null,
      requiresDiagnosticFollowup: false,
      matchType: 'exact',
      userAnswer: selectedOptionObj ? selectedOptionObj.text : selectedOptionIdOrText,
      correctAnswer: question.correct_answer,
      isTypoMatch: false,
    };
  }

  // Handle incorrect choice
  const misconceptionNote = selectedOptionObj?.misconception_note || null;
  const linkedMisconceptionConceptId = selectedOptionObj?.linked_concept_id || null;
  const hasDistractorFeedback = Boolean(misconceptionNote || linkedMisconceptionConceptId);

  // If no specific distractor data exists, check if diagnostic follow-up is available
  const hasDiagnosticFollowup = Boolean(
    question.diagnostic_followup_json &&
      typeof question.diagnostic_followup_json === 'object' &&
      'prompt' in question.diagnostic_followup_json
  );

  const requiresDiagnosticFollowup = !hasDistractorFeedback && hasDiagnosticFollowup;

  return {
    isCorrect: false,
    feedback: misconceptionNote
      ? `Incorrect. ${misconceptionNote}`
      : 'Incorrect answer. Review the explanation below.',
    misconceptionNote,
    linkedMisconceptionConceptId,
    requiresDiagnosticFollowup,
    matchType: 'mismatch',
    userAnswer: selectedOptionObj ? selectedOptionObj.text : selectedOptionIdOrText,
    correctAnswer: question.correct_answer,
    isTypoMatch: false,
  };
}

/**
 * Deterministically evaluates a One-Word answer:
 * 1. Exact normalized match with correct_answer.
 * 2. Exact normalized match with accepted_variations.
 * 3. Bounded Levenshtein typo check (distance <= 1 only for words >= 6 characters,
 *    excluding numeric and formula answers).
 */
export function evaluateOneWordAnswer(
  question: QuestionEvaluationInput,
  studentInput: string
): EvaluationResult {
  const normInput = normalizeAnswer(studentInput);
  const normCorrect = normalizeAnswer(question.correct_answer);

  const variations = (question.accepted_variations || []).map(normalizeAnswer);
  const allAccepted = [normCorrect, ...variations];

  // 1. Exact match (correct_answer or accepted_variations)
  if (allAccepted.includes(normInput)) {
    return {
      isCorrect: true,
      feedback: 'Correct! Accurate terminology.',
      misconceptionNote: null,
      linkedMisconceptionConceptId: null,
      requiresDiagnosticFollowup: false,
      matchType: 'exact',
      userAnswer: studentInput.trim(),
      correctAnswer: question.correct_answer,
      isTypoMatch: false,
    };
  }

  // 2. Bounded Levenshtein typo check:
  // Allowed only when both the input and target have length >= 6 and neither is purely numeric
  if (normInput.length >= 6 && !isNumericOrFormula(normInput)) {
    for (const accepted of allAccepted) {
      if (
        accepted.length >= 6 &&
        !isNumericOrFormula(accepted) &&
        levenshteinDistance(normInput, accepted) <= 1
      ) {
        return {
          isCorrect: true,
          feedback: `Accepted with minor typo tolerance ("${studentInput.trim()}" -> "${question.correct_answer}").`,
          misconceptionNote: null,
          linkedMisconceptionConceptId: null,
          requiresDiagnosticFollowup: false,
          matchType: 'fuzzy_typo',
          userAnswer: studentInput.trim(),
          correctAnswer: question.correct_answer,
          isTypoMatch: true,
        };
      }
    }
  }

  return {
    isCorrect: false,
    feedback: `Incorrect. The expected answer was "${question.correct_answer}".`,
    misconceptionNote: null,
    linkedMisconceptionConceptId: null,
    requiresDiagnosticFollowup: false,
    matchType: 'mismatch',
    userAnswer: studentInput.trim(),
    correctAnswer: question.correct_answer,
    isTypoMatch: false,
  };
}
