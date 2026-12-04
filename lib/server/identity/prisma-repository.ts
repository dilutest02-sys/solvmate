import { isFounderEmail, normalizeEmail } from '@/lib/identity/validation';
import type { PrismaClient } from '../generated/prisma/client';
import { Prisma } from '../generated/prisma/client';
import { getPrismaClient } from '../db/client';
import { IdentityError, IDENTITY_MESSAGES } from './errors';
import type {
  ActivateStudentInput,
  ActivatedStudentRecord,
  ActivePrincipalRecord,
  ActiveStudentRecord,
  BootstrapOwnerInput,
  BootstrapOwnerResult,
  FindPrincipalInput,
  IdentityEnrollmentRecord,
  IdentityRepository,
  IdentityStudentRecord,
  IdentityUserRecord,
  OwnerTransferInput,
  OwnerTransferResult,
  ProvisionStudentInput,
  SaveOnboardingInput,
} from './repository';

// Interactive transactions on a suspended staging database can wait far longer
// than the 2s default before a pooled connection is handed to them.
const OPERATOR_TRANSACTION = { maxWait: 30_000, timeout: 120_000 } as const;

const USER_SELECT = {
  id: true,
  clerkUserId: true,
  verifiedEmail: true,
  displayName: true,
  disabledAt: true,
} satisfies Prisma.UserSelect;

const STUDENT_SELECT = {
  id: true,
  tenantId: true,
  userId: true,
  status: true,
  tier: true,
  schoolLevel: true,
  hobbies: true,
  biggestStudyStruggle: true,
  onboardingAt: true,
  activatedAt: true,
} satisfies Prisma.StudentSelect;

const ENROLLMENT_SELECT = {
  id: true,
  studentId: true,
  trackId: true,
  epoch: true,
  dailyTargetMinutes: true,
  accumulatedDebtSeconds: true,
  isFrozenByDebt: true,
  streakDays: true,
} satisfies Prisma.EnrollmentSelect;

type SelectedUser = Prisma.UserGetPayload<{ select: typeof USER_SELECT }>;
type SelectedStudent = Prisma.StudentGetPayload<{ select: typeof STUDENT_SELECT }>;
type SelectedEnrollment = Prisma.EnrollmentGetPayload<{ select: typeof ENROLLMENT_SELECT }>;

function toUserRecord(user: SelectedUser): IdentityUserRecord {
  return {
    id: user.id,
    clerkUserId: user.clerkUserId,
    verifiedEmail: user.verifiedEmail,
    displayName: user.displayName,
    disabledAt: user.disabledAt,
  };
}

function toStudentRecord(student: SelectedStudent): IdentityStudentRecord {
  return {
    id: student.id,
    tenantId: student.tenantId,
    userId: student.userId,
    status: student.status,
    tier: student.tier,
    schoolLevel: student.schoolLevel,
    hobbies: [...student.hobbies],
    biggestStudyStruggle: student.biggestStudyStruggle,
    onboardingAt: student.onboardingAt,
    activatedAt: student.activatedAt,
  };
}

function toEnrollmentRecord(enrollment: SelectedEnrollment): IdentityEnrollmentRecord {
  return {
    id: enrollment.id,
    studentId: enrollment.studentId,
    trackId: enrollment.trackId,
    epoch: enrollment.epoch,
    dailyTargetMinutes: enrollment.dailyTargetMinutes,
    accumulatedDebtSeconds: enrollment.accumulatedDebtSeconds,
    isFrozenByDebt: enrollment.isFrozenByDebt,
    streakDays: enrollment.streakDays,
  };
}

function forbidden(): IdentityError {
  return new IdentityError(403, 'forbidden', IDENTITY_MESSAGES.forbidden);
}

