import { isFounderEmail } from '@/lib/identity/validation';
import { getVerifiedClerkIdentity } from './clerk';
import { IdentityError, IDENTITY_MESSAGES } from './errors';
import { getIdentityService } from './runtime';
import type { BootstrapOwnerResult } from './repository';

/**
 * Explicit, operator-only owner bootstrap. The Clerk user must already exist and
 * own a Clerk-verified founder email. A normal HTTP request can never reach this
 * path, so a client can never grant itself owner authority.
 */
export async function runOwnerBootstrap(clerkUserId: string): Promise<BootstrapOwnerResult> {
  const trimmedId = clerkUserId.trim();
  if (!trimmedId) {
    throw new IdentityError(400, 'validation_failed', 'OWNER_CLERK_USER_ID is required.');
  }

  const identity = await getVerifiedClerkIdentity(trimmedId);
  if (!isFounderEmail(identity.email)) {
    throw new IdentityError(
      403,
      'forbidden',
      'Only the verified founder email may bootstrap the owner.'
    );
  }

  const service = getIdentityService();
  return service.bootstrapOwner({
    clerkUserId: identity.clerkUserId,
    verifiedEmail: identity.email,
    displayName: identity.displayName,
  });
}

export function describeOwnerBootstrapFailure(error: unknown): string {
  if (error instanceof IdentityError) {
    return `${error.code}: ${error.message}`;
  }
  return IDENTITY_MESSAGES.internalError;
}
