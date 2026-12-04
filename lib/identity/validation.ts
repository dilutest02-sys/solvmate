import {
  MAX_HOBBY_LENGTH,
  MAX_STUDY_STRUGGLE_LENGTH,
  ONBOARDING_HOBBY_COUNT,
  type SchoolLevel,
  type StudentOnboardingInput,
} from './contracts';

export const SCHOOL_LEVELS: readonly SchoolLevel[] = ['grade_10', 'plus_1', 'plus_2'];

export type OnboardingValidationResult =
  | { ok: true; value: StudentOnboardingInput }
  | { ok: false; errors: Record<string, string> };

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isFounderEmail(
  email: string,
  founderEmail: string | null | undefined
): boolean {
  if (!founderEmail) return false;
  return normalizeEmail(email) === normalizeEmail(founderEmail);
}

export function isSchoolLevel(value: unknown): value is SchoolLevel {
  return typeof value === 'string' && (SCHOOL_LEVELS as readonly string[]).includes(value);
}

export function normalizeHobbies(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().replace(/\s+/g, ' '))
    .filter((item) => item.length > 0 && item.length <= MAX_HOBBY_LENGTH)
    .filter((item, index, list) => list.indexOf(item) === index);
}

export function validateStudentOnboarding(value: unknown): OnboardingValidationResult {
  const errors: Record<string, string> = {};
  const record = typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};

  const schoolLevel = record.schoolLevel;
  if (!isSchoolLevel(schoolLevel)) {
    errors.schoolLevel = 'Choose Grade 10, Plus 1 or Plus 2.';
  }

  const hobbies = normalizeHobbies(record.hobbies);
  if (hobbies.length !== ONBOARDING_HOBBY_COUNT) {
    errors.hobbies = `Choose exactly ${ONBOARDING_HOBBY_COUNT} hobbies.`;
  }

  const rawStruggle = typeof record.biggestStudyStruggle === 'string' ? record.biggestStudyStruggle : '';
  const biggestStudyStruggle = rawStruggle.trim().replace(/\s+/g, ' ');
  if (biggestStudyStruggle.length === 0) {
    errors.biggestStudyStruggle = 'Tell the Owner your biggest study struggle.';
  } else if (biggestStudyStruggle.length > MAX_STUDY_STRUGGLE_LENGTH) {
    errors.biggestStudyStruggle = `Keep this under ${MAX_STUDY_STRUGGLE_LENGTH} characters.`;
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      schoolLevel: schoolLevel as SchoolLevel,
      hobbies,
      biggestStudyStruggle,
    },
  };
}
