import assert from 'node:assert/strict';
import type { StudentOnboardingInput } from '@/lib/identity/contracts';
import { IdentityError } from '../errors';
import {
  createIdentityService,
  type IdentityServiceConfig,
  type VerifiedIdentity,
} from '../service';
import { InMemoryIdentityRepository } from './in-memory-repository';

const FOUNDER_EMAIL = 'founder@example.invalid';

const CONFIG: IdentityServiceConfig = {
  tenantId: 'tenant-a',
  tenantName: 'TEST ONLY tenant',
  trackId: 'how_to_learn_v1',
  founderEmail: FOUNDER_EMAIL,
};

const COACH: VerifiedIdentity = {
  clerkUserId: 'coach-clerk',
  email: 'coach@example.invalid',
  displayName: 'TEST ONLY co-teacher',
};

const OWNER: VerifiedIdentity = {
  clerkUserId: 'owner-clerk',
  email: 'owner@example.invalid',
  displayName: 'TEST ONLY owner',
};

const STUDENT: VerifiedIdentity = {
  clerkUserId: 'student-clerk',
  email: 'student@example.invalid',
  displayName: 'TEST ONLY student',
};

const ONBOARDING: StudentOnboardingInput = {
  schoolLevel: 'plus_1',
  hobbies: ['Chess', 'Robotics', 'Music'],
  biggestStudyStruggle: 'I freeze in timed tests.',
};

let checks = 0;
let failures = 0;

async function test(name: string, run: () => Promise<void>): Promise<void> {
  try {
    await run();
    checks += 1;
    console.log(`PASS ${name}`);
  } catch (error) {
    failures += 1;
    console.error(`FAIL ${name}`);
    console.error(error);
  }
}

function makeService(
  repository: InMemoryIdentityRepository,
  overrides: Partial<IdentityServiceConfig> = {}
) {
  return createIdentityService({ repository, config: { ...CONFIG, ...overrides } });
}

function expectIdentityError(
  operation: () => Promise<unknown>,
  status: number,
  code: IdentityError['code']
): Promise<void> {
  return assert.rejects(operation, (error: unknown) => {
    assert.ok(error instanceof IdentityError, `Expected IdentityError, got ${String(error)}`);
    assert.equal(error.status, status);
    assert.equal(error.code, code);
    return true;
  });
}

function seedFoundation(): InMemoryIdentityRepository {
  const repository = new InMemoryIdentityRepository();
  repository.seedTenant({
    id: CONFIG.tenantId,
    name: CONFIG.tenantName,
    ownerClerkUserId: 'owner-clerk',
    ownerEmail: 'owner@example.invalid',
    ownerDisplayName: 'TEST ONLY owner',
  });
  repository.seedTeacher({
    tenantId: CONFIG.tenantId,
    clerkUserId: COACH.clerkUserId,
    email: COACH.email,
    displayName: COACH.displayName,
  });
  return repository;
}

async function provisionAndOnboard(
  repository: InMemoryIdentityRepository,
  service = makeService(repository)
) {
  await service.resolvePrincipal(STUDENT);
  const principal = await service.completeOnboarding(STUDENT, ONBOARDING);
  return principal;
}

