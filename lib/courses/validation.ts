import {
  COURSE_ACCENT_COLORS,
  COURSE_LESSON_KINDS,
  MAX_HTML_CONTENT_BYTES,
  type CourseAccentColor,
  type CourseLessonKind,
  type CourseQuestionOption,
  type CreateOwnerCourseInput,
  type OwnerQuestionInput,
  type SetCourseAssignmentInput,
  type SubmitLessonCheckInput,
  type UpdateOwnerCourseInput,
  type UpsertOwnerLessonInput,
  type UpsertOwnerModuleInput,
} from './contracts';
import { validateConceptTags } from '../review/validation';

export { conceptSlugToLabel, normalizeConceptTagSlug, validateConceptTags } from '../review/validation';

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; message: string };

const SLUG_PATTERN = /^[a-z0-9][a-z0-9_-]{1,62}[a-z0-9]$/;
const MAX_TITLE_LENGTH = 160;
const MAX_SUBTITLE_LENGTH = 240;
const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_NOTES_LENGTH = 100_000;
const MAX_URL_LENGTH = 2048;
const MAX_ID_LENGTH = 128;
const MAX_OPTION_LABEL_LENGTH = 300;
const MAX_PROMPT_LENGTH = 1500;
const MAX_HINT_LENGTH = 600;
const MAX_EXPLANATION_LENGTH = 1500;

function fail(message: string): { ok: false; message: string } {
  return { ok: false, message };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function trimOptionalString(
  raw: unknown,
  label: string,
  maxLength: number
): ValidationResult<string | null | undefined> {
  if (raw === undefined) return { ok: true, value: undefined };
  if (raw === null) return { ok: true, value: null };
  if (typeof raw !== 'string') return fail(`${label} must be text.`);
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: null };
  if (trimmed.length > maxLength) return fail(`${label} must be ${maxLength} characters or fewer.`);
  return { ok: true, value: trimmed };
}

function trimRequiredString(
  raw: unknown,
  label: string,
  maxLength: number
): ValidationResult<string> {
  if (typeof raw !== 'string') return fail(`${label} is required.`);
  const trimmed = raw.trim();
  if (!trimmed) return fail(`${label} is required.`);
  if (trimmed.length > maxLength) return fail(`${label} must be ${maxLength} characters or fewer.`);
  return { ok: true, value: trimmed };
}

export function validateCourseId(raw: unknown): ValidationResult<string> {
  if (typeof raw !== 'string') return fail('Course ID is required.');
  const trimmed = raw.trim();
  if (!SLUG_PATTERN.test(trimmed)) {
    return fail('Course ID must be 3–64 lowercase letters, digits, hyphens, or underscores.');
  }
  return { ok: true, value: trimmed };
}

export function validateAccentColor(raw: unknown): ValidationResult<CourseAccentColor> {
  if (typeof raw !== 'string' || !COURSE_ACCENT_COLORS.includes(raw as CourseAccentColor)) {
    return fail(`Accent color must be one of: ${COURSE_ACCENT_COLORS.join(', ')}.`);
  }
  return { ok: true, value: raw as CourseAccentColor };
}

export function validateLessonKind(raw: unknown): ValidationResult<CourseLessonKind> {
  if (typeof raw !== 'string' || !COURSE_LESSON_KINDS.includes(raw as CourseLessonKind)) {
    return fail(`Lesson kind must be one of: ${COURSE_LESSON_KINDS.join(', ')}.`);
  }
  return { ok: true, value: raw as CourseLessonKind };
}

/** Strict HTTPS-only URL validator; rejects javascript:, data:, http:, and malformed URLs. */
export function validateHttpsUrl(
  raw: unknown,
  label: string
): ValidationResult<string | null | undefined> {
  if (raw === undefined) return { ok: true, value: undefined };
  if (raw === null) return { ok: true, value: null };
  if (typeof raw !== 'string') return fail(`${label} must be a valid HTTPS URL.`);
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: null };
  if (trimmed.length > MAX_URL_LENGTH) return fail(`${label} is too long.`);
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return fail(`${label} must be a valid HTTPS URL.`);
  }
  if (parsed.protocol !== 'https:' || !parsed.hostname) {
    return fail(`${label} must start with https://.`);
  }
  return { ok: true, value: trimmed };
}

