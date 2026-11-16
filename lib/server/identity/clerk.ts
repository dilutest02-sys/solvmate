import { createClerkClient, type ClerkClient } from '@clerk/backend';
import { normalizeEmail } from '@/lib/identity/validation';
import { IdentityError, IDENTITY_MESSAGES } from './errors';
import type { VerifiedIdentity } from './service';

let cachedClient: ClerkClient | null = null;

function getAuthorizedParties(): string[] | undefined {
  const raw = process.env.CLERK_AUTHORIZED_PARTIES;
  if (!raw) return undefined;
  const parties = raw
    .split(',')
    .map((party) => party.trim())
    .filter((party) => party.length > 0);
  return parties.length > 0 ? parties : undefined;
}

/**
 * Server-only Clerk client. The secret key never reaches a client bundle.
 */
export function getClerkClient(): ClerkClient {
  const secretKey = process.env.CLERK_SECRET_KEY?.trim();
  if (!secretKey) {
    throw new IdentityError(503, 'not_configured', IDENTITY_MESSAGES.notConfigured);
  }

  if (!cachedClient) {
    try {
      cachedClient = createClerkClient({ secretKey });
    } catch {
      throw new IdentityError(503, 'not_configured', IDENTITY_MESSAGES.notConfigured);
    }
  }
  return cachedClient;
}

async function readVerifiedIdentity(clerkUserId: string): Promise<VerifiedIdentity> {
  const client = getClerkClient();

  let user;
  try {
    user = await client.users.getUser(clerkUserId);
  } catch {
    throw new IdentityError(401, 'unauthenticated', IDENTITY_MESSAGES.unauthenticated);
  }

  const primary = user.primaryEmailAddress;
  if (!primary || primary.verification?.status !== 'verified') {
    throw new IdentityError(
      403,
      'forbidden',
      'A verified primary email address is required.'
    );
  }

  const email = normalizeEmail(primary.emailAddress);
  const composedName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
  const displayName = user.fullName?.trim() || composedName || email.split('@')[0] || 'Solvmate member';

  return {
    clerkUserId: user.id,
    email,
    displayName,
  };
}

/**
 * Verifies the Clerk session on an incoming request and returns only the
 * identity facts the identity service may trust: pinned Clerk user ID and the
 * Clerk-verified primary email.
 */
export async function verifyClerkRequest(request: Request): Promise<VerifiedIdentity> {
  const client = getClerkClient();
  const authorizedParties = getAuthorizedParties();

  let state;
  try {
    state = await client.authenticateRequest(request, {
      ...(authorizedParties ? { authorizedParties } : {}),
    });
  } catch {
    throw new IdentityError(401, 'unauthenticated', IDENTITY_MESSAGES.unauthenticated);
  }

  if (!state.isAuthenticated) {
    throw new IdentityError(401, 'unauthenticated', IDENTITY_MESSAGES.unauthenticated);
  }

  const auth = state.toAuth();
  if (!auth.userId) {
    throw new IdentityError(401, 'unauthenticated', IDENTITY_MESSAGES.unauthenticated);
  }

  return readVerifiedIdentity(auth.userId);
}

/**
 * Used by the explicit owner bootstrap command. Fetches the Clerk user by the
 * operator-supplied ID and requires a Clerk-verified primary email.
 */
export async function getVerifiedClerkIdentity(clerkUserId: string): Promise<VerifiedIdentity> {
  return readVerifiedIdentity(clerkUserId);
}
