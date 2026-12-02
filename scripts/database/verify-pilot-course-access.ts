import assert from 'node:assert/strict';
import type { StudentSessionPrincipal, TeacherSessionPrincipal } from '../../lib/identity/contracts';
import type { PrismaClient } from '../../lib/server/generated/prisma/client';
import { ApiError } from '../../lib/server/http';
import {
  assignPilotCourse,
  listPilotAssignmentOptions,
  listPilotCourses,
  requirePilotCourseAccess,
} from '../../lib/server/pilot/course-access';

function hasStatus(status: number) {
  return (error: unknown) => error instanceof ApiError && error.status === status;
}

export async function verifyPilotCourseAccess(
  db: PrismaClient,
  tenantId: string,
  otherTenantId: string,
  legacyTrackId: string
): Promise<number> {
  const owner: TeacherSessionPrincipal = {
    tenantId, kind: 'teacher', role: 'admin_teacher', isOwner: true,
    userId: `${tenantId}-owner`, displayName: 'Test Owner', email: 'owner@example.invalid',
  };
  const student = (suffix: string): StudentSessionPrincipal => {
    const id = `${tenantId}-${suffix}`;
    return {
      tenantId, userId: id, kind: 'student', role: 'student',
      displayName: 'Test Student', email: 'student@example.invalid',
      student: {
        id, status: 'active', schoolLevel: null, hobbies: [], biggestStudyStruggle: null,
        onboardingCompleted: false, onboardingAt: null, activatedAt: null, enrollment: null,
      },
    };
  };
  const first = student('a');
  const second = student('b');
  const brain = 'brain-mastery-test';
  const reading = 'speed-reading-test';
  const rollback = 'audit-rollback-test';

  await db.track.createMany({
    data: [
      { tenantId, id: brain, title: 'Brain Mastery' },
      { tenantId, id: reading, title: 'Speed Reading' },
      { tenantId, id: rollback, title: 'Audit rollback' },
      { tenantId: otherTenantId, id: 'foreign-test', title: 'Foreign' },
    ],
  });
  const grant = { studentId: first.student.id, trackId: brain };
  await assert.rejects(assignPilotCourse(owner, grant), hasStatus(404));
  await assert.rejects(listPilotCourses({
    ...first, student: { ...first.student, status: 'awaiting_activation' },
  }), hasStatus(403));
  await db.student.updateMany({ where: { tenantId }, data: { status: 'active' } });

  assert.deepEqual(await listPilotCourses(first), []);
  assert.ok(await db.enrollment.findFirst({ where: { tenantId, studentId: first.student.id, trackId: legacyTrackId } }));
  await assert.rejects(requirePilotCourseAccess(first, legacyTrackId), hasStatus(404));
  console.log('PASS pending accounts are blocked and legacy enrollment grants no pilot access');

  const options = await listPilotAssignmentOptions(owner);
  assert.deepEqual(options.students.map(item => item.id).sort(), [first.student.id, second.student.id].sort());
  assert.ok(!options.courses.some(item => item.id === 'foreign-test'));
  await assert.rejects(listPilotAssignmentOptions(first), hasStatus(403));
  await assert.rejects(assignPilotCourse(first, grant), hasStatus(403));
  await assert.rejects(assignPilotCourse({ ...owner, isOwner: false }, grant), hasStatus(403));
  await assert.rejects(assignPilotCourse(owner, { ...grant, studentId: `${otherTenantId}-a` }), hasStatus(404));
  await assert.rejects(assignPilotCourse(owner, { ...grant, trackId: 'foreign-test' }), hasStatus(404));
  console.log('PASS only the current Owner can assign a student and course in their tenant');

  const concurrent = await Promise.all(Array.from({ length: 5 }, () => assignPilotCourse(owner, grant)));
  for (const result of concurrent) assert.deepEqual(result, concurrent[0]);
  assert.deepEqual(await assignPilotCourse(owner, grant), concurrent[0]);
  assert.equal(await db.pilotCourseAssignment.count({ where: { tenantId, ...grant } }), 1);
  assert.equal(await db.auditEvent.count({ where: { tenantId, action: 'pilot.course.assigned' } }), 1);
  console.log('PASS concurrent and repeated requests return one assignment and one audit event');

  await assignPilotCourse(owner, { studentId: first.student.id, trackId: reading });
  await assignPilotCourse(owner, { studentId: second.student.id, trackId: reading });
  assert.deepEqual((await listPilotCourses(first)).map(course => course.id), [brain, reading]);
  assert.deepEqual((await listPilotCourses(second)).map(course => course.id), [reading]);
  await requirePilotCourseAccess(first, brain);
  await assert.rejects(requirePilotCourseAccess(second, brain), hasStatus(404));
  await db.student.update({ where: { tenantId_id: { tenantId, id: first.student.id } }, data: { status: 'suspended' } });
  assert.deepEqual(await listPilotCourses(first), []);
  await assert.rejects(requirePilotCourseAccess(first, brain), hasStatus(404));
  await db.track.update({ where: { tenantId_id: { tenantId, id: reading } }, data: { archivedAt: new Date() } });
  await assert.rejects(requirePilotCourseAccess(second, reading), hasStatus(404));
  console.log('PASS individual and multiple assignments, shared-link denial, and live suspension and archive checks');

  await db.auditEvent.create({
    data: {
      tenantId, actorUserId: owner.userId,
      operationKey: `pilot.course.assigned.v1:${JSON.stringify([second.student.id, rollback])}`,
      action: 'fixture.conflict', subjectType: 'student', subjectId: second.student.id,
      details: {},
    },
  });
  await assert.rejects(assignPilotCourse(owner, { studentId: second.student.id, trackId: rollback }), { code: 'P2002' });
  assert.equal(await db.pilotCourseAssignment.count({ where: { tenantId, trackId: rollback } }), 0);
  console.log('PASS a failed audit leaves no course assignment');
  return 5;
}
