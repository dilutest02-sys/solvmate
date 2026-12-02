// File: scripts/identity/transfer-owner.ts
import '../load-env';
import {
  describeOwnerTransferFailure,
  runOwnerTransfer,
} from '@/lib/server/identity/owner-transfer';

/**
 * Operator-only owner transfer. Writes nothing unless --execute is passed, so the
 * first run is always a preview of what would change.
 *
 * Usage:
 *   OWNER_CLERK_USER_ID=user_... npm run identity:transfer-owner
 *   OWNER_CLERK_USER_ID=user_... npm run identity:transfer-owner -- --execute
 */
function parseArgs(argv: string[]): { execute: boolean; clerkUserId: string } {
  const flag = argv.find((arg) => arg.startsWith('--clerk-user-id='));
  const fromFlag = flag ? flag.slice('--clerk-user-id='.length).trim() : '';
  return {
    execute: argv.includes('--execute'),
    clerkUserId: fromFlag || process.env.OWNER_CLERK_USER_ID?.trim() || '',
  };
}

async function main(): Promise<void> {
  const { execute, clerkUserId } = parseArgs(process.argv.slice(2));
  if (!clerkUserId) {
    console.error(
      'Owner transfer failed: set OWNER_CLERK_USER_ID (or --clerk-user-id=user_...) to the Clerk user ID of the new owner.'
    );
    process.exitCode = 1;
    return;
  }

  try {
    const result = await runOwnerTransfer(clerkUserId, { dryRun: !execute });
    console.log(execute ? 'Owner transfer complete.' : 'Owner transfer preview (no changes written).');
    console.log(`Tenant: ${result.tenantId}`);
    console.log(`Target user: ${result.userId ?? '(would be created)'}`);
    console.log(`Previous owner: ${result.previousOwnerUserId ?? 'none'}`);
    console.log(`Created user record: ${result.createdUser ? 'yes' : 'no'}`);
    console.log(`Created tenant record: ${result.createdTenant ? 'yes' : 'no'}`);
    console.log(`Student record removed: ${result.removedStudent ? 'yes' : 'no'}`);
    console.log(`Previous owner revoked: ${result.revokedPreviousOwner ? 'yes' : 'no'}`);
    console.log(`Audit key: ${result.operationKey}`);
    if (!execute) console.log('Re-run with --execute to apply.');
  } catch (error) {
    // Unknown failures must not dump tokens, emails or database URLs.
    console.error(`Owner transfer failed: ${describeOwnerTransferFailure(error)}`);
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  console.error(`Owner transfer failed: ${describeOwnerTransferFailure(error)}`);
  process.exitCode = 1;
});