/** Server-side mid-lesson JSON checkpoint persistence reusing course unlock checks. */

import { validateSaveLessonCheckpointInput } from '@/lib/courses/checkpoint-validation';
import type {
  SaveLessonCheckpointInput,
  StudentLessonCheckpointDto,
} from '@/lib/courses/contracts';
import type { SessionPrincipal } from '@/lib/identity/contracts';
import { getPrismaClient } from '../db/client';
import type { Prisma } from '../generated/prisma/client';
import { ApiError } from '../http';
import { verifyStudentLessonUnlockedTx } from './service';

function forbidden(): never {
  throw new ApiError(403, 'forbidden', 'This account does not have access.');
}

function requireActiveStudent(principal: SessionPrincipal) {
  if (principal.kind !== 'student' || principal.student.status !== 'active') forbidden();
  return principal;
}

function toCheckpointDto(row: {
  lessonId: string;
  stateJson: Prisma.JsonValue;
  schemaVersion: number;
  progressPct: number | null;
  resumeLabel: string | null;
  savedAt: Date;
  updatedAt: Date;
}): StudentLessonCheckpointDto {
  const state =
    row.stateJson && typeof row.stateJson === 'object' && !Array.isArray(row.stateJson)
      ? (row.stateJson as Record<string, unknown>)
      : {};
  return {
    lessonId: row.lessonId,
    state,
    schemaVersion: row.schemaVersion,
    progressPct: row.progressPct,
    resumeLabel: row.resumeLabel,
    savedAt: row.savedAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function saveStudentLessonCheckpoint(
  principal: SessionPrincipal,
  lessonId: string,
  input: SaveLessonCheckpointInput,
  now: Date = new Date()
): Promise<StudentLessonCheckpointDto> {
  const student = requireActiveStudent(principal);
  const validated = validateSaveLessonCheckpointInput(input);
  if (!validated.ok) {
    throw new ApiError(400, 'validation_failed', validated.message);
  }

  return getPrismaClient().$transaction(async (tx) => {
    const access = await verifyStudentLessonUnlockedTx(tx, student, lessonId);

    const saved = await tx.studentLessonCheckpoint.upsert({
      where: {
        tenantId_studentId_lessonId: {
          tenantId: student.tenantId,
          studentId: student.student.id,
          lessonId: access.lessonId,
        },
      },
      create: {
        tenantId: student.tenantId,
        studentId: student.student.id,
        trackId: access.trackId,
        lessonId: access.lessonId,
        stateJson: validated.value.state as Prisma.InputJsonValue,
        schemaVersion: validated.value.schemaVersion ?? 1,
        progressPct: validated.value.progressPct ?? null,
        resumeLabel: validated.value.resumeLabel ?? null,
        savedAt: now,
      },
      update: {
        trackId: access.trackId,
        stateJson: validated.value.state as Prisma.InputJsonValue,
        schemaVersion: validated.value.schemaVersion ?? 1,
        progressPct: validated.value.progressPct ?? null,
        resumeLabel: validated.value.resumeLabel ?? null,
        savedAt: now,
      },
    });

    return toCheckpointDto(saved);
  });
}

export async function clearStudentLessonCheckpoint(
  principal: SessionPrincipal,
  lessonId: string
): Promise<void> {
  const student = requireActiveStudent(principal);

  await getPrismaClient().$transaction(async (tx) => {
    const access = await verifyStudentLessonUnlockedTx(tx, student, lessonId);
    await tx.studentLessonCheckpoint.deleteMany({
      where: {
        tenantId: student.tenantId,
        studentId: student.student.id,
        lessonId: access.lessonId,
      },
    });
  });
}