export function createPrismaIdentityRepository(
  client: PrismaClient = getPrismaClient()
): IdentityRepository {
  async function findUserByClerkUserId(clerkUserId: string): Promise<IdentityUserRecord | null> {
    const user = await client.user.findUnique({ where: { clerkUserId }, select: USER_SELECT });
    return user ? toUserRecord(user) : null;
  }

  async function findUserByVerifiedEmail(email: string): Promise<IdentityUserRecord | null> {
    const user = await client.user.findFirst({
      where: { verifiedEmail: normalizeEmail(email) },
      select: USER_SELECT,
    });
    return user ? toUserRecord(user) : null;
  }

  async function getMembershipState(
    tenantId: string,
    userId: string
  ): Promise<'active' | 'revoked' | 'absent'> {
    const membership = await client.membership.findUnique({
      where: { tenantId_userId: { tenantId, userId } },
      select: { revokedAt: true },
    });
    if (!membership) return 'absent';
    return membership.revokedAt ? 'revoked' : 'active';
  }

  async function findPrincipal(input: FindPrincipalInput): Promise<ActivePrincipalRecord | null> {
    const tenant = await client.tenant.findUnique({
      where: { id: input.tenantId },
      select: { ownerUserId: true, activeEpoch: true },
    });
    if (!tenant) return null;

    const membership = await client.membership.findUnique({
      where: { tenantId_userId: { tenantId: input.tenantId, userId: input.userId } },
      select: {
        role: true,
        revokedAt: true,
        user: { select: USER_SELECT },
        student: { select: STUDENT_SELECT },
      },
    });
    if (!membership || membership.revokedAt) return null;

    if (membership.role === 'admin_teacher') {
      if (tenant.ownerUserId !== input.userId) return null;
      return {
        kind: 'teacher',
        tenantId: input.tenantId,
        user: toUserRecord(membership.user),
        role: 'admin_teacher',
        isOwner: true,
      };
    }

    if (!membership.student) return null;

    const enrollment = await client.enrollment.findUnique({
      where: {
        tenantId_studentId_trackId_epoch: {
          tenantId: input.tenantId,
          studentId: membership.student.id,
          trackId: input.trackId,
          epoch: tenant.activeEpoch,
        },
      },
      select: ENROLLMENT_SELECT,
    });

    return {
      kind: 'student',
      tenantId: input.tenantId,
      user: toUserRecord(membership.user),
      role: 'student',
      student: toStudentRecord(membership.student),
      enrollment: enrollment ? toEnrollmentRecord(enrollment) : null,
    };
  }

  async function provisionStudent(input: ProvisionStudentInput): Promise<ActiveStudentRecord> {
    return client.$transaction(async (tx) => {
      const user = await tx.user.upsert({
        where: { clerkUserId: input.clerkUserId },
        update: {},
        create: {
          clerkUserId: input.clerkUserId,
          verifiedEmail: normalizeEmail(input.verifiedEmail),
          displayName: input.displayName,
        },
        select: USER_SELECT,
      });
      if (user.disabledAt) throw forbidden();

      const membership = await tx.membership.upsert({
        where: { tenantId_userId: { tenantId: input.tenantId, userId: user.id } },
        update: {},
        create: { tenantId: input.tenantId, userId: user.id, role: 'student' },
        select: { role: true, revokedAt: true },
      });
      if (membership.revokedAt || membership.role !== 'student') throw forbidden();

      const student = await tx.student.upsert({
        where: { tenantId_userId: { tenantId: input.tenantId, userId: user.id } },
        update: {},
        create: { tenantId: input.tenantId, userId: user.id },
        select: STUDENT_SELECT,
      });

      return {
        kind: 'student',
        tenantId: input.tenantId,
        user: toUserRecord(user),
        role: 'student',
        student: toStudentRecord(student),
        enrollment: null,
      };
    });
  }

  async function saveOnboarding(input: SaveOnboardingInput): Promise<IdentityStudentRecord> {
    return client.$transaction(async (tx) => {
      const student = await tx.student.findUnique({
        where: { tenantId_userId: { tenantId: input.tenantId, userId: input.userId } },
        select: STUDENT_SELECT,
      });
      if (!student) throw forbidden();
      if (student.status === 'suspended' || student.status === 'archived') throw forbidden();

      // Onboarding is write-once. A repeat call returns the persisted state
      // instead of overwriting the learner's private answers.
      if (student.onboardingAt) return toStudentRecord(student);

      const updated = await tx.student.update({
        where: { tenantId_id: { tenantId: input.tenantId, id: student.id } },
        data: {
          schoolLevel: input.onboarding.schoolLevel,
          hobbies: input.onboarding.hobbies,
          biggestStudyStruggle: input.onboarding.biggestStudyStruggle,
          onboardingAt: input.now,
        },
        select: STUDENT_SELECT,
      });
      return toStudentRecord(updated);
    });
  }

  async function activateStudent(input: ActivateStudentInput): Promise<ActivatedStudentRecord> {
    return client.$transaction(async (tx) => {
      const student = await tx.student.findUnique({
        where: { tenantId_id: { tenantId: input.tenantId, id: input.studentId } },
        select: STUDENT_SELECT,
      });
      if (!student) {
        throw new IdentityError(404, 'not_found', IDENTITY_MESSAGES.notFound);
      }
      if (student.status === 'suspended' || student.status === 'archived') {
        throw forbidden();
      }
      if (!student.onboardingAt) {
        throw new IdentityError(
          409,
          'conflict',
          'This student has not completed onboarding yet.'
        );
      }

      const tenant = await tx.tenant.findUnique({
        where: { id: input.tenantId },
        select: { activeEpoch: true },
      });
      if (!tenant) {
        throw new IdentityError(404, 'not_found', IDENTITY_MESSAGES.notFound);
      }

      const activeStudent =
        student.status === 'active' && student.activatedAt
          ? student
          : await tx.student.update({
              where: { tenantId_id: { tenantId: input.tenantId, id: student.id } },
              data: {
                status: 'active',
                activatedAt: student.activatedAt ?? input.now,
              },
              select: STUDENT_SELECT,
            });

      const enrollment = await tx.enrollment.upsert({
        where: {
          tenantId_studentId_trackId_epoch: {
            tenantId: input.tenantId,
            studentId: student.id,
            trackId: input.trackId,
            epoch: tenant.activeEpoch,
          },
        },
        update: {},
        create: {
          tenantId: input.tenantId,
          studentId: student.id,
          trackId: input.trackId,
          epoch: tenant.activeEpoch,
          dailyTargetMinutes: 60,
        },
        select: ENROLLMENT_SELECT,
      });

      await tx.auditEvent.upsert({
        where: {
          tenantId_operationKey: {
            tenantId: input.tenantId,
            operationKey: input.operationKey,
          },
        },
        update: {},
        create: {
          tenantId: input.tenantId,
          actorUserId: input.actorUserId,
          operationKey: input.operationKey,
          action: 'student.activated',
          subjectType: 'Student',
          subjectId: student.id,
          details: {
            trackId: input.trackId,
            epoch: tenant.activeEpoch,
            enrollmentId: enrollment.id,
          },
        },
      });

      return {
        student: toStudentRecord(activeStudent),
        enrollment: toEnrollmentRecord(enrollment),
      };
    });
  }

  async function bootstrapOwner(input: BootstrapOwnerInput): Promise<BootstrapOwnerResult> {
    const email = normalizeEmail(input.verifiedEmail);
    if (!isFounderEmail(email, input.founderEmail)) {
      throw forbidden();
    }

    // First sign-in can hit a suspended Neon compute; the 2s default slot wait
    // fails with P2028 there, so bootstrap uses the operator budget.
    return client.$transaction(async (tx) => {
      const existingUser = await tx.user.findUnique({
        where: { clerkUserId: input.clerkUserId },
        select: USER_SELECT,
      });
      const existingByEmail = await tx.user.findFirst({
        where: { verifiedEmail: email },
        select: USER_SELECT,
      });

      if (existingByEmail && existingByEmail.clerkUserId !== input.clerkUserId) {
        throw new IdentityError(
          409,
          'conflict',
          'The founder identity is already pinned to a different Clerk user.'
        );
      }
      if (existingUser && !isFounderEmail(existingUser.verifiedEmail, input.founderEmail)) {
        throw new IdentityError(
          409,
          'conflict',
          'This Clerk user is already linked to a different verified email.'
        );
      }

      let createdUser = false;
      let user = existingUser;
      if (!user) {
        user = await tx.user.create({
          data: {
            clerkUserId: input.clerkUserId,
            verifiedEmail: email,
            displayName: input.displayName,
          },
          select: USER_SELECT,
        });
        createdUser = true;
      }

      const existingTenant = await tx.tenant.findUnique({
        where: { id: input.tenantId },
        select: { ownerUserId: true },
      });

      if (existingTenant && existingTenant.ownerUserId !== user.id) {
        throw new IdentityError(
          409,
          'conflict',
          'This tenant already has a different owner.'
        );
      }

      if (existingTenant) {
        await tx.membership.upsert({
          where: { tenantId_userId: { tenantId: input.tenantId, userId: user.id } },
          update: { role: 'admin_teacher', revokedAt: null },
          create: { tenantId: input.tenantId, userId: user.id, role: 'admin_teacher' },
        });
        await tx.track.upsert({
          where: { tenantId_id: { tenantId: input.tenantId, id: input.trackId } },
          update: {},
          create: { tenantId: input.tenantId, id: input.trackId },
        });
      } else {
        await tx.tenant.create({
          data: {
            id: input.tenantId,
            name: input.tenantName,
            ownerUserId: user.id,
          },
        });
        await tx.track.create({
          data: { tenantId: input.tenantId, id: input.trackId },
        });
        await tx.membership.create({
          data: { tenantId: input.tenantId, userId: user.id, role: 'admin_teacher' },
        });
      }

      await tx.auditEvent.upsert({
        where: {
          tenantId_operationKey: {
            tenantId: input.tenantId,
            operationKey: input.operationKey,
          },
        },
        update: {},
        create: {
          tenantId: input.tenantId,
          actorUserId: user.id,
          operationKey: input.operationKey,
          action: 'owner.bootstrapped',
          subjectType: 'Tenant',
          subjectId: input.tenantId,
          details: { trackId: input.trackId },
        },
      });

      return {
        userId: user.id,
        tenantId: input.tenantId,
        trackId: input.trackId,
        createdUser,
        createdTenant: !existingTenant,
      };
    }, OPERATOR_TRANSACTION);
  }

  // A Student row cannot survive a teacher membership, and its dependent records
  // use ON DELETE RESTRICT. Report that as a conflict instead of a masked 500.
  async function runTransferTransaction<T>(
    work: (tx: Prisma.TransactionClient) => Promise<T>
  ): Promise<T> {
    try {
      return await client.$transaction(work, OPERATOR_TRANSACTION);
    } catch (error) {
      const code = (error as { code?: unknown } | null)?.code;
      const message = error instanceof Error ? error.message : '';
      const studentConflict =
        code === 'P2003' ||
        message.includes('Foreign key constraint') ||
        message.includes('student membership');
      if (studentConflict) {
        throw new IdentityError(
          409,
          'conflict',
          'This account already holds student learning records, so it cannot become the owner. Transfer to a different identity.'
        );
      }
      throw error;
    }
  }
  async function transferOwner(input: OwnerTransferInput): Promise<OwnerTransferResult> {
    const email = normalizeEmail(input.verifiedEmail);

    return runTransferTransaction(async (tx) => {
      const tenant = await tx.tenant.findUnique({
        where: { id: input.tenantId },
        select: { ownerUserId: true },
      });

      const existingUser = await tx.user.findUnique({
        where: { clerkUserId: input.clerkUserId },
        select: USER_SELECT,
      });
      if (existingUser?.disabledAt) throw forbidden();

      // verifiedEmail is not unique in the schema, so the pin is checked by lookup.
      const existingByEmail = await tx.user.findFirst({
        where: { verifiedEmail: email },
        select: USER_SELECT,
      });
      if (existingByEmail && existingByEmail.clerkUserId !== input.clerkUserId) {
        throw new IdentityError(
          409,
          'conflict',
          'This verified email is already linked to a different Clerk user.'
        );
      }
      if (existingUser && normalizeEmail(existingUser.verifiedEmail) !== email) {
        throw new IdentityError(
          409,
          'conflict',
          'This Clerk user is already linked to a different verified email.'
        );
      }

      const previousOwnerUserId = tenant?.ownerUserId ?? null;
      const existingStudent = existingUser
        ? await tx.student.findUnique({
            where: { tenantId_userId: { tenantId: input.tenantId, userId: existingUser.id } },
            select: { status: true },
          })
        : null;

      if (input.dryRun) {
        return {
          userId: existingUser?.id ?? null,
          tenantId: input.tenantId,
          trackId: input.trackId,
          operationKey: input.operationKey,
          previousOwnerUserId,
          ownerChanged: !existingUser || previousOwnerUserId !== existingUser.id,
          createdUser: !existingUser,
          createdTenant: !tenant,
          removedStudent: Boolean(existingStudent),
          revokedPreviousOwner: Boolean(
            previousOwnerUserId && previousOwnerUserId !== existingUser?.id
          ),
          applied: false,
        };
      }

      const createdUser = !existingUser;
      const user =
        existingUser ??
        (await tx.user.create({
          data: {
            clerkUserId: input.clerkUserId,
            verifiedEmail: email,
            displayName: input.displayName,
          },
          select: USER_SELECT,
        }));

      if (tenant) {
        await tx.tenant.update({
          where: { id: input.tenantId },
          data: { ownerUserId: user.id },
        });
      } else {
        await tx.tenant.create({
          data: { id: input.tenantId, name: input.tenantName, ownerUserId: user.id },
        });
      }

      await tx.track.upsert({
        where: { tenantId_id: { tenantId: input.tenantId, id: input.trackId } },
        update: {},
        create: { tenantId: input.tenantId, id: input.trackId },
      });

      // A user holds one role per tenant, so the owner membership replaces any
      // student membership rather than sitting beside it.
      await tx.membership.upsert({
        where: { tenantId_userId: { tenantId: input.tenantId, userId: user.id } },
        update: { role: 'admin_teacher', revokedAt: null },
        create: { tenantId: input.tenantId, userId: user.id, role: 'admin_teacher' },
      });

      // A Student row may never coexist with a teacher membership (deferred
      // constraint v1_check_memberships), so the row is removed, not archived.
      let removedStudent = false;
      if (existingStudent) {
        await tx.student.delete({
          where: { tenantId_userId: { tenantId: input.tenantId, userId: user.id } },
        });
        removedStudent = true;
      }

      let revokedPreviousOwner = false;
      if (previousOwnerUserId && previousOwnerUserId !== user.id) {
        const revoked = await tx.membership.updateMany({
          where: {
            tenantId: input.tenantId,
            userId: previousOwnerUserId,
            role: 'admin_teacher',
            revokedAt: null,
          },
          data: { revokedAt: input.now },
        });
        revokedPreviousOwner = revoked.count > 0;
      }

      await tx.auditEvent.upsert({
        where: {
          tenantId_operationKey: {
            tenantId: input.tenantId,
            operationKey: input.operationKey,
          },
        },
        update: {},
        create: {
          tenantId: input.tenantId,
          actorUserId: user.id,
          operationKey: input.operationKey,
          action: 'owner.transferred.v1',
          subjectType: 'Tenant',
          subjectId: input.tenantId,
          details: {
            previousOwnerUserId,
            targetUserId: user.id,
            clerkUserId: input.clerkUserId,
            trackId: input.trackId,
          },
        },
      });

      return {
        userId: user.id,
        tenantId: input.tenantId,
        trackId: input.trackId,
        operationKey: input.operationKey,
        previousOwnerUserId,
        ownerChanged: previousOwnerUserId !== user.id,
        createdUser,
        createdTenant: !tenant,
        removedStudent,
        revokedPreviousOwner,
        applied: true,
      };
    });
  }

  return {
    findUserByClerkUserId,
    findUserByVerifiedEmail,
    getMembershipState,
    findPrincipal,
    provisionStudent,
    saveOnboarding,
    activateStudent,
    bootstrapOwner,
    transferOwner,
  };
}