export function validateSortOrder(raw: unknown): ValidationResult<number> {
  if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < 0 || raw > 100_000) {
    return fail('Sort order must be a non-negative integer.');
  }
  return { ok: true, value: raw };
}

export function validateEstimatedMinutes(raw: unknown): ValidationResult<number> {
  if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < 1 || raw > 120) {
    return fail('Estimated minutes must be an integer between 1 and 120.');
  }
  return { ok: true, value: raw };
}

export function validateHtmlContent(raw: unknown): ValidationResult<string | null | undefined> {
  if (raw === undefined) return { ok: true, value: undefined };
  if (raw === null) return { ok: true, value: null };
  if (typeof raw !== 'string') return fail('HTML content must be text.');
  if (!raw.trim()) return { ok: true, value: null };
  if (raw.length > MAX_HTML_CONTENT_BYTES) {
    return fail('HTML content must be 512 KB or smaller.');
  }
  return { ok: true, value: raw };
}

export function validateQuestionInput(raw: unknown, index: number): ValidationResult<OwnerQuestionInput> {
  if (!isRecord(raw)) return fail(`Question ${index + 1} must be an object.`);

  const prompt = trimRequiredString(raw.prompt, `Question ${index + 1} prompt`, MAX_PROMPT_LENGTH);
  if (!prompt.ok) return prompt;

  if (!Array.isArray(raw.options) || raw.options.length < 2 || raw.options.length > 6) {
    return fail(`Question ${index + 1} must have between 2 and 6 options.`);
  }

  const options: CourseQuestionOption[] = [];
  const seenIds = new Set<string>();
  for (let i = 0; i < raw.options.length; i += 1) {
    const item = raw.options[i];
    if (!isRecord(item)) return fail(`Question ${index + 1} option ${i + 1} must be an object.`);
    const id = trimRequiredString(item.id, `Question ${index + 1} option ${i + 1} ID`, MAX_ID_LENGTH);
    if (!id.ok) return id;
    if (seenIds.has(id.value)) {
      return fail(`Question ${index + 1} has duplicate option ID "${id.value}".`);
    }
    seenIds.add(id.value);
    const label = trimRequiredString(
      item.label,
      `Question ${index + 1} option ${i + 1} label`,
      MAX_OPTION_LABEL_LENGTH
    );
    if (!label.ok) return label;
    options.push({ id: id.value, label: label.value });
  }

  const correctOptionId = trimRequiredString(
    raw.correctOptionId,
    `Question ${index + 1} correct option`,
    MAX_ID_LENGTH
  );
  if (!correctOptionId.ok) return correctOptionId;
  if (!seenIds.has(correctOptionId.value)) {
    return fail(`Question ${index + 1} correct option must match one of its option IDs.`);
  }

  let id: string | undefined;
  if (raw.id !== undefined && raw.id !== null) {
    const parsedId = trimRequiredString(raw.id, `Question ${index + 1} ID`, MAX_ID_LENGTH);
    if (!parsedId.ok) return parsedId;
    id = parsedId.value;
  }

  let sortOrder: number | undefined;
  if (raw.sortOrder !== undefined) {
    const parsedSort = validateSortOrder(raw.sortOrder);
    if (!parsedSort.ok) return parsedSort;
    sortOrder = parsedSort.value;
  }

  const hint = trimOptionalString(raw.hint, `Question ${index + 1} hint`, MAX_HINT_LENGTH);
  if (!hint.ok) return hint;

  const explanation = trimOptionalString(
    raw.explanation,
    `Question ${index + 1} explanation`,
    MAX_EXPLANATION_LENGTH
  );
  if (!explanation.ok) return explanation;

  let conceptTags: string[] | undefined;
  if (raw.conceptTags !== undefined) {
    const parsedTags = validateConceptTags(raw.conceptTags, `Question ${index + 1} concept tags`);
    if (!parsedTags.ok) return parsedTags;
    conceptTags = parsedTags.value;
  }

  return {
    ok: true,
    value: {
      ...(id ? { id } : {}),
      sortOrder: sortOrder ?? index,
      prompt: prompt.value,
      options,
      correctOptionId: correctOptionId.value,
      hint: hint.value ?? null,
      explanation: explanation.value ?? null,
      ...(conceptTags !== undefined ? { conceptTags } : {}),
    },
  };
}

