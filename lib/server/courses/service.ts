import { randomUUID } from 'node:crypto';
import {
  QUIZ_PASS_THRESHOLD_PCT,
  type CourseAccentColor,
  type CourseLessonKind,
  type CourseQuestionOption,
  type CreateOwnerCourseInput,
  type LessonProgressStatus,
  type OwnerCourseDetail,
  type OwnerCourseSummary,
  type OwnerLessonDetail,
  type OwnerModuleDetail,
  type OwnerQuestionDetail,
  type SetCourseAssignmentInput,
  type StudentCourseCard,
  type StudentCourseModule,
  type StudentCoursePath,
  type StudentLessonNode,
  type StudentLessonPayload,
  type StudentQuestionGradeResult,
  type SubmitLessonCheckInput,
  type SubmitLessonCheckResult,
  type UpdateOwnerCourseInput,
  type UpsertOwnerLessonInput,
  type UpsertOwnerModuleInput,
} from '@/lib/courses/contracts';
import type { SessionPrincipal } from '@/lib/identity/contracts';
import { getPrismaClient } from '../db/client';
import type { Prisma } from '../generated/prisma/client';
import { ApiError } from '../http';
import { recordStudentDailyActivityTx } from '../habits/service';
import {
  enrollAndRecordLessonQuizReviewsTx,
  ensureLessonReviewCardsEnrolledTx,
  upsertCourseConceptTagsTx,
} from '../review/enrollment';

function forbidden(): never {
  throw new ApiError(403, 'forbidden', 'This account does not have access.');
}

function notFound(message = 'The requested record was not found.'): never {
  throw new ApiError(404, 'not_found', message);
}

function requireOwner(principal: SessionPrincipal) {
  if (principal.kind !== 'teacher' || !principal.isOwner) forbidden();
  return principal;
}

function requireActiveStudent(principal: SessionPrincipal) {
  if (principal.kind !== 'student' || principal.student.status !== 'active') forbidden();
  return principal;
}

async function verifyCurrentOwner(
  db: Prisma.TransactionClient,
  principal: ReturnType<typeof requireOwner>
): Promise<void> {
  const owner = await db.membership.findFirst({
    where: {
      tenantId: principal.tenantId,
      userId: principal.userId,
      role: 'admin_teacher',
      revokedAt: null,
      user: { disabledAt: null },
      tenant: { ownerUserId: principal.userId },
    },
    select: { userId: true },
  });
  if (!owner) forbidden();
}

async function verifyActiveStudentInDb(
  db: Prisma.TransactionClient,
  principal: ReturnType<typeof requireActiveStudent>
): Promise<void> {
  const row = await db.student.findFirst({
    where: {
      tenantId: principal.tenantId,
      id: principal.student.id,
      userId: principal.userId,
      status: 'active',
      membership: { revokedAt: null, role: 'student', user: { disabledAt: null } },
    },
    select: { id: true },
  });
  if (!row) forbidden();
}

function asAccentColor(value: string): CourseAccentColor {
  if (value === 'secondary' || value === 'amber' || value === 'emerald') return value;
  return 'primary';
}

function asOptions(json: Prisma.JsonValue): CourseQuestionOption[] {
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

function mapOwnerQuestion(q: {
  id: string;
  sortOrder: number;
  prompt: string;
  optionsJson: Prisma.JsonValue;
  correctOptionId: string;
  hint: string | null;
  explanation: string | null;
  conceptTags: string[];
}): OwnerQuestionDetail {
  return {
    id: q.id,
    sortOrder: q.sortOrder,
    prompt: q.prompt,
    options: asOptions(q.optionsJson),
    correctOptionId: q.correctOptionId,
    hint: q.hint,
    explanation: q.explanation,
    conceptTags: q.conceptTags,
  };
}

function slugFromTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  const suffix = randomUUID().slice(0, 8);
  const candidate = base ? `${base}_${suffix}` : `course_${suffix}`;
  return candidate.length >= 3 ? candidate : `course_${suffix}`;
}

async function writeCourseAudit(
  tx: Prisma.TransactionClient,
  tenantId: string,
  actorUserId: string,
  action: string,
  subjectType: string,
  subjectId: string,
  details: Prisma.InputJsonValue
): Promise<void> {
  await tx.auditEvent.create({
    data: {
      tenantId,
      actorUserId,
      operationKey: `${action}.v1:${randomUUID()}`,
      action,
      subjectType,
      subjectId,
      details,
    },
  });
}

async function loadOwnerCourseSummary(
  db: Prisma.TransactionClient,
  tenantId: string,
  courseId: string
): Promise<OwnerCourseSummary> {
  const track = await db.track.findFirst({
    where: { tenantId, id: courseId },
    select: {
      id: true,
      title: true,
      subtitle: true,
      description: true,
      accentColor: true,
      sortOrder: true,
      publishedAt: true,
      archivedAt: true,
      pilotAssignments: { select: { studentId: true } },
      _count: {
        select: {
          courseModules: { where: { archivedAt: null } },
          courseLessons: { where: { archivedAt: null } },
        },
      },
    },
  });
  if (!track) notFound('Course not found.');
  const assignedStudentIds = track.pilotAssignments.map((row) => row.studentId);
  return {
    id: track.id,
    title: track.title,
    subtitle: track.subtitle,
    description: track.description,
    accentColor: asAccentColor(track.accentColor),
    sortOrder: track.sortOrder,
    publishedAt: track.publishedAt?.toISOString() ?? null,
    archivedAt: track.archivedAt?.toISOString() ?? null,
    moduleCount: track._count.courseModules,
    lessonCount: track._count.courseLessons,
    assignedStudentCount: assignedStudentIds.length,
    assignedStudentIds,
  };
}

// ============================================================================
// OWNER OPERATIONS
// ============================================================================

