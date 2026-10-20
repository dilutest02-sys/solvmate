/**
 * Prerequisite MCQ Verification Engine.
 * Pure TypeScript — ZERO React Native UI imports.
 *
 * Verifies that students who check "I know this" for a prerequisite
 * actually understand the foundational concept via a short deterministic MCQ.
 *
 * Anti-Gaming Guard:
 * - If a student FAILS the verification MCQ, the prerequisite is automatically
 *   unchecked (is_known = false, mcq_verified = false) and routed to the
 *   "Learn Unknowns" remediation section before they can proceed.
 */

export interface PrerequisiteMcqOption {
  id: string;
  text: string;
  is_correct: boolean;
}

export interface PrerequisiteMcqQuestion {
  prerequisiteId: string;
  prerequisiteTitle: string;
  question: string;
  options: PrerequisiteMcqOption[];
  explanation?: string;
}

export interface PrerequisiteVerificationResult {
  prerequisiteId: string;
  passed: boolean;
  selectedOptionId: string;
  correctOptionId: string;
  explanation?: string;
}

export interface VerificationProcessSummary {
  passed: PrerequisiteVerificationResult[];
  failed: PrerequisiteVerificationResult[];
  passRate: number; // 0..100
}

export interface VerificationOutcome {
  uncheckedIds: string[];
  verifiedIds: string[];
}

export interface PrerequisiteLike {
  id: string;
  title: string;
  quick_check_question?: string | null;
  mcq_options?: unknown;
  mcq_explanation?: string | null;
}

/**
 * Safely parses options from Json / Array / String
 */
function parseMcqOptions(raw: unknown): PrerequisiteMcqOption[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.filter(
      (opt): opt is PrerequisiteMcqOption =>
        typeof opt === 'object' &&
        opt !== null &&
        typeof opt.id === 'string' &&
        typeof opt.text === 'string' &&
        typeof opt.is_correct === 'boolean'
    );
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return parseMcqOptions(parsed);
    } catch {
      return [];
    }
  }
  return [];
}

/**
 * Builds a verification quiz strictly for the prerequisites the student claims to know (checkedIds),
 * provided the prerequisite has author-provided MCQ options.
 * Prerequisites without MCQ options are treated as verified by default (backward compatible).
 */
export function buildVerificationQuiz<T extends PrerequisiteLike>(
  prerequisites: T[],
  checkedIds: string[]
): PrerequisiteMcqQuestion[] {
  if (!prerequisites || prerequisites.length === 0 || !checkedIds || checkedIds.length === 0) {
    return [];
  }

  const checkedSet = new Set(checkedIds);
  const quiz: PrerequisiteMcqQuestion[] = [];

  for (const item of prerequisites) {
    if (!checkedSet.has(item.id)) {
      continue;
    }

    const options = parseMcqOptions(item.mcq_options);
    if (options.length === 0) {
      // No MCQ verification authored for this prerequisite; verified by default
      continue;
    }

    const questionPrompt =
      item.quick_check_question && item.quick_check_question.trim().length > 0
        ? item.quick_check_question.trim()
        : `Which of the following is correct regarding ${item.title}?`;

    quiz.push({
      prerequisiteId: item.id,
      prerequisiteTitle: item.title,
      question: questionPrompt,
      options,
      explanation: item.mcq_explanation || undefined,
    });
  }

  return quiz;
}

/**
 * Evaluates a student's answer on a prerequisite verification MCQ.
 */
export function evaluatePrerequisiteMcq(
  question: PrerequisiteMcqQuestion,
  selectedOptionId: string
): PrerequisiteVerificationResult {
  const correctOption = question.options.find((opt) => opt.is_correct);
  const correctOptionId = correctOption ? correctOption.id : '';
  const passed = Boolean(correctOptionId && selectedOptionId === correctOptionId);

  return {
    prerequisiteId: question.prerequisiteId,
    passed,
    selectedOptionId,
    correctOptionId,
    explanation: question.explanation,
  };
}

/**
 * Aggregates all verification results, computing pass/fail lists and passRate (0..100).
 */
export function processVerificationResults(
  results: PrerequisiteVerificationResult[]
): VerificationProcessSummary {
  if (!results || results.length === 0) {
    return {
      passed: [],
      failed: [],
      passRate: 100,
    };
  }

  const passed = results.filter((r) => r.passed);
  const failed = results.filter((r) => !r.passed);
  const passRate = Math.round((passed.length / results.length) * 100);

  return {
    passed,
    failed,
    passRate,
  };
}

/**
 * Applies the Auto-Uncheck on Failure rule:
 * - Failed prerequisites are returned in `uncheckedIds` to set is_known = false, mcq_verified = false.
 * - Passed prerequisites are returned in `verifiedIds` to set mcq_verified = true.
 */
export function applyVerificationOutcome(
  results: PrerequisiteVerificationResult[]
): VerificationOutcome {
  if (!results || results.length === 0) {
    return {
      uncheckedIds: [],
      verifiedIds: [],
    };
  }

  const uncheckedIds: string[] = [];
  const verifiedIds: string[] = [];

  for (const r of results) {
    if (r.passed) {
      verifiedIds.push(r.prerequisiteId);
    } else {
      uncheckedIds.push(r.prerequisiteId);
    }
  }

  return {
    uncheckedIds: Array.from(new Set(uncheckedIds)),
    verifiedIds: Array.from(new Set(verifiedIds)),
  };
}