export function validateCreateCourseInput(raw: unknown): ValidationResult<CreateOwnerCourseInput> {
  if (!isRecord(raw)) return fail('Send a valid JSON object.');
  const title = trimRequiredString(raw.title, 'Course title', MAX_TITLE_LENGTH);
  if (!title.ok) return title;

  let id: string | undefined;
  if (raw.id !== undefined && raw.id !== null && String(raw.id).trim() !== '') {
    const parsedId = validateCourseId(raw.id);
    if (!parsedId.ok) return parsedId;
    id = parsedId.value;
  }

  const subtitle = trimOptionalString(raw.subtitle, 'Course subtitle', MAX_SUBTITLE_LENGTH);
  if (!subtitle.ok) return subtitle;
  const description = trimOptionalString(raw.description, 'Course description', MAX_DESCRIPTION_LENGTH);
  if (!description.ok) return description;

  let accentColor: CourseAccentColor = 'primary';
  if (raw.accentColor !== undefined) {
    const parsedColor = validateAccentColor(raw.accentColor);
    if (!parsedColor.ok) return parsedColor;
    accentColor = parsedColor.value;
  }

  let sortOrder = 0;
  if (raw.sortOrder !== undefined) {
    const parsedSort = validateSortOrder(raw.sortOrder);
    if (!parsedSort.ok) return parsedSort;
    sortOrder = parsedSort.value;
  }

  return {
    ok: true,
    value: {
      ...(id ? { id } : {}),
      title: title.value,
      subtitle: subtitle.value ?? null,
      description: description.value ?? null,
      accentColor,
      sortOrder,
    },
  };
}

export function validateUpdateCourseInput(raw: unknown): ValidationResult<UpdateOwnerCourseInput> {
  if (!isRecord(raw)) return fail('Send a valid JSON object.');
  const output: UpdateOwnerCourseInput = {};

  if (raw.title !== undefined) {
    const title = trimRequiredString(raw.title, 'Course title', MAX_TITLE_LENGTH);
    if (!title.ok) return title;
    output.title = title.value;
  }
  if (raw.subtitle !== undefined) {
    const subtitle = trimOptionalString(raw.subtitle, 'Course subtitle', MAX_SUBTITLE_LENGTH);
    if (!subtitle.ok) return subtitle;
    output.subtitle = subtitle.value;
  }
  if (raw.description !== undefined) {
    const description = trimOptionalString(raw.description, 'Course description', MAX_DESCRIPTION_LENGTH);
    if (!description.ok) return description;
    output.description = description.value;
  }
  if (raw.accentColor !== undefined) {
    const color = validateAccentColor(raw.accentColor);
    if (!color.ok) return color;
    output.accentColor = color.value;
  }
  if (raw.sortOrder !== undefined) {
    const sortOrder = validateSortOrder(raw.sortOrder);
    if (!sortOrder.ok) return sortOrder;
    output.sortOrder = sortOrder.value;
  }
  if (raw.published !== undefined) {
    if (typeof raw.published !== 'boolean') return fail('Published flag must be a boolean.');
    output.published = raw.published;
  }
  if (raw.archived !== undefined) {
    if (typeof raw.archived !== 'boolean') return fail('Archived flag must be a boolean.');
    output.archived = raw.archived;
  }
  if (Object.keys(output).length === 0) return fail('Provide at least one field to update.');
  return { ok: true, value: output };
}

