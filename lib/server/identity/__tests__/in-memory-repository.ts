import { isFounderEmail, normalizeEmail } from '@/lib/identity/validation';
import { IdentityError, IDENTITY_MESSAGES } from '../errors';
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
  MembershipState,
  OwnerTransferInput,
  OwnerTransferResult,
  ProvisionStudentInput,
  SaveOnboardingInput,
} from '../repository';

interface TenantRow {
  id: string;
  name: string;
  ownerUserId: string;
  activeEpoch: number;
}

interface MembershipRow {
  role: 'admin_teacher' | 'student';
  revokedAt: Date | null;
}

export interface AuditRow {
  tenantId: string;
  actorUserId: string;
  operationKey: string;
  action: string;
  subjectType: string;
  subjectId: string;
  details: unknown;
}

export interface SeedTenantInput {
  id: string;
  name?: string;
  ownerClerkUserId: string;
  ownerEmail: string;
  ownerDisplayName?: string;
  activeEpoch?: number;
}

export interface SeedTeacherInput {
  tenantId: string;
  clerkUserId: string;
  email: string;
  displayName?: string;
  disabled?: boolean;
}

export interface SeedStudentInput {
  tenantId: string;
  clerkUserId: string;
  email: string;
  displayName?: string;
  status?: IdentityStudentRecord['status'];
  schoolLevel?: IdentityStudentRecord['schoolLevel'];
  hobbies?: string[];
  biggestStudyStruggle?: string | null;
  onboarded?: boolean;
  activated?: boolean;
  createEnrollment?: boolean;
}

const membershipKey = (tenantId: string, userId: string) => `${tenantId}:${userId}`;
const studentKey = (tenantId: string, userId: string) => `${tenantId}:${userId}`;
const enrollmentKey = (tenantId: string, studentId: string, trackId: string, epoch: number) =>
  `${tenantId}:${studentId}:${trackId}:${epoch}`;
const auditKey = (tenantId: string, operationKey: string) => `${tenantId}:${operationKey}`;

function forbidden(): IdentityError {
  return new IdentityError(403, 'forbidden', IDENTITY_MESSAGES.forbidden);
}

/**
 * In-memory persistence double for the identity service tests. It mirrors the
 * tenant scoping, membership fail-closed behaviour, write-once onboarding,
 * epoch enrollment upsert and stable audit operation keys of the Prisma
 * adapter without requiring a live PostgreSQL instance.
 */
export class InMemoryIdentityRepository implements IdentityRepository {
  readonly users = new Map<string, IdentityUserRecord>();
  readonly tenants = new Map<string, TenantRow>();
  readonly tracks = new Set<string>();
  readonly memberships = new Map<string, MembershipRow>();
  readonly students = new Map<string, IdentityStudentRecord>();
  readonly enrollments = new Map<string, IdentityEnrollmentRecord>();
  readonly auditEvents = new Map<string, AuditRow>();
  onboardingWrites = 0;
  private sequence = 0;

  private nextId(prefix: string): string {
    this.sequence += 1;
    return `${prefix}-${this.sequence}`;
  }

  private addUser(input: {
    clerkUserId: string;
    verifiedEmail: string;
    displayName: string;
    disabled?: boolean;
  }): IdentityUserRecord {
    const existing = this.findUserByClerkUserIdSync(input.clerkUserId);
    if (existing) return existing;
    const user: IdentityUserRecord = {
      id: this.nextId('user'),
      clerkUserId: input.clerkUserId,
      verifiedEmail: normalizeEmail(input.verifiedEmail),
      displayName: input.displayName,
      disabledAt: input.disabled ? new Date() : null,
    };
    this.users.set(user.id, user);
    return user;
  }

  private findUserByClerkUserIdSync(clerkUserId: string): IdentityUserRecord | null {
    for (const user of this.users.values()) {
      if (user.clerkUserId === clerkUserId) return user;
    }
    return null;
  }

  private requireTenant(tenantId: string): TenantRow {
    const tenant = this.tenants.get(tenantId);
    if (!tenant) throw new IdentityError(404, 'not_found', IDENTITY_MESSAGES.notFound);
    return tenant;
  }

