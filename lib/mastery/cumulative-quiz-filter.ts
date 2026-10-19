/**
 * Strict Cumulative Integration (1..N) Quiz Validator and Filter.
 * Pure TypeScript, zero UI imports.
 *
 * Enforces that after Lesson N (where N >= 2), a Cumulative Quiz strictly:
 * 1. Requires questions to integrate at least 2 distinct concepts from sequence_order <= N.
 * 2. Strictly rejects any question that links to concepts from sequence_order > N.
 */

export interface ChapterConcept {
  id: string;
  sequence_order: number;
  name?: string;
  chapter_id?: string;
  stage_type?: string;
}

export interface QuestionWithConcepts {
  id: string;
  prompt_text?: string;
  concept_ids?: string[];
  concept_tags?: string[];
  question_concepts?: Array<{ concept_id: string }>;
}

export interface CumulativeFilterRejection<T> {
  question: T;
  reason: string;
  linkedConceptIds: string[];
  violatingConceptIds: string[];
}

export interface CumulativeQuizFilterResult<T extends QuestionWithConcepts = QuestionWithConcepts> {
  targetSequenceOrderN: number;
  allowedConceptIds: string[];
  validQuestions: T[];
  rejectedQuestions: CumulativeFilterRejection<T>[];
  isValid: boolean;
}

/**
 * Extracts unique concept IDs from a question supporting either
 * `concept_ids: string[]`, `concept_tags: string[]`, or `question_concepts: Array<{ concept_id: string }>`.
 */
export function extractQuestionConceptIds(question: QuestionWithConcepts): string[] {
  if (Array.isArray(question.concept_ids)) {
    return Array.from(new Set(question.concept_ids.filter(Boolean)));
  }
  if (Array.isArray(question.concept_tags)) {
    return Array.from(new Set(question.concept_tags.filter(Boolean)));
  }
  if (Array.isArray(question.question_concepts)) {
    return Array.from(
      new Set(
        question.question_concepts
          .map((qc) => qc.concept_id)
          .filter((id): id is string => Boolean(id))
      )
    );
  }
  return [];
}

/**
 * Validates and filters candidate questions for a Cumulative Integration Quiz after Lesson N.
 *
 * @param questions Candidate questions to filter
 * @param chapterConcepts All concepts in the current chapter
 * @param targetSequenceOrderN The current lesson sequence order (N >= 2)
 */
export function validateAndFilterCumulativeQuizQuestions<T extends QuestionWithConcepts>(
  questions: T[],
  chapterConcepts: ChapterConcept[],
  targetSequenceOrderN: number
): CumulativeQuizFilterResult<T> {
  // 1. Determine allowed concepts: stage_type === 'concept' (or default) AND sequence_order <= N
  const allowedConcepts = chapterConcepts.filter(
    (c) => (!c.stage_type || c.stage_type === 'concept') && c.sequence_order <= targetSequenceOrderN
  );
  const allowedConceptIds = allowedConcepts.map((c) => c.id);
  const allowedSet = new Set(allowedConceptIds);

  const validQuestions: T[] = [];
  const rejectedQuestions: CumulativeFilterRejection<T>[] = [];

  for (const question of questions) {
    const linkedConceptIds = extractQuestionConceptIds(question);

    // Rule 1: Every linked concept must belong to allowed concepts (sequence_order <= N)
    const violatingConceptIds = linkedConceptIds.filter((id) => !allowedSet.has(id));

    if (violatingConceptIds.length > 0) {
      rejectedQuestions.push({
        question,
        reason: `Question contains concept(s) beyond Lesson ${targetSequenceOrderN} (${violatingConceptIds.join(
          ', '
        )}).`,
        linkedConceptIds,
        violatingConceptIds,
      });
      continue;
    }

    // Rule 2: For N >= 2, the question must integrate at least 2 distinct concepts from 1..N
    const validConceptsInQuestion = linkedConceptIds.filter((id) => allowedSet.has(id));

    if (targetSequenceOrderN >= 2 && validConceptsInQuestion.length < 2) {
      rejectedQuestions.push({
        question,
        reason: `Cumulative Integration Quiz for Lesson ${targetSequenceOrderN} requires >= 2 integrated concepts from Lessons 1..${targetSequenceOrderN} (found ${validConceptsInQuestion.length}).`,
        linkedConceptIds,
        violatingConceptIds: [],
      });
      continue;
    }

    // Pass
    validQuestions.push(question);
  }

  return {
    targetSequenceOrderN,
    allowedConceptIds,
    validQuestions,
    rejectedQuestions,
    isValid: rejectedQuestions.length === 0 && validQuestions.length > 0,
  };
}