export function validateUpsertModuleInput(raw: unknown): ValidationResult<UpsertOwnerModuleInput> {
  if (!isRecord(raw)) return fail('Send a valid JSON object.');
  let id: string | undefined;
  if (raw.id !== undefined && raw.id !== null) {
    const parsedId = trimRequiredString(raw.id, 'Module ID', MAX_ID_LENGTH);
    if (!parsedId.ok) return parsedId;
    id = parsedId.value;
  }
  const title = trimRequiredString(raw.title, 'Module title', MAX_TITLE_LENGTH);
  if (!title.ok) return title;
  const description = trimOptionalString(raw.description, 'Module description', MAX_DESCRIPTION_LENGTH);
  if (!description.ok) return description;
  let sortOrder = 0;
  if (raw.sortOrder !== undefined) {
    const parsedSort = validateSortOrder(raw.sortOrder);
    if (!parsedSort.ok) return parsedSort;
    sortOrder = parsedSort.value;
  }
  return {
    ok: true,
    value: {
      ...(id ? { id } : {}),
      title: title.value,
      description: description.value ?? null,
      sortOrder,
    },
  };
}

export function validateUpsertLessonInput(raw: unknown): ValidationResult<UpsertOwnerLessonInput> {
  if (!isRecord(raw)) return fail('Send a valid JSON object.');
  let id: string | undefined;
  if (raw.id !== undefined && raw.id !== null) {
    const parsedId = trimRequiredString(raw.id, 'Lesson ID', MAX_ID_LENGTH);
    if (!parsedId.ok) return parsedId;
    id = parsedId.value;
  }
  const moduleId = trimRequiredString(raw.moduleId, 'Module ID', MAX_ID_LENGTH);
  if (!moduleId.ok) return moduleId;
  const title = trimRequiredString(raw.title, 'Lesson title', MAX_TITLE_LENGTH);
  if (!title.ok) return title;
  const summary = trimOptionalString(raw.summary, 'Lesson summary', MAX_DESCRIPTION_LENGTH);
  if (!summary.ok) return summary;

  let lessonKind: CourseLessonKind = 'mixed';
  if (raw.lessonKind !== undefined) {
    const parsedKind = validateLessonKind(raw.lessonKind);
    if (!parsedKind.ok) return parsedKind;
    lessonKind = parsedKind.value;
  }

  let estimatedMinutes = 5;
  if (raw.estimatedMinutes !== undefined) {
    const parsedMinutes = validateEstimatedMinutes(raw.estimatedMinutes);
    if (!parsedMinutes.ok) return parsedMinutes;
    estimatedMinutes = parsedMinutes.value;
  }

  let sortOrder = 0;
  if (raw.sortOrder !== undefined) {
    const parsedSort = validateSortOrder(raw.sortOrder);
    if (!parsedSort.ok) return parsedSort;
    sortOrder = parsedSort.value;
  }

  const videoUrl = validateHttpsUrl(raw.videoUrl, 'Video URL');
  if (!videoUrl.ok) return videoUrl;
  const infographicUrl = validateHttpsUrl(raw.infographicUrl, 'Infographic URL');
  if (!infographicUrl.ok) return infographicUrl;
  const htmlAssetUrl = validateHttpsUrl(raw.htmlAssetUrl, 'HTML asset URL');
  if (!htmlAssetUrl.ok) return htmlAssetUrl;
  const htmlContent = validateHtmlContent(raw.htmlContent);
  if (!htmlContent.ok) return htmlContent;
  const markdownNotes = trimOptionalString(raw.markdownNotes, 'Lesson notes', MAX_NOTES_LENGTH);
  if (!markdownNotes.ok) return markdownNotes;

  let requiresQuizPass = false;
  if (raw.requiresQuizPass !== undefined) {
    if (typeof raw.requiresQuizPass !== 'boolean') {
      return fail('requiresQuizPass must be a boolean.');
    }
    requiresQuizPass = raw.requiresQuizPass;
  }

  let published: boolean | undefined;
  if (raw.published !== undefined) {
    if (typeof raw.published !== 'boolean') return fail('published must be a boolean.');
    published = raw.published;
  }

  let conceptTags: string[] | undefined;
  if (raw.conceptTags !== undefined) {
    const parsedTags = validateConceptTags(raw.conceptTags, 'Lesson concept tags');
    if (!parsedTags.ok) return parsedTags;
    conceptTags = parsedTags.value;
  }

  let questions: OwnerQuestionInput[] | undefined;
  if (raw.questions !== undefined) {
    if (!Array.isArray(raw.questions) || raw.questions.length > 50) {
      return fail('Questions must be an array of up to 50 items.');
    }
    questions = [];
    for (let i = 0; i < raw.questions.length; i += 1) {
      const parsedQuestion = validateQuestionInput(raw.questions[i], i);
      if (!parsedQuestion.ok) return parsedQuestion;
      questions.push(parsedQuestion.value);
    }
  }

  return {
    ok: true,
    value: {
      ...(id ? { id } : {}),
      moduleId: moduleId.value,
      title: title.value,
      summary: summary.value ?? null,
      lessonKind,
      estimatedMinutes,
      sortOrder,
      videoUrl: videoUrl.value ?? null,
      infographicUrl: infographicUrl.value ?? null,
      htmlContent: htmlContent.value ?? null,
      htmlAssetUrl: htmlAssetUrl.value ?? null,
      markdownNotes: markdownNotes.value ?? null,
      requiresQuizPass,
      ...(conceptTags !== undefined ? { conceptTags } : {}),
      ...(published !== undefined ? { published } : {}),
      ...(questions !== undefined ? { questions } : {}),
    },
  };
}