  seedTenant(input: SeedTenantInput): { tenantId: string; ownerUserId: string } {
    const owner = this.addUser({
      clerkUserId: input.ownerClerkUserId,
      verifiedEmail: input.ownerEmail,
      displayName: input.ownerDisplayName ?? 'TEST ONLY owner',
    });
    this.tenants.set(input.id, {
      id: input.id,
      name: input.name ?? 'TEST ONLY tenant',
      ownerUserId: owner.id,
      activeEpoch: input.activeEpoch ?? 1,
    });
    this.tracks.add(`${input.id}:how_to_learn_v1`);
    this.memberships.set(membershipKey(input.id, owner.id), {
      role: 'admin_teacher',
      revokedAt: null,
    });
    return { tenantId: input.id, ownerUserId: owner.id };
  }

  seedTeacher(input: SeedTeacherInput): IdentityUserRecord {
    const user = this.addUser({
      clerkUserId: input.clerkUserId,
      verifiedEmail: input.email,
      displayName: input.displayName ?? 'TEST ONLY teacher',
      disabled: input.disabled,
    });
    this.memberships.set(membershipKey(input.tenantId, user.id), {
      role: 'admin_teacher',
      revokedAt: null,
    });
    return user;
  }

  seedStudent(input: SeedStudentInput): IdentityStudentRecord {
    const user = this.addUser({
      clerkUserId: input.clerkUserId,
      verifiedEmail: input.email,
      displayName: input.displayName ?? 'TEST ONLY student',
    });
    this.memberships.set(membershipKey(input.tenantId, user.id), {
      role: 'student',
      revokedAt: null,
    });
    const onboarded = input.onboarded ?? false;
    const student: IdentityStudentRecord = {
      id: this.nextId('student'),
      tenantId: input.tenantId,
      userId: user.id,
      status: input.status ?? (input.activated ? 'active' : 'awaiting_activation'),
      tier: 'regular_mcq',
      schoolLevel: input.schoolLevel ?? null,
      hobbies: [...(input.hobbies ?? [])],
      biggestStudyStruggle: input.biggestStudyStruggle ?? null,
      onboardingAt: onboarded ? new Date('2026-01-01T00:00:00.000Z') : null,
      activatedAt: input.activated ? new Date('2026-01-02T00:00:00.000Z') : null,
    };
    this.students.set(studentKey(input.tenantId, user.id), student);

    if ((input.createEnrollment ?? input.activated) && onboarded) {
      const tenant = this.requireTenant(input.tenantId);
      this.enrollments.set(enrollmentKey(input.tenantId, student.id, 'how_to_learn_v1', tenant.activeEpoch), {
        id: this.nextId('enrollment'),
        studentId: student.id,
        trackId: 'how_to_learn_v1',
        epoch: tenant.activeEpoch,
        dailyTargetMinutes: 60,
        accumulatedDebtSeconds: 0,
        isFrozenByDebt: false,
        streakDays: 0,
      });
    }
    return student;
  }

  revokeMembership(tenantId: string, userId: string): void {
    const membership = this.memberships.get(membershipKey(tenantId, userId));
    if (!membership) throw new Error('Membership not found in test fixture.');
    membership.revokedAt = new Date('2026-01-03T00:00:00.000Z');
  }

  studentFor(tenantId: string, userId: string): IdentityStudentRecord | null {
    return this.students.get(studentKey(tenantId, userId)) ?? null;
  }

  enrollmentsForTenant(tenantId: string): IdentityEnrollmentRecord[] {
    return [...this.enrollments.entries()]
      .filter(([key]) => key.startsWith(`${tenantId}:`))
      .map(([, enrollment]) => enrollment);
  }

  auditsForTenant(tenantId: string): AuditRow[] {
    return [...this.auditEvents.values()].filter((audit) => audit.tenantId === tenantId);
  }

  async findUserByClerkUserId(clerkUserId: string): Promise<IdentityUserRecord | null> {
    return this.findUserByClerkUserIdSync(clerkUserId);
  }

  async findUserByVerifiedEmail(email: string): Promise<IdentityUserRecord | null> {
    const normalized = normalizeEmail(email);
    for (const user of this.users.values()) {
      if (normalizeEmail(user.verifiedEmail) === normalized) return user;
    }
    return null;
  }

  async getMembershipState(tenantId: string, userId: string): Promise<MembershipState> {
    const membership = this.memberships.get(membershipKey(tenantId, userId));
    if (!membership) return 'absent';
    return membership.revokedAt ? 'revoked' : 'active';
  }