export async function listOwnerCourses(principal: SessionPrincipal): Promise<OwnerCourseSummary[]> {
  const owner = requireOwner(principal);
  const db = getPrismaClient();
  await verifyCurrentOwner(db, owner);

  const tracks = await db.track.findMany({
    where: { tenantId: owner.tenantId, archivedAt: null },
    select: {
      id: true,
      title: true,
      subtitle: true,
      description: true,
      accentColor: true,
      sortOrder: true,
      publishedAt: true,
      archivedAt: true,
      pilotAssignments: { select: { studentId: true } },
      _count: {
        select: {
          courseModules: { where: { archivedAt: null } },
          courseLessons: { where: { archivedAt: null } },
        },
      },
    },
    orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }, { id: 'asc' }],
  });

  return tracks.map((track) => {
    const assignedStudentIds = track.pilotAssignments.map((row) => row.studentId);
    return {
      id: track.id,
      title: track.title,
      subtitle: track.subtitle,
      description: track.description,
      accentColor: asAccentColor(track.accentColor),
      sortOrder: track.sortOrder,
      publishedAt: track.publishedAt?.toISOString() ?? null,
      archivedAt: track.archivedAt?.toISOString() ?? null,
      moduleCount: track._count.courseModules,
      lessonCount: track._count.courseLessons,
      assignedStudentCount: assignedStudentIds.length,
      assignedStudentIds,
    };
  });
}

export async function createOwnerCourse(
  principal: SessionPrincipal,
  input: CreateOwnerCourseInput
): Promise<OwnerCourseSummary> {
  const owner = requireOwner(principal);
  const courseId = input.id ?? slugFromTitle(input.title);

  return getPrismaClient().$transaction(async (tx) => {
    await verifyCurrentOwner(tx, owner);
    const existing = await tx.track.findUnique({
      where: { tenantId_id: { tenantId: owner.tenantId, id: courseId } },
      select: { id: true },
    });
    if (existing) {
      throw new ApiError(409, 'conflict', 'A course with that ID already exists.');
    }

    await tx.track.create({
      data: {
        tenantId: owner.tenantId,
        id: courseId,
        title: input.title,
        subtitle: input.subtitle ?? null,
        description: input.description ?? null,
        accentColor: input.accentColor ?? 'primary',
        sortOrder: input.sortOrder ?? 0,
      },
    });
    await writeCourseAudit(tx, owner.tenantId, owner.userId, 'course.created', 'course', courseId, {
      title: input.title,
    });
    return loadOwnerCourseSummary(tx, owner.tenantId, courseId);
  });
}

export async function getOwnerCourseDetail(
  principal: SessionPrincipal,
  courseId: string
): Promise<OwnerCourseDetail> {
  const owner = requireOwner(principal);
  const db = getPrismaClient();
  await verifyCurrentOwner(db, owner);

  const course = await loadOwnerCourseSummary(db, owner.tenantId, courseId);
  const [modules, assignments] = await Promise.all([
    db.courseModule.findMany({
      where: { tenantId: owner.tenantId, trackId: courseId, archivedAt: null },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      include: {
        lessons: {
          where: { archivedAt: null },
          orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
          include: {
            questions: { orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] },
          },
        },
      },
    }),
    db.pilotCourseAssignment.findMany({
      where: { tenantId: owner.tenantId, trackId: courseId },
      orderBy: [{ createdAt: 'asc' }, { studentId: 'asc' }],
      select: {
        createdAt: true,
        student: {
          select: {
            id: true,
            membership: {
              select: { user: { select: { displayName: true, verifiedEmail: true } } },
            },
          },
        },
      },
    }),
  ]);

  const moduleDetails: OwnerModuleDetail[] = modules.map((mod) => ({
    id: mod.id,
    courseId: mod.trackId,
    title: mod.title,
    description: mod.description,
    sortOrder: mod.sortOrder,
    archivedAt: mod.archivedAt?.toISOString() ?? null,
    lessons: mod.lessons.map((lesson): OwnerLessonDetail => ({
      id: lesson.id,
      moduleId: lesson.moduleId,
      title: lesson.title,
      summary: lesson.summary,
      lessonKind: lesson.lessonKind as CourseLessonKind,
      estimatedMinutes: lesson.estimatedMinutes,
      sortOrder: lesson.sortOrder,
      videoUrl: lesson.videoUrl,
      infographicUrl: lesson.infographicUrl,
      htmlContent: lesson.htmlContent,
      htmlAssetUrl: lesson.htmlAssetUrl,
      markdownNotes: lesson.markdownNotes,
      requiresQuizPass: lesson.requiresQuizPass,
      conceptTags: lesson.conceptTags,
      questionCount: lesson.questions.length,
      publishedAt: lesson.publishedAt?.toISOString() ?? null,
      archivedAt: lesson.archivedAt?.toISOString() ?? null,
      questions: lesson.questions.map(mapOwnerQuestion),
      createdAt: lesson.createdAt.toISOString(),
      updatedAt: lesson.updatedAt.toISOString(),
    })),
  }));

  return {
    course,
    modules: moduleDetails,
    assignedStudents: assignments.map((row) => ({
      id: row.student.id,
      displayName: row.student.membership.user.displayName,
      email: row.student.membership.user.verifiedEmail,
      assignedAt: row.createdAt.toISOString(),
    })),
  };
}

export async function updateOwnerCourse(
  principal: SessionPrincipal,
  courseId: string,
  input: UpdateOwnerCourseInput
): Promise<OwnerCourseSummary> {
  const owner = requireOwner(principal);

  return getPrismaClient().$transaction(async (tx) => {
    await verifyCurrentOwner(tx, owner);
    const existing = await tx.track.findUnique({
      where: { tenantId_id: { tenantId: owner.tenantId, id: courseId } },
      select: { id: true, publishedAt: true, archivedAt: true },
    });
    if (!existing) notFound('Course not found.');

    const data: Prisma.TrackUpdateInput = {};
    if (input.title !== undefined) data.title = input.title;
    if (input.subtitle !== undefined) data.subtitle = input.subtitle;
    if (input.description !== undefined) data.description = input.description;
    if (input.accentColor !== undefined) data.accentColor = input.accentColor;
    if (input.sortOrder !== undefined) data.sortOrder = input.sortOrder;
    if (input.published !== undefined) {
      data.publishedAt = input.published ? (existing.publishedAt ?? new Date()) : null;
    }
    if (input.archived !== undefined) {
      data.archivedAt = input.archived ? (existing.archivedAt ?? new Date()) : null;
    }

    await tx.track.update({
      where: { tenantId_id: { tenantId: owner.tenantId, id: courseId } },
      data,
    });

    const action = input.published === true && !existing.publishedAt
      ? 'course.published'
      : 'course.updated';
    await writeCourseAudit(tx, owner.tenantId, owner.userId, action, 'course', courseId, {
      fields: Object.keys(input),
    });

    return loadOwnerCourseSummary(tx, owner.tenantId, courseId);
  });
}

