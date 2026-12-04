import type { SessionPrincipal } from '@/lib/identity/contracts';
import type {
  LabDecisionInput,
  LabGrantSummary,
  LabOwnerGrantSummary,
  LabOwnerRequestSummary,
  LabOwnerResourceSummary,
  LabRequestSummary,
  LabResourceCreateInput,
  LabResourceSummary,
  LabRevokeInput,
} from '@/lib/lab-studio/contracts';
import { getPrismaClient } from '../db/client';
import type { Prisma } from '../generated/prisma/client';
import { expiryFor } from '@/lib/lab-studio/expiry';
import { ApiError } from '../http';

const DAY_MS = 86_400_000;
const REQUEST_HISTORY_MS = 30 * DAY_MS;
const TX = { isolationLevel: 'ReadCommitted', maxWait: 30_000, timeout: 60_000 } as const;

function forbidden(): never {
  throw new ApiError(403, 'forbidden', 'This account does not have access.');
}

function notFound(): never {
  throw new ApiError(404, 'not_found', 'The requested record was not found.');
}

function conflict(message: string): never {
  throw new ApiError(409, 'conflict', message);
}

function requireActiveStudent(principal: SessionPrincipal) {
  if (principal.kind !== 'student' || principal.student.status !== 'active') forbidden();
  return principal.student;
}

function requireOwner(principal: SessionPrincipal) {
  if (principal.kind !== 'teacher' || !principal.isOwner) forbidden();
  return principal;
}

// The session projection is never trusted for a decision: ownership is re-read
// from Tenant.ownerUserId and an active admin_teacher membership inside the tx.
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

// A grant only counts while the student is active, the membership is live, the
// user is enabled, the resource is not archived and the expiry is in the future.
function liveGrant(tenantId: string, studentId: string): Prisma.LabAccessGrantWhereInput {
  return {
    tenantId,
    studentId,
    status: 'active',
    expiresAt: { gt: new Date() },
    resource: { archivedAt: null },
    student: {
      status: 'active',
      membership: { revokedAt: null, role: 'student', user: { disabledAt: null } },
    },
  };
}

function toResourceSummary(row: {
  expiresAt: Date;
  resource: { id: string; kind: string; label: string };
}): LabResourceSummary {
  return {
    id: row.resource.id,
    kind: row.resource.kind as LabResourceSummary['kind'],
    label: row.resource.label,
    expiresAt: row.expiresAt.toISOString(),
  };
}

function toRequestSummary(row: {
  id: string;
  studentId: string;
  resourceId: string;
  resource: { label: string };
  status: string;
  requestedAt: Date;
  decidedAt: Date | null;
  note: string | null;
}): LabRequestSummary {
  return {
    id: row.id,
    studentId: row.studentId,
    resourceId: row.resourceId,
    resourceLabel: row.resource.label,
    status: row.status as LabRequestSummary['status'],
    requestedAt: row.requestedAt.toISOString(),
    decidedAt: row.decidedAt?.toISOString() ?? null,
    note: row.note,
    retryAt: row.status === 'approved' || row.status === 'denied'
      ? row.decidedAt
        ? new Date(row.decidedAt.getTime() + DAY_MS).toISOString()
        : null
      : null,
  };
}

export async function listLabResourcesForStudent(
  principal: SessionPrincipal
): Promise<LabResourceSummary[]> {
  const student = requireActiveStudent(principal);
  const rows = await getPrismaClient().labAccessGrant.findMany({
    where: liveGrant(principal.tenantId, student.id),
    select: { expiresAt: true, resource: { select: { id: true, kind: true, label: true } } },
    orderBy: [{ resource: { label: 'asc' } }, { resourceId: 'asc' }],
  });
  return rows.map(toResourceSummary);
}

