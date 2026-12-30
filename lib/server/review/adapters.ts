/** Strict bidirectional mappers between Prisma review/mastery models and pure engine types. */

import type { CourseAccentColor, CourseQuestionOption } from '@/lib/courses/contracts';
import {
  FSRS_STATES,
  type FsrsCardState,
  type FsrsState as EngineFsrsState,
} from '@/lib/fsrs/fsrs-scheduler';
import type { ConceptMasteryRecord } from '@/lib/mastery/concept-mastery-engine';
import type { ReviewCardState, StudentConceptMasteryItem } from '@/lib/review/contracts';
import type { MasteryStatus } from '@/types/database';
import type {
  FsrsState as PrismaFsrsState,
  Prisma,
} from '../generated/prisma/client';
import { ApiError } from '../http';

export interface ReviewCardSnapshot {
  fsrs: FsrsCardState;
  consecutiveUnassistedCorrect: number;
  inWeakReviewQueue: boolean;
  version: number;
}

export interface ReviewCardLike {
  state: PrismaFsrsState;
  stabilityDays: number;
  difficulty: number;
  elapsedDays: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  consecutiveUnassistedCorrect: number;
  inWeakReviewQueue: boolean;
  lastReviewAt: Date | null;
  dueAt: Date;
  version: number;
}

export function prismaStateToEngineState(state: PrismaFsrsState): EngineFsrsState {
  switch (state) {
    case 'new_card':
      return FSRS_STATES.NEW;
    case 'learning':
      return FSRS_STATES.LEARNING;
    case 'review':
      return FSRS_STATES.REVIEW;
    case 'relearning':
      return FSRS_STATES.RELEARNING;
  }
}

export function engineStateToPrismaState(state: EngineFsrsState): ReviewCardState {
  switch (state) {
    case FSRS_STATES.NEW:
      return 'new_card';
    case FSRS_STATES.LEARNING:
      return 'learning';
    case FSRS_STATES.REVIEW:
      return 'review';
    case FSRS_STATES.RELEARNING:
      return 'relearning';
  }
}

export function toFsrsCardState(card: ReviewCardLike): FsrsCardState {
  return {
    stability: card.stabilityDays,
    difficulty: card.difficulty,
    elapsed_days: card.elapsedDays,
    scheduled_days: card.scheduledDays,
    reps: card.reps,
    lapses: card.lapses,
    state: prismaStateToEngineState(card.state),
    last_review: card.lastReviewAt ? card.lastReviewAt.toISOString() : null,
    due_date: card.dueAt.toISOString(),
  };
}

export function buildAttemptCardSnapshot(card: ReviewCardLike): ReviewCardSnapshot {
  return {
    fsrs: toFsrsCardState(card),
    consecutiveUnassistedCorrect: card.consecutiveUnassistedCorrect,
    inWeakReviewQueue: card.inWeakReviewQueue,
    version: card.version,
  };
}

