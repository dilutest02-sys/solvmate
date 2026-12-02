import type { SessionPrincipal } from '@/lib/identity/contracts';
import type { PilotAssignmentInput, PilotAssignmentOptions, PilotAssignmentSummary, PilotCourseSummary } from '@/lib/pilot/contracts';
import { getPrismaClient } from '../db/client';
import type { Prisma } from '../generated/prisma/client';
import { ApiError } from '../http';

function forbidden(): never {
  throw new ApiError(403, 'forbidden', 'This account does not have access.');
}

function notFound(): never {
  throw new ApiError(404, 'not_found', 'The requested record was not found.');
}

function studentMembership(tenantId: string): Prisma.StudentWhereInput {
  return {
    tenantId,
    membership: { revokedAt: null, role: 'student', user: { disabledAt: null } },
  };
}

function activeStudent(tenantId: string): Prisma.StudentWhereInput {
  return { ...studentMembership(tenantId), status: 'active' };
}

function requireOwner(principal: SessionPrincipal) {
  if (principal.kind !== 'teacher' || !principal.isOwner) forbidden();
  return principal;
}

async function verifyCurrentOwner(
  db: Prisma.TransactionClient,
  principal: ReturnType<typeof requireOwner>
) {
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

function studentAssignments(principal: SessionPrincipal): Prisma.PilotCourseAssignmentWhereInput {
  if (principal.kind !== 'student' || principal.student.status !== 'active') forbidden();
  return {
    tenantId: principal.tenantId,
    studentId: principal.student.id,
    student: { ...activeStudent(principal.tenantId), userId: principal.userId },
    track: { archivedAt: null },
  };
}

export async function listPilotCourses(principal: SessionPrincipal): Promise<PilotCourseSummary[]> {
  const where = studentAssignments(principal);
  const rows = await getPrismaClient().pilotCourseAssignment.findMany({
    where,
    select: { track: { select: { id: true, title: true } } },
    orderBy: [{ track: { title: 'asc' } }, { trackId: 'asc' }],
  });
  return rows.map(({ track }) => track);
}

// Pass the same transaction used by a protected progress write so the access
// check runs within that operation. The track ID comes from the scoped content.
export async function requirePilotCourseAccess(
  principal: SessionPrincipal,
  trackId: string,
  db: Prisma.TransactionClient = getPrismaClient()
): Promise<void> {
  const assignment = await db.pilotCourseAssignment.findFirst({
    where: { ...studentAssignments(principal), trackId },
    select: { trackId: true },
  });
  if (!assignment) notFound();
}

export async function listPilotAssignmentOptions(principal: SessionPrincipal): Promise<PilotAssignmentOptions> {
  const owner = requireOwner(principal);
  const db = getPrismaClient();
  await verifyCurrentOwner(db, owner);
  const [students, courses] = await Promise.all([
    db.student.findMany({
      where: {
        ...studentMembership(owner.tenantId),
        OR: [{ status: 'active' }, { status: 'awaiting_activation', onboardingAt: { not: null } }],
      },
      select: {
        id: true,
        status: true,
        membership: { select: { user: { select: { displayName: true, verifiedEmail: true } } } },
      },
      orderBy: [{ membership: { user: { displayName: 'asc' } } }, { id: 'asc' }],
    }),
    db.track.findMany({
      where: { tenantId: owner.tenantId, archivedAt: null },
      select: { id: true, title: true },
      orderBy: [{ title: 'asc' }, { id: 'asc' }],
    }),
  ]);
  const options: PilotAssignmentOptions = { students: [], pendingStudents: [], courses };
  for (const { id, status, membership: { user } } of students) {
    const group = status === 'active' ? options.students : options.pendingStudents;
    group.push({ id, displayName: user.displayName, email: user.verifiedEmail });
  }
  return options;
}

export async function assignPilotCourse(
  principal: SessionPrincipal,
  input: PilotAssignmentInput
): Promise<PilotAssignmentSummary> {
  const owner = requireOwner(principal);
  const key = { tenantId: owner.tenantId, studentId: input.studentId, trackId: input.trackId };

  return getPrismaClient().$transaction(async (tx) => {
    await verifyCurrentOwner(tx, owner);
    const student = await tx.student.findFirst({
      where: { ...activeStudent(key.tenantId), id: key.studentId },
      select: { id: true },
    });
    const track = await tx.track.findFirst({
      where: { tenantId: key.tenantId, id: key.trackId, archivedAt: null },
      select: { id: true },
    });
    if (!student || !track) notFound();

    // PostgreSQL waits for a competing insert for this key. Only the
    // transaction that inserts the assignment writes its audit event.
    const inserted = await tx.pilotCourseAssignment.createMany({ data: key, skipDuplicates: true });
    if (inserted.count === 1) {
      await tx.auditEvent.create({
        data: {
          tenantId: key.tenantId,
          actorUserId: owner.userId,
          operationKey: `pilot.course.assigned.v1:${JSON.stringify([key.studentId, key.trackId])}`,
          action: 'pilot.course.assigned',
          subjectType: 'student',
          subjectId: key.studentId,
          details: { trackId: key.trackId },
        },
      });
    }
    const grant = await tx.pilotCourseAssignment.findUniqueOrThrow({
      where: { tenantId_studentId_trackId: key },
      select: { createdAt: true },
    });
    return { studentId: key.studentId, trackId: key.trackId, assignedAt: grant.createdAt.toISOString() };
  }, { isolationLevel: 'ReadCommitted' });
}