// Pass the transaction that performs the protected write so the check and the
// write are one atomic operation.
export async function requireLabResourceAccess(
  principal: SessionPrincipal,
  resourceId: string,
  db: Prisma.TransactionClient = getPrismaClient()
): Promise<void> {
  const student = requireActiveStudent(principal);
  const grant = await db.labAccessGrant.findFirst({
    where: { ...liveGrant(principal.tenantId, student.id), resourceId },
    select: { resourceId: true },
  });
  if (!grant) notFound();
}

export async function listLabRequestsForStudent(
  principal: SessionPrincipal
): Promise<LabRequestSummary[]> {
  const student = requireActiveStudent(principal);
  const cutoff = new Date(Date.now() - REQUEST_HISTORY_MS);
  const rows = await getPrismaClient().labAccessRequest.findMany({
    // Keep every pending request visible. Decided history leaves this list 30
    // days after the decision, while the database and audit trail retain it.
    where: {
      tenantId: principal.tenantId,
      studentId: student.id,
      OR: [
        { status: 'pending' },
        { status: 'withdrawn', requestedAt: { gte: cutoff } },
        { decidedAt: { gte: cutoff } },
      ],
    },
    select: {
      id: true, studentId: true, resourceId: true, status: true,
      requestedAt: true, decidedAt: true, note: true,
      resource: { select: { label: true } },
    },
    orderBy: [{ requestedAt: 'desc' }, { id: 'asc' }],
  });
  return rows.map(toRequestSummary);
}

export async function listLabRequestsForOwner(
  principal: SessionPrincipal
): Promise<LabOwnerRequestSummary[]> {
  const owner = requireOwner(principal);
  const db = getPrismaClient();
  await verifyCurrentOwner(db as unknown as Prisma.TransactionClient, owner);
  const rows = await db.labAccessRequest.findMany({
    where: { tenantId: owner.tenantId, status: 'pending' },
    select: {
      id: true, studentId: true, resourceId: true, status: true,
      requestedAt: true, decidedAt: true, note: true,
      resource: { select: { label: true } },
      student: { select: { membership: { select: { user: { select: { displayName: true } } } } } },
    },
    orderBy: [{ requestedAt: 'asc' }, { id: 'asc' }],
  });
  if (rows.length === 0) return [];

  // One batched lookup gives each pending row its most recent visible denial.
  // A denial can only precede the pending request for the same student/resource.
  const cutoff = new Date(Date.now() - REQUEST_HISTORY_MS);
  const denials = await db.labAccessRequest.findMany({
    where: {
      tenantId: owner.tenantId,
      status: 'denied',
      decidedAt: { gte: cutoff },
      OR: rows.map((row) => ({ studentId: row.studentId, resourceId: row.resourceId })),
    },
    select: { studentId: true, resourceId: true, decidedAt: true, note: true },
    orderBy: [{ decidedAt: 'desc' }, { id: 'desc' }],
  });
  const priorDenials = new Map<string, { decidedAt: string; note: string | null }>();
  for (const denial of denials) {
    if (!denial.decidedAt) continue;
    const key = `${denial.studentId}:${denial.resourceId}`;
    if (!priorDenials.has(key)) {
      priorDenials.set(key, { decidedAt: denial.decidedAt.toISOString(), note: denial.note });
    }
  }

  return rows.map((row) => ({
    ...toRequestSummary(row),
    studentName: row.student.membership.user.displayName,
    priorDenial: priorDenials.get(`${row.studentId}:${row.resourceId}`) ?? null,
  }));
}

