/**
 * Typed Client AI Evaluator Wrapper (Pure TypeScript).
 * ZERO React Native UI imports — 100% testable in isolation.
 *
 * Invokes the Supabase Edge Function `evaluate-answer` with a 25-second client timeout
 * and provides a deterministic local rubric fallback when running in Quick Demo Mode,
 * offline, or when GEMINI_API_KEY / Supabase is not reachable.
 */

import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { appStorage } from '@/lib/storage';
import { tokenizeWords, wordSimilarity } from './higher-order-matcher';

export interface RubricCriterionInput {
  criterionId?: string;
  conceptId: string | null;
  conceptTag: string;
  criterionText: string;
  maxPoints: number;
}

export interface EvaluateAnswerRequest {
  questionId: string;
  evaluationMode: 'long_answer_rubric' | 'mistake_reasoning_diagnosis';
  promptText: string;
  expectedAnswer: string;
  studentResponseText: string;
  selectedWrongOptionText?: string;
  isClarificationFollowup?: boolean;
  rubricCriteria: RubricCriterionInput[];
}

export interface ConceptBreakdownItem {
  conceptId: string | null;
  conceptTag: string;
  scorePct: number | null;
  status: 'correct' | 'partial' | 'incorrect' | 'insufficient_evidence';
  evidence: string;
}

export interface EvaluateAnswerResponse {
  confidenceState: 'sufficient_evidence' | 'needs_clarification';
  isOverallCorrect: boolean;
  overallScorePct: number | null;
  earliestErrorStep: string | null;
  misconceptionSummary: string;
  briefCorrection: string;
  clarificationQuestion: string | null;
  conceptBreakdown: ConceptBreakdownItem[];
}

export type EvaluateAnswerResult = EvaluateAnswerResponse & {
  usedLocalFallback?: boolean;
  rateLimitReached?: boolean;
};

export const DIAGNOSTIC_EVALUATIONS_STORAGE_KEY = '@solvmate:diagnostic_evaluations';
export const DEFAULT_DAILY_AI_DIAGNOSES_LIMIT = 15;

export interface StoredDiagnosticEvaluation {
  id: string;
  student_id: string;
  question_id: string;
  evaluation_mode: string;
  student_reasoning_text: string;
  earliest_error_step: string | null;
  misconception_summary: string;
  confidence_state: 'sufficient_evidence' | 'needs_clarification';
  clarification_question: string | null;
  concept_breakdown_json: ConceptBreakdownItem[];
  created_at: string;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'than',
  'have', 'been', 'each', 'what', 'which', 'when', 'then', 'will', 'also',
  'must', 'should', 'would', 'could', 'about', 'between', 'using', 'apply',
  'correct', 'states', 'where', 'step', 'first', 'second', 'third', 'calculate',
]);

/**
 * Persists a diagnostic evaluation log locally to @solvmate:diagnostic_evaluations.
 */
async function persistLocalDiagnosticLog(entry: StoredDiagnosticEvaluation): Promise<void> {
  try {
    const raw = await appStorage.getItem(DIAGNOSTIC_EVALUATIONS_STORAGE_KEY);
    const list: StoredDiagnosticEvaluation[] = raw ? JSON.parse(raw) : [];
    list.unshift(entry);
    await appStorage.setItem(
      DIAGNOSTIC_EVALUATIONS_STORAGE_KEY,
      JSON.stringify(list.slice(0, 100))
    );
  } catch (err) {
    console.warn('Failed to persist diagnostic log to local storage:', err);
  }
}

/**
 * Deterministic Local Rubric Fallback for Quick Demo Mode, offline use, or timeouts.
 */
