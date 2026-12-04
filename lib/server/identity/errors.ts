import type { IdentityErrorCode } from '@/lib/identity/contracts';
import { ApiError } from '@/lib/server/http';

/**
 * Server-only identity failure. The message is safe for client display; it must
 * never contain tokens, email addresses, database URLs or learner free text.
 */
export class IdentityError extends ApiError<IdentityErrorCode> {
  constructor(status: number, code: IdentityErrorCode, message: string) {
    super(status, code, message);
    this.name = 'IdentityError';
  }
}

export const IDENTITY_MESSAGES = {
  unauthenticated: 'Sign in to continue.',
  forbidden: 'This account does not have access.',
  ownerNotBootstrapped:
    'The founder account has not been bootstrapped. An operator must run the owner bootstrap command.',
  notFound: 'The requested record was not found.',
  conflict: 'This action conflicts with the current state.',
  validationFailed: 'Check the highlighted fields and try again.',
  notConfigured: 'Identity is not configured for this environment.',
  founderNotConfigured:
    'Founder bootstrap is not configured for this environment. Set FOUNDER_EMAIL to the Clerk-verified founder email.',
  providerUnavailable: 'The sign-in service is temporarily unavailable. Please try again.',
  internalError: 'Something went wrong. Try again.',
} as const;
