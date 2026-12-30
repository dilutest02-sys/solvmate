import {
  type SessionPrincipal,
  type StudentActivationSummary,
  type StudentSessionPrincipal,
} from '@/lib/identity/contracts';
import { isFounderEmail, normalizeEmail, validateStudentOnboarding } from '@/lib/identity/validation';
import { IdentityError, IDENTITY_MESSAGES } from './errors';
import type {
  ActivateStudentInput,
  ActivePrincipalRecord,
  BootstrapOwnerInput,
  BootstrapOwnerResult,
  IdentityEnrollmentRecord,
  IdentityRepository,
  IdentityStudentRecord,
  OwnerTransferInput,
  OwnerTransferResult,
} from './repository';

export interface VerifiedIdentity {
  clerkUserId: string;
  email: string;
  displayName: string;
}

export interface IdentityServiceConfig {
  tenantId: string;
  tenantName: string;
  trackId: string;
  /**
   * Configured operator input. Gates owner bootstrap and the pre-bootstrap
   * founder error; never grants authority by itself.
   */
  founderEmail: string | null;
}

export interface OwnerBootstrapRequest {
  clerkUserId: string;
  verifiedEmail: string;
  displayName: string;
}

export interface OwnerTransferRequest {
  clerkUserId: string;
  verifiedEmail: string;
  displayName: string;
  dryRun?: boolean;
}

export interface IdentityService {
  resolvePrincipal(identity: VerifiedIdentity): Promise<SessionPrincipal>;
  resolvePrincipalFromSession(
    clerkUserId: string,
    fetchProfile: (clerkUserId: string) => Promise<VerifiedIdentity>
  ): Promise<SessionPrincipal>;
  completeOnboarding(identity: VerifiedIdentity, input: unknown): Promise<StudentSessionPrincipal>;
  activateStudent(identity: VerifiedIdentity, studentId: string): Promise<StudentActivationSummary>;
  bootstrapOwner(input: OwnerBootstrapRequest): Promise<BootstrapOwnerResult>;
  transferOwner(input: OwnerTransferRequest): Promise<OwnerTransferResult>;
}

const DEFAULT_DISPLAY_NAME = 'Solvmate member';

function displayNameOrFallback(value: string): string {
  const trimmed = value.trim().replace(/\s+/g, ' ');
  return trimmed.length > 0 ? trimmed : DEFAULT_DISPLAY_NAME;
}

function toEnrollmentSummary(enrollment: IdentityEnrollmentRecord) {
  return {
    id: enrollment.id,
    trackId: enrollment.trackId,
    epoch: enrollment.epoch,
    dailyTargetMinutes: enrollment.dailyTargetMinutes,
    accumulatedDebtSeconds: enrollment.accumulatedDebtSeconds,
    isFrozenByDebt: enrollment.isFrozenByDebt,
    streakDays: enrollment.streakDays,
  };
}

function toStudentProjection(
  student: IdentityStudentRecord,
  enrollment: IdentityEnrollmentRecord | null
) {
  return {
    id: student.id,
    status: student.status,
    schoolLevel: student.schoolLevel,
    hobbies: [...student.hobbies],
    biggestStudyStruggle: student.biggestStudyStruggle,
    onboardingCompleted: student.onboardingAt !== null,
    onboardingAt: student.onboardingAt?.toISOString() ?? null,
    activatedAt: student.activatedAt?.toISOString() ?? null,
    enrollment: enrollment ? toEnrollmentSummary(enrollment) : null,
  };
}

function toSessionPrincipal(record: ActivePrincipalRecord): SessionPrincipal {
  if (record.kind === 'teacher') {
    return {
      userId: record.user.id,
      tenantId: record.tenantId,
      displayName: record.user.displayName,
      email: record.user.verifiedEmail,
      kind: 'teacher',
      role: 'admin_teacher',
      isOwner: record.isOwner,
    };
  }

  return {
    userId: record.user.id,
    tenantId: record.tenantId,
    displayName: record.user.displayName,
    email: record.user.verifiedEmail,
    kind: 'student',
    role: 'student',
    student: toStudentProjection(record.student, record.enrollment),
  };
}