  async findPrincipal(input: FindPrincipalInput): Promise<ActivePrincipalRecord | null> {
    const tenant = this.tenants.get(input.tenantId);
    if (!tenant) return null;
    const membership = this.memberships.get(membershipKey(input.tenantId, input.userId));
    if (!membership || membership.revokedAt) return null;
    const user = this.users.get(input.userId);
    if (!user) return null;

    if (membership.role === 'admin_teacher') {
      if (tenant.ownerUserId !== input.userId) return null;
      return {
        kind: 'teacher',
        tenantId: input.tenantId,
        user: { ...user },
        role: 'admin_teacher',
        isOwner: true,
      };
    }

    const student = this.students.get(studentKey(input.tenantId, input.userId));
    if (!student) return null;
    const enrollment =
      this.enrollments.get(
        enrollmentKey(input.tenantId, student.id, input.trackId, tenant.activeEpoch)
      ) ?? null;
    return {
      kind: 'student',
      tenantId: input.tenantId,
      user: { ...user },
      role: 'student',
      student: { ...student, hobbies: [...student.hobbies] },
      enrollment: enrollment ? { ...enrollment } : null,
    };
  }

  async provisionStudent(input: ProvisionStudentInput): Promise<ActiveStudentRecord> {
    const user = this.addUser({
      clerkUserId: input.clerkUserId,
      verifiedEmail: input.verifiedEmail,
      displayName: input.displayName,
    });
    if (user.disabledAt) throw forbidden();

    const key = membershipKey(input.tenantId, user.id);
    let membership = this.memberships.get(key);
    if (!membership) {
      membership = { role: 'student', revokedAt: null };
      this.memberships.set(key, membership);
    }
    if (membership.revokedAt || membership.role !== 'student') throw forbidden();

    let student = this.students.get(studentKey(input.tenantId, user.id));
    if (!student) {
      student = {
        id: this.nextId('student'),
        tenantId: input.tenantId,
        userId: user.id,
        status: 'awaiting_activation',
        tier: 'regular_mcq',
        schoolLevel: null,
        hobbies: [],
        biggestStudyStruggle: null,
        onboardingAt: null,
        activatedAt: null,
      };
      this.students.set(studentKey(input.tenantId, user.id), student);
    }

    return {
      kind: 'student',
      tenantId: input.tenantId,
      user: { ...user },
      role: 'student',
      student: { ...student, hobbies: [...student.hobbies] },
      enrollment: null,
    };
  }

  async saveOnboarding(input: SaveOnboardingInput): Promise<IdentityStudentRecord> {
    const student = this.students.get(studentKey(input.tenantId, input.userId));
    if (!student) throw forbidden();
    if (student.status === 'suspended' || student.status === 'archived') throw forbidden();
    if (student.onboardingAt) return { ...student, hobbies: [...student.hobbies] };

    const updated: IdentityStudentRecord = {
      ...student,
      schoolLevel: input.onboarding.schoolLevel,
      hobbies: [...input.onboarding.hobbies],
      biggestStudyStruggle: input.onboarding.biggestStudyStruggle,
      onboardingAt: input.now,
    };
    this.students.set(studentKey(input.tenantId, input.userId), updated);
    this.onboardingWrites += 1;
    return { ...updated, hobbies: [...updated.hobbies] };
  }

  async activateStudent(input: ActivateStudentInput): Promise<ActivatedStudentRecord> {
    const student = [...this.students.values()].find(
      (candidate) => candidate.tenantId === input.tenantId && candidate.id === input.studentId
    );
    if (!student) throw new IdentityError(404, 'not_found', IDENTITY_MESSAGES.notFound);
    if (student.status === 'suspended' || student.status === 'archived') throw forbidden();
    if (!student.onboardingAt) {
      throw new IdentityError(409, 'conflict', 'This student has not completed onboarding yet.');
    }

    const tenant = this.requireTenant(input.tenantId);
    const activeStudent: IdentityStudentRecord =
      student.status === 'active' && student.activatedAt
        ? student
        : {
            ...student,
            status: 'active',
            activatedAt: student.activatedAt ?? input.now,
          };
    this.students.set(studentKey(input.tenantId, student.userId), activeStudent);

    const key = enrollmentKey(input.tenantId, student.id, input.trackId, tenant.activeEpoch);
    let enrollment = this.enrollments.get(key);
    if (!enrollment) {
      enrollment = {
        id: this.nextId('enrollment'),
        studentId: student.id,
        trackId: input.trackId,
        epoch: tenant.activeEpoch,
        dailyTargetMinutes: 60,
        accumulatedDebtSeconds: 0,
        isFrozenByDebt: false,
        streakDays: 0,
      };
      this.enrollments.set(key, enrollment);
    }

    const auditOperationKey = auditKey(input.tenantId, input.operationKey);
    if (!this.auditEvents.has(auditOperationKey)) {
      this.auditEvents.set(auditOperationKey, {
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
      });
    }

    return {
      student: { ...activeStudent, hobbies: [...activeStudent.hobbies] },
      enrollment: { ...enrollment },
    };
  }