export async function upsertOwnerModule(
  principal: SessionPrincipal,
  courseId: string,
  input: UpsertOwnerModuleInput
): Promise<Omit<OwnerModuleDetail, 'lessons'>> {
  const owner = requireOwner(principal);

  return getPrismaClient().$transaction(async (tx) => {
    await verifyCurrentOwner(tx, owner);
    const course = await tx.track.findFirst({
      where: { tenantId: owner.tenantId, id: courseId, archivedAt: null },
      select: { id: true },
    });
    if (!course) notFound('Course not found.');

    if (input.id) {
      const existing = await tx.courseModule.findFirst({
        where: { tenantId: owner.tenantId, id: input.id, trackId: courseId },
        select: { id: true },
      });
      if (!existing) notFound('Module not found.');
      const updated = await tx.courseModule.update({
        where: { tenantId_id: { tenantId: owner.tenantId, id: input.id } },
        data: {
          title: input.title,
          description: input.description ?? null,
          sortOrder: input.sortOrder ?? 0,
        },
      });
      await writeCourseAudit(
        tx, owner.tenantId, owner.userId, 'course.module.updated', 'course_module', updated.id,
        { courseId }
      );
      return {
        id: updated.id,
        courseId: updated.trackId,
        title: updated.title,
        description: updated.description,
        sortOrder: updated.sortOrder,
        archivedAt: updated.archivedAt?.toISOString() ?? null,
      };
    }

    const created = await tx.courseModule.create({
      data: {
        tenantId: owner.tenantId,
        trackId: courseId,
        title: input.title,
        description: input.description ?? null,
        sortOrder: input.sortOrder ?? 0,
      },
    });
    await writeCourseAudit(
      tx, owner.tenantId, owner.userId, 'course.module.created', 'course_module', created.id,
      { courseId, title: created.title }
    );
    return {
      id: created.id,
      courseId: created.trackId,
      title: created.title,
      description: created.description,
      sortOrder: created.sortOrder,
      archivedAt: created.archivedAt?.toISOString() ?? null,
    };
  });
}

export async function archiveOwnerModule(
  principal: SessionPrincipal,
  courseId: string,
  moduleId: string
): Promise<void> {
  const owner = requireOwner(principal);

  await getPrismaClient().$transaction(async (tx) => {
    await verifyCurrentOwner(tx, owner);
    const existing = await tx.courseModule.findFirst({
      where: { tenantId: owner.tenantId, id: moduleId, trackId: courseId, archivedAt: null },
      select: { id: true },
    });
    if (!existing) notFound('Module not found.');
    const now = new Date();
    await tx.courseModule.update({
      where: { tenantId_id: { tenantId: owner.tenantId, id: moduleId } },
      data: { archivedAt: now },
    });
    await tx.courseLesson.updateMany({
      where: { tenantId: owner.tenantId, moduleId, trackId: courseId, archivedAt: null },
      data: { archivedAt: now },
    });
    await writeCourseAudit(
      tx, owner.tenantId, owner.userId, 'course.module.archived', 'course_module', moduleId,
      { courseId }
    );
  });
}

