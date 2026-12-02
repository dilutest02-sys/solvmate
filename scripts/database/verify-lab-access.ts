import assert from 'node:assert/strict';
import type { StudentSessionPrincipal, TeacherSessionPrincipal } from '../../lib/identity/contracts';
import type { PrismaClient } from '../../lib/server/generated/prisma/client';
import { ApiError } from '../../lib/server/http';
import {
  decideLabRequest,
  listLabGrantsForOwner,
  listLabRequestsForOwner,
  listLabRequestsForStudent,
  listLabResourcesForStudent,
  requestLabResource,
  requireLabResourceAccess,
  revokeLabGrant,
} from '../../lib/server/lab-studio/access';

const DAY_MS = 86_400_000;

function hasStatus(status: number) {
  return (error: unknown) => error instanceof ApiError && error.status === status;
}

export async function verifyLabAccess(
  db: PrismaClient,
  tenantId: string,
  otherTenantId: string
): Promise<number> {
  let checks = 0;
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
  const inbox = 'lab-inbox';
  const browserLab = 'browser-lab';
  const reviewLab = 'review-lab';
  const foreignLab = 'foreign-lab';
  const grantKey = (studentId: string, resourceId: string) => ({
    tenantId_studentId_resourceId: { tenantId, studentId, resourceId },
  });

  await db.student.updateMany({ where: { tenantId }, data: { status: 'active' } });
  await db.labResource.createMany({
    data: [
      { tenantId, id: inbox, kind: 'email_resource', label: 'Shared inbox' },
      { tenantId, id: browserLab, kind: 'lab_environment', label: 'Browser lab' },
      { tenantId, id: reviewLab, kind: 'email_resource', label: 'Review inbox' },
      { tenantId: otherTenantId, id: foreignLab, kind: 'lab_environment', label: 'Foreign lab' },
    ],
  });

  await db.student.update({ where: { tenantId_id: { tenantId, id: first.student.id } }, data: { status: 'awaiting_activation' } });
  const pending: StudentSessionPrincipal = {
    ...first, student: { ...first.student, status: 'awaiting_activation' },
  };
  await db.labAccessGrant.create({
    data: {
      tenantId, studentId: first.student.id, resourceId: inbox, status: 'active',
      expiresAt: new Date(Date.now() + DAY_MS), operationKey: 'fixture.pending',
    },
  });
  await assert.rejects(listLabResourcesForStudent(pending), hasStatus(403));
  await assert.rejects(requireLabResourceAccess(pending, inbox), hasStatus(403));
  await db.labAccessGrant.deleteMany({ where: { tenantId, studentId: first.student.id } });
  await db.student.update({ where: { tenantId_id: { tenantId, id: first.student.id } }, data: { status: 'active' } });
  console.log('PASS pending students are refused even when a grant row exists');
  checks += 1;

  const request = await requestLabResource(first, inbox);
  assert.equal(request.status, 'pending');
  assert.deepEqual((await listLabRequestsForOwner(owner)).map(row => row.id), [request.id]);
  assert.deepEqual(await listLabGrantsForOwner(owner), []);
  assert.equal((await requestLabResource(first, inbox)).id, request.id);
  assert.equal(await db.labAccessRequest.count({ where: { tenantId, studentId: first.student.id, resourceId: inbox } }), 1);
  await assert.rejects(
    db.labAccessRequest.create({ data: { tenantId, studentId: first.student.id, resourceId: inbox } }),
    (error) => (error as { code?: string }).code === 'P2002'
  );
  console.log('PASS a student request is idempotent and the database keeps one open request');
  checks += 1;

  await assert.rejects(decideLabRequest(first, { requestId: request.id, decision: 'approve' }), hasStatus(403));
  await assert.rejects(decideLabRequest({ ...owner, isOwner: false }, { requestId: request.id, decision: 'approve' }), hasStatus(403));
  await assert.rejects(decideLabRequest({ ...owner, userId: 'ghost-owner' }, { requestId: request.id, decision: 'approve' }), hasStatus(403));
  await assert.rejects(
    decideLabRequest(
      { ...owner, tenantId: otherTenantId, userId: `${otherTenantId}-owner` },
      { requestId: request.id, decision: 'approve' }
    ),
    hasStatus(404)
  );
  console.log('PASS only the current Owner of the request tenant can decide it');
  checks += 1;

  const grant = await decideLabRequest(owner, { requestId: request.id, decision: 'approve' });
  assert.equal(grant.status, 'active');
  assert.equal(grant.resourceId, inbox);
  assert.deepEqual(await listLabRequestsForOwner(owner), []);
  assert.deepEqual((await listLabGrantsForOwner(owner)).map(row => row.resourceId), [inbox]);
  await requireLabResourceAccess(first, inbox);
  assert.deepEqual((await listLabResourcesForStudent(first)).map((row) => row.id), [inbox]);
  assert.ok(new Date(grant.expiresAt).getTime() > Date.now());
  console.log('PASS approval grants access immediately, including for an open session');
  checks += 1;

  assert.deepEqual(await decideLabRequest(owner, { requestId: request.id, decision: 'approve' }), grant);
  assert.equal(await db.auditEvent.count({ where: { tenantId, action: 'lab.grant.approved' } }), 1);
  console.log('PASS a repeated approval returns the same grant and writes one audit event');
  checks += 1;

  const secondRequest = await requestLabResource(first, browserLab);
  await decideLabRequest(owner, { requestId: secondRequest.id, decision: 'approve' });
  await revokeLabGrant(owner, { studentId: first.student.id, resourceId: browserLab });
  await revokeLabGrant(owner, { studentId: first.student.id, resourceId: browserLab });
  await assert.rejects(requireLabResourceAccess(first, browserLab), hasStatus(404));
  assert.equal(await db.auditEvent.count({ where: { tenantId, action: 'lab.grant.revoked' } }), 1);
  console.log('PASS revocation denies the next request and is idempotent');
  checks += 1;

  await db.labAccessGrant.update({
    where: grantKey(first.student.id, inbox),
    data: { expiresAt: new Date(Date.now() - 1_000) },
  });
  await assert.rejects(requireLabResourceAccess(first, inbox), hasStatus(404));
  assert.deepEqual(await listLabResourcesForStudent(first), []);
  console.log('PASS an expired grant is denied without any background job');
  checks += 1;

  await db.student.update({ where: { tenantId_id: { tenantId, id: first.student.id } }, data: { status: 'suspended' } });
  await db.labAccessGrant.update({
    where: grantKey(first.student.id, inbox),
    data: { status: 'active', expiresAt: new Date(Date.now() + DAY_MS) },
  });
  // The session projection still says active; the database refuses the grant, so
  // the answer is 404 rather than 403 and a stale session cannot keep access.
  await assert.rejects(requireLabResourceAccess(first, inbox), hasStatus(404));
  await db.student.update({ where: { tenantId_id: { tenantId, id: first.student.id } }, data: { status: 'active' } });
  console.log('PASS a suspended student loses a live grant even with a stale session');
  checks += 1;

  await assert.rejects(requireLabResourceAccess(first, foreignLab), hasStatus(404));
  await assert.rejects(requestLabResource(first, foreignLab), hasStatus(404));
  await assert.rejects(decideLabRequest(owner, { requestId: secondRequest.id, decision: 'deny' }), hasStatus(409));
  console.log('PASS cross-tenant resources never satisfy a request and decided requests are final');
  checks += 1;

  const denial = await requestLabResource(first, reviewLab);
  const denied = await decideLabRequest(owner, { requestId: denial.id, decision: 'deny', note: 'Not this week.' });
  assert.equal((denied as { status: string }).status, 'denied');
  const visible = await listLabRequestsForStudent(first);
  assert.ok(visible.some((row) => row.id === denial.id && row.status === 'denied' && row.note === 'Not this week.'));
  await assert.rejects(requestLabResource(first, reviewLab), hasStatus(409));
  await db.labAccessRequest.updateMany({
    where: { tenantId, studentId: first.student.id, resourceId: reviewLab, status: 'denied' },
    data: { decidedAt: new Date(Date.now() - 2 * DAY_MS) },
  });
  assert.equal((await requestLabResource(first, reviewLab)).status, 'pending');
  console.log('PASS a denial stays visible with its reason and can be retried after 24 hours');
  checks += 1;

  assert.equal(await db.labAccessGrant.count({ where: { tenantId, studentId: second.student.id } }), 0);
  return checks;
}