export function runLocalRubricFallback(
  request: EvaluateAnswerRequest,
  studentId: string = 'demo-student'
): EvaluateAnswerResult {
  const studentTokens = tokenizeWords(request.studentResponseText ?? '');
  const wordCount = studentTokens.length;

  // 1. Too brief (< 6 words) and not a clarification followup -> needs_clarification
  if (wordCount < 6 && !request.isClarificationFollowup) {
    const conceptBreakdown: ConceptBreakdownItem[] = (request.rubricCriteria ?? []).map((rc) => ({
      conceptId: rc.conceptId,
      conceptTag: rc.conceptTag,
      scorePct: null,
      status: 'insufficient_evidence',
      evidence: `Student provided insufficient working to evaluate ${rc.conceptTag}.`,
    }));

    return {
      confidenceState: 'needs_clarification',
      isOverallCorrect: false,
      overallScorePct: null,
      earliestErrorStep: null,
      misconceptionSummary:
        'Response is too brief or ambiguous to reliably diagnose specific conceptual errors.',
      briefCorrection:
        'Please write out your full reasoning or equations so we can pinpoint your exact step.',
      clarificationQuestion:
        'Which formula or force relationship did you try to apply in Step 1, and what sign (+ or -) did you assign to each term?',
      conceptBreakdown,
      usedLocalFallback: true,
      rateLimitReached: false,
    };
  }

  // 2. Sufficient words (>= 6) OR isClarificationFollowup === true
  let earliestErrorStep: string | null = null;
  let totalScoreSum = 0;

  const rubricCriteria = request.rubricCriteria ?? [];

  const conceptBreakdown: ConceptBreakdownItem[] = rubricCriteria.map((rc) => {
    // Extract key content words from criterionText and conceptTag
    const criterionTokens = tokenizeWords(`${rc.criterionText} ${rc.conceptTag}`).filter(
      (w) => w.length > 2 && !STOP_WORDS.has(w)
    );
    const uniqueKeywords = Array.from(new Set(criterionTokens));

    let matchedCount = 0;
    const matchedWords: string[] = [];

    for (const kw of uniqueKeywords) {
      const match = studentTokens.some((st) => wordSimilarity(kw, st) >= 0.8);
      if (match) {
        matchedCount++;
        matchedWords.push(kw);
      }
    }

    const matchRatio = uniqueKeywords.length > 0 ? matchedCount / uniqueKeywords.length : 0;

    let scorePct: number;
    let status: 'correct' | 'partial' | 'incorrect' | 'insufficient_evidence';
    let evidence: string;

    if (matchRatio >= 0.5 || matchedCount >= 2) {
      scorePct = 100;
      status = 'correct';
      evidence = `Demonstrated understanding of ${rc.conceptTag} (${matchedWords.slice(0, 3).join(', ')}).`;
    } else if (matchedCount > 0) {
      scorePct = 50;
      status = 'partial';
      evidence = `Partial mention of ${rc.conceptTag} concepts (${matchedWords.join(', ')}).`;
    } else {
      scorePct = 0;
      status = 'incorrect';
      evidence = `Missing key formulation or evidence for ${rc.conceptTag}: '${rc.criterionText}'.`;
    }

    totalScoreSum += scorePct;

    if (status !== 'correct' && !earliestErrorStep) {
      earliestErrorStep = rc.criterionText;
    }

    return {
      conceptId: rc.conceptId,
      conceptTag: rc.conceptTag,
      scorePct,
      status,
      evidence,
    };
  });

  const criterionCount = rubricCriteria.length;
  const overallScorePct =
    criterionCount > 0 ? Math.round(totalScoreSum / criterionCount) : 100;
  const isOverallCorrect = overallScorePct >= 70 && earliestErrorStep === null;

  let misconceptionSummary = 'Student accurately demonstrated all required conceptual steps.';
  let briefCorrection = 'Excellent step-by-step reasoning.';

  if (earliestErrorStep) {
    misconceptionSummary = `Misconception or missed step identified at: "${earliestErrorStep}".${
      request.selectedWrongOptionText
        ? ` Selected incorrect option: "${request.selectedWrongOptionText}".`
        : ''
    }`;
    briefCorrection = `Review "${earliestErrorStep}". Verify against expected solution: ${request.expectedAnswer.slice(
      0,
      160
    )}`;
  }

  const response: EvaluateAnswerResult = {
    confidenceState: 'sufficient_evidence',
    isOverallCorrect,
    overallScorePct,
    earliestErrorStep,
    misconceptionSummary,
    briefCorrection,
    clarificationQuestion: null,
    conceptBreakdown,
    usedLocalFallback: true,
    rateLimitReached: false,
  };

  // Persist diagnostic log to @solvmate:diagnostic_evaluations
  const logEntry: StoredDiagnosticEvaluation = {
    id: `local-diag-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    student_id: studentId,
    question_id: request.questionId,
    evaluation_mode: request.evaluationMode,
    student_reasoning_text: request.studentResponseText,
    earliest_error_step: response.earliestErrorStep,
    misconception_summary: response.misconceptionSummary,
    confidence_state: response.confidenceState,
    clarification_question: response.clarificationQuestion,
    concept_breakdown_json: response.conceptBreakdown,
    created_at: new Date().toISOString(),
  };

  // Safe background save
  void persistLocalDiagnosticLog(logEntry);

  return response;
}

/**
 * Invokes the Supabase Edge Function `evaluate-answer` with a 25s client timeout.
 * Automatically falls back to deterministic local evaluation if Supabase is offline,
 * unconfigured, or if the request times out or errors.
 */
export async function evaluateAnswerWithAI(
  request: EvaluateAnswerRequest
): Promise<EvaluateAnswerResult> {
  let studentId = 'demo-student';
  let hasValidSession = false;

  if (isSupabaseConfigured) {
    try {
      const { data } = await supabase.auth.getSession();
      if (data?.session?.user) {
        hasValidSession = true;
        studentId = data.session.user.id;
      }
    } catch {
      hasValidSession = false;
    }
  }

  // If authenticated Supabase session exists, attempt edge function call
  if (hasValidSession) {
    try {
      const invokePromise = supabase.functions.invoke<EvaluateAnswerResponse>(
        'evaluate-answer',
        { body: request }
      );

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(
          () => reject(new Error('AI evaluator client timeout (25000ms)')),
          25000
        );
      });

      const { data, error } = await Promise.race([invokePromise, timeoutPromise]);

      if (error) {
        const errorMsg = String(error.message || '');
        const isRateLimit =
          errorMsg.includes('429') ||
          errorMsg.includes('limit') ||
          (error as { status?: number }).status === 429;

        const fallback = runLocalRubricFallback(request, studentId);
        return {
          ...fallback,
          rateLimitReached: isRateLimit,
          usedLocalFallback: true,
        };
      }

      if (data) {
        return {
          ...data,
          usedLocalFallback: false,
          rateLimitReached: false,
        };
      }
    } catch (invokeErr: unknown) {
      const errObj = invokeErr as { message?: string; status?: number };
      const isRateLimit =
        errObj?.message?.includes('429') ||
        errObj?.message?.includes('limit') ||
        errObj?.status === 429;

      const fallback = runLocalRubricFallback(request, studentId);
      return {
        ...fallback,
        rateLimitReached: Boolean(isRateLimit),
        usedLocalFallback: true,
      };
    }
  }

  // Deterministic local rubric fallback for Quick Demo Mode / offline / no session
  return runLocalRubricFallback(request, studentId);
}

/**
 * Returns remaining daily AI diagnoses for a given student (default cap: 15/day).
 */
export async function getRemainingDailyAiDiagnoses(
  studentId: string
): Promise<{ usedToday: number; limit: number; remaining: number }> {
  const limit = DEFAULT_DAILY_AI_DIAGNOSES_LIMIT;
  const now = new Date();
  const startOfTodayUTC = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  ).toISOString();

  // Try Supabase first if configured
  if (isSupabaseConfigured) {
    try {
      const { count, error } = await supabase
        .from('diagnostic_evaluations')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', studentId)
        .gte('created_at', startOfTodayUTC);

      if (!error && count !== null) {
        return {
          usedToday: count,
          limit,
          remaining: Math.max(0, limit - count),
        };
      }
    } catch {
      // Fallback to local storage query
    }
  }

  // Local storage fallback
  try {
    const raw = await appStorage.getItem(DIAGNOSTIC_EVALUATIONS_STORAGE_KEY);
    if (!raw) {
      return { usedToday: 0, limit, remaining: limit };
    }
    const list: StoredDiagnosticEvaluation[] = JSON.parse(raw);
    const count = list.filter(
      (item) => item.student_id === studentId && item.created_at >= startOfTodayUTC
    ).length;

    return {
      usedToday: count,
      limit,
      remaining: Math.max(0, limit - count),
    };
  } catch {
    return { usedToday: 0, limit, remaining: limit };
  }
}
