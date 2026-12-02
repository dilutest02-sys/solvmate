// Shared identity contracts. Safe for client and server imports.
import type { ApiErrorBody } from '@/lib/http/contracts';

export const FOUNDER_EMAIL = 'adhilkp3778@gmail.com';
export const DEFAULT_TENANT_ID = 'solvmate_main';
export const DEFAULT_TRACK_ID = 'how_to_learn_v1';
export const ONBOARDING_HOBBY_COUNT = 3;
export const MAX_HOBBY_LENGTH = 40;
export const MAX_STUDY_STRUGGLE_LENGTH = 280;

export type MembershipRole = 'admin_teacher' | 'student';
export type StudentStatus = 'awaiting_activation' | 'active' | 'suspended' | 'archived';
export type SchoolLevel = 'grade_10' | 'plus_1' | 'plus_2';

export interface EnrollmentSummary {
  id: string;
  trackId: string;
  epoch: number;
  dailyTargetMinutes: number;
  accumulatedDebtSeconds: number;
  isFrozenByDebt: boolean;
  streakDays: number;
}

export interface SessionStudent {
  id: string;
  status: StudentStatus;
  schoolLevel: SchoolLevel | null;
  hobbies: string[];
  biggestStudyStruggle: string | null;
  onboardingCompleted: boolean;
  onboardingAt: string | null;
  activatedAt: string | null;
  enrollment: EnrollmentSummary | null;
}

interface SessionPrincipalBase {
  userId: string;
  tenantId: string;
  displayName: string;
  email: string;
}

export interface TeacherSessionPrincipal extends SessionPrincipalBase {
  kind: 'teacher';
  role: 'admin_teacher';
  isOwner: boolean;
}

export interface StudentSessionPrincipal extends SessionPrincipalBase {
  kind: 'student';
  role: 'student';
  student: SessionStudent;
}

export type SessionPrincipal = TeacherSessionPrincipal | StudentSessionPrincipal;

export interface StudentOnboardingInput {
  schoolLevel: SchoolLevel;
  hobbies: string[];
  biggestStudyStruggle: string;
}

export type IdentityErrorCode =
  | 'unauthenticated'
  | 'forbidden'
  | 'owner_not_bootstrapped'
  | 'not_found'
  | 'conflict'
  | 'validation_failed'
  | 'request_too_large'
  | 'unsupported_media_type'
  | 'not_configured'
  | 'identity_provider_unavailable'
  | 'internal_error';

export type IdentityErrorBody = ApiErrorBody<IdentityErrorCode>;

export interface MeResponse {
  requestId: string;
  principal: SessionPrincipal;
}

export interface OnboardingResponse {
  requestId: string;
  principal: StudentSessionPrincipal;
}

/**
 * Teacher-facing activation projection. It deliberately omits hobbies and the
 * study struggle so teacher APIs never expose a student's private onboarding
 * free text.
 */
export interface StudentActivationSummary {
  id: string;
  status: StudentStatus;
  onboardingCompleted: boolean;
  onboardingAt: string | null;
  activatedAt: string | null;
  enrollment: EnrollmentSummary | null;
}

export interface ActivateStudentResponse {
  requestId: string;
  student: StudentActivationSummary;
}

export interface IdentityErrorDetails {
  [field: string]: string;
}