async function run(): Promise<void> {
  await test('public signup creates a pending student with no enrollment', async () => {
    const repository = seedFoundation();
    const service = makeService(repository);

    const principal = await service.resolvePrincipal(STUDENT);

    assert.equal(principal.kind, 'student');
    if (principal.kind !== 'student') return;
    assert.equal(principal.role, 'student');
    assert.equal(principal.student.status, 'awaiting_activation');
    assert.equal('tier' in principal.student, false);
    assert.equal(principal.student.onboardingCompleted, false);
    assert.equal(principal.student.enrollment, null);
    assert.equal(repository.enrollmentsForTenant(CONFIG.tenantId).length, 0);

    const user = await repository.findUserByClerkUserId(STUDENT.clerkUserId);
    assert.ok(user);
    assert.equal(
      repository.memberships.get(`${CONFIG.tenantId}:${user.id}`)?.role,
      'student'
    );
  });

  await test('a provisioned student cannot claim a teacher role', async () => {
    const repository = seedFoundation();
    const service = makeService(repository);

    const principal = await service.resolvePrincipal({
      ...STUDENT,
      displayName: 'Admin Teacher Owner',
    });

    assert.equal(principal.kind, 'student');
    if (principal.kind !== 'student') return;
    assert.equal(principal.role, 'student');
  });

  await test('onboarding requires exactly three hobbies', async () => {
    const repository = seedFoundation();
    const service = makeService(repository);

    await expectIdentityError(
      () =>
        service.completeOnboarding(STUDENT, {
          ...ONBOARDING,
          hobbies: ['Chess', 'Music'],
        }),
      400,
      'validation_failed'
    );

    await expectIdentityError(
      () =>
        service.completeOnboarding(STUDENT, {
          ...ONBOARDING,
          hobbies: ['Chess', 'Music', 'Robotics', 'Football'],
        }),
      400,
      'validation_failed'
    );

    assert.equal(repository.onboardingWrites, 0);
    assert.equal(repository.students.size, 0);
  });

  await test('onboarding is write-once and does not activate the student', async () => {
    const repository = seedFoundation();
    const service = makeService(repository);

    const first = await provisionAndOnboard(repository, service);
    assert.equal(first.student.onboardingCompleted, true);
    assert.equal(first.student.status, 'awaiting_activation');
    assert.deepEqual(first.student.hobbies, ONBOARDING.hobbies);
    assert.equal(first.student.biggestStudyStruggle, ONBOARDING.biggestStudyStruggle);
    assert.equal(first.student.enrollment, null);
    assert.equal(repository.onboardingWrites, 1);

    const second = await service.completeOnboarding(STUDENT, {
      schoolLevel: 'plus_2',
      hobbies: ['Football', 'Gaming', 'Drawing'],
      biggestStudyStruggle: 'Different answers should not overwrite the first record.',
    });

    assert.equal(second.student.schoolLevel, 'plus_1');
    assert.deepEqual(second.student.hobbies, ONBOARDING.hobbies);
    assert.equal(second.student.biggestStudyStruggle, ONBOARDING.biggestStudyStruggle);
    assert.equal(repository.onboardingWrites, 1);
    assert.equal(repository.enrollmentsForTenant(CONFIG.tenantId).length, 0);
  });

  await test('teachers cannot complete student onboarding', async () => {
    const repository = seedFoundation();
    const service = makeService(repository);

    await expectIdentityError(
      () => service.completeOnboarding(COACH, ONBOARDING),
      403,
      'forbidden'
    );
    assert.equal(repository.onboardingWrites, 0);
  });

  await test('suspended and archived students cannot complete onboarding', async () => {
    for (const status of ['suspended', 'archived'] as const) {
      const repository = seedFoundation();
      repository.seedStudent({
        tenantId: CONFIG.tenantId,
        clerkUserId: STUDENT.clerkUserId,
        email: STUDENT.email,
        status,
      });
      const service = makeService(repository);

      await expectIdentityError(
        () => service.completeOnboarding(STUDENT, ONBOARDING),
        403,
        'forbidden'
      );
      assert.equal(repository.onboardingWrites, 0);
    }
  });

  await test('a student cannot activate a student', async () => {
    const repository = seedFoundation();
    const service = makeService(repository);
    const student = await provisionAndOnboard(repository, service);

    await expectIdentityError(
      () => service.activateStudent(STUDENT, student.student.id),
      403,
      'forbidden'
    );

    assert.equal(repository.enrollmentsForTenant(CONFIG.tenantId).length, 0);
    assert.equal(repository.auditsForTenant(CONFIG.tenantId).length, 0);
    assert.equal(repository.studentFor(CONFIG.tenantId, student.userId)?.status, 'awaiting_activation');
  });

  await test('activation requires completed onboarding', async () => {
    const repository = seedFoundation();
    const service = makeService(repository);
    const pending = await service.resolvePrincipal(STUDENT);
    assert.equal(pending.kind, 'student');
    if (pending.kind !== 'student') return;

    await expectIdentityError(
      () => service.activateStudent(OWNER, pending.student.id),
      409,
      'conflict'
    );

    assert.equal(repository.enrollmentsForTenant(CONFIG.tenantId).length, 0);
    assert.equal(repository.auditsForTenant(CONFIG.tenantId).length, 0);
  });

  await test('a non-owner teacher cannot resolve or activate a student', async () => {
    const repository = seedFoundation();
    const service = makeService(repository);
    const student = await provisionAndOnboard(repository, service);
    await expectIdentityError(() => service.resolvePrincipal(COACH), 403, 'forbidden');
    await expectIdentityError(() => service.activateStudent(COACH, student.student.id), 403, 'forbidden');
    assert.equal(repository.enrollmentsForTenant(CONFIG.tenantId).length, 0);
  });

  await test('the Owner activates exactly one enrollment and one audit event', async () => {
    const repository = seedFoundation();
    const service = makeService(repository);
    const student = await provisionAndOnboard(repository, service);
    assert.equal(student.student.status, 'awaiting_activation');

    const first = await service.activateStudent(OWNER, student.student.id);
    assert.equal(first.status, 'active');
    assert.equal(first.onboardingCompleted, true);
    assert.ok(first.activatedAt);
    assert.ok(first.enrollment);
    assert.equal(first.enrollment?.trackId, CONFIG.trackId);
    assert.equal(first.enrollment?.epoch, 1);
    assert.equal(first.enrollment?.dailyTargetMinutes, 60);

    const second = await service.activateStudent(OWNER, student.student.id);
    assert.equal(second.activatedAt, first.activatedAt);
    assert.equal(second.enrollment?.id, first.enrollment?.id);

    const enrollments = repository.enrollmentsForTenant(CONFIG.tenantId);
    assert.equal(enrollments.length, 1);
    assert.equal(enrollments[0].studentId, student.student.id);

    const audits = repository.auditsForTenant(CONFIG.tenantId);
    assert.equal(audits.length, 1);
    assert.equal(audits[0].action, 'student.activated');
    assert.equal(audits[0].subjectType, 'Student');
    assert.equal(audits[0].subjectId, student.student.id);
    assert.deepEqual(audits[0].details, {
      trackId: CONFIG.trackId,
      epoch: 1,
      enrollmentId: first.enrollment?.id,
    });

    const owner = await repository.findUserByClerkUserId(OWNER.clerkUserId);
    assert.ok(owner);
    assert.equal(audits[0].actorUserId, owner.id);

    const refreshed = await service.resolvePrincipal(STUDENT);
    assert.equal(refreshed.kind, 'student');
    if (refreshed.kind !== 'student') return;
    assert.equal(refreshed.student.status, 'active');
    assert.equal(refreshed.student.enrollment?.id, first.enrollment?.id);
  });

  await test('a teacher cannot activate a student from another tenant', async () => {
    const repository = seedFoundation();
    repository.seedTenant({
      id: 'tenant-b',
      ownerClerkUserId: 'other-owner-clerk',
      ownerEmail: 'other-owner@example.invalid',
    });
    const otherStudent = repository.seedStudent({
      tenantId: 'tenant-b',
      clerkUserId: 'other-student-clerk',
      email: 'other-student@example.invalid',
      onboarded: true,
    });
    const service = makeService(repository);

    await expectIdentityError(
      () => service.activateStudent(OWNER, otherStudent.id),
      404,
      'not_found'
    );

    assert.equal(repository.enrollmentsForTenant(CONFIG.tenantId).length, 0);
    assert.equal(repository.studentFor('tenant-b', otherStudent.userId)?.status, 'awaiting_activation');
  });

  await test('revoked and missing memberships fail closed', async () => {
    const repository = seedFoundation();
    const student = repository.seedStudent({
      tenantId: CONFIG.tenantId,
      clerkUserId: STUDENT.clerkUserId,
      email: STUDENT.email,
    });
    repository.revokeMembership(CONFIG.tenantId, student.userId);
    const service = makeService(repository);

    await expectIdentityError(() => service.resolvePrincipal(STUDENT), 403, 'forbidden');

    repository.memberships.delete(`${CONFIG.tenantId}:${student.userId}`);
    await expectIdentityError(() => service.resolvePrincipal(STUDENT), 403, 'forbidden');
    assert.equal(repository.students.size, 1);
  });

  await test('a disabled user fails closed', async () => {
    const repository = seedFoundation();
    const user = repository.seedTeacher({
      tenantId: CONFIG.tenantId,
      clerkUserId: 'disabled-teacher',
      email: 'disabled@example.invalid',
      disabled: true,
    });
    const service = makeService(repository);

    await expectIdentityError(
      () =>
        service.resolvePrincipal({
          clerkUserId: user.clerkUserId,
          email: user.verifiedEmail,
          displayName: user.displayName,
        }),
      403,
      'forbidden'
    );
  });

  await test('the founder email without bootstrap is rejected', async () => {
    const repository = seedFoundation();
    const service = makeService(repository);

    await expectIdentityError(
      () =>
        service.resolvePrincipal({
          clerkUserId: 'founder-clerk',
          email: FOUNDER_EMAIL,
          displayName: 'TEST ONLY founder',
        }),
      403,
      'owner_not_bootstrapped'
    );

    assert.equal(await repository.findUserByClerkUserId('founder-clerk'), null);
  });

  await test('owner bootstrap rejects a non-founder email before writing anything', async () => {
    const repository = new InMemoryIdentityRepository();
    const service = makeService(repository);

    await expectIdentityError(
      () =>
        service.bootstrapOwner({
          clerkUserId: 'random-clerk',
          verifiedEmail: 'not-the-founder@example.invalid',
          displayName: 'TEST ONLY',
        }),
      403,
      'forbidden'
    );

    assert.equal(repository.users.size, 0);
    assert.equal(repository.tenants.size, 0);
    assert.equal(repository.auditEvents.size, 0);
  });

  await test('owner bootstrap fails closed when the founder email is not configured', async () => {
    const repository = new InMemoryIdentityRepository();
    const service = makeService(repository, { founderEmail: null });

    await expectIdentityError(
      () =>
        service.bootstrapOwner({
          clerkUserId: 'founder-clerk',
          verifiedEmail: FOUNDER_EMAIL,
          displayName: 'TEST ONLY founder',
        }),
      503,
      'not_configured'
    );

    assert.equal(repository.users.size, 0);
    assert.equal(repository.tenants.size, 0);
    assert.equal(repository.auditEvents.size, 0);
  });

  await test('owner bootstrap creates one tenant, track, owner membership and audit event', async () => {
    const repository = new InMemoryIdentityRepository();
    const service = makeService(repository);

    const first = await service.bootstrapOwner({
      clerkUserId: 'founder-clerk',
      verifiedEmail: FOUNDER_EMAIL,
      displayName: 'TEST ONLY founder',
    });
    assert.equal(first.createdUser, true);
    assert.equal(first.createdTenant, true);
    assert.equal(first.tenantId, CONFIG.tenantId);
    assert.equal(first.trackId, CONFIG.trackId);

    const second = await service.bootstrapOwner({
      clerkUserId: 'founder-clerk',
      verifiedEmail: FOUNDER_EMAIL,
      displayName: 'TEST ONLY founder',
    });
    assert.equal(second.createdUser, false);
    assert.equal(second.createdTenant, false);
    assert.equal(second.userId, first.userId);

    assert.equal(repository.users.size, 1);
    assert.equal(repository.tenants.size, 1);
    assert.equal(repository.tracks.size, 1);
    assert.equal(repository.memberships.size, 1);
    assert.equal(repository.auditsForTenant(CONFIG.tenantId).length, 1);
    assert.equal(repository.auditsForTenant(CONFIG.tenantId)[0].action, 'owner.bootstrapped');

    const principal = await service.resolvePrincipal({
      clerkUserId: 'founder-clerk',
      email: FOUNDER_EMAIL,
      displayName: 'TEST ONLY founder',
    });
    assert.equal(principal.kind, 'teacher');
    if (principal.kind !== 'teacher') return;
    assert.equal(principal.isOwner, true);
    assert.equal(principal.role, 'admin_teacher');
  });

  await test('owner bootstrap rejects the founder email pinned to a different Clerk user', async () => {
    const repository = new InMemoryIdentityRepository();
    const service = makeService(repository);
    await service.bootstrapOwner({
      clerkUserId: 'founder-clerk',
      verifiedEmail: FOUNDER_EMAIL,
      displayName: 'TEST ONLY founder',
    });

    await expectIdentityError(
      () =>
        service.bootstrapOwner({
          clerkUserId: 'different-founder-clerk',
          verifiedEmail: FOUNDER_EMAIL,
          displayName: 'TEST ONLY founder',
        }),
      409,
      'conflict'
    );

    assert.equal(repository.users.size, 1);
    assert.equal(repository.tenants.size, 1);
  });

  await test('owner bootstrap rejects a Clerk user already linked to another email', async () => {
    const repository = seedFoundation();
    repository.seedTeacher({
      tenantId: CONFIG.tenantId,
      clerkUserId: 'pinned-clerk',
      email: 'someone-else@example.invalid',
    });
    const service = makeService(repository);

    await expectIdentityError(
      () =>
        service.bootstrapOwner({
          clerkUserId: 'pinned-clerk',
          verifiedEmail: FOUNDER_EMAIL,
          displayName: 'TEST ONLY founder',
        }),
      409,
      'conflict'
    );
  });

  await test('owner bootstrap rejects an existing tenant with a different owner', async () => {
    const repository = new InMemoryIdentityRepository();
    const seeded = repository.seedTenant({
      id: CONFIG.tenantId,
      ownerClerkUserId: 'existing-owner-clerk',
      ownerEmail: 'existing-owner@example.invalid',
    });
    const service = makeService(repository);

    await expectIdentityError(
      () =>
        service.bootstrapOwner({
          clerkUserId: 'founder-clerk',
          verifiedEmail: FOUNDER_EMAIL,
          displayName: 'TEST ONLY founder',
        }),
      409,
      'conflict'
    );

    assert.equal(repository.tenants.get(CONFIG.tenantId)?.ownerUserId, seeded.ownerUserId);
  });

  await test('owner transfer binds an owner on a tenant that was never bootstrapped', async () => {
    const repository = new InMemoryIdentityRepository();
    const service = makeService(repository);

    const result = await service.transferOwner({
      clerkUserId: 'fresh-owner-clerk',
      verifiedEmail: 'fresh-owner@example.invalid',
      displayName: 'TEST ONLY fresh owner',
    });

    assert.equal(result.applied, true);
    assert.equal(result.createdTenant, true);
    assert.equal(result.createdUser, true);
    assert.equal(result.previousOwnerUserId, null);

    const principal = await service.resolvePrincipal({
      clerkUserId: 'fresh-owner-clerk',
      email: 'fresh-owner@example.invalid',
      displayName: 'TEST ONLY fresh owner',
    });
    assert.equal(principal.kind, 'teacher');
    if (principal.kind !== 'teacher') return;
    assert.equal(principal.isOwner, true);
    assert.equal(principal.role, 'admin_teacher');
  });

  await test('owner transfer removes the student row, revokes the previous owner and writes one audit event', async () => {
    const repository = seedFoundation();
    repository.seedStudent({
      tenantId: CONFIG.tenantId,
      clerkUserId: STUDENT.clerkUserId,
      email: STUDENT.email,
      onboarded: true,
      activated: true,
    });
    const service = makeService(repository);
    const previousOwnerUserId = repository.tenants.get(CONFIG.tenantId)?.ownerUserId ?? null;

    const result = await service.transferOwner({
      clerkUserId: STUDENT.clerkUserId,
      verifiedEmail: STUDENT.email,
      displayName: STUDENT.displayName,
    });
    if (result.userId === null) assert.fail('transfer must resolve a user id');

    assert.equal(result.removedStudent, true);
    assert.equal(result.revokedPreviousOwner, true);
    assert.equal(repository.tenants.get(CONFIG.tenantId)?.ownerUserId, result.userId);
    assert.equal(repository.studentFor(CONFIG.tenantId, result.userId), null);

    const audits = repository
      .auditsForTenant(CONFIG.tenantId)
      .filter((audit) => audit.action === 'owner.transferred.v1');
    assert.equal(audits.length, 1);
    assert.equal(audits[0].operationKey, `identity.owner.transfer.v1:${STUDENT.clerkUserId}`);

    const principal = await service.resolvePrincipal(STUDENT);
    assert.equal(principal.kind, 'teacher');
    if (principal.kind !== 'teacher') return;
    assert.equal(principal.isOwner, true);

    await expectIdentityError(() => service.resolvePrincipal(OWNER), 403, 'forbidden');
    assert.notEqual(previousOwnerUserId, result.userId);
  });

  await test('owner transfer is idempotent and keeps a single audit event', async () => {
    const repository = seedFoundation();
    const service = makeService(repository);
    const input = {
      clerkUserId: 'new-owner-clerk',
      verifiedEmail: 'new-owner@example.invalid',
      displayName: 'TEST ONLY new owner',
    };

    const first = await service.transferOwner(input);
    const second = await service.transferOwner(input);

    assert.equal(second.userId, first.userId);
    assert.equal(second.createdUser, false);
    assert.equal(
      repository
        .auditsForTenant(CONFIG.tenantId)
        .filter((audit) => audit.action === 'owner.transferred.v1').length,
      1
    );
  });

  await test('owner transfer preview reports the plan and writes nothing', async () => {
    const repository = seedFoundation();
    const service = makeService(repository);
    const ownerBefore = repository.tenants.get(CONFIG.tenantId)?.ownerUserId ?? null;
    const usersBefore = repository.users.size;
    const auditsBefore = repository.auditEvents.size;

    const plan = await service.transferOwner({
      clerkUserId: 'ghost-clerk',
      verifiedEmail: 'ghost@example.invalid',
      displayName: 'TEST ONLY ghost',
      dryRun: true,
    });

    assert.equal(plan.applied, false);
    assert.equal(plan.createdUser, true);
    assert.equal(repository.users.size, usersBefore);
    assert.equal(repository.auditEvents.size, auditsBefore);
    assert.equal(repository.tenants.get(CONFIG.tenantId)?.ownerUserId, ownerBefore);
  });

  await test('owner transfer refuses a disabled target', async () => {
    const repository = seedFoundation();
    repository.seedTeacher({
      tenantId: CONFIG.tenantId,
      clerkUserId: 'disabled-clerk',
      email: 'disabled@example.invalid',
      disabled: true,
    });
    const service = makeService(repository);

    await expectIdentityError(
      () =>
        service.transferOwner({
          clerkUserId: 'disabled-clerk',
          verifiedEmail: 'disabled@example.invalid',
          displayName: 'TEST ONLY disabled',
        }),
      403,
      'forbidden'
    );
  });

  await test('owner transfer rejects a verified email already linked to another Clerk user', async () => {
    const repository = seedFoundation();
    const service = makeService(repository);

    await expectIdentityError(
      () =>
        service.transferOwner({
          clerkUserId: 'someone-clerk',
          verifiedEmail: OWNER.email,
          displayName: 'TEST ONLY someone',
        }),
      409,
      'conflict'
    );
  });
  await test('fast-path resolvePrincipalFromSession skips Clerk profile lookup for existing users', async () => {
    const repository = seedFoundation();
    repository.seedStudent({
      tenantId: CONFIG.tenantId,
      clerkUserId: STUDENT.clerkUserId,
      email: STUDENT.email,
      onboarded: true,
      activated: true,
    });
    const service = makeService(repository);
    let clerkFetches = 0;
    const fetchProfile = async () => {
      clerkFetches += 1;
      return STUDENT;
    };

    const ownerPrincipal = await service.resolvePrincipalFromSession(OWNER.clerkUserId, fetchProfile);
    assert.equal(ownerPrincipal.kind, 'teacher');
    assert.equal(ownerPrincipal.isOwner, true);
    const studentPrincipal = await service.resolvePrincipalFromSession(STUDENT.clerkUserId, fetchProfile);
    assert.equal(studentPrincipal.kind, 'student');
    assert.equal(studentPrincipal.student.status, 'active');
    assert.equal(clerkFetches, 0);
  });

  await test('fast-path fails closed for revoked/disabled users without calling Clerk profile API', async () => {
    const repository = seedFoundation();
    const revoked = repository.seedStudent({
      tenantId: CONFIG.tenantId,
      clerkUserId: 'revoked-clerk',
      email: 'revoked@example.invalid',
    });
    repository.revokeMembership(CONFIG.tenantId, revoked.userId);
    const disabled = repository.seedTeacher({
      tenantId: CONFIG.tenantId,
      clerkUserId: 'disabled-clerk',
      email: 'disabled@example.invalid',
      disabled: true,
    });
    const service = makeService(repository);
    let clerkFetches = 0;
    const fetchProfile = async () => {
      clerkFetches += 1;
      throw new Error('must not call Clerk');
    };

    await expectIdentityError(
      () => service.resolvePrincipalFromSession('revoked-clerk', fetchProfile),
      403,
      'forbidden'
    );
    await expectIdentityError(
      () => service.resolvePrincipalFromSession(disabled.clerkUserId, fetchProfile),
      403,
      'forbidden'
    );
    assert.equal(clerkFetches, 0);
  });

  await test('fast-path falls back to Clerk profile lookup for first-time signup and unbootstrapped founder', async () => {
    const repository = seedFoundation();
    const service = makeService(repository);
    let clerkFetches = 0;

    const provisioned = await service.resolvePrincipalFromSession('brand-new-clerk', async () => {
      clerkFetches += 1;
      return {
        clerkUserId: 'brand-new-clerk',
        email: 'brand-new@example.invalid',
        displayName: 'Brand New Student',
      };
    });
    assert.equal(clerkFetches, 1);
    assert.equal(provisioned.kind, 'student');
    if (provisioned.kind === 'student') {
      assert.equal(provisioned.student.status, 'awaiting_activation');
    }

    await expectIdentityError(
      () =>
        service.resolvePrincipalFromSession('founder-new-clerk', async () => {
          clerkFetches += 1;
          return {
            clerkUserId: 'founder-new-clerk',
            email: FOUNDER_EMAIL,
            displayName: 'Founder',
          };
        }),
      403,
      'owner_not_bootstrapped'
    );
    assert.equal(clerkFetches, 2);
  });
}

run().then(
  () => {
    if (failures > 0) {
      console.error(`\n${failures} identity service test(s) failed; ${checks} passed.`);
      process.exitCode = 1;
    } else {
      console.log(`\n${checks} identity service checks passed.`);
    }
  },
  (error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  }
);
