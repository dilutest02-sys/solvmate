import type {
  SchoolLevel,
  StudentStatus,
  StudentOnboardingInput,
} from '@/lib/identity/contracts';

/**
 * Persistence-neutral identity records. The Prisma adapter converts generated
 * database models into these shapes so the authorization service can be tested
 * without a live PostgreSQL instance.
 */

export interface IdentityUserRecord {
  id: string;
  clerkUserId: string;
  verifiedEmail: string;
  displayName: string;
  disabledAt: Date | null;
}

export interface IdentityEnrollmentRecord {
  id: string;
  studentId: string;
  trackId: string;
  epoch: number;
  dailyTargetMinutes: number;
  accumulatedDebtSeconds: number;
  isFrozenByDebt: boolean;
  streakDays: number;
}

export interface IdentityStudentRecord {
  id: string;
  tenantId: string;
  userId: string;
  status: StudentStatus;
  tier: 'regular_mcq' | 'vip_voice'; // Legacy persisted field; never an access gate.
  schoolLevel: SchoolLevel | null;
  hobbies: string[];
  biggestStudyStruggle: string | null;
  onboardingAt: Date | null;
  activatedAt: Date | null;
}

export interface ActiveTeacherRecord {
  kind: 'teacher';
  tenantId: string;
  user: IdentityUserRecord;
  role: 'admin_teacher';
  isOwner: boolean;
}

export interface ActiveStudentRecord {
  kind: 'student';
  tenantId: string;
  user: IdentityUserRecord;
  role: 'student';
  student: IdentityStudentRecord;
  enrollment: IdentityEnrollmentRecord | null;
}

export type ActivePrincipalRecord = ActiveTeacherRecord | ActiveStudentRecord;

export type MembershipState = 'active' | 'revoked' | 'absent';

export interface ProvisionStudentInput {
  tenantId: string;
  clerkUserId: string;
  verifiedEmail: string;
  displayName: string;
}

export interface FindPrincipalInput {
  tenantId: string;
  userId: string;
  trackId: string;
}

export interface SaveOnboardingInput {
  tenantId: string;
  userId: string;
  onboarding: StudentOnboardingInput;
  now: Date;
}

export interface ActivateStudentInput {
  tenantId: string;
  studentId: string;
  actorUserId: string;
  trackId: string;
  operationKey: string;
  now: Date;
}

export interface ActivatedStudentRecord {
  student: IdentityStudentRecord;
  enrollment: IdentityEnrollmentRecord;
}

export interface BootstrapOwnerInput {
  tenantId: string;
  tenantName: string;
  trackId: string;
  clerkUserId: string;
  verifiedEmail: string;
  /** Configured bootstrap-only founder email; the write boundary re-verifies it. */
  founderEmail: string;
  displayName: string;
  operationKey: string;
  now: Date;
}

export interface BootstrapOwnerResult {
  userId: string;
  tenantId: string;
  trackId: string;
  createdUser: boolean;
  createdTenant: boolean;
}

export interface OwnerTransferInput {
  tenantId: string;
  tenantName: string;
  trackId: string;
  clerkUserId: string;
  verifiedEmail: string;
  displayName: string;
  operationKey: string;
  dryRun: boolean;
  now: Date;
}

export interface OwnerTransferResult {
  userId: string | null;
  tenantId: string;
  trackId: string;
  operationKey: string;
  previousOwnerUserId: string | null;
  ownerChanged: boolean;
  createdUser: boolean;
  createdTenant: boolean;
  removedStudent: boolean;
  revokedPreviousOwner: boolean;
  applied: boolean;
}

export interface IdentityRepository {
  findUserByClerkUserId(clerkUserId: string): Promise<IdentityUserRecord | null>;
  findUserByVerifiedEmail(email: string): Promise<IdentityUserRecord | null>;
  getMembershipState(tenantId: string, userId: string): Promise<MembershipState>;
  findPrincipal(input: FindPrincipalInput): Promise<ActivePrincipalRecord | null>;
  provisionStudent(input: ProvisionStudentInput): Promise<ActiveStudentRecord>;
  saveOnboarding(input: SaveOnboardingInput): Promise<IdentityStudentRecord>;
  activateStudent(input: ActivateStudentInput): Promise<ActivatedStudentRecord>;
  bootstrapOwner(input: BootstrapOwnerInput): Promise<BootstrapOwnerResult>;
  transferOwner(input: OwnerTransferInput): Promise<OwnerTransferResult>;
}
