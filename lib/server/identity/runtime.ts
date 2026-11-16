import { getIdentityConfig, isIdentityServerConfigured } from './config';
import { IdentityError, IDENTITY_MESSAGES } from './errors';
import { createPrismaIdentityRepository } from './prisma-repository';
import { createIdentityService, type IdentityService } from './service';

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