export async function upsertOwnerLesson(
  principal: SessionPrincipal,
  courseId: string,
  input: UpsertOwnerLessonInput
): Promise<OwnerLessonDetail> {
  const owner = requireOwner(principal);

  return getPrismaClient().$transaction(async (tx) => {
    await verifyCurrentOwner(tx, owner);
    const mod = await tx.courseModule.findFirst({
      where: {
        tenantId: owner.tenantId,
        id: input.moduleId,
        trackId: courseId,
        archivedAt: null,
        track: { archivedAt: null },
      },
      select: { id: true },
    });
    if (!mod) notFound('Module not found in this course.');

    let lessonId: string;
    let publishedAt: Date | null | undefined;
    if (input.id) {
      const existing = await tx.courseLesson.findFirst({
        where: { tenantId: owner.tenantId, id: input.id, trackId: courseId },
        select: { id: true, publishedAt: true },
      });
      if (!existing) notFound('Lesson not found.');
      lessonId = existing.id;
      if (input.published !== undefined) {
        publishedAt = input.published ? (existing.publishedAt ?? new Date()) : null;
      }
      await tx.courseLesson.update({
        where: { tenantId_id: { tenantId: owner.tenantId, id: lessonId } },
        data: {
          moduleId: input.moduleId,
          title: input.title,
          summary: input.summary ?? null,
          lessonKind: input.lessonKind ?? 'mixed',
          estimatedMinutes: input.estimatedMinutes ?? 5,
          sortOrder: input.sortOrder ?? 0,
          videoUrl: input.videoUrl ?? null,
          infographicUrl: input.infographicUrl ?? null,
          htmlContent: input.htmlContent ?? null,
          htmlAssetUrl: input.htmlAssetUrl ?? null,
          markdownNotes: input.markdownNotes ?? null,
          requiresQuizPass: input.requiresQuizPass ?? false,
          ...(input.conceptTags !== undefined ? { conceptTags: input.conceptTags } : {}),
          ...(publishedAt !== undefined ? { publishedAt } : {}),
        },
      });
    } else {
      const created = await tx.courseLesson.create({
        data: {
          tenantId: owner.tenantId,
          trackId: courseId,
          moduleId: input.moduleId,
          title: input.title,
          summary: input.summary ?? null,
          lessonKind: input.lessonKind ?? 'mixed',
          estimatedMinutes: input.estimatedMinutes ?? 5,
          sortOrder: input.sortOrder ?? 0,
          videoUrl: input.videoUrl ?? null,
          infographicUrl: input.infographicUrl ?? null,
          htmlContent: input.htmlContent ?? null,
          htmlAssetUrl: input.htmlAssetUrl ?? null,
          markdownNotes: input.markdownNotes ?? null,
          requiresQuizPass: input.requiresQuizPass ?? false,
          conceptTags: input.conceptTags ?? [],
          publishedAt: input.published ? new Date() : null,
        },
        select: { id: true },
      });
      lessonId = created.id;
    }

    if (input.questions !== undefined) {
      const existingQuestions = await tx.courseLessonQuestion.findMany({
        where: { tenantId: owner.tenantId, lessonId },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
        select: { id: true, prompt: true, conceptTags: true },
      });
      const existingById = new Map(existingQuestions.map((q) => [q.id, q]));
      const usedExistingIds = new Set<string>();
      const matchedTarget = new Map<number, { id: string; conceptTags: string[] }>();

      // Pass 1: reject duplicate explicit IDs and match explicit IDs belonging to this lesson.
      const seenExplicitIds = new Set<string>();
      const foreignCandidateIds: string[] = [];
      for (let index = 0; index < input.questions.length; index += 1) {
        const q = input.questions[index];
        if (!q.id) continue;
        if (seenExplicitIds.has(q.id)) {
          throw new ApiError(400, 'validation_failed', `Duplicate question ID "${q.id}".`);
        }
        seenExplicitIds.add(q.id);
        const existing = existingById.get(q.id);
        if (existing) {
          usedExistingIds.add(existing.id);
          matchedTarget.set(index, { id: existing.id, conceptTags: existing.conceptTags });
        } else {
          foreignCandidateIds.push(q.id);
        }
      }

      if (foreignCandidateIds.length > 0) {
        const foreign = await tx.courseLessonQuestion.findFirst({
          where: {
            tenantId: owner.tenantId,
            id: { in: foreignCandidateIds },
            lessonId: { not: lessonId },
          },
          select: { id: true },
        });
        if (foreign) {
          throw new ApiError(409, 'conflict', `Question ID "${foreign.id}" belongs to another lesson.`);
        }
      }

      // Pass 2: for questions without explicit ID, match an unused existing row by exact trimmed prompt.
      for (let index = 0; index < input.questions.length; index += 1) {
        const q = input.questions[index];
        if (q.id || matchedTarget.has(index)) continue;
        const trimmedPrompt = q.prompt.trim();
        const match = existingQuestions.find(
          (row) => !usedExistingIds.has(row.id) && row.prompt.trim() === trimmedPrompt
        );
        if (match) {
          usedExistingIds.add(match.id);
          matchedTarget.set(index, { id: match.id, conceptTags: match.conceptTags });
        }
      }

      // Delete only genuinely removed questions so preserved questions keep FSRS review history.
      const toDeleteIds = existingQuestions
        .map((row) => row.id)
        .filter((id) => !usedExistingIds.has(id));
      if (toDeleteIds.length > 0) {
        await tx.courseLessonQuestion.deleteMany({
          where: { tenantId: owner.tenantId, lessonId, id: { in: toDeleteIds } },
        });
      }

      // Update matched rows in place and create new rows for remaining questions.
      for (let index = 0; index < input.questions.length; index += 1) {
        const q = input.questions[index];
        const target = matchedTarget.get(index);
        if (target) {
          await tx.courseLessonQuestion.update({
            where: { tenantId_id: { tenantId: owner.tenantId, id: target.id } },
            data: {
              sortOrder: q.sortOrder ?? index,
              prompt: q.prompt,
              optionsJson: q.options as unknown as Prisma.InputJsonValue,
              correctOptionId: q.correctOptionId,
              hint: q.hint ?? null,
              explanation: q.explanation ?? null,
              conceptTags: q.conceptTags ?? target.conceptTags,
            },
          });
        } else {
          await tx.courseLessonQuestion.create({
            data: {
              tenantId: owner.tenantId,
              ...(q.id ? { id: q.id } : {}),
              lessonId,
              sortOrder: q.sortOrder ?? index,
              prompt: q.prompt,
              optionsJson: q.options as unknown as Prisma.InputJsonValue,
              correctOptionId: q.correctOptionId,
              hint: q.hint ?? null,
              explanation: q.explanation ?? null,
              conceptTags: q.conceptTags ?? [],
            },
          });
        }
      }
    }

    const saved = await tx.courseLesson.findUniqueOrThrow({
      where: { tenantId_id: { tenantId: owner.tenantId, id: lessonId } },
      include: { questions: { orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] } },
    });

    // Auto-upsert normalized ConceptTag rows for all slugs used on the lesson and its questions.
    const allConceptSlugs = [
      ...saved.conceptTags,
      ...saved.questions.flatMap((q) => q.conceptTags),
    ];
    await upsertCourseConceptTagsTx(tx, owner.tenantId, courseId, allConceptSlugs);

    await writeCourseAudit(
      tx,
      owner.tenantId,
      owner.userId,
      input.id ? 'course.lesson.updated' : 'course.lesson.created',
      'course_lesson',
      lessonId,
      { courseId, moduleId: input.moduleId, questionCount: saved.questions.length }
    );

    return {
      id: saved.id,
      moduleId: saved.moduleId,
      title: saved.title,
      summary: saved.summary,
      lessonKind: saved.lessonKind as CourseLessonKind,
      estimatedMinutes: saved.estimatedMinutes,
      sortOrder: saved.sortOrder,
      videoUrl: saved.videoUrl,
      infographicUrl: saved.infographicUrl,
      htmlContent: saved.htmlContent,
      htmlAssetUrl: saved.htmlAssetUrl,
      markdownNotes: saved.markdownNotes,
      requiresQuizPass: saved.requiresQuizPass,
      conceptTags: saved.conceptTags,
      questionCount: saved.questions.length,
      publishedAt: saved.publishedAt?.toISOString() ?? null,
      archivedAt: saved.archivedAt?.toISOString() ?? null,
      questions: saved.questions.map(mapOwnerQuestion),
      createdAt: saved.createdAt.toISOString(),
      updatedAt: saved.updatedAt.toISOString(),
    };
  });
}

