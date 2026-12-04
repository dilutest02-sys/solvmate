import assert from 'node:assert/strict';
import type { StudentSessionPrincipal, TeacherSessionPrincipal } from '../../lib/identity/contracts';
import { endOfDayInKolkata } from '../../lib/lab-studio/expiry';
import type { PrismaClient } from '../../lib/server/generated/prisma/client';
import { ApiError } from '../../lib/server/http';
import {
  archiveLabResource,
  createLabResource,
  decideLabRequest,
  listLabCatalogue,
  listLabGrantsForOwner,
  listLabRequestsForOwner,
  listLabRequestsForStudent,
  listLabResourcesForOwner,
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
  const raceLab = 'race-lab';
  const foreignLab = 'foreign-lab';
  const grantKey = (studentId: string, resourceId: string) => ({
    tenantId_studentId_resourceId: { tenantId, studentId, resourceId },
  });

  // Both decisions must finish their read before either can claim the row, so
  // hold the request row in a separate transaction and wait until both updates
  // are visibly blocked. This makes the concurrency assertion deterministic.
  async function waitForDecisionLockWaiters(expected: number): Promise<void> {
    for (let attempt = 0; attempt < 200; attempt += 1) {
      const waiting = await db.$queryRaw<Array<{ count: bigint }>>`
        SELECT count(*)::bigint AS count
        FROM pg_stat_activity
        WHERE datname = current_database()
          AND wait_event_type = 'Lock'
          AND query ILIKE '%LabAccessRequest%'
          AND pid <> pg_backend_pid()
      `;
      if (Number(waiting[0]?.count ?? 0) >= expected) return;
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    throw new Error('Concurrent decisions never blocked on the request row.');
  }

  await db.student.updateMany({ where: { tenantId }, data: { status: 'active' } });
  await db.labResource.createMany({
    data: [
      { tenantId, id: inbox, kind: 'email_resource', label: 'Shared inbox' },
      { tenantId, id: browserLab, kind: 'lab_environment', label: 'Browser lab' },
      { tenantId, id: reviewLab, kind: 'email_resource', label: 'Review inbox' },
      { tenantId, id: raceLab, kind: 'lab_environment', label: 'Race lab' },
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

  const expiryBefore = endOfDayInKolkata(new Date());
  const grant = await decideLabRequest(owner, { requestId: request.id, decision: 'approve' });
  assert.equal(grant.status, 'active');
  assert.equal(grant.resourceId, inbox);
  assert.deepEqual(await listLabRequestsForOwner(owner), []);
  assert.deepEqual((await listLabGrantsForOwner(owner)).map(row => row.resourceId), [inbox]);
  await requireLabResourceAccess(first, inbox);
  assert.deepEqual((await listLabResourcesForStudent(first)).map((row) => row.id), [inbox]);
  assert.ok(new Date(grant.expiresAt).getTime() > Date.now());
  const expiryAfter = endOfDayInKolkata(new Date());
  assert.ok([expiryBefore.toISOString(), expiryAfter.toISOString()].includes(grant.expiresAt));
  console.log('PASS approval grants access immediately, including for an open session');
  checks += 1;

  console.log('PASS the default approval expires at 23:59:59.999 IST today, not 24 hours later');
  checks += 1;

  assert.deepEqual(await decideLabRequest(owner, { requestId: request.id, decision: 'approve' }), grant);
  assert.equal(await db.auditEvent.count({ where: { tenantId, action: 'lab.grant.approved' } }), 1);
  console.log('PASS a repeated approval returns the same grant and writes one audit event');
  checks += 1;

  const secondRequest = await requestLabResource(first, browserLab);
  await decideLabRequest(owner, { requestId: secondRequest.id, decision: 'approve' });

  // Revoke-before-approve ordering: expire the old grant, revoke it, then let a
  // new approval reactivate access. Approval is the later write and wins.
  await db.labAccessRequest.update({
    where: { tenantId_id: { tenantId, id: secondRequest.id } },
    data: { decidedAt: new Date(Date.now() - 2 * DAY_MS) },
  });
  await db.labAccessGrant.update({
    where: grantKey(first.student.id, browserLab),
    data: { expiresAt: new Date(Date.now() - 1_000) },
  });
  const reRequest = await requestLabResource(first, browserLab);
  await revokeLabGrant(owner, { studentId: first.student.id, resourceId: browserLab });
  const reactivated = await decideLabRequest(owner, { requestId: reRequest.id, decision: 'approve' });
  assert.equal(reactivated.status, 'active');
  assert.equal(await db.labAccessGrant.count({ where: { tenantId, studentId: first.student.id, resourceId: browserLab } }), 1);
  assert.equal(await db.auditEvent.count({ where: { tenantId, action: 'lab.grant.revoked' } }), 1);

  // Approve-before-revoke ordering: the live grant is revoked, and the repeat
  // revoke is a no-op. Each grant cycle gets exactly one revocation audit.
  await revokeLabGrant(owner, { studentId: first.student.id, resourceId: browserLab });
  await revokeLabGrant(owner, { studentId: first.student.id, resourceId: browserLab });
  await assert.rejects(requireLabResourceAccess(first, browserLab), hasStatus(404));
  assert.equal(await db.auditEvent.count({ where: { tenantId, action: 'lab.grant.revoked' } }), 2);
  console.log('PASS revocation is idempotent and both approve/revoke orderings are audited');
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
  // A retry after the commit replays the decision: it must not write a second
  // audit or re-open the request.
  const deniedAgain = await decideLabRequest(owner, { requestId: denial.id, decision: 'deny', note: 'Not this week.' });
  assert.equal((deniedAgain as { status: string }).status, 'denied');
  assert.equal(
    await db.auditEvent.count({ where: { tenantId, operationKey: `lab.grant.denied.v1:${denial.id}` } }),
    1
  );
  const visible = await listLabRequestsForStudent(first);
  const deniedRow = visible.find((row) => row.id === denial.id);
  assert.ok(deniedRow);
  assert.equal(deniedRow.status, 'denied');
  assert.equal(deniedRow.resourceLabel, 'Review inbox');
  assert.equal(deniedRow.note, 'Not this week.');
  assert.ok(deniedRow.decidedAt);
  assert.ok(deniedRow.retryAt);
  assert.equal(
    new Date(deniedRow.retryAt).getTime() - new Date(deniedRow.decidedAt).getTime(),
    DAY_MS
  );
  console.log('PASS a denied request exposes its reason, decision time, and exact retry time');
  checks += 1;

  await assert.rejects(requestLabResource(first, reviewLab), hasStatus(409));
  await db.labAccessRequest.updateMany({
    where: { tenantId, studentId: first.student.id, resourceId: reviewLab, status: 'denied' },
    data: { decidedAt: new Date(Date.now() - DAY_MS) },
  });
  const retryRequest = await requestLabResource(first, reviewLab);
  assert.equal(retryRequest.status, 'pending');
  const ownerQueue = await listLabRequestsForOwner(owner);
  const repeated = ownerQueue.find((row) => row.id === retryRequest.id);
  assert.ok(repeated?.priorDenial);
  assert.equal(repeated.priorDenial.note, 'Not this week.');
  console.log('PASS a denial can be retried after 24 hours and the Owner sees the prior denial');
  checks += 1;

  await db.labAccessRequest.create({
    data: {
      tenantId,
      id: 'lab-request-stale-denial',
      studentId: first.student.id,
      resourceId: inbox,
      status: 'denied',
      requestedAt: new Date(Date.now() - 40 * DAY_MS),
      decidedAt: new Date(Date.now() - 40 * DAY_MS),
      note: 'Too old to keep in the list.',
    },
  });
  const windowed = await listLabRequestsForStudent(first);
  assert.ok(windowed.some((row) => row.id === denial.id), 'a recent denial stays visible');
  assert.ok(!windowed.some((row) => row.id === 'lab-request-stale-denial'), 'a stale denial leaves the list');
  assert.equal(
    await db.labAccessRequest.count({ where: { tenantId, id: 'lab-request-stale-denial' } }),
    1,
    'the stale record remains in the database'
  );
  console.log('PASS decided requests leave the student list after 30 days while the record remains');
  checks += 1;

  const raceRequest = await requestLabResource(second, raceLab);
  let releaseLock!: () => void;
  const lockGate = new Promise<void>((resolve) => { releaseLock = resolve; });
  let lockAcquired!: () => void;
  const acquired = new Promise<void>((resolve) => { lockAcquired = resolve; });
  const blocker = db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "LabAccessRequest" WHERE "tenantId" = ${tenantId} AND "id" = ${raceRequest.id} FOR UPDATE`;
    lockAcquired();
    await lockGate;
  }, { maxWait: 30_000, timeout: 30_000 });
  await acquired;
  const decisions = Promise.allSettled([
    decideLabRequest(owner, { requestId: raceRequest.id, decision: 'approve' }),
    decideLabRequest(owner, { requestId: raceRequest.id, decision: 'approve' }),
  ]);
  try {
    await waitForDecisionLockWaiters(2);
  } finally {
    releaseLock();
  }
  await blocker;
  const outcomes = await decisions;
  try {
    assert.equal(outcomes.filter((outcome) => outcome.status === 'fulfilled').length, 1);
    const loser = outcomes.find((outcome) => outcome.status === 'rejected');
    assert(loser?.status === 'rejected');
    assert.ok(loser.reason instanceof ApiError && loser.reason.status === 409);
    assert.equal(await db.labAccessGrant.count({ where: { tenantId, studentId: second.student.id, resourceId: raceLab } }), 1);
    assert.equal(
      await db.auditEvent.count({ where: { tenantId, operationKey: `lab.grant.approved.v1:${raceRequest.id}` } }),
      1
    );
    console.log('PASS concurrent approvals write one grant and one audit, and the loser gets 409');
    checks += 1;
  } finally {
    await db.labAccessGrant.deleteMany({ where: { tenantId, studentId: second.student.id, resourceId: raceLab } });
    await db.labAccessRequest.deleteMany({ where: { tenantId, id: raceRequest.id } });
    // AuditEvent is append-only by database trigger; the disposable database
    // removes it when the verification run ends.
    await db.labResource.deleteMany({ where: { tenantId, id: raceLab } });
  }


  const created = await createLabResource(owner, {
    kind: 'email_resource',
    label: '  Managed   inbox  ',
  });
  assert.equal(created.label, 'Managed inbox');
  assert.equal(created.archivedAt, null);
  assert.ok((await listLabResourcesForOwner(owner)).some((row) => row.id === created.id));
  assert.ok((await listLabCatalogue(first)).some((row) => row.id === created.id));
  await assert.rejects(
    createLabResource(owner, { kind: 'email_resource', label: 'managed inbox' }),
    hasStatus(409)
  );
  await assert.rejects(
    createLabResource(first, { kind: 'email_resource', label: 'Student attempt' }),
    hasStatus(403)
  );
  await assert.rejects(
    createLabResource({ ...owner, isOwner: false }, { kind: 'email_resource', label: 'Non-owner attempt' }),
    hasStatus(403)
  );
  assert.equal(
    await db.auditEvent.count({ where: { tenantId, operationKey: `lab.resource.created.v1:${created.id}` } }),
    1
  );
  console.log('PASS the Owner can add a resource while students and non-owners cannot');
  checks += 1;

  const managedRequest = await requestLabResource(first, created.id);
  await assert.rejects(archiveLabResource(owner, created.id), hasStatus(409));
  console.log('PASS a resource with a waiting request cannot be archived out from under the student');
  checks += 1;

  await decideLabRequest(owner, { requestId: managedRequest.id, decision: 'approve' });
  const revocationsBefore = await db.auditEvent.count({ where: { tenantId, action: 'lab.grant.revoked' } });
  const archived = await archiveLabResource(owner, created.id);
  assert.ok(archived.archivedAt);
  assert.ok(!(await listLabCatalogue(first)).some((row) => row.id === created.id));
  await assert.rejects(requireLabResourceAccess(first, created.id), hasStatus(404));
  await assert.rejects(requestLabResource(first, created.id), hasStatus(404));
  assert.equal(
    (await listLabGrantsForOwner(owner)).find((row) => row.resourceId === created.id)?.status,
    'revoked'
  );
  assert.equal(
    await db.auditEvent.count({ where: { tenantId, action: 'lab.grant.revoked' } }),
    revocationsBefore + 1
  );
  const archivedAgain = await archiveLabResource(owner, created.id);
  assert.equal(archivedAgain.archivedAt, archived.archivedAt);
  assert.equal(
    await db.auditEvent.count({ where: { tenantId, operationKey: `lab.resource.archived.v1:${created.id}` } }),
    1
  );
  console.log('PASS archiving hides the resource, stops access and repeats without another audit');
  checks += 1;

  const archivedRequest = (await listLabRequestsForStudent(first)).find((row) => row.id === managedRequest.id);
  assert.equal(archivedRequest?.resourceLabel, 'Managed inbox');
  assert.ok((await listLabResourcesForOwner(owner)).some((row) => row.id === created.id && row.archivedAt));
  console.log('PASS an archived resource keeps its request and grant history readable');
  checks += 1;

  assert.equal(await db.labAccessGrant.count({ where: { tenantId, studentId: second.student.id } }), 0);
  return checks;
}
