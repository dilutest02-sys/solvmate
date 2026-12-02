import '../load-env';
import { getPrismaClient } from '@/lib/server/db/client';

/**
 * Read-only inspection of one Solvmate identity: its user row, the tenant it
 * owns, its memberships, any Student row, and recent ownership audits.
 * Never writes and never prints secrets; the email local part is masked.
 */
function readArg(name: string): string | undefined {
  const prefix = `--${name}=`;
  const hit = process.argv.find((value) => value.startsWith(prefix));
  return hit?.slice(prefix.length).trim() || undefined;
}

function maskedEmail(email: string): string {
  const [local = '', domain = ''] = email.split('@');
  return `${local.slice(0, 1)}***@${domain}`;
}

async function main(): Promise<void> {
  const clerkUserId = readArg('clerk-user-id') ?? process.env.OWNER_CLERK_USER_ID?.trim();
  if (!clerkUserId) {
    console.error('Usage: npm run identity:owner-status -- --clerk-user-id=user_...');
    process.exitCode = 1;
    return;
  }

  const client = getPrismaClient();
  try {
    const user = await client.user.findUnique({
      where: { clerkUserId },
      select: { id: true, verifiedEmail: true, displayName: true, disabledAt: true },
    });

    if (!user) {
      console.log(`No Solvmate user row for ${clerkUserId}.`);
      process.exitCode = 1;
      return;
    }

    const tenant = await client.tenant.findFirst({
      where: { ownerUserId: user.id },
      select: { id: true, name: true, ownerUserId: true },
    });
    const memberships = await client.membership.findMany({
      where: { userId: user.id },
      select: { tenantId: true, role: true, revokedAt: true },
      orderBy: { createdAt: 'asc' },
    });
    const students = await client.student.findMany({
      where: { userId: user.id },
      select: { tenantId: true, status: true },
    });
    const audits = await client.auditEvent.findMany({
      where: { action: 'owner.transferred.v1' },
      select: { tenantId: true, operationKey: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: 3,
    });

    console.log('Solvmate identity status');
    console.log(`user id: ${user.id}`);
    console.log(`clerk user: ${clerkUserId}`);
    console.log(`email: ${maskedEmail(user.verifiedEmail)}`);
    console.log(`display name: ${user.displayName}`);
    console.log(`disabled: ${user.disabledAt ? 'yes' : 'no'}`);
    console.log(`tenant: ${tenant ? `${tenant.id} (${tenant.name})` : 'none - this user does not own a tenant'}`);
    console.log(`owner: ${tenant ? (tenant.ownerUserId === user.id ? 'yes' : 'no') : 'n/a'}`);
    console.log(`memberships: ${memberships.length === 0 ? 'none' : ''}`);
    for (const membership of memberships) {
      const state = membership.revokedAt ? `revoked ${membership.revokedAt.toISOString()}` : 'active';
      console.log(`  ${membership.tenantId} ${membership.role} (${state})`);
    }
    const studentState = students.length === 0
      ? 'none'
      : students.map((row) => `${row.tenantId}:${row.status}`).join(', ');
    console.log(`student rows: ${studentState}`);
    console.log(`ownership audits: ${audits.length === 0 ? 'none' : ''}`);
    for (const audit of audits) {
      console.log(`  ${audit.createdAt.toISOString()} ${audit.operationKey}`);
    }
  } finally {
    await client.$disconnect();
  }
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Owner status failed.');
  process.exitCode = 1;
});
