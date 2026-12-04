import type { LabResourceKind, PrismaClient } from '@/lib/server/generated/prisma/client';

export const DEFAULT_LAB_RESOURCES: ReadonlyArray<{ kind: LabResourceKind; label: string }> = [
  { kind: 'email_resource', label: 'Shared inbox' },
  { kind: 'lab_environment', label: 'Browser lab' },
];

export interface LabSeedResult {
  tenantId: string;
  created: string[];
  skipped: string[];
}

/**
 * Repeatable staging seed. Existing labels are never duplicated or resurrected:
 * an archived resource stays archived until the Owner acts in Lab Studio.
 */
export async function seedLabResources(
  db: PrismaClient,
  tenantId: string
): Promise<LabSeedResult> {
  const tenant = await db.tenant.findUnique({
    where: { id: tenantId },
    select: { ownerUserId: true },
  });
  if (!tenant) throw new Error('The configured tenant does not exist.');
  const owner = await db.membership.findFirst({
    where: {
      tenantId,
      userId: tenant.ownerUserId,
      role: 'admin_teacher',
      revokedAt: null,
      user: { disabledAt: null },
    },
    select: { userId: true },
  });
  if (!owner) throw new Error('The configured tenant has no live Owner membership.');

  return db.$transaction(async (tx) => {
    const created: string[] = [];
    const skipped: string[] = [];
    for (const resource of DEFAULT_LAB_RESOURCES) {
      const existing = await tx.labResource.findFirst({
        where: {
          tenantId,
          label: { equals: resource.label, mode: 'insensitive' },
        },
        select: { id: true },
      });
      if (existing) {
        skipped.push(resource.label);
        continue;
      }

      const row = await tx.labResource.create({
        data: { tenantId, kind: resource.kind, label: resource.label },
        select: { id: true },
      });
      await tx.auditEvent.createMany({
        data: [{
          tenantId,
          actorUserId: owner.userId,
          operationKey: `lab.resource.seeded.v1:${row.id}`,
          action: 'lab.resource.seeded',
          subjectType: 'lab_resource',
          subjectId: row.id,
          details: { kind: resource.kind, label: resource.label },
        }],
        skipDuplicates: true,
      });
      created.push(resource.label);
    }
    return { tenantId, created, skipped };
  }, { isolationLevel: 'ReadCommitted', maxWait: 30_000, timeout: 60_000 });
}