export async function requestLabResource(
  principal: SessionPrincipal,
  resourceId: string
): Promise<LabRequestSummary> {
  const student = requireActiveStudent(principal);
  const scoped = { tenantId: principal.tenantId, studentId: student.id, resourceId };
  const select = {
    id: true, studentId: true, resourceId: true, status: true,
    requestedAt: true, decidedAt: true, note: true,
    resource: { select: { label: true } },
  } as const;

  return getPrismaClient().$transaction(async (tx) => {
    const resource = await tx.labResource.findFirst({
      where: { tenantId: principal.tenantId, id: resourceId, archivedAt: null },
      select: { id: true },
    });
    if (!resource) notFound();

    const open = await tx.labAccessRequest.findFirst({ where: { ...scoped, status: 'pending' }, select });
    if (open) return toRequestSummary(open);

    // One request per student per resource per 24 hours, counted from the last
    // decision, so a denial cannot be re-sent immediately.
    const last = await tx.labAccessRequest.findFirst({
      where: { ...scoped, status: { in: ['approved', 'denied'] } },
      select: { decidedAt: true },
      orderBy: { decidedAt: 'desc' },
    });
    if (last?.decidedAt && Date.now() - last.decidedAt.getTime() < DAY_MS) {
      conflict('A decision was made less than 24 hours ago.');
    }

    try {
      const created = await tx.labAccessRequest.create({ data: scoped, select });
      return toRequestSummary(created);
    } catch (error) {
      // A competing insert hits the partial unique index; the second caller
      // returns the request that won instead of an error.
      if ((error as { code?: string }).code !== 'P2002') throw error;
      const winner = await tx.labAccessRequest.findFirst({ where: { ...scoped, status: 'pending' }, select });
      if (!winner) throw error;
      return toRequestSummary(winner);
    }
  }, TX);
}

export async function decideLabRequest(
  principal: SessionPrincipal,
  input: LabDecisionInput
): Promise<LabGrantSummary | LabRequestSummary> {
  const owner = requireOwner(principal);
  const tenantId = owner.tenantId;

  return getPrismaClient().$transaction(async (tx) => {
    await verifyCurrentOwner(tx, owner);
    const request = await tx.labAccessRequest.findFirst({
      where: { tenantId, id: input.requestId },
      select: { id: true, studentId: true, resourceId: true, status: true },
    });
    if (!request) notFound();

    const now = new Date();
    const key = { tenantId, studentId: request.studentId, resourceId: request.resourceId };

    if (input.decision === 'deny') {
      if (request.status === 'denied') {
        return toRequestSummary(await tx.labAccessRequest.findUniqueOrThrow({
          where: { tenantId_id: { tenantId, id: request.id } },
          select: {
            id: true, studentId: true, resourceId: true, status: true,
            requestedAt: true, decidedAt: true, note: true,
            resource: { select: { label: true } },
          },
        }));
      }
      if (request.status !== 'pending') conflict('This request already has a decision.');

      // Claim the pending request atomically. Two concurrent decisions both read
      // 'pending'; only the transaction that flips the row first may write the
      // grant and the audit event. The loser gets 409 instead of silently
      // overwriting the winner.
      const claimed = await tx.labAccessRequest.updateMany({
        where: { tenantId, id: request.id, status: 'pending' },
        data: { status: 'denied', decidedAt: now, decidedByUserId: owner.userId, note: input.note ?? null },
      });
      if (claimed.count === 0) conflict('Another Owner decision landed first.');

      const updated = await tx.labAccessRequest.findUniqueOrThrow({
        where: { tenantId_id: { tenantId, id: request.id } },
        select: {
          id: true, studentId: true, resourceId: true, status: true,
          requestedAt: true, decidedAt: true, note: true,
          resource: { select: { label: true } },
        },
      });
      await tx.auditEvent.createMany({
        data: [{
          tenantId, actorUserId: owner.userId,
          operationKey: `lab.grant.denied.v1:${request.id}`,
          action: 'lab.grant.denied', subjectType: 'student', subjectId: request.studentId,
          details: { resourceId: request.resourceId, requestId: request.id },
        }],
        skipDuplicates: true,
      });
      return toRequestSummary(updated);
    }

    if (request.status === 'approved') {
      const existing = await tx.labAccessGrant.findUniqueOrThrow({
        where: { tenantId_studentId_resourceId: key },
        select: { studentId: true, resourceId: true, status: true, expiresAt: true },
      });
      return {
        studentId: existing.studentId,
        resourceId: existing.resourceId,
        status: existing.status as LabGrantSummary['status'],
        expiresAt: existing.expiresAt.toISOString(),
      };
    }
    if (request.status !== 'pending') conflict('This request already has a decision.');

    // Claim first, then write the grant. The row lock survives until commit, so
    // a second concurrent decision fails its claim and returns 409; a retry that
    // starts after the commit sees 'approved' above and replays the grant.
    const claimed = await tx.labAccessRequest.updateMany({
      where: { tenantId, id: request.id, status: 'pending' },
      data: { status: 'approved', decidedAt: now, decidedByUserId: owner.userId, note: input.note ?? null },
    });
    if (claimed.count === 0) conflict('Another Owner decision landed first.');

    const expiresAt = expiryFor(now, input.expiresInDays);
    const grant = await tx.labAccessGrant.upsert({
      where: { tenantId_studentId_resourceId: key },
      create: {
        ...key,
        status: 'active',
        grantedAt: now,
        expiresAt,
        operationKey: `lab.grant.approved.v1:${request.id}`,
      },
      update: {
        status: 'active',
        grantedAt: now,
        expiresAt,
        revokedAt: null,
        revokedByUserId: null,
        operationKey: `lab.grant.approved.v1:${request.id}`,
      },
      select: { studentId: true, resourceId: true, status: true, expiresAt: true },
    });

    await tx.auditEvent.createMany({
      data: [{
        tenantId, actorUserId: owner.userId,
        operationKey: `lab.grant.approved.v1:${request.id}`,
        action: 'lab.grant.approved', subjectType: 'student', subjectId: request.studentId,
        details: { resourceId: request.resourceId, requestId: request.id, expiresAt: expiresAt.toISOString() },
      }],
      skipDuplicates: true,
    });

    return {
      studentId: grant.studentId,
      resourceId: grant.resourceId,
      status: grant.status as LabGrantSummary['status'],
      expiresAt: grant.expiresAt.toISOString(),
    };
  }, TX);
}