export async function archiveOwnerLesson(
  principal: SessionPrincipal,
  courseId: string,
  lessonId: string
): Promise<void> {
  const owner = requireOwner(principal);

  await getPrismaClient().$transaction(async (tx) => {
    await verifyCurrentOwner(tx, owner);
    const existing = await tx.courseLesson.findFirst({
      where: { tenantId: owner.tenantId, id: lessonId, trackId: courseId, archivedAt: null },
      select: { id: true },
    });
    if (!existing) notFound('Lesson not found.');
    await tx.courseLesson.update({
      where: { tenantId_id: { tenantId: owner.tenantId, id: lessonId } },
      data: { archivedAt: new Date() },
    });
    await writeCourseAudit(
      tx, owner.tenantId, owner.userId, 'course.lesson.archived', 'course_lesson', lessonId,
      { courseId }
    );
  });
}

export async function setStudentCourseAssignment(
  principal: SessionPrincipal,
  courseId: string,
  input: SetCourseAssignmentInput
): Promise<{ studentId: string; courseId: string; assigned: boolean }> {
  const owner = requireOwner(principal);

  return getPrismaClient().$transaction(async (tx) => {
    await verifyCurrentOwner(tx, owner);
    const track = await tx.track.findFirst({
      where: { tenantId: owner.tenantId, id: courseId, archivedAt: null },
      select: { id: true },
    });
    if (!track) notFound('Course not found.');

    const key = { tenantId: owner.tenantId, studentId: input.studentId, trackId: courseId };
    if (input.assigned) {
      const student = await tx.student.findFirst({
        where: {
          tenantId: owner.tenantId,
          id: input.studentId,
          status: 'active',
          membership: { revokedAt: null, role: 'student', user: { disabledAt: null } },
        },
        select: { id: true },
      });
      if (!student) notFound('Active student not found.');

      const inserted = await tx.pilotCourseAssignment.createMany({ data: key, skipDuplicates: true });
      if (inserted.count === 1) {
        await writeCourseAudit(
          tx, owner.tenantId, owner.userId, 'pilot.course.assigned', 'student', input.studentId,
          { trackId: courseId }
        );
      }
      return { studentId: input.studentId, courseId, assigned: true };
    }

    const removed = await tx.pilotCourseAssignment.deleteMany({ where: key });
    if (removed.count === 1) {
      await writeCourseAudit(
        tx, owner.tenantId, owner.userId, 'pilot.course.unassigned', 'student', input.studentId,
        { trackId: courseId }
      );
    }
    return { studentId: input.studentId, courseId, assigned: false };
  });
}

// ============================================================================
// STUDENT OPERATIONS
// ============================================================================

interface OrderedPathLesson {
  id: string;
  moduleId: string;
  moduleTitle: string;
  moduleSortOrder: number;
  title: string;
  summary: string | null;
  lessonKind: CourseLessonKind;
  estimatedMinutes: number;
  sortOrder: number;
  requiresQuizPass: boolean;
  questionCount: number;
  status: LessonProgressStatus;
  bestScorePct: number | null;
  attemptsCount: number;
  isUnlocked: boolean;
}

async function loadOrderedStudentCourseData(
  db: Prisma.TransactionClient,
  tenantId: string,
  studentId: string,
  courseId: string
): Promise<{
  course: {
    id: string;
    title: string;
    subtitle: string | null;
    description: string | null;
    accentColor: CourseAccentColor;
  };
  modules: { id: string; title: string; description: string | null; sortOrder: number }[];
  orderedLessons: OrderedPathLesson[];
  nextLessonId: string | null;
  completedLessons: number;
  progressPct: number;
}> {
  const assignment = await db.pilotCourseAssignment.findFirst({
    where: {
      tenantId,
      studentId,
      trackId: courseId,
      track: { archivedAt: null, publishedAt: { not: null } },
    },
    select: {
      track: {
        select: {
          id: true,
          title: true,
          subtitle: true,
          description: true,
          accentColor: true,
        },
      },
    },
  });
  if (!assignment) notFound('Course not found or not assigned.');

  const [modules, progressRows] = await Promise.all([
    db.courseModule.findMany({
      where: { tenantId, trackId: courseId, archivedAt: null },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      select: {
        id: true,
        title: true,
        description: true,
        sortOrder: true,
        lessons: {
          where: { archivedAt: null, publishedAt: { not: null } },
          orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
          select: {
            id: true,
            moduleId: true,
            title: true,
            summary: true,
            lessonKind: true,
            estimatedMinutes: true,
            sortOrder: true,
            requiresQuizPass: true,
            _count: { select: { questions: true } },
          },
        },
      },
    }),
    db.studentLessonProgress.findMany({
      where: { tenantId, studentId, trackId: courseId },
      select: {
        lessonId: true,
        status: true,
        bestScorePct: true,
        attemptsCount: true,
      },
    }),
  ]);

  const progressMap = new Map(progressRows.map((row) => [row.lessonId, row]));
  const orderedLessons: OrderedPathLesson[] = [];

  for (const mod of modules) {
    for (const lesson of mod.lessons) {
      const progress = progressMap.get(lesson.id);
      const status: LessonProgressStatus = (progress?.status ?? 'not_started') as LessonProgressStatus;
      const previous = orderedLessons[orderedLessons.length - 1];
      const isUnlocked =
        orderedLessons.length === 0 ||
        previous.status === 'completed' ||
        status === 'completed';

      orderedLessons.push({
        id: lesson.id,
        moduleId: mod.id,
        moduleTitle: mod.title,
        moduleSortOrder: mod.sortOrder,
        title: lesson.title,
        summary: lesson.summary,
        lessonKind: lesson.lessonKind as CourseLessonKind,
        estimatedMinutes: lesson.estimatedMinutes,
        sortOrder: lesson.sortOrder,
        requiresQuizPass: lesson.requiresQuizPass,
        questionCount: lesson._count.questions,
        status,
        bestScorePct: progress?.bestScorePct ?? null,
        attemptsCount: progress?.attemptsCount ?? 0,
        isUnlocked,
      });
    }
  }

  const totalLessons = orderedLessons.length;
  const completedLessons = orderedLessons.filter((l) => l.status === 'completed').length;
  const progressPct = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);
  const nextLessonId = orderedLessons.find((l) => l.status !== 'completed')?.id ?? null;

  return {
    course: {
      id: assignment.track.id,
      title: assignment.track.title,
      subtitle: assignment.track.subtitle,
      description: assignment.track.description,
      accentColor: asAccentColor(assignment.track.accentColor),
    },
    modules: modules.map((m) => ({
      id: m.id,
      title: m.title,
      description: m.description,
      sortOrder: m.sortOrder,
    })),
    orderedLessons,
    nextLessonId,
    completedLessons,
    progressPct,
  };
}