  async bootstrapOwner(input: BootstrapOwnerInput): Promise<BootstrapOwnerResult> {
    const email = normalizeEmail(input.verifiedEmail);
    if (!isFounderEmail(email, input.founderEmail)) throw forbidden();

    const existingUser = this.findUserByClerkUserIdSync(input.clerkUserId);
    const existingByEmail = await this.findUserByVerifiedEmail(email);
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
      user = this.addUser({
        clerkUserId: input.clerkUserId,
        verifiedEmail: email,
        displayName: input.displayName,
      });
      createdUser = true;
    }

    const existingTenant = this.tenants.get(input.tenantId);
    if (existingTenant && existingTenant.ownerUserId !== user.id) {
      throw new IdentityError(409, 'conflict', 'This tenant already has a different owner.');
    }

    if (existingTenant) {
      this.memberships.set(membershipKey(input.tenantId, user.id), {
        role: 'admin_teacher',
        revokedAt: null,
      });
      this.tracks.add(`${input.tenantId}:${input.trackId}`);
    } else {
      this.tenants.set(input.tenantId, {
        id: input.tenantId,
        name: input.tenantName,
        ownerUserId: user.id,
        activeEpoch: 1,
      });
      this.tracks.add(`${input.tenantId}:${input.trackId}`);
      this.memberships.set(membershipKey(input.tenantId, user.id), {
        role: 'admin_teacher',
        revokedAt: null,
      });
    }

    const key = auditKey(input.tenantId, input.operationKey);
    if (!this.auditEvents.has(key)) {
      this.auditEvents.set(key, {
        tenantId: input.tenantId,
        actorUserId: user.id,
        operationKey: input.operationKey,
        action: 'owner.bootstrapped',
        subjectType: 'Tenant',
        subjectId: input.tenantId,
        details: { trackId: input.trackId },
      });
    }

    return {
      userId: user.id,
      tenantId: input.tenantId,
      trackId: input.trackId,
      createdUser,
      createdTenant: !existingTenant,
    };
  }

  async transferOwner(input: OwnerTransferInput): Promise<OwnerTransferResult> {
    const email = normalizeEmail(input.verifiedEmail);
    const existingUser = this.findUserByClerkUserIdSync(input.clerkUserId);
    if (existingUser?.disabledAt) throw forbidden();

    const existingByEmail = await this.findUserByVerifiedEmail(email);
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

    const tenant = this.tenants.get(input.tenantId) ?? null;
    const previousOwnerUserId = tenant?.ownerUserId ?? null;
    const existingStudent = existingUser
      ? this.students.get(studentKey(input.tenantId, existingUser.id)) ?? null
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

    const user =
      existingUser ??
      this.addUser({
        clerkUserId: input.clerkUserId,
        verifiedEmail: email,
        displayName: input.displayName,
      });
    const createdUser = !existingUser;

    if (tenant) {
      this.tracks.add(`${input.tenantId}:${input.trackId}`);
      tenant.ownerUserId = user.id;
    } else {
      this.tenants.set(input.tenantId, {
        id: input.tenantId,
        name: input.tenantName,
        ownerUserId: user.id,
        activeEpoch: 1,
      });
      this.tracks.add(`${input.tenantId}:${input.trackId}`);
    }

    this.memberships.set(membershipKey(input.tenantId, user.id), {
      role: 'admin_teacher',
      revokedAt: null,
    });

    let removedStudent = false;
    if (existingStudent) {
      this.students.delete(studentKey(input.tenantId, user.id));
      removedStudent = true;
    }

    let revokedPreviousOwner = false;
    if (previousOwnerUserId && previousOwnerUserId !== user.id) {
      const membership = this.memberships.get(membershipKey(input.tenantId, previousOwnerUserId));
      if (membership && !membership.revokedAt) {
        membership.revokedAt = input.now;
        revokedPreviousOwner = true;
      }
    }

    const key = auditKey(input.tenantId, input.operationKey);
    if (!this.auditEvents.has(key)) {
      this.auditEvents.set(key, {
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
      });
    }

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
  }
}
