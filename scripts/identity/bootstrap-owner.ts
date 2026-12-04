// File: scripts/identity/bootstrap-owner.ts
import '../load-env';
import {
  describeOwnerBootstrapFailure,
  runOwnerBootstrap,
} from '@/lib/server/identity/owner-bootstrap';

/**
 * Operator-only owner bootstrap. Requires a stable Clerk user ID whose primary
 * email is Clerk-verified and matches the configured founder email.
 *
 * Usage: OWNER_CLERK_USER_ID=user_... FOUNDER_EMAIL=founder@example.com npm run identity:bootstrap-owner
 */
async function main(): Promise<void> {
  const clerkUserId = process.env.OWNER_CLERK_USER_ID?.trim();
  if (!clerkUserId) {
    console.error(
      'Owner bootstrap failed: set OWNER_CLERK_USER_ID and FOUNDER_EMAIL to the verified founder identity.'
    );
    process.exitCode = 1;
    return;
  }

  try {
    const result = await runOwnerBootstrap(clerkUserId);
    console.log('Owner bootstrap complete.');
    console.log(`Tenant: ${result.tenantId}`);
    console.log(`Track: ${result.trackId}`);
    console.log(`User record created: ${result.createdUser ? 'yes' : 'no'}`);
    console.log(`Tenant record created: ${result.createdTenant ? 'yes' : 'no'}`);
  } catch (error) {
    console.error(`Owner bootstrap failed: ${describeOwnerBootstrapFailure(error)}`);
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  // Unknown failures must not dump tokens, emails or database URLs.
  console.error(`Owner bootstrap failed: ${describeOwnerBootstrapFailure(error)}`);
  process.exitCode = 1;
});
