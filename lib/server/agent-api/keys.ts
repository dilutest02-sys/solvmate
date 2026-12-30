import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type {
  CreateOwnerApiKeyInput,
  CreateOwnerApiKeyResult,
  OwnerApiKeySummary,
} from '@/lib/agent-api/contracts';
import type { SessionPrincipal } from '@/lib/identity/contracts';
import { getPrismaClient } from '../db/client';
import type { Prisma } from '../generated/prisma/client';
import { ApiError } from '../http';

export const OWNER_API_KEY_PREFIX = 'sk_solv_';
export const MAX_ACTIVE_OWNER_API_KEYS = 10;

function forbidden(message = 'This account does not have access.'): never {
  throw new ApiError(403, 'forbidden', message);
}

function unauthenticated(): never {
  throw new ApiError(401, 'unauthenticated', 'Valid agent API key required.');
}

function notFound(): never {
  throw new ApiError(404, 'not_found', 'API key not found.');
}

function requireOwner(principal: SessionPrincipal) {
  if (principal.kind !== 'teacher' || !principal.isOwner) forbidden();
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

function hashSecret(secret: string): string {
  return createHash('sha256').update(secret, 'utf8').digest('hex');
}

function mapKeySummary(row: {
  id: string;
  label: string;
  keyPrefix: string;
  createdAt: Date;
  lastUsedAt: Date | null;
  revokedAt: Date | null;
}): OwnerApiKeySummary {
  return {
    id: row.id,
    label: row.label,
    keyPrefix: row.keyPrefix,
    createdAt: row.createdAt.toISOString(),
    lastUsedAt: row.lastUsedAt?.toISOString() ?? null,
    revokedAt: row.revokedAt?.toISOString() ?? null,
  };
}

export async function listOwnerApiKeys(
  principal: SessionPrincipal
): Promise<OwnerApiKeySummary[]> {
  const owner = requireOwner(principal);
  const db = getPrismaClient();
  await verifyCurrentOwner(db, owner);

  const rows = await db.ownerApiKey.findMany({
    where: { tenantId: owner.tenantId },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    select: {
      id: true,
      label: true,
      keyPrefix: true,
      createdAt: true,
      lastUsedAt: true,
      revokedAt: true,
    },
  });
  return rows.map(mapKeySummary);
}

export async function createOwnerApiKey(
  principal: SessionPrincipal,
  input: CreateOwnerApiKeyInput
): Promise<CreateOwnerApiKeyResult> {
  const owner = requireOwner(principal);
  const label = typeof input.label === 'string' ? input.label.trim() : '';
  if (!label || label.length > 80) {
    throw new ApiError(400, 'validation_failed', 'Key label must be between 1 and 80 characters.');
  }

  const secretKey = `${OWNER_API_KEY_PREFIX}${randomBytes(32).toString('base64url')}`;
  const keyPrefix = secretKey.slice(0, 16);
  const keyHash = hashSecret(secretKey);

  return getPrismaClient().$transaction(async (tx) => {
    await verifyCurrentOwner(tx, owner);
    const activeCount = await tx.ownerApiKey.count({
      where: { tenantId: owner.tenantId, revokedAt: null },
    });
    if (activeCount >= MAX_ACTIVE_OWNER_API_KEYS) {
      throw new ApiError(
        409,
        'conflict',
        `Maximum of ${MAX_ACTIVE_OWNER_API_KEYS} active agent API keys reached. Revoke an unused key first.`
      );
    }

    const row = await tx.ownerApiKey.create({
      data: {
        tenantId: owner.tenantId,
        createdByUserId: owner.userId,
        label,
        keyPrefix,
        keyHash,
      },
      select: {
        id: true,
        label: true,
        keyPrefix: true,
        createdAt: true,
        lastUsedAt: true,
        revokedAt: true,
      },
    });

    await tx.auditEvent.create({
      data: {
        tenantId: owner.tenantId,
        actorUserId: owner.userId,
        operationKey: `agent_key.created.v1:${randomUUID()}`,
        action: 'agent_key.created',
        subjectType: 'owner_api_key',
        subjectId: row.id,
        details: { keyPrefix, label },
      },
    });

    return { key: mapKeySummary(row), secretKey };
  });
}

export async function revokeOwnerApiKey(
  principal: SessionPrincipal,
  keyId: string
): Promise<void> {
  const owner = requireOwner(principal);

  await getPrismaClient().$transaction(async (tx) => {
    await verifyCurrentOwner(tx, owner);
    const existing = await tx.ownerApiKey.findFirst({
      where: { tenantId: owner.tenantId, id: keyId },
      select: { id: true, keyPrefix: true, revokedAt: true },
    });
    if (!existing) notFound();
    if (existing.revokedAt) return;

    const updated = await tx.ownerApiKey.updateMany({
      where: { tenantId: owner.tenantId, id: keyId, revokedAt: null },
      data: { revokedAt: new Date(), revokedByUserId: owner.userId },
    });
    if (updated.count === 1) {
      await tx.auditEvent.create({
        data: {
          tenantId: owner.tenantId,
          actorUserId: owner.userId,
          operationKey: `agent_key.revoked.v1:${keyId}`,
          action: 'agent_key.revoked',
          subjectType: 'owner_api_key',
          subjectId: keyId,
          details: { keyPrefix: existing.keyPrefix },
        },
      });
    }
  });
}

function extractBearerKey(request: Request): string | null {
  const header = request.headers.get('authorization');
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (!match) return null;
  const token = match[1].trim();
  if (!token.startsWith(OWNER_API_KEY_PREFIX) || token.length < 24) return null;
  return token;
}

/**
 * Authenticates an Owner AI-Agent request via `Authorization: Bearer sk_solv_...`.
 * Verifies the hashed key is unrevoked AND that its creator still holds live Owner
 * authority in the tenant. Never logs the raw key or digest.
 */
export async function authenticateAgentRequest(request: Request): Promise<SessionPrincipal> {
  const rawKey = extractBearerKey(request);
  if (!rawKey) unauthenticated();

  const keyHash = hashSecret(rawKey);
  const db = getPrismaClient();

  const row = await db.ownerApiKey.findUnique({
    where: { keyHash },
    select: {
      tenantId: true,
      id: true,
      createdByUserId: true,
      revokedAt: true,
      tenant: { select: { ownerUserId: true } },
    },
  });
  if (!row || row.revokedAt) unauthenticated();

  if (row.tenant.ownerUserId !== row.createdByUserId) {
    forbidden('This agent API key is no longer authorized.');
  }

  const membership = await db.membership.findFirst({
    where: {
      tenantId: row.tenantId,
      userId: row.createdByUserId,
      role: 'admin_teacher',
      revokedAt: null,
      user: { disabledAt: null },
    },
    select: {
      user: {
        select: {
          id: true,
          displayName: true,
          verifiedEmail: true,
        },
      },
    },
  });
  if (!membership) {
    forbidden('This agent API key is no longer authorized.');
  }

  await db.ownerApiKey.update({
    where: { tenantId_id: { tenantId: row.tenantId, id: row.id } },
    data: { lastUsedAt: new Date() },
  });

  return {
    kind: 'teacher',
    role: 'admin_teacher',
    isOwner: true,
    tenantId: row.tenantId,
    userId: membership.user.id,
    displayName: membership.user.displayName,
    email: membership.user.verifiedEmail,
  };
}
