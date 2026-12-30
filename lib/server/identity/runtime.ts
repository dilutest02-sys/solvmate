import { getVerifiedClerkIdentity, verifyClerkSession } from './clerk';
import { getIdentityConfig, isIdentityServerConfigured } from './config';
import { IdentityError, IDENTITY_MESSAGES } from './errors';
import { createPrismaIdentityRepository } from './prisma-repository';
import { createIdentityService, type IdentityService } from './service';
import type { SessionPrincipal } from '@/lib/identity/contracts';

let cachedService: IdentityService | null = null;

/**
 * Builds the server identity service lazily. Missing Clerk or database
 * configuration fails closed with a 503 instead of any demo identity fallback.
 */
export function getIdentityService(): IdentityService {
  if (!isIdentityServerConfigured()) {
    throw new IdentityError(503, 'not_configured', IDENTITY_MESSAGES.notConfigured);
  }

  if (!cachedService) {
    cachedService = createIdentityService({
      repository: createPrismaIdentityRepository(),
      config: getIdentityConfig(),
    });
  }
  return cachedService;
}

/**
 * Fast-path request authenticator: verifies the Clerk JWT cryptographically and
 * resolves live authority from PostgreSQL with zero Clerk REST calls for
 * already-provisioned users. Falls back to Clerk profile lookup for first-time
 * signups.
 */
export async function resolveRequestPrincipal(request: Request): Promise<SessionPrincipal> {
  const { clerkUserId } = await verifyClerkSession(request);
  return getIdentityService().resolvePrincipalFromSession(clerkUserId, getVerifiedClerkIdentity);
}