function isEngineState(value: unknown): value is EngineFsrsState {
  return value === 0 || value === 1 || value === 2 || value === 3;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function parseAttemptCardSnapshot(json: Prisma.JsonValue): ReviewCardSnapshot {
  if (!json || typeof json !== 'object' || Array.isArray(json)) {
    throw new ApiError(500, 'invalid_state', 'Saved review card snapshot is unreadable.');
  }
  const obj = json as Record<string, unknown>;
  const fsrsRaw = obj.fsrs;
  if (!fsrsRaw || typeof fsrsRaw !== 'object' || Array.isArray(fsrsRaw)) {
    throw new ApiError(500, 'invalid_state', 'Saved FSRS snapshot is unreadable.');
  }
  const fsrs = fsrsRaw as Record<string, unknown>;
  if (
    !isFiniteNumber(fsrs.stability) ||
    !isFiniteNumber(fsrs.difficulty) ||
    !isFiniteNumber(fsrs.elapsed_days) ||
    !isFiniteNumber(fsrs.scheduled_days) ||
    !isFiniteNumber(fsrs.reps) ||
    !isFiniteNumber(fsrs.lapses) ||
    !isEngineState(fsrs.state) ||
    (fsrs.last_review !== null && typeof fsrs.last_review !== 'string') ||
    (fsrs.due_date !== undefined && typeof fsrs.due_date !== 'string') ||
    !isFiniteNumber(obj.consecutiveUnassistedCorrect) ||
    typeof obj.inWeakReviewQueue !== 'boolean' ||
    !isFiniteNumber(obj.version)
  ) {
    throw new ApiError(500, 'invalid_state', 'Saved review card snapshot has invalid fields.');
  }

  return {
    fsrs: {
      stability: fsrs.stability,
      difficulty: fsrs.difficulty,
      elapsed_days: fsrs.elapsed_days,
      scheduled_days: fsrs.scheduled_days,
      reps: fsrs.reps,
      lapses: fsrs.lapses,
      state: fsrs.state,
      last_review: fsrs.last_review,
      ...(fsrs.due_date !== undefined ? { due_date: fsrs.due_date } : {}),
    },
    consecutiveUnassistedCorrect: obj.consecutiveUnassistedCorrect,
    inWeakReviewQueue: obj.inWeakReviewQueue,
    version: obj.version,
  };
}

export function toConceptMasteryRecord(row: {
  studentId: string;
  conceptTagId: string;
  status: MasteryStatus;
  totalAttempts: number;
  correctAttempts: number;
  hasPassedHigherOrder: boolean;
  lastAssessedAt: Date | null;
}): ConceptMasteryRecord {
  const exactAccuracyPct =
    row.totalAttempts > 0 ? (row.correctAttempts / row.totalAttempts) * 100 : 0;
  return {
    student_id: row.studentId,
    concept_id: row.conceptTagId,
    status: row.status,
    accuracy_score: exactAccuracyPct,
    total_attempts: row.totalAttempts,
    higher_order_passed: row.hasPassedHigherOrder,
    used_hints_recently: false,
    last_assessed_at: row.lastAssessedAt ? row.lastAssessedAt.toISOString() : null,
    next_reassessment_at: null,
  };
}

export function toConceptMasteryItem(row: {
  conceptTagId: string;
  trackId: string;
  status: MasteryStatus;
  totalAttempts: number;
  correctAttempts: number;
  recentAccuracyPct: number;
  inWeakReviewQueue: boolean;
  lastAssessedAt: Date | null;
  conceptTag: { slug: string; label: string };
  track: { title: string };
}): StudentConceptMasteryItem {
  return {
    conceptTagId: row.conceptTagId,
    courseId: row.trackId,
    courseTitle: row.track.title,
    slug: row.conceptTag.slug,
    label: row.conceptTag.label,
    status: row.status,
    totalAttempts: row.totalAttempts,
    correctAttempts: row.correctAttempts,
    recentAccuracyPct: row.recentAccuracyPct,
    inWeakReviewQueue: row.inWeakReviewQueue,
    lastAssessedAt: row.lastAssessedAt ? row.lastAssessedAt.toISOString() : null,
  };
}

export function asQuestionOptions(json: Prisma.JsonValue): CourseQuestionOption[] {
  if (!Array.isArray(json)) return [];
  const options: CourseQuestionOption[] = [];
  for (const item of json) {
    if (
      item &&
      typeof item === 'object' &&
      !Array.isArray(item) &&
      typeof (item as Record<string, unknown>).id === 'string' &&
      typeof (item as Record<string, unknown>).label === 'string'
    ) {
      options.push({
        id: (item as Record<string, string>).id,
        label: (item as Record<string, string>).label,
      });
    }
  }
  return options;
}

export function asCourseAccentColor(value: string): CourseAccentColor {
  if (value === 'secondary' || value === 'amber' || value === 'emerald') return value;
  return 'primary';
}

export function resolveEffectiveConceptTags(
  questionTags: readonly string[],
  lessonTags: readonly string[]
): string[] {
  return questionTags.length > 0 ? [...questionTags] : [...lessonTags];
}
