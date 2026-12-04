// File: scripts/database/seed-lab-resources.ts
import '../load-env';
import { getPrismaClient } from '@/lib/server/db/client';
import { getIdentityConfig } from '@/lib/server/identity/config';
import { seedLabResources } from '@/lib/server/lab-studio/seed';

/**
 * Repeatable staging seed for the default Lab Studio resources.
 * Usage: npm run seed:lab
 */
async function main(): Promise<void> {
  const { tenantId } = getIdentityConfig();
  const db = getPrismaClient();
  try {
    const result = await seedLabResources(db, tenantId);
    console.log(`Lab resource seed complete for ${result.tenantId}.`);
    console.log(`Created: ${result.created.length ? result.created.join(', ') : 'none'}`);
    console.log(`Already present: ${result.skipped.length ? result.skipped.join(', ') : 'none'}`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(`Lab resource seed failed: ${error instanceof Error ? error.message : 'unknown error'}`);
  process.exitCode = 1;
});