export async function revokeLabGrant(
  principal: SessionPrincipal,
  input: LabRevokeInput
): Promise<void> {
  const owner = requireOwner(principal);
  const tenantId = owner.tenantId;

  await getPrismaClient().$transaction(async (tx) => {
    await verifyCurrentOwner(tx, owner);
    const now = new Date();
    const key = { tenantId, studentId: input.studentId, resourceId: input.resourceId };

    // Idempotent by construction: only the first transaction flips a
    // non-revoked grant, and only that transaction writes the audit event.
    const revoked = await tx.labAccessGrant.updateMany({
      where: { ...key, status: { not: 'revoked' } },
      data: { status: 'revoked', revokedAt: now, revokedByUserId: owner.userId },
    });
    if (revoked.count === 0) {
      const existing = await tx.labAccessGrant.findUnique({ where: { tenantId_studentId_resourceId: key }, select: { status: true } });
      if (!existing) notFound();
      return;
    }

    // Key the audit by the grant cycle, not the student/resource pair, so a
    // re-approved grant can be revoked and audited again without duplicates
    // inside one cycle.
    const grant = await tx.labAccessGrant.findUniqueOrThrow({
      where: { tenantId_studentId_resourceId: key },
      select: { operationKey: true },
    });
    await tx.auditEvent.createMany({
      data: [{
        tenantId, actorUserId: owner.userId,
        operationKey: `lab.grant.revoked.v1:${grant.operationKey}`,
        action: 'lab.grant.revoked', subjectType: 'student', subjectId: input.studentId,
        details: { resourceId: input.resourceId },
      }],
      skipDuplicates: true,
    });
  }, TX);
}

const RESOURCE_LABEL_MAX = 120;
const RESOURCE_KINDS = ['email_resource', 'lab_environment'] as const;

