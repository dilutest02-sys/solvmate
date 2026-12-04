import { DEFAULT_TENANT_ID, DEFAULT_TRACK_ID } from '@/lib/identity/contracts';
import type { IdentityServiceConfig } from './service';

/**
 * The founder email is operator configuration, never a source constant. It only
 * gates owner bootstrap and the pre-bootstrap founder error; it never grants
 * authority, which comes from Tenant.ownerUserId plus a live membership.
 */
export function getConfiguredFounderEmail(): string | null {
  const email = process.env.FOUNDER_EMAIL?.trim();
  return email && email.length > 0 ? email : null;
}

export function getIdentityConfig(): IdentityServiceConfig {
  const tenantId = process.env.SOLVMATE_TENANT_ID?.trim();
  const tenantName = process.env.SOLVMATE_TENANT_NAME?.trim();
  return {
    tenantId: tenantId && tenantId.length > 0 ? tenantId : DEFAULT_TENANT_ID,
    tenantName: tenantName && tenantName.length > 0 ? tenantName : 'Solvmate',
    trackId: DEFAULT_TRACK_ID,
    founderEmail: getConfiguredFounderEmail(),
  };
}

export function isIdentityServerConfigured(): boolean {
  return Boolean(process.env.CLERK_SECRET_KEY?.trim() && process.env.DATABASE_URL?.trim());
}
