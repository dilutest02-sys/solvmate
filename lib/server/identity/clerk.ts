import { createClerkClient, type ClerkClient } from '@clerk/backend';
import { isClerkAPIResponseError, TokenVerificationError, TokenVerificationErrorReason } from '@clerk/backend/errors';
import { normalizeEmail } from '@/lib/identity/validation';
import { IdentityError, IDENTITY_MESSAGES } from './errors';
import type { VerifiedIdentity } from './service';

let cachedClient: ClerkClient | null = null;

function notConfigured(): IdentityError {
  return new IdentityError(503, 'not_configured', IDENTITY_MESSAGES.notConfigured);
}

function providerUnavailable(): IdentityError {
  return new IdentityError(503, 'identity_provider_unavailable', IDENTITY_MESSAGES.providerUnavailable);
}

function unauthenticated(): IdentityError {
  return new IdentityError(401, 'unauthenticated', IDENTITY_MESSAGES.unauthenticated);
}

function reportVerificationFailure(reason: string): IdentityError {
  if (process.env.NODE_ENV !== 'production') {
    // Reason only: never log the token, the header, or the email.
    console.warn('[identity] clerk session rejected:', reason);
  }
  return verificationFailure(reason);
}

function verificationFailure(reason: string): IdentityError {
  const reasons = TokenVerificationErrorReason;
  switch (reason) {
    case reasons.InvalidSecretKey:
    case reasons.LocalJWKMissing:
      return notConfigured();
    case reasons.RemoteJWKFailedToLoad:
    case reasons.RemoteJWKInvalid:
    case reasons.JWKFailedToResolve:
    case 'unexpected-error':
      return providerUnavailable();
    default:
      return unauthenticated();
  }
}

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
  const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim();
  if (!secretKey || !publishableKey) {
    throw notConfigured();
  }

  if (!cachedClient) {
    try {
      cachedClient = createClerkClient({
        secretKey,
        publishableKey,
      });
    } catch {
      throw notConfigured();
    }
  }
  return cachedClient;
}

async function readVerifiedIdentity(clerkUserId: string): Promise<VerifiedIdentity> {
  const client = getClerkClient();

  let user;
  try {
    user = await client.users.getUser(clerkUserId);
  } catch (error) {
    if (isClerkAPIResponseError(error)) {
      if (error.status === 404) throw unauthenticated();
      if (error.status === 401 || error.status === 403) throw notConfigured();
    }
    throw providerUnavailable();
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
 * Cryptographically verifies the Clerk session JWT without calling Clerk's REST
 * profile API. Callers resolve live authority from PostgreSQL first and fall
 * back to `getVerifiedClerkIdentity(clerkUserId)` only for first-time signup.
 */
export async function verifyClerkSession(request: Request): Promise<{ clerkUserId: string }> {
  const client = getClerkClient();
  const authorizedParties = getAuthorizedParties();

  let state;
  try {
    state = await client.authenticateRequest(request, {
      ...(authorizedParties ? { authorizedParties } : {}),
    });
  } catch (error) {
    if (error instanceof TokenVerificationError) throw reportVerificationFailure(error.reason);
    throw providerUnavailable();
  }

  if (!state.isAuthenticated) {
    throw reportVerificationFailure(state.reason);
  }

  const auth = state.toAuth();
  if (!auth.userId) {
    throw unauthenticated();
  }

  return { clerkUserId: auth.userId };
}

/**
 * Verifies the Clerk session on an incoming request and fetches the live Clerk
 * profile. Prefer `verifyClerkSession` + `resolvePrincipalFromSession` on hot paths.
 */
export async function verifyClerkRequest(request: Request): Promise<VerifiedIdentity> {
  const { clerkUserId } = await verifyClerkSession(request);
  return readVerifiedIdentity(clerkUserId);
}

/**
 * Used by the explicit owner bootstrap command. Fetches the Clerk user by the
 * operator-supplied ID and requires a Clerk-verified primary email.
 */
export async function getVerifiedClerkIdentity(clerkUserId: string): Promise<VerifiedIdentity> {
  return readVerifiedIdentity(clerkUserId);
}