export async function listStudentAssignedCourses(
  principal: SessionPrincipal
): Promise<StudentCourseCard[]> {
  const student = requireActiveStudent(principal);
  const db = getPrismaClient();
  await verifyActiveStudentInDb(db, student);

  const assignments = await db.pilotCourseAssignment.findMany({
    where: {
      tenantId: student.tenantId,
      studentId: student.student.id,
      track: { archivedAt: null, publishedAt: { not: null } },
    },
    select: {
      track: {
        select: {
          id: true,
          title: true,
          subtitle: true,
          description: true,
          accentColor: true,
          sortOrder: true,
        },
      },
    },
    orderBy: [{ track: { sortOrder: 'asc' } }, { track: { title: 'asc' } }, { trackId: 'asc' }],
  });

  if (assignments.length === 0) return [];
  const trackIds = assignments.map((row) => row.track.id);

  const [lessons, progressRows] = await Promise.all([
    db.courseLesson.findMany({
      where: {
        tenantId: student.tenantId,
        trackId: { in: trackIds },
        archivedAt: null,
        publishedAt: { not: null },
        module: { archivedAt: null },
      },
      select: {
        id: true,
        trackId: true,
        sortOrder: true,
        module: {
          select: {
            id: true,
            sortOrder: true,
          },
        },
      },
    }),
    db.studentLessonProgress.findMany({
      where: {
        tenantId: student.tenantId,
        studentId: student.student.id,
        trackId: { in: trackIds },
      },
      select: {
        trackId: true,
        lessonId: true,
        status: true,
      },
    }),
  ]);

  const lessonsByTrack = new Map<string, typeof lessons>();
  for (const lesson of lessons) {
    const bucket = lessonsByTrack.get(lesson.trackId) ?? [];
    bucket.push(lesson);
    lessonsByTrack.set(lesson.trackId, bucket);
  }

  const completedByTrack = new Map<string, Set<string>>();
  for (const row of progressRows) {
    if (row.status !== 'completed') continue;
    const bucket = completedByTrack.get(row.trackId) ?? new Set<string>();
    bucket.add(row.lessonId);
    completedByTrack.set(row.trackId, bucket);
  }

  return assignments.map(({ track }) => {
    const ordered = (lessonsByTrack.get(track.id) ?? []).slice().sort((a, b) => {
      if (a.module.sortOrder !== b.module.sortOrder) return a.module.sortOrder - b.module.sortOrder;
      if (a.module.id !== b.module.id) return a.module.id.localeCompare(b.module.id);
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return a.id.localeCompare(b.id);
    });
    const completedSet = completedByTrack.get(track.id) ?? new Set<string>();
    let completedLessons = 0;
    let nextLessonId: string | null = null;
    for (const lesson of ordered) {
      if (completedSet.has(lesson.id)) {
        completedLessons += 1;
      } else if (nextLessonId === null) {
        nextLessonId = lesson.id;
      }
    }
    const totalLessons = ordered.length;
    const progressPct = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);
    return {
      id: track.id,
      title: track.title,
      subtitle: track.subtitle,
      description: track.description,
      accentColor: asAccentColor(track.accentColor),
      totalLessons,
      completedLessons,
      progressPct,
      nextLessonId,
    };
  });
}

function computePathStats(
  orderedLessons: readonly OrderedPathLesson[],
  targetLessonId: string,
  nextStatus: LessonProgressStatus
): { nextLessonId: string | null; courseProgressPct: number } {
  let completedLessons = 0;
  let nextLessonId: string | null = null;
  for (const lesson of orderedLessons) {
    const effectiveStatus = lesson.id === targetLessonId ? nextStatus : lesson.status;
    if (effectiveStatus === 'completed') {
      completedLessons += 1;
    } else if (nextLessonId === null) {
      nextLessonId = lesson.id;
    }
  }
  const totalLessons = orderedLessons.length;
  const courseProgressPct =
    totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);
  return { nextLessonId, courseProgressPct };
}

export async function getStudentCoursePath(
  principal: SessionPrincipal,
  courseId: string
): Promise<StudentCoursePath> {
  const student = requireActiveStudent(principal);
  const db = getPrismaClient();
  await verifyActiveStudentInDb(db, student);

  const data = await loadOrderedStudentCourseData(
    db,
    student.tenantId,
    student.student.id,
    courseId
  );

  const lessonsByModule = new Map<string, StudentLessonNode[]>();
  for (const lesson of data.orderedLessons) {
    const list = lessonsByModule.get(lesson.moduleId) ?? [];
    list.push({
      id: lesson.id,
      moduleId: lesson.moduleId,
      title: lesson.title,
      summary: lesson.summary,
      lessonKind: lesson.lessonKind,
      estimatedMinutes: lesson.estimatedMinutes,
      sortOrder: lesson.sortOrder,
      requiresQuizPass: lesson.requiresQuizPass,
      questionCount: lesson.questionCount,
      status: lesson.status,
      bestScorePct: lesson.bestScorePct,
      attemptsCount: lesson.attemptsCount,
      isUnlocked: lesson.isUnlocked,
    });
    lessonsByModule.set(lesson.moduleId, list);
  }

  const modules: StudentCourseModule[] = data.modules
    .map((mod) => ({
      ...mod,
      lessons: lessonsByModule.get(mod.id) ?? [],
    }))
    .filter((mod) => mod.lessons.length > 0);

  return {
    course: {
      ...data.course,
      totalLessons: data.orderedLessons.length,
      completedLessons: data.completedLessons,
      progressPct: data.progressPct,
      nextLessonId: data.nextLessonId,
    },
    modules,
  };
}