export function validateSetAssignmentInput(raw: unknown): ValidationResult<SetCourseAssignmentInput> {
  if (!isRecord(raw)) return fail('Send a valid JSON object.');
  const studentId = trimRequiredString(raw.studentId, 'Student ID', MAX_ID_LENGTH);
  if (!studentId.ok) return studentId;
  if (typeof raw.assigned !== 'boolean') return fail('assigned must be a boolean.');
  return { ok: true, value: { studentId: studentId.value, assigned: raw.assigned } };
}

export function validateSubmitLessonCheckInput(
  raw: unknown
): ValidationResult<SubmitLessonCheckInput> {
  if (!isRecord(raw)) return fail('Send a valid JSON object.');
  if (raw.kind === 'quiz_submit') {
    if (!Array.isArray(raw.answers) || raw.answers.length > 50) {
      return fail('Provide a valid list of quiz answers.');
    }
    const answers: { questionId: string; selectedOptionId: string }[] = [];
    const seen = new Set<string>();
    for (const item of raw.answers) {
      if (!isRecord(item)) return fail('Each quiz answer must be an object.');
      const questionId = trimRequiredString(item.questionId, 'Question ID', MAX_ID_LENGTH);
      if (!questionId.ok) return questionId;
      if (seen.has(questionId.value)) continue;
      seen.add(questionId.value);
      const selectedOptionId = trimRequiredString(
        item.selectedOptionId,
        'Selected option ID',
        MAX_ID_LENGTH
      );
      if (!selectedOptionId.ok) return selectedOptionId;
      answers.push({ questionId: questionId.value, selectedOptionId: selectedOptionId.value });
    }
    return { ok: true, value: { kind: 'quiz_submit', answers } };
  }

  if (raw.kind === 'complete') {
    if (raw.source !== 'manual' && raw.source !== 'html_bridge') {
      return fail('Completion source must be manual or html_bridge.');
    }
    let scorePct: number | undefined;
    if (raw.scorePct !== undefined) {
      if (typeof raw.scorePct !== 'number' || !Number.isFinite(raw.scorePct) || raw.scorePct < 0 || raw.scorePct > 100) {
        return fail('Score percentage must be a number between 0 and 100.');
      }
      scorePct = Math.round(raw.scorePct);
    }
    return {
      ok: true,
      value: {
        kind: 'complete',
        source: raw.source,
        ...(scorePct !== undefined ? { scorePct } : {}),
      },
    };
  }

  return fail('Action kind must be quiz_submit or complete.');
}
