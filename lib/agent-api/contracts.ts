/** Client-safe DTOs for Owner AI-Agent API keys. Never expose `keyHash` or stored secrets. */

export interface OwnerApiKeySummary {
  id: string;
  label: string;
  keyPrefix: string;
  createdAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

export interface CreateOwnerApiKeyInput {
  label: string;
}

export interface CreateOwnerApiKeyResult {
  key: OwnerApiKeySummary;
  /** Returned exactly once at creation time. */
  secretKey: string;
}