/** Shared transactional check verifying active student, assigned published course, and sequential unlock. */
export async function verifyStudentLessonUnlockedTx(
  tx: Prisma.TransactionClient,
  principal: ReturnType<typeof requireActiveStudent>,
  lessonId: string
): Promise<{ lessonId: string; trackId: string }> {
  await verifyActiveStudentInDb(tx, principal);
  const lesson = await tx.courseLesson.findFirst({
    where: {
      tenantId: principal.tenantId,
      id: lessonId,
      archivedAt: null,
      publishedAt: { not: null },
      module: { archivedAt: null },
      track: { archivedAt: null, publishedAt: { not: null } },
    },
    select: { id: true, trackId: true },
  });
  if (!lesson) notFound('Lesson not found.');

  const pathData = await loadOrderedStudentCourseData(
    tx,
    principal.tenantId,
    principal.student.id,
    lesson.trackId
  );
  const entry = pathData.orderedLessons.find((l) => l.id === lesson.id);
  if (!entry) notFound('Lesson not found.');
  if (!entry.isUnlocked) {
    throw new ApiError(403, 'lesson_locked', 'Complete the previous lesson first.');
  }
  return { lessonId: lesson.id, trackId: lesson.trackId };
}

export async function getStudentLesson(
  principal: SessionPrincipal,
  lessonId: string
): Promise<StudentLessonPayload> {
  const student = requireActiveStudent(principal);
  const db = getPrismaClient();
  await verifyActiveStudentInDb(db, student);

  const lesson = await db.courseLesson.findFirst({
    where: {
      tenantId: student.tenantId,
      id: lessonId,
      archivedAt: null,
      publishedAt: { not: null },
      module: { archivedAt: null },
      track: { archivedAt: null, publishedAt: { not: null } },
    },
    select: {
      id: true,
      trackId: true,
      moduleId: true,
      title: true,
      summary: true,
      lessonKind: true,
      estimatedMinutes: true,
      videoUrl: true,
      infographicUrl: true,
      htmlContent: true,
      htmlAssetUrl: true,
      markdownNotes: true,
      requiresQuizPass: true,
      conceptTags: true,
      module: { select: { title: true } },
      // Public prompt projection ONLY — correctOptionId and explanation are NEVER selected here.
      questions: {
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
        select: {
          id: true,
          sortOrder: true,
          prompt: true,
          optionsJson: true,
          hint: true,
          conceptTags: true,
        },
      },
    },
  });
  if (!lesson) notFound('Lesson not found.');

  const pathData = await loadOrderedStudentCourseData(
    db,
    student.tenantId,
    student.student.id,
    lesson.trackId
  );
  const entry = pathData.orderedLessons.find((l) => l.id === lesson.id);
  if (!entry) notFound('Lesson not found.');
  if (!entry.isUnlocked) {
    throw new ApiError(403, 'lesson_locked', 'Complete the previous lesson first.');
  }

  const checkpointRow = await db.studentLessonCheckpoint.findUnique({
    where: {
      tenantId_studentId_lessonId: {
        tenantId: student.tenantId,
        studentId: student.student.id,
        lessonId: lesson.id,
      },
    },
    select: {
      lessonId: true,
      stateJson: true,
      schemaVersion: true,
      progressPct: true,
      resumeLabel: true,
      savedAt: true,
      updatedAt: true,
    },
  });

  const checkpoint =
    checkpointRow &&
    checkpointRow.stateJson &&
    typeof checkpointRow.stateJson === 'object' &&
    !Array.isArray(checkpointRow.stateJson)
      ? {
          lessonId: checkpointRow.lessonId,
          state: checkpointRow.stateJson as Record<string, unknown>,
          schemaVersion: checkpointRow.schemaVersion,
          progressPct: checkpointRow.progressPct,
          resumeLabel: checkpointRow.resumeLabel,
          savedAt: checkpointRow.savedAt.toISOString(),
          updatedAt: checkpointRow.updatedAt.toISOString(),
        }
      : null;

  return {
    id: lesson.id,
    courseId: pathData.course.id,
    courseTitle: pathData.course.title,
    moduleId: lesson.moduleId,
    moduleTitle: lesson.module.title,
    title: lesson.title,
    summary: lesson.summary,
    lessonKind: lesson.lessonKind as CourseLessonKind,
    estimatedMinutes: lesson.estimatedMinutes,
    videoUrl: lesson.videoUrl,
    infographicUrl: lesson.infographicUrl,
    htmlContent: lesson.htmlContent,
    htmlAssetUrl: lesson.htmlAssetUrl,
    markdownNotes: lesson.markdownNotes,
    requiresQuizPass: lesson.requiresQuizPass,
    conceptTags: lesson.conceptTags,
    status: entry.status,
    bestScorePct: entry.bestScorePct,
    attemptsCount: entry.attemptsCount,
    nextLessonId: pathData.orderedLessons[pathData.orderedLessons.indexOf(entry) + 1]?.id ?? null,
    checkpoint,
    questions: lesson.questions.map((q) => ({
      id: q.id,
      sortOrder: q.sortOrder,
      prompt: q.prompt,
      options: asOptions(q.optionsJson),
      hint: q.hint,
      conceptTags: q.conceptTags,
    })),
  };
}