function toActivationSummary(
  student: IdentityStudentRecord,
  enrollment: IdentityEnrollmentRecord
): StudentActivationSummary {
  return {
    id: student.id,
    status: student.status,
    onboardingCompleted: student.onboardingAt !== null,
    onboardingAt: student.onboardingAt?.toISOString() ?? null,
    activatedAt: student.activatedAt?.toISOString() ?? null,
    enrollment: toEnrollmentSummary(enrollment),
  };
}

function forbidden(message: string = IDENTITY_MESSAGES.forbidden): IdentityError {
  return new IdentityError(403, 'forbidden', message);
}

function ownerNotBootstrapped(): IdentityError {
  return new IdentityError(403, 'owner_not_bootstrapped', IDENTITY_MESSAGES.ownerNotBootstrapped);
}

export function createIdentityService(params: {
  repository: IdentityRepository;
  config: IdentityServiceConfig;
}): IdentityService {
  const { repository, config } = params;

  async function resolvePrincipal(identity: VerifiedIdentity): Promise<SessionPrincipal> {
    const email = normalizeEmail(identity.email);

    // The founder email never self-grants the owner role. Authority comes from
    // Tenant.ownerUserId plus an active admin_teacher membership created by the
    // explicit bootstrap command.
    if (isFounderEmail(email, config.founderEmail)) {
      const founder = await repository.findUserByClerkUserId(identity.clerkUserId);
      if (!founder) throw ownerNotBootstrapped();
      if (founder.disabledAt) throw forbidden();
      const ownerPrincipal = await repository.findPrincipal({
        tenantId: config.tenantId,
        userId: founder.id,
        trackId: config.trackId,
      });
      if (
        !ownerPrincipal ||
        ownerPrincipal.kind !== 'teacher' ||
        ownerPrincipal.role !== 'admin_teacher' ||
        !ownerPrincipal.isOwner
      ) {
        throw ownerNotBootstrapped();
      }
      return toSessionPrincipal(ownerPrincipal);
    }

    const existing = await repository.findUserByClerkUserId(identity.clerkUserId);
    if (existing?.disabledAt) throw forbidden();

    if (!existing) {
      const provisioned = await repository.provisionStudent({
        tenantId: config.tenantId,
        clerkUserId: identity.clerkUserId,
        verifiedEmail: email,
        displayName: displayNameOrFallback(identity.displayName),
      });
      return toSessionPrincipal(provisioned);
    }

    const membershipState = await repository.getMembershipState(config.tenantId, existing.id);
    if (membershipState !== 'active') {
      if (process.env.NODE_ENV !== 'production') {
      console.warn(`[identity] access denied clerkUserId=${existing.clerkUserId} membership=${membershipState}`);
    }
    // A revoked membership fails closed. An absent membership is not silently
      // upgraded either; only the first Clerk principal is provisioned.
      throw forbidden();
    }

    const principal = await repository.findPrincipal({
      tenantId: config.tenantId,
      userId: existing.id,
      trackId: config.trackId,
    });
    if (!principal) throw forbidden();
    return toSessionPrincipal(principal);
  }

  /**
   * Hot-path resolver: enforces live PostgreSQL authority without an external
   * Clerk REST call for already-provisioned users. Falls back to `fetchProfile`
   * only when `clerkUserId` has no local User row yet.
   */
  async function resolvePrincipalFromSession(
    clerkUserId: string,
    fetchProfile: (clerkUserId: string) => Promise<VerifiedIdentity>
  ): Promise<SessionPrincipal> {
    const existing = await repository.findUserByClerkUserId(clerkUserId);
    if (!existing) {
      const profile = await fetchProfile(clerkUserId);
      return resolvePrincipal(profile);
    }

    if (existing.disabledAt) throw forbidden();

    if (isFounderEmail(normalizeEmail(existing.verifiedEmail), config.founderEmail)) {
      const ownerPrincipal = await repository.findPrincipal({
        tenantId: config.tenantId,
        userId: existing.id,
        trackId: config.trackId,
      });
      if (
        !ownerPrincipal ||
        ownerPrincipal.kind !== 'teacher' ||
        ownerPrincipal.role !== 'admin_teacher' ||
        !ownerPrincipal.isOwner
      ) {
        throw ownerNotBootstrapped();
      }
      return toSessionPrincipal(ownerPrincipal);
    }

    const membershipState = await repository.getMembershipState(config.tenantId, existing.id);
    if (membershipState !== 'active') {
      if (process.env.NODE_ENV !== 'production') {
        console.warn(`[identity] access denied clerkUserId=${existing.clerkUserId} membership=${membershipState}`);
      }
      throw forbidden();
    }

    const principal = await repository.findPrincipal({
      tenantId: config.tenantId,
      userId: existing.id,
      trackId: config.trackId,
    });
    if (!principal) throw forbidden();
    return toSessionPrincipal(principal);
  }

  async function completeOnboarding(
    identity: VerifiedIdentity,
    input: unknown
  ): Promise<StudentSessionPrincipal> {
    const validation = validateStudentOnboarding(input);
    if (!validation.ok) {
      const firstMessage = Object.values(validation.errors)[0] ?? IDENTITY_MESSAGES.validationFailed;
      throw new IdentityError(400, 'validation_failed', firstMessage);
    }

    const principal = await resolvePrincipal(identity);
    if (principal.kind !== 'student') throw forbidden();
    if (principal.student.status === 'suspended' || principal.student.status === 'archived') {
      throw forbidden();
    }

    await repository.saveOnboarding({
      tenantId: config.tenantId,
      userId: principal.userId,
      onboarding: validation.value,
      now: new Date(),
    });

    const refreshed = await repository.findPrincipal({
      tenantId: config.tenantId,
      userId: principal.userId,
      trackId: config.trackId,
    });
    if (!refreshed || refreshed.kind !== 'student') throw forbidden();
    return toSessionPrincipal(refreshed) as StudentSessionPrincipal;
  }

  async function activateStudent(
    identity: VerifiedIdentity,
    studentId: string
  ): Promise<StudentActivationSummary> {
    const principal = await resolvePrincipal(identity);
    if (principal.kind !== 'teacher' || !principal.isOwner) throw forbidden();

    const activation: ActivateStudentInput = {
      tenantId: config.tenantId,
      studentId,
      actorUserId: principal.userId,
      trackId: config.trackId,
      operationKey: `identity.student.activated.v1:${studentId}`,
      now: new Date(),
    };
    const activated = await repository.activateStudent(activation);
    return toActivationSummary(activated.student, activated.enrollment);
  }

  async function bootstrapOwner(input: OwnerBootstrapRequest): Promise<BootstrapOwnerResult> {
    const email = normalizeEmail(input.verifiedEmail);
    const founderEmail = config.founderEmail ? normalizeEmail(config.founderEmail) : null;
    if (!founderEmail) {
      throw new IdentityError(503, 'not_configured', IDENTITY_MESSAGES.founderNotConfigured);
    }
    if (!isFounderEmail(email, founderEmail)) {
      throw forbidden('Only the configured founder email may bootstrap the owner.');
    }

    const bootstrap: BootstrapOwnerInput = {
      tenantId: config.tenantId,
      tenantName: config.tenantName,
      trackId: config.trackId,
      clerkUserId: input.clerkUserId,
      verifiedEmail: email,
      founderEmail,
      displayName: displayNameOrFallback(input.displayName),
      operationKey: `identity.owner.bootstrap.v1:${input.clerkUserId}`,
      now: new Date(),
    };
    return repository.bootstrapOwner(bootstrap);
  }

  // Operator-only. Ownership is moved by an explicit command, never by an HTTP
  // request, so a signed-in client can never grant itself owner authority. The
  // target identity arrives already verified by the Clerk lookup in the caller.
  async function transferOwner(input: OwnerTransferRequest): Promise<OwnerTransferResult> {
    const clerkUserId = input.clerkUserId.trim();
    if (!clerkUserId) {
      throw new IdentityError(400, 'validation_failed', 'A Clerk user ID is required.');
    }

    const transfer: OwnerTransferInput = {
      tenantId: config.tenantId,
      tenantName: config.tenantName,
      trackId: config.trackId,
      clerkUserId,
      verifiedEmail: normalizeEmail(input.verifiedEmail),
      displayName: displayNameOrFallback(input.displayName),
      operationKey: `identity.owner.transfer.v1:${clerkUserId}`,
      dryRun: input.dryRun ?? false,
      now: new Date(),
    };
    return repository.transferOwner(transfer);
  }

  return {
    resolvePrincipal,
    resolvePrincipalFromSession,
    completeOnboarding,
    activateStudent,
    bootstrapOwner,
    transferOwner,
  };
}