function normalizeResourceLabel(value: unknown): string {
  if (typeof value !== 'string') throw new ApiError(400, 'validation_failed', 'Give the resource a name.');
  const label = value.trim().replace(/\s+/g, ' ');
  if (!label || label.length > RESOURCE_LABEL_MAX) {
    throw new ApiError(400, 'validation_failed', 'Keep the resource name between 1 and 120 characters.');
  }
  return label;
}

function normalizeResourceKind(value: unknown): LabResourceCreateInput['kind'] {
  if (!RESOURCE_KINDS.includes(value as LabResourceCreateInput['kind'])) {
    throw new ApiError(400, 'validation_failed', 'Choose email resource or browser lab.');
  }
  return value as LabResourceCreateInput['kind'];
}

function toOwnerResourceSummary(row: {
  id: string;
  kind: string;
  label: string;
  archivedAt: Date | null;
  createdAt: Date;
}): LabOwnerResourceSummary {
  return {
    id: row.id,
    kind: row.kind as LabOwnerResourceSummary['kind'],
    label: row.label,
    archivedAt: row.archivedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

/** All resources, including archived rows, so the Owner can see the full register. */
export async function listLabResourcesForOwner(
  principal: SessionPrincipal
): Promise<LabOwnerResourceSummary[]> {
  const owner = requireOwner(principal);
  const db = getPrismaClient();
  await verifyCurrentOwner(db as unknown as Prisma.TransactionClient, owner);
  const rows = await db.labResource.findMany({
    where: { tenantId: owner.tenantId },
    select: { id: true, kind: true, label: true, archivedAt: true, createdAt: true },
  });
  return rows
    .sort((left, right) => {
      const activeOrder = Number(left.archivedAt !== null) - Number(right.archivedAt !== null);
      return activeOrder || left.label.localeCompare(right.label) || left.id.localeCompare(right.id);
    })
    .map(toOwnerResourceSummary);
}

export async function createLabResource(
  principal: SessionPrincipal,
  input: LabResourceCreateInput
): Promise<LabOwnerResourceSummary> {
  const owner = requireOwner(principal);
  const label = normalizeResourceLabel(input.label);
  const kind = normalizeResourceKind(input.kind);

  return getPrismaClient().$transaction(async (tx) => {
    await verifyCurrentOwner(tx, owner);
    const duplicate = await tx.labResource.findFirst({
      where: { tenantId: owner.tenantId, archivedAt: null, label: { equals: label, mode: 'insensitive' } },
      select: { id: true },
    });
    if (duplicate) conflict('An active resource already uses that name.');

    const resource = await tx.labResource.create({
      data: { tenantId: owner.tenantId, kind, label },
      select: { id: true, kind: true, label: true, archivedAt: true, createdAt: true },
    });
    await tx.auditEvent.createMany({
      data: [{
        tenantId: owner.tenantId,
        actorUserId: owner.userId,
        operationKey: `lab.resource.created.v1:${resource.id}`,
        action: 'lab.resource.created',
        subjectType: 'lab_resource',
        subjectId: resource.id,
        details: { kind: resource.kind, label: resource.label },
      }],
      skipDuplicates: true,
    });
    return toOwnerResourceSummary(resource);
  }, TX);
}

export async function archiveLabResource(
  principal: SessionPrincipal,
  resourceId: string
): Promise<LabOwnerResourceSummary> {
  const owner = requireOwner(principal);
  if (typeof resourceId !== 'string') {
    throw new ApiError(400, 'validation_failed', 'Choose a resource to archive.');
  }
  const id = resourceId.trim();
  if (!id || id.length > 128) {
    throw new ApiError(400, 'validation_failed', 'Choose a resource to archive.');
  }

  return getPrismaClient().$transaction(async (tx) => {
    await verifyCurrentOwner(tx, owner);
    const resource = await tx.labResource.findFirst({
      where: { tenantId: owner.tenantId, id },
      select: { id: true, kind: true, label: true, archivedAt: true, createdAt: true },
    });
    if (!resource) notFound();
    if (resource.archivedAt) return toOwnerResourceSummary(resource);

    // Do not silently decide a waiting student's request. The Owner can deny or
    // approve it first, then archive the resource.
    const pending = await tx.labAccessRequest.count({
      where: { tenantId: owner.tenantId, resourceId: id, status: 'pending' },
    });
    if (pending > 0) conflict('Decide the waiting requests before archiving this resource.');

    const now = new Date();
    const activeGrants = await tx.labAccessGrant.findMany({
      where: { tenantId: owner.tenantId, resourceId: id, status: 'active' },
      select: { studentId: true, operationKey: true },
    });
    if (activeGrants.length > 0) {
      await tx.labAccessGrant.updateMany({
        where: { tenantId: owner.tenantId, resourceId: id, status: 'active' },
        data: { status: 'revoked', revokedAt: now, revokedByUserId: owner.userId },
      });
      await tx.auditEvent.createMany({
        data: activeGrants.map((grant) => ({
          tenantId: owner.tenantId,
          actorUserId: owner.userId,
          operationKey: `lab.grant.revoked.v1:${grant.operationKey}`,
          action: 'lab.grant.revoked',
          subjectType: 'student',
          subjectId: grant.studentId,
          details: { resourceId: id, reason: 'resource_archived' },
        })),
        skipDuplicates: true,
      });
    }

    const archived = await tx.labResource.update({
      where: { tenantId_id: { tenantId: owner.tenantId, id } },
      data: { archivedAt: now },
      select: { id: true, kind: true, label: true, archivedAt: true, createdAt: true },
    });
    await tx.auditEvent.createMany({
      data: [{
        tenantId: owner.tenantId,
        actorUserId: owner.userId,
        operationKey: `lab.resource.archived.v1:${id}`,
        action: 'lab.resource.archived',
        subjectType: 'lab_resource',
        subjectId: id,
        details: { kind: archived.kind, label: archived.label },
      }],
      skipDuplicates: true,
    });
    return toOwnerResourceSummary(archived);
  }, TX);
}

/** Every visible resource, with the student's expiry when they hold a grant. */
export async function listLabCatalogue(principal: SessionPrincipal): Promise<LabResourceSummary[]> {
  const student = requireActiveStudent(principal);
  const rows = await getPrismaClient().labResource.findMany({
    where: { tenantId: principal.tenantId, archivedAt: null },
    select: {
      id: true,
      kind: true,
      label: true,
      grants: {
        where: { studentId: student.id, status: 'active', expiresAt: { gt: new Date() } },
        select: { expiresAt: true },
      },
    },
    orderBy: [{ label: 'asc' }, { id: 'asc' }],
  });
  return rows.map(({ grants, ...resource }) => ({
    id: resource.id,
    kind: resource.kind as LabResourceSummary['kind'],
    label: resource.label,
    expiresAt: grants[0]?.expiresAt.toISOString() ?? null,
  }));
}

export async function listLabGrantsForOwner(principal: SessionPrincipal): Promise<LabOwnerGrantSummary[]> {
  const owner = requireOwner(principal);
  const db = getPrismaClient();
  await verifyCurrentOwner(db as unknown as Prisma.TransactionClient, owner);
  const rows = await db.labAccessGrant.findMany({
    where: { tenantId: owner.tenantId },
    select: {
      studentId: true,
      resourceId: true,
      status: true,
      expiresAt: true,
      resource: { select: { label: true } },
      student: { select: { membership: { select: { user: { select: { displayName: true } } } } } },
    },
    orderBy: [{ expiresAt: 'asc' }, { studentId: 'asc' }],
  });
  return rows.map((row) => ({
    studentId: row.studentId,
    studentName: row.student.membership.user.displayName,
    resourceId: row.resourceId,
    resourceLabel: row.resource.label,
    status: row.status as LabOwnerGrantSummary['status'],
    expiresAt: row.expiresAt.toISOString(),
  }));
}