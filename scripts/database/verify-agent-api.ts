import assert from 'node:assert/strict';
import type { StudentSessionPrincipal, TeacherSessionPrincipal } from '../../lib/identity/contracts';
import {
  authenticateAgentRequest,
  createOwnerApiKey,
  listOwnerApiKeys,
  MAX_ACTIVE_OWNER_API_KEYS,
  OWNER_API_KEY_PREFIX,
  revokeOwnerApiKey,
} from '../../lib/server/agent-api/keys';
import {
  createOwnerCourse,
  upsertOwnerLesson,
  upsertOwnerModule,
} from '../../lib/server/courses/service';
import type { PrismaClient } from '../../lib/server/generated/prisma/client';
import { ApiError } from '../../lib/server/http';

function hasStatus(status: number) {
  return (error: unknown) => error instanceof ApiError && error.status === status;
}

function bearerRequest(token?: string): Request {
  return new Request('https://solvmate.local/api/agent/courses', {
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });
}

export async function verifyAgentApi(
  db: PrismaClient,
  tenantId: string,
  otherTenantId: string
): Promise<number> {
  let checks = 0;

  const owner: TeacherSessionPrincipal = {
    tenantId,
    kind: 'teacher',
    role: 'admin_teacher',
    isOwner: true,
    userId: `${tenantId}-owner`,
    displayName: 'Test Owner',
    email: 'owner@example.invalid',
  };
  const student: StudentSessionPrincipal = {
    tenantId,
    userId: `${tenantId}-course-a`,
    kind: 'student',
    role: 'student',
    displayName: 'Course Student A',
    email: 'course-a@example.invalid',
    student: {
      id: `${tenantId}-course-a`,
      status: 'active',
      schoolLevel: 'plus_1',
      hobbies: [],
      biggestStudyStruggle: null,
      onboardingCompleted: true,
      onboardingAt: null,
      activatedAt: null,
      enrollment: null,
    },
  };

  // 1. Student / non-owner fails closed (403).
  await assert.rejects(listOwnerApiKeys(student), hasStatus(403));
  await assert.rejects(createOwnerApiKey(student, { label: 'Bad' }), hasStatus(403));
  await assert.rejects(revokeOwnerApiKey(student, 'nonexistent'), hasStatus(403));
  await assert.rejects(listOwnerApiKeys({ ...owner, isOwner: false }), hasStatus(403));
  checks += 1;
  console.log('PASS non-owner and student fail closed on agent key management');

  // 2. Owner creates key -> sk_solv_ prefix, list omits secret/hash, audit event omits secret.
  const created = await createOwnerApiKey(owner, { label: 'AntiGravity Local' });
  assert.ok(created.secretKey.startsWith(OWNER_API_KEY_PREFIX));
  assert.equal(created.key.keyPrefix, created.secretKey.slice(0, 16));
  const listed = await listOwnerApiKeys(owner);
  assert.equal(listed.length, 1);
  const serializedList = JSON.stringify(listed);
  assert.ok(!serializedList.includes(created.secretKey), 'raw secret leaked in list');
  assert.ok(!serializedList.includes('keyHash'), 'keyHash leaked in list');
  const createdAudit = await db.auditEvent.findFirstOrThrow({
    where: { tenantId, action: 'agent_key.created', subjectId: created.key.id },
  });
  assert.ok(!JSON.stringify(createdAudit.details).includes(created.secretKey), 'raw secret leaked in audit');
  checks += 1;
  console.log('PASS owner creates agent API key without leaking secret or keyHash');

  // 3. Missing, malformed, or unknown Bearer token fails closed (401).
  await assert.rejects(authenticateAgentRequest(bearerRequest()), hasStatus(401));
  await assert.rejects(authenticateAgentRequest(bearerRequest('not_a_solvmate_key')), hasStatus(401));
  await assert.rejects(
    authenticateAgentRequest(bearerRequest(`${OWNER_API_KEY_PREFIX}${'a'.repeat(43)}`)),
    hasStatus(401)
  );
  checks += 1;
  console.log('PASS missing, malformed, and unknown bearer tokens return 401');

  // 4. Valid key authenticates as Owner principal, updates lastUsedAt, and publishes a course/module/HTML5 lesson.
  const agentPrincipal = await authenticateAgentRequest(bearerRequest(created.secretKey));
  assert.equal(agentPrincipal.kind, 'teacher');
  assert.equal(agentPrincipal.isOwner, true);
  assert.equal(agentPrincipal.tenantId, tenantId);
  const afterUse = await listOwnerApiKeys(owner);
  assert.ok(afterUse[0].lastUsedAt !== null);

  const agentCourse = await createOwnerCourse(agentPrincipal, {
    id: 'agent_published_v1',
    title: 'Agent Published Mini-App',
    accentColor: 'secondary',
  });
  const agentMod = await upsertOwnerModule(agentPrincipal, agentCourse.id, {
    title: 'Agent Module 1',
  });
  const agentLesson = await upsertOwnerLesson(agentPrincipal, agentCourse.id, {
    moduleId: agentMod.id,
    title: 'Agent HTML5 Demo',
    lessonKind: 'interactive_html',
    htmlContent: '<html><body><p>Published by agent</p></body></html>',
  });
  assert.equal(agentLesson.lessonKind, 'interactive_html');
  checks += 1;
  console.log('PASS valid agent key updates lastUsedAt and publishes course, module, and HTML5 lesson');

  // 5. Revoking key writes audit, blocks auth (401), and repeat revoke is idempotent.
  await revokeOwnerApiKey(owner, created.key.id);
  await revokeOwnerApiKey(owner, created.key.id);
  await assert.rejects(authenticateAgentRequest(bearerRequest(created.secretKey)), hasStatus(401));
  assert.equal(
    await db.auditEvent.count({ where: { tenantId, action: 'agent_key.revoked', subjectId: created.key.id } }),
    1
  );
  checks += 1;
  console.log('PASS revoking key blocks future auth and repeat revoke is idempotent');

  // 6. Ownership transfer invalidates unrevoked keys from the previous owner (403).
  const transferKey = await createOwnerApiKey(owner, { label: 'Before Transfer' });
  const altOwnerId = `${tenantId}-temp-new-owner`;
  await db.user.create({
    data: {
      id: altOwnerId,
      clerkUserId: `clerk_${altOwnerId}`,
      verifiedEmail: 'new-owner@example.invalid',
      displayName: 'Temp New Owner',
    },
  });
  await db.membership.create({ data: { tenantId, userId: altOwnerId, role: 'admin_teacher' } });
  await db.tenant.update({ where: { id: tenantId }, data: { ownerUserId: altOwnerId } });
  try {
    await assert.rejects(authenticateAgentRequest(bearerRequest(transferKey.secretKey)), hasStatus(403));
  } finally {
    await db.tenant.update({ where: { id: tenantId }, data: { ownerUserId: owner.userId } });
  }
  checks += 1;
  console.log('PASS ownership transfer immediately invalidates old owner unrevoked key');

  // 7. Active key cap enforced (MAX_ACTIVE_OWNER_API_KEYS = 10 -> 11th returns 409).
  // transferKey is currently the 1 active key; create 9 more to reach 10.
  const activeKeys = [transferKey.key.id];
  for (let i = 1; i < MAX_ACTIVE_OWNER_API_KEYS; i += 1) {
    const k = await createOwnerApiKey(owner, { label: `Cap key ${i}` });
    activeKeys.push(k.key.id);
  }
  await assert.rejects(createOwnerApiKey(owner, { label: 'Over cap' }), hasStatus(409));
  // Ensure cross-tenant isolation: another tenant cannot revoke our key.
  const foreignOwner: TeacherSessionPrincipal = {
    tenantId: otherTenantId,
    kind: 'teacher',
    role: 'admin_teacher',
    isOwner: true,
    userId: `${otherTenantId}-owner`,
    displayName: 'Foreign Owner',
    email: 'foreign-owner@example.invalid',
  };
  await assert.rejects(revokeOwnerApiKey(foreignOwner, activeKeys[0]), hasStatus(404));
  checks += 1;
  console.log('PASS active key cap (10) returns 409 and cross-tenant revoke returns 404');

  return checks;
}
