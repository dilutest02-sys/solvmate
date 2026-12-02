import { getVerifiedClerkIdentity } from './clerk';
import { IdentityError, IDENTITY_MESSAGES } from './errors';
import { getIdentityService } from './runtime';
import type { OwnerTransferResult } from './repository';

/**
 * Explicit, operator-only owner transfer. The target is resolved by Clerk user
 * ID and must carry a Clerk-verified primary email; a typed address is never
 * trusted. No HTTP route reaches this path, so a signed-in client cannot grant
 * itself owner authority.
 *
 * The founder-email rule from `runOwnerBootstrap` deliberately does not apply:
 * authority lives in `Tenant.ownerUserId`, and this is the supported way to move
 * it to a different verified identity without editing the database by hand.
 */
export async function runOwnerTransfer(
  clerkUserId: string,
  options: { dryRun?: boolean } = {}
): Promise<OwnerTransferResult> {
  const trimmedId = clerkUserId.trim();
  if (!trimmedId) {
    throw new IdentityError(400, 'validation_failed', 'OWNER_CLERK_USER_ID is required.');
  }

  const identity = await getVerifiedClerkIdentity(trimmedId);
  return getIdentityService().transferOwner({
    clerkUserId: identity.clerkUserId,
    verifiedEmail: identity.email,
    displayName: identity.displayName,
    dryRun: options.dryRun ?? false,
  });
}

export function describeOwnerTransferFailure(error: unknown): string {
  if (error instanceof IdentityError) {
    return `${error.code}: ${error.message}`;
  }
  return IDENTITY_MESSAGES.internalError;
}