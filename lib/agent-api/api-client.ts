import { requestAuthenticatedJson } from '@/lib/http/client';
import type {
  CreateOwnerApiKeyInput,
  CreateOwnerApiKeyResult,
  OwnerApiKeySummary,
} from './contracts';

export function listOwnerApiKeys(token: string, signal?: AbortSignal) {
  return requestAuthenticatedJson<{ keys: OwnerApiKeySummary[] }>(
    '/api/owner/agent-keys',
    token,
    { method: 'GET', signal }
  );
}

export function createOwnerApiKey(
  token: string,
  input: CreateOwnerApiKeyInput,
  signal?: AbortSignal
) {
  return requestAuthenticatedJson<CreateOwnerApiKeyResult>(
    '/api/owner/agent-keys',
    token,
    { method: 'POST', body: input, signal }
  );
}

export function revokeOwnerApiKey(token: string, keyId: string, signal?: AbortSignal) {
  return requestAuthenticatedJson<{ revoked: true }>(
    `/api/owner/agent-keys/${encodeURIComponent(keyId)}`,
    token,
    { method: 'DELETE', signal }
  );
}
