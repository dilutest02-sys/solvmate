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

export interface QuestionEvaluationInput {
  id?: string;
  question_type: 'mcq' | 'one_word' | 'long_answer';
  correct_answer: string;
  accepted_variations?: string[];
  options_json?: McqOption[] | unknown;
  explanation?: string;
}

export interface EvaluationResult {
  isCorrect: boolean;
  feedback: string;
  misconceptionNote?: string | null;
  userAnswer: string;
  correctAnswer: string;
  isTypoMatch?: boolean;
}

/**
 * Normalizes text for one-word comparisons:
 * trims whitespace, converts to lowercase, and removes outer punctuation.
 */
export function normalizeAnswer(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '')
    .replace(/\s+/g, ' ');
}

/**
 * Computes Levenshtein distance between two strings.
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
 * Deterministically evaluates an MCQ answer.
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

  // Find the selected option object if available
  const selectedOptionObj = options.find(
    (opt) =>
      opt.id.toLowerCase() === normalizedSelected ||
      opt.text.toLowerCase() === normalizedSelected
  );

  const isCorrect =
    normalizedSelected === normalizedCorrect ||
    (selectedOptionObj ? selectedOptionObj.id.toLowerCase() === normalizedCorrect || selectedOptionObj.text.toLowerCase() === normalizedCorrect : false);

  const misconceptionNote =
    !isCorrect && selectedOptionObj?.misconception_note
      ? selectedOptionObj.misconception_note
      : null;

  return {
    isCorrect,
    feedback: isCorrect
      ? 'Correct! Well reasoned.'
      : misconceptionNote
      ? `Incorrect. ${misconceptionNote}`
      : 'Incorrect answer. Review the explanation below.',
    misconceptionNote,
    userAnswer: selectedOptionObj ? selectedOptionObj.text : selectedOptionIdOrText,
    correctAnswer: question.correct_answer,
    isTypoMatch: false,
  };
}

/**
 * Deterministically evaluates a One-Word answer:
 * 1. Exact normalized match with correct_answer.
 * 2. Exact normalized match with accepted_variations.
 * 3. Bounded Levenshtein distance <= 1 for words >= 6 chars.
 */
export function evaluateOneWordAnswer(
  question: QuestionEvaluationInput,
  studentInput: string
): EvaluationResult {
  const normInput = normalizeAnswer(studentInput);
  const normCorrect = normalizeAnswer(question.correct_answer);

  const variations = (question.accepted_variations || []).map(normalizeAnswer);
  const allAccepted = [normCorrect, ...variations];

  // 1. Direct exact match
  if (allAccepted.includes(normInput)) {
    return {
      isCorrect: true,
      feedback: 'Correct! Accurate terminology.',
      userAnswer: studentInput.trim(),
      correctAnswer: question.correct_answer,
      isTypoMatch: false,
    };
  }

  // 2. Bounded Levenshtein typo check (distance <= 1 only for words >= 6 characters)
  if (normInput.length >= 6) {
    for (const accepted of allAccepted) {
      if (accepted.length >= 6 && levenshteinDistance(normInput, accepted) <= 1) {
        return {
          isCorrect: true,
          feedback: `Accepted with minor typo tolerance ("${studentInput.trim()}" -> "${question.correct_answer}").`,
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
    userAnswer: studentInput.trim(),
    correctAnswer: question.correct_answer,
    isTypoMatch: false,
  };
}
