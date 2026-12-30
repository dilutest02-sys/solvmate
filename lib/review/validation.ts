/** Pure client-safe validators for concept tags, Daily Review answers, and rating adjustments. */

import {
  ADJUSTABLE_FSRS_RATINGS,
  DEFAULT_REVIEW_QUEUE_LIMIT,
  MAX_CONCEPT_TAG_SLUG_LENGTH,
  MAX_CONCEPT_TAGS_PER_ITEM,
  MAX_REVIEW_QUEUE_LIMIT,
  type AdjustReviewRatingInput,
  type AdjustableReviewRating,
  type SubmitReviewAnswerInput,
} from './contracts';

export type ReviewValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; message: string };

const CONCEPT_TAG_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const COURSE_FILTER_PATTERN = /^[a-z0-9][a-z0-9_-]{1,62}[a-z0-9]$/;
const MAX_ID_LENGTH = 128;
const MAX_RESPONSE_TIME_MS = 24 * 60 * 60 * 1000; // 24 hours sanity cap

function fail(message: string): { ok: false; message: string } {
  return { ok: false, message };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function trimRequiredId(raw: unknown, label: string): ReviewValidationResult<string> {
  if (typeof raw !== 'string') return fail(`${label} is required.`);
  const trimmed = raw.trim();
  if (!trimmed) return fail(`${label} is required.`);
  if (trimmed.length > MAX_ID_LENGTH) return fail(`${label} must be ${MAX_ID_LENGTH} characters or fewer.`);
  return { ok: true, value: trimmed };
}

/** Normalizes arbitrary human input into a kebab-case concept tag slug. */
export function normalizeConceptTagSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Converts a normalized kebab-case slug into a title-cased display label. */
export function conceptSlugToLabel(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

/**
 * Validates and normalizes an array of concept tag strings into deduplicated kebab-case slugs.
 * - `undefined` or `null` -> `[]`.
 * - Enforces slug pattern, length `1..64`, and max `8` unique tags.
 */
export function validateConceptTags(
  raw: unknown,
  label = 'Concept tags'
): ReviewValidationResult<string[]> {
  if (raw === undefined || raw === null) return { ok: true, value: [] };
  if (!Array.isArray(raw)) return fail(`${label} must be an array of strings.`);

  const result: string[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < raw.length; i += 1) {
    const entry = raw[i];
    if (typeof entry !== 'string') {
      return fail(`${label} item ${i + 1} must be a string.`);
    }
    const slug = normalizeConceptTagSlug(entry);
    if (!slug || slug.length > MAX_CONCEPT_TAG_SLUG_LENGTH || !CONCEPT_TAG_SLUG_PATTERN.test(slug)) {
      return fail(
        `${label} item ${i + 1} must be a valid slug (letters, digits, hyphens; 1–${MAX_CONCEPT_TAG_SLUG_LENGTH} characters).`
      );
    }
    if (seen.has(slug)) continue;
    seen.add(slug);
    result.push(slug);
  }

  if (result.length > MAX_CONCEPT_TAGS_PER_ITEM) {
    return fail(`${label} may contain at most ${MAX_CONCEPT_TAGS_PER_ITEM} unique tags.`);
  }
  return { ok: true, value: result };
}

/**
 * Parses comma- or newline-separated concept tag input into normalized, validated slugs.
 * Throws an `Error` with a user-safe message if any entry is invalid or exceeds the cap.
 */
export function parseConceptTagsInput(raw: string, label = 'Concept tags'): string[] {
  const parts = raw
    .split(/[,\n]+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  if (parts.length === 0) return [];
  const result = validateConceptTags(parts, label);
  if (!result.ok) {
    throw new Error(result.message);
  }
  return result.value;
}

/** Formats normalized concept tag slugs for comma-separated text inputs. */
export function formatConceptTagsInput(tags: readonly string[]): string {
  return tags.join(', ');
}

export function validateReviewQueueCourseFilter(
  raw: unknown
): ReviewValidationResult<string | null> {
  if (raw === undefined || raw === null || raw === '') return { ok: true, value: null };
  if (typeof raw !== 'string') return fail('Course filter must be text.');
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: null };
  if (!COURSE_FILTER_PATTERN.test(trimmed)) {
    return fail('Course filter must be a valid course ID.');
  }
  return { ok: true, value: trimmed };
}

export function clampReviewQueueLimit(raw: unknown): number {
  if (raw === undefined || raw === null || raw === '') return DEFAULT_REVIEW_QUEUE_LIMIT;
  const parsed = typeof raw === 'string' ? Number(raw) : raw;
  if (typeof parsed !== 'number' || !Number.isFinite(parsed)) return DEFAULT_REVIEW_QUEUE_LIMIT;
  return Math.max(1, Math.min(MAX_REVIEW_QUEUE_LIMIT, Math.trunc(parsed)));
}

export function validateSubmitReviewAnswerInput(
  raw: unknown
): ReviewValidationResult<SubmitReviewAnswerInput> {
  if (!isRecord(raw)) return fail('Send a valid JSON object.');

  const questionId = trimRequiredId(raw.questionId, 'Question ID');
  if (!questionId.ok) return questionId;

  const selectedOptionId = trimRequiredId(raw.selectedOptionId, 'Selected option ID');
  if (!selectedOptionId.ok) return selectedOptionId;

  let usedHint: boolean | undefined;
  if (raw.usedHint !== undefined) {
    if (typeof raw.usedHint !== 'boolean') return fail('usedHint must be a boolean.');
    usedHint = raw.usedHint;
  }

  let responseTimeMs: number | undefined;
  if (raw.responseTimeMs !== undefined && raw.responseTimeMs !== null) {
    if (
      typeof raw.responseTimeMs !== 'number' ||
      !Number.isFinite(raw.responseTimeMs) ||
      raw.responseTimeMs < 0 ||
      raw.responseTimeMs > MAX_RESPONSE_TIME_MS
    ) {
      return fail('responseTimeMs must be a non-negative number.');
    }
    responseTimeMs = Math.round(raw.responseTimeMs);
  }

  return {
    ok: true,
    value: {
      questionId: questionId.value,
      selectedOptionId: selectedOptionId.value,
      ...(usedHint !== undefined ? { usedHint } : {}),
      ...(responseTimeMs !== undefined ? { responseTimeMs } : {}),
    },
  };
}

export function validateAdjustReviewRatingInput(
  raw: unknown
): ReviewValidationResult<AdjustReviewRatingInput> {
  if (!isRecord(raw)) return fail('Send a valid JSON object.');

  const attemptId = trimRequiredId(raw.attemptId, 'Attempt ID');
  if (!attemptId.ok) return attemptId;

  if (
    typeof raw.rating !== 'number' ||
    !Number.isInteger(raw.rating) ||
    !ADJUSTABLE_FSRS_RATINGS.includes(raw.rating as AdjustableReviewRating)
  ) {
    return fail('Adjusted rating must be 2 (Hard), 3 (Good), or 4 (Easy).');
  }

  return {
    ok: true,
    value: {
      attemptId: attemptId.value,
      rating: raw.rating as AdjustableReviewRating,
    },
  };
}
