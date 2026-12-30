/** Client-safe DTOs and input contracts for Daily Review & Concept Mastery. Zero server imports. */

import type { CourseAccentColor, CourseQuestionOption } from '@/lib/courses/contracts';
import type { MasteryStatus } from '@/types/database';

export const FSRS_RATING_VALUES = [1, 2, 3, 4] as const;
export type ReviewRating = (typeof FSRS_RATING_VALUES)[number];

export const ADJUSTABLE_FSRS_RATINGS = [2, 3, 4] as const;
export type AdjustableReviewRating = (typeof ADJUSTABLE_FSRS_RATINGS)[number];

export const REVIEW_CARD_STATES = ['new_card', 'learning', 'review', 'relearning'] as const;
export type ReviewCardState = (typeof REVIEW_CARD_STATES)[number];

export const MAX_CONCEPT_TAGS_PER_ITEM = 8;
export const MAX_CONCEPT_TAG_SLUG_LENGTH = 64;
export const DEFAULT_REVIEW_QUEUE_LIMIT = 20;
export const MAX_REVIEW_QUEUE_LIMIT = 50;
export const RATING_ADJUST_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export interface ReviewCourseSummary {
  courseId: string;
  courseTitle: string;
  accentColor: CourseAccentColor;
  dueCount: number;
  totalCards: number;
}

/** Public due-card DTO — strictly omits `correctOptionId` and `explanation`. */
export interface StudentReviewCardItem {
  questionId: string;
  courseId: string;
  courseTitle: string;
  lessonId: string;
  lessonTitle: string;
  prompt: string;
  options: CourseQuestionOption[];
  hint: string | null;
  conceptTags: string[];
  state: ReviewCardState;
  reps: number;
  lapses: number;
  dueAt: string;
  inWeakReviewQueue: boolean;
}

export interface StudentConceptMasteryItem {
  conceptTagId: string;
  courseId: string;
  courseTitle: string;
  slug: string;
  label: string;
  status: MasteryStatus;
  totalAttempts: number;
  correctAttempts: number;
  recentAccuracyPct: number;
  inWeakReviewQueue: boolean;
  lastAssessedAt: string | null;
}

export interface StudentDailyReviewResponse {
  totalDueCount: number;
  totalEnrolledCards: number;
  courses: ReviewCourseSummary[];
  dueCards: StudentReviewCardItem[];
  mastery: StudentConceptMasteryItem[];
  activeCourseFilter: string | null;
}

export interface SubmitReviewAnswerInput {
  questionId: string;
  selectedOptionId: string;
  usedHint?: boolean;
  responseTimeMs?: number;
}

export interface SubmitReviewAnswerResult {
  attemptId: string;
  questionId: string;
  isCorrect: boolean;
  correctOptionId: string;
  explanation: string | null;
  recordedRating: ReviewRating;
  canAdjustRating: boolean;
  nextDueAt: string;
  scheduledDays: number;
  state: ReviewCardState;
  inWeakReviewQueue: boolean;
  masteryUpdates: StudentConceptMasteryItem[];
}

export interface AdjustReviewRatingInput {
  attemptId: string;
  rating: AdjustableReviewRating;
}

export interface AdjustReviewRatingResult {
  attemptId: string;
  questionId: string;
  recordedRating: AdjustableReviewRating;
  nextDueAt: string;
  scheduledDays: number;
  state: ReviewCardState;
  inWeakReviewQueue: boolean;
}