export async function submitStudentLessonAction(
  principal: SessionPrincipal,
  lessonId: string,
  input: SubmitLessonCheckInput
): Promise<SubmitLessonCheckResult> {
  const student = requireActiveStudent(principal);

  return getPrismaClient().$transaction(async (tx) => {
    await verifyActiveStudentInDb(tx, student);

    const lesson = await tx.courseLesson.findFirst({
      where: {
        tenantId: student.tenantId,
        id: lessonId,
        archivedAt: null,
        publishedAt: { not: null },
        module: { archivedAt: null },
        track: { archivedAt: null, publishedAt: { not: null } },
      },
      select: {
        id: true,
        trackId: true,
        requiresQuizPass: true,
        conceptTags: true,
        track: { select: { title: true } },
        questions: {
          orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
          select: {
            id: true,
            correctOptionId: true,
            explanation: true,
            conceptTags: true,
          },
        },
      },
    });
    if (!lesson) notFound('Lesson not found.');

    const beforePath = await loadOrderedStudentCourseData(
      tx,
      student.tenantId,
      student.student.id,
      lesson.trackId
    );
    const entry = beforePath.orderedLessons.find((l) => l.id === lesson.id);
    if (!entry) notFound('Lesson not found.');
    if (!entry.isUnlocked) {
      throw new ApiError(403, 'lesson_locked', 'Complete the previous lesson first.');
    }

    const key = {
      tenantId: student.tenantId,
      studentId: student.student.id,
      lessonId: lesson.id,
    };
    const existing = await tx.studentLessonProgress.findUnique({
      where: { tenantId_studentId_lessonId: key },
    });
    const now = new Date();

    if (input.kind === 'quiz_submit') {
      if (lesson.questions.length === 0) {
        throw new ApiError(400, 'validation_failed', 'This lesson does not have quiz questions.');
      }
      const submittedMap = new Map(
        input.answers.map((answer) => [answer.questionId, answer.selectedOptionId])
      );
      let correctCount = 0;
      const results: StudentQuestionGradeResult[] = lesson.questions.map((question) => {
        const selected = submittedMap.get(question.id);
        const isCorrect = selected === question.correctOptionId;
        if (isCorrect) correctCount += 1;
        return {
          questionId: question.id,
          isCorrect,
          explanation: question.explanation,
        };
      });

      const scorePct = Math.round((correctCount / lesson.questions.length) * 100);
      const passed = scorePct >= QUIZ_PASS_THRESHOLD_PCT;
      const nextStatus: LessonProgressStatus =
        passed || existing?.status === 'completed' ? 'completed' : 'in_progress';
      const nextBestScore = Math.max(existing?.bestScorePct ?? 0, scorePct);
      const nextAttempts = (existing?.attemptsCount ?? 0) + 1;
      const completedAt =
        nextStatus === 'completed' ? (existing?.completedAt ?? now) : null;

      await tx.studentLessonProgress.upsert({
        where: { tenantId_studentId_lessonId: key },
        create: {
          ...key,
          trackId: lesson.trackId,
          status: nextStatus,
          bestScorePct: nextBestScore,
          attemptsCount: nextAttempts,
          completedAt,
          lastActivityAt: now,
        },
        update: {
          status: nextStatus,
          bestScorePct: nextBestScore,
          attemptsCount: nextAttempts,
          completedAt,
          lastActivityAt: now,
        },
      });

      await enrollAndRecordLessonQuizReviewsTx(tx, {
        tenantId: student.tenantId,
        studentId: student.student.id,
        trackId: lesson.trackId,
        courseTitle: lesson.track.title,
        lessonId: lesson.id,
        lessonConceptTags: lesson.conceptTags,
        gradedQuestions: lesson.questions.map((question) => {
          const selected = submittedMap.get(question.id) ?? '';
          return {
            questionId: question.id,
            questionConceptTags: question.conceptTags,
            selectedOptionId: selected,
            isCorrect: selected === question.correctOptionId,
          };
        }),
        now,
      });

      const newlyCompleted = nextStatus === 'completed' && existing?.status !== 'completed';
      await recordStudentDailyActivityTx(tx, {
        tenantId: student.tenantId,
        studentId: student.student.id,
        quizSubmissionsDelta: 1,
        lessonsCompletedDelta: newlyCompleted ? 1 : 0,
        now,
      });

      const afterStats = computePathStats(beforePath.orderedLessons, lesson.id, nextStatus);
      return {
        lessonId: lesson.id,
        status: nextStatus,
        scorePct,
        passed,
        bestScorePct: nextBestScore,
        attemptsCount: nextAttempts,
        nextLessonId: afterStats.nextLessonId,
        courseProgressPct: afterStats.courseProgressPct,
        results,
      };
    }

    // kind === 'complete'
    if (lesson.requiresQuizPass && lesson.questions.length > 0) {
      throw new ApiError(
        400,
        'quiz_required',
        'Pass the lesson check before marking this lesson complete.'
      );
    }

    const nextBestScore =
      input.scorePct !== undefined
        ? Math.max(existing?.bestScorePct ?? 0, input.scorePct)
        : (existing?.bestScorePct ?? null);
    const nextAttempts = existing?.attemptsCount ?? 0;
    const completedAt = existing?.completedAt ?? now;

    await tx.studentLessonProgress.upsert({
      where: { tenantId_studentId_lessonId: key },
      create: {
        ...key,
        trackId: lesson.trackId,
        status: 'completed',
        bestScorePct: nextBestScore,
        attemptsCount: nextAttempts,
        completedAt,
        lastActivityAt: now,
      },
      update: {
        status: 'completed',
        bestScorePct: nextBestScore,
        completedAt,
        lastActivityAt: now,
      },
    });

    await ensureLessonReviewCardsEnrolledTx(tx, {
      tenantId: student.tenantId,
      studentId: student.student.id,
      trackId: lesson.trackId,
      lessonId: lesson.id,
      questionIds: lesson.questions.map((q) => q.id),
      now,
    });

    const newlyCompleted = existing?.status !== 'completed';
    if (newlyCompleted) {
      await recordStudentDailyActivityTx(tx, {
        tenantId: student.tenantId,
        studentId: student.student.id,
        lessonsCompletedDelta: 1,
        now,
      });
    }

    const afterStats = computePathStats(beforePath.orderedLessons, lesson.id, 'completed');
    return {
      lessonId: lesson.id,
      status: 'completed',
      scorePct: input.scorePct ?? null,
      passed: null,
      bestScorePct: nextBestScore,
      attemptsCount: nextAttempts,
      nextLessonId: afterStats.nextLessonId,
      courseProgressPct: afterStats.courseProgressPct,
    };
  });
}
